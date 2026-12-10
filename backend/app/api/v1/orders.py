import hashlib
import uuid
from decimal import Decimal
from typing import Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session, joinedload
from app.api.deps import get_current_user, get_current_user_optional, get_demo_id
from app.core.config import get_settings
from app.core.database import get_db
from app.demos.registry import get_demo_config
from app.models.catalog import Product, ProductVariant
from app.models.order import Order, OrderItem, Payment
from app.models.user import User
from app.schemas import CheckoutInitIn, OrderOut, PayUCheckoutPayload
from app.services.email import send_transactional_email
from app.services.payu import build_payu_checkout_params, verify_payu_response_hash

router = APIRouter(tags=["orders-payments"])
settings = get_settings()


def _generate_order_number(demo_id: str) -> str:
    prefix = demo_id.upper()[:3]
    return f"{prefix}-{uuid.uuid4().hex[:7].upper()}"


def _generate_txnid() -> str:
    return f"TXN-{uuid.uuid4().hex[:14].upper()}"


@router.post("/api/v1/checkout/init", response_model=PayUCheckoutPayload, status_code=status.HTTP_201_CREATED)
def initiate_checkout(
    payload: CheckoutInitIn,
    demo_id: str = Depends(get_demo_id),
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db),
):
    demo_cfg = get_demo_config(demo_id)
    subtotal = Decimal("0.00")
    order_items: List[OrderItem] = []

    for item in payload.items:
        product = (
            db.query(Product)
            .filter(Product.id == item.product_id, Product.demo_id == demo_id, Product.is_published == True)
            .first()
        )
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} is unavailable in {demo_cfg.code}")

        variant_name = None
        sku = product.sku
        unit_price = Decimal(product.price)
        available_stock = product.stock

        if item.variant_id:
            variant = (
                db.query(ProductVariant)
                .filter(
                    ProductVariant.id == item.variant_id,
                    ProductVariant.product_id == product.id,
                    ProductVariant.is_active == True,
                )
                .first()
            )
            if not variant:
                raise HTTPException(status_code=404, detail=f"Selected shade/variant not found for {product.name}")
            variant_name = variant.name
            sku = variant.sku
            unit_price = unit_price + Decimal(variant.price_delta)
            available_stock = variant.stock

        if available_stock < item.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for {product.name}" + (f" ({variant_name})" if variant_name else ""),
            )

        line_total = (unit_price * item.quantity).quantize(Decimal("0.01"))
        subtotal += line_total
        first_image = product.images[0] if product.images else None

        order_items.append(
            OrderItem(
                product_id=product.id,
                variant_id=item.variant_id,
                product_name=product.name,
                variant_name=variant_name,
                sku=sku,
                unit_price=unit_price,
                quantity=item.quantity,
                line_total=line_total,
                image_url=first_image,
            )
        )

    discount_amount = Decimal("0.00")
    if payload.promo_code:
        rate = demo_cfg.promo_codes.get(payload.promo_code.strip().upper())
        if not rate:
            valid_list = ", ".join(demo_cfg.promo_codes.keys())
            raise HTTPException(status_code=400, detail=f"Invalid promo code for {demo_cfg.code}. Try: {valid_list}")
        discount_amount = (subtotal * rate).quantize(Decimal("0.01"))

    taxable = max(Decimal("0.00"), subtotal - discount_amount)
    shipping_amount = Decimal("0.00") if taxable >= Decimal("2500.00") else Decimal("149.00")
    tax_amount = Decimal("0.00")
    total_amount = (taxable + shipping_amount + tax_amount).quantize(Decimal("0.01"))

    order = Order(
        demo_id=demo_id,
        order_number=_generate_order_number(demo_id),
        user_id=current_user.id if current_user else None,
        customer_email=payload.customer_email.lower().strip(),
        customer_name=payload.customer_name.strip(),
        customer_phone=payload.customer_phone.strip(),
        shipping_address=payload.shipping_address.model_dump(),
        subtotal=subtotal,
        discount_amount=discount_amount,
        shipping_amount=shipping_amount,
        tax_amount=tax_amount,
        total_amount=total_amount,
        currency=demo_cfg.currency,
        status="pending",
        payment_status="pending",
        payment_method="payu",
        notes=payload.notes,
        items=order_items,
    )
    db.add(order)
    db.flush()

    txnid = _generate_txnid()
    firstname = payload.customer_name.strip().split(" ")[0] or "Client"
    productinfo = f"{demo_cfg.brand_title} Order {order.order_number}"

    payu_payload = build_payu_checkout_params(
        order_number=order.order_number,
        txnid=txnid,
        amount=total_amount,
        productinfo=productinfo,
        firstname=firstname,
        email=order.customer_email,
        phone=order.customer_phone,
    )

    payment = Payment(
        order_id=order.id,
        provider="payu",
        txnid=txnid,
        amount=total_amount,
        status="initiated",
        payu_mode=payu_payload["mode"],
        hash_sent=payu_payload["params"]["hash"],
        hash_verified=False,
    )
    db.add(payment)
    db.commit()

    order_loaded = (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payments))
        .filter(Order.id == order.id)
        .first()
    )

    return PayUCheckoutPayload(
        order=OrderOut.model_validate(order_loaded),
        mode=payu_payload["mode"],
        action_url=payu_payload["action_url"],
        params=payu_payload["params"],
    )


def _finalize_payu_payment(db: Session, data: Dict[str, str]) -> Order:
    txnid = data.get("txnid", "")
    payment = db.query(Payment).filter(Payment.txnid == txnid).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment transaction not found")

    order = (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payments))
        .filter(Order.id == payment.order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    demo_cfg = get_demo_config(order.demo_id)
    is_valid_hash = verify_payu_response_hash(data)
    payu_status = (data.get("status") or "").lower()

    payment.mihpayid = data.get("mihpayid") or f"SIM-{uuid.uuid4().hex[:10].upper()}"
    payment.hash_verified = is_valid_hash
    payment.raw_response = dict(data)

    if is_valid_hash and payu_status == "success":
        if order.payment_status != "paid":
            for item in order.items:
                if item.variant_id:
                    variant = db.query(ProductVariant).filter(ProductVariant.id == item.variant_id).first()
                    if variant:
                        variant.stock = max(0, variant.stock - item.quantity)
                if item.product_id:
                    product = db.query(Product).filter(Product.id == item.product_id).first()
                    if product:
                        product.stock = max(0, product.stock - item.quantity)

        payment.status = "success"
        order.payment_status = "paid"
        order.status = "paid"
        db.commit()

        send_transactional_email(
            db=db,
            recipient=order.customer_email,
            subject=f"Order Confirmed — {order.order_number} | {demo_cfg.brand_title}",
            event_type="order_confirmed",
            html_body=f"<p>Dear {order.customer_name},</p><p>Thank you for your order <strong>{order.order_number}</strong> totaling <strong>{order.currency} {order.total_amount}</strong>.</p>",
            text_body=f"Dear {order.customer_name}, thank you for order {order.order_number} ({order.currency} {order.total_amount}). PayU Ref: {payment.mihpayid}.",
            demo_id=order.demo_id,
        )
    else:
        payment.status = "failed"
        order.payment_status = "failed"
        db.commit()

    db.refresh(order)
    return order


@router.post("/api/v1/payments/payu/callback")
async def payu_callback(request: Request, db: Session = Depends(get_db)):
    content_type = request.headers.get("content-type", "")
    if "application/json" in content_type:
        raw = await request.json()
        data = {str(k): str(v) for k, v in raw.items()}
    else:
        form = await request.form()
        data = {str(k): str(v) for k, v in form.items()}

    order = _finalize_payu_payment(db, data)
    redirect_url = f"{settings.FRONTEND_URL}/checkout/status?order={order.order_number}&status={order.payment_status}"

    if "application/json" in content_type or request.headers.get("accept", "").startswith("application/json"):
        return {"order_number": order.order_number, "payment_status": order.payment_status, "redirect_url": redirect_url}
    return RedirectResponse(url=redirect_url, status_code=303)


@router.post("/api/v1/payments/payu/simulate")
async def payu_simulate(request: Request, db: Session = Depends(get_db)):
    if settings.PAYU_MODE == "live":
        raise HTTPException(status_code=403, detail="Simulator disabled in live PayU mode")

    body = await request.json()
    txnid = str(body.get("txnid", ""))
    outcome = str(body.get("outcome", "success")).lower()
    if outcome not in ("success", "failure"):
        outcome = "failure"

    payment = db.query(Payment).filter(Payment.txnid == txnid).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Transaction not found")
    order = db.query(Order).filter(Order.id == payment.order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    demo_cfg = get_demo_config(order.demo_id)
    firstname = order.customer_name.strip().split(" ")[0] or "Client"
    productinfo = f"{demo_cfg.brand_title} Order {order.order_number}"
    amt_str = f"{payment.amount:.2f}"
    udf1 = order.order_number

    reverse_seq = (
        f"{settings.PAYU_MERCHANT_SALT}|{outcome}||||||"
        f"||||{udf1}|{order.customer_email}|{firstname}|"
        f"{productinfo}|{amt_str}|{txnid}|{settings.PAYU_MERCHANT_KEY}"
    )
    computed_hash = hashlib.sha512(reverse_seq.encode("utf-8")).hexdigest().lower()

    sim_payload = {
        "key": settings.PAYU_MERCHANT_KEY,
        "txnid": txnid,
        "amount": amt_str,
        "productinfo": productinfo,
        "firstname": firstname,
        "email": order.customer_email,
        "udf1": udf1,
        "status": outcome,
        "mihpayid": f"PAYUSIM-{uuid.uuid4().hex[:8].upper()}",
        "hash": computed_hash,
    }
    updated_order = _finalize_payu_payment(db, sim_payload)
    return {
        "order_number": updated_order.order_number,
        "payment_status": updated_order.payment_status,
        "status": updated_order.status,
    }


@router.get("/api/v1/orders/{order_number}", response_model=OrderOut)
def get_order_status(order_number: str, db: Session = Depends(get_db)):
    order = (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payments))
        .filter(Order.order_number == order_number)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


@router.get("/api/v1/account/orders", response_model=List[OrderOut])
def list_customer_orders(
    demo_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    q = (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payments))
        .filter((Order.user_id == current_user.id) | (Order.customer_email == current_user.email))
    )
    if demo_id:
        q = q.filter(Order.demo_id == demo_id)
    return q.order_by(Order.created_at.desc()).all()
