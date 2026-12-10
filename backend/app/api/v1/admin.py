import uuid
from decimal import Decimal
from pathlib import Path
from typing import List
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload
from app.api.deps import get_demo_id, require_admin
from app.core.database import get_db
from app.demos.registry import get_demo_config
from app.models.catalog import Category, Product, ProductVariant
from app.models.engagement import ContactInquiry, EmailLog
from app.models.order import Order
from app.models.user import User
from app.schemas import (
    CategoryIn,
    CategoryOut,
    ContactOut,
    OrderOut,
    OrderStatusUpdate,
    ProductIn,
    ProductOut,
    ProductUpdate,
    UserOut,
)
from app.services.email import send_transactional_email
from app.services.imagekit import get_imagekit_auth_params, upload_to_imagekit

router = APIRouter(prefix="/api/v1/admin", tags=["admin"])


@router.get("/overview")
def admin_overview(
    demo_id: str = Depends(get_demo_id),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    total_orders = db.query(func.count(Order.id)).filter(Order.demo_id == demo_id).scalar() or 0
    paid_revenue = (
        db.query(func.coalesce(func.sum(Order.total_amount), Decimal("0.00")))
        .filter(Order.demo_id == demo_id, Order.payment_status == "paid")
        .scalar()
    )
    total_customers = db.query(func.count(User.id)).filter(User.role == "customer").scalar() or 0
    total_products = db.query(func.count(Product.id)).filter(Product.demo_id == demo_id).scalar() or 0
    published_products = (
        db.query(func.count(Product.id))
        .filter(Product.demo_id == demo_id, Product.is_published == True)
        .scalar()
        or 0
    )
    low_stock_products = (
        db.query(func.count(Product.id))
        .filter(Product.demo_id == demo_id, Product.stock <= 10)
        .scalar()
        or 0
    )

    recent_orders = (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payments))
        .filter(Order.demo_id == demo_id)
        .order_by(Order.created_at.desc())
        .limit(8)
        .all()
    )

    status_counts = dict(
        db.query(Order.status, func.count(Order.id))
        .filter(Order.demo_id == demo_id)
        .group_by(Order.status)
        .all()
    )

    return {
        "demo_id": demo_id,
        "total_orders": total_orders,
        "paid_revenue": float(paid_revenue or 0),
        "total_customers": total_customers,
        "total_products": total_products,
        "published_products": published_products,
        "low_stock_products": low_stock_products,
        "status_counts": status_counts,
        "recent_orders": [OrderOut.model_validate(o) for o in recent_orders],
    }


# ---------- Categories ----------
@router.get("/categories", response_model=List[CategoryOut])
def admin_list_categories(
    demo_id: str = Depends(get_demo_id),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return (
        db.query(Category)
        .filter(Category.demo_id == demo_id)
        .order_by(Category.display_order.asc(), Category.id.asc())
        .all()
    )


@router.post("/categories", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def admin_create_category(
    payload: CategoryIn,
    demo_id: str = Depends(get_demo_id),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if db.query(Category).filter(Category.demo_id == demo_id, Category.slug == payload.slug).first():
        raise HTTPException(status_code=400, detail="Category slug already exists in this demo")
    cat = Category(demo_id=demo_id, **payload.model_dump())
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat


@router.put("/categories/{category_id}", response_model=CategoryOut)
def admin_update_category(
    category_id: int,
    payload: CategoryIn,
    demo_id: str = Depends(get_demo_id),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    cat = db.query(Category).filter(Category.id == category_id, Category.demo_id == demo_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    for k, v in payload.model_dump().items():
        setattr(cat, k, v)
    db.commit()
    db.refresh(cat)
    return cat


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_category(
    category_id: int,
    demo_id: str = Depends(get_demo_id),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    cat = db.query(Category).filter(Category.id == category_id, Category.demo_id == demo_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    if db.query(Product).filter(Product.category_id == category_id).first():
        raise HTTPException(status_code=400, detail="Cannot delete category with existing products")
    db.delete(cat)
    db.commit()
    return None


# ---------- Products ----------
@router.get("/products", response_model=List[ProductOut])
def admin_list_products(
    demo_id: str = Depends(get_demo_id),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return (
        db.query(Product)
        .options(joinedload(Product.category), joinedload(Product.variants))
        .filter(Product.demo_id == demo_id)
        .order_by(Product.id.desc())
        .all()
    )


@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def admin_create_product(
    payload: ProductIn,
    demo_id: str = Depends(get_demo_id),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if db.query(Product).filter(Product.demo_id == demo_id, Product.slug == payload.slug).first():
        raise HTTPException(status_code=400, detail="Product slug already exists in this demo")
    if db.query(Product).filter(Product.demo_id == demo_id, Product.sku == payload.sku).first():
        raise HTTPException(status_code=400, detail="Product SKU already exists in this demo")

    data = payload.model_dump(exclude={"variants"})
    product = Product(demo_id=demo_id, **data)
    for v in payload.variants:
        product.variants.append(ProductVariant(**v.model_dump()))
    db.add(product)
    db.commit()
    return (
        db.query(Product)
        .options(joinedload(Product.category), joinedload(Product.variants))
        .filter(Product.id == product.id)
        .first()
    )


@router.put("/products/{product_id}", response_model=ProductOut)
def admin_update_product(
    product_id: int,
    payload: ProductUpdate,
    demo_id: str = Depends(get_demo_id),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == product_id, Product.demo_id == demo_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    updates = payload.model_dump(exclude_unset=True, exclude={"variants"})
    for k, v in updates.items():
        setattr(product, k, v)

    if payload.variants is not None:
        product.variants.clear()
        db.flush()
        for v in payload.variants:
            product.variants.append(ProductVariant(**v.model_dump()))

    db.commit()
    return (
        db.query(Product)
        .options(joinedload(Product.category), joinedload(Product.variants))
        .filter(Product.id == product.id)
        .first()
    )


@router.patch("/products/{product_id}/publish", response_model=ProductOut)
def admin_toggle_publish(
    product_id: int,
    demo_id: str = Depends(get_demo_id),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    product = (
        db.query(Product)
        .options(joinedload(Product.category), joinedload(Product.variants))
        .filter(Product.id == product_id, Product.demo_id == demo_id)
        .first()
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    product.is_published = not product.is_published
    db.commit()
    db.refresh(product)
    return product


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_product(
    product_id: int,
    demo_id: str = Depends(get_demo_id),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == product_id, Product.demo_id == demo_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(product)
    db.commit()
    return None


# ---------- Orders & Customers ----------
@router.get("/orders", response_model=List[OrderOut])
def admin_list_orders(
    demo_id: str = Depends(get_demo_id),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payments))
        .filter(Order.demo_id == demo_id)
        .order_by(Order.created_at.desc())
        .all()
    )


@router.patch("/orders/{order_id}/status", response_model=OrderOut)
def admin_update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    demo_id: str = Depends(get_demo_id),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    order = (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payments))
        .filter(Order.id == order_id, Order.demo_id == demo_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    demo_cfg = get_demo_config(demo_id)
    order.status = payload.status
    if payload.status == "paid":
        order.payment_status = "paid"
    db.commit()
    db.refresh(order)

    send_transactional_email(
        db=db,
        recipient=order.customer_email,
        subject=f"Order Update ({order.status.title()}) — {order.order_number} | {demo_cfg.brand_title}",
        event_type="order_status_updated",
        html_body=f"<p>Bonjour {order.customer_name},</p><p>Your order <strong>{order.order_number}</strong> status has been updated to <strong>{order.status.upper()}</strong>.</p>",
        text_body=f"Bonjour {order.customer_name}, your order {order.order_number} status is now {order.status.upper()}.",
        demo_id=demo_id,
    )
    return order


@router.get("/customers", response_model=List[UserOut])
def admin_list_customers(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    return db.query(User).order_by(User.created_at.desc()).all()


@router.get("/inquiries", response_model=List[ContactOut])
def admin_list_inquiries(
    demo_id: str = Depends(get_demo_id),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return (
        db.query(ContactInquiry)
        .filter(ContactInquiry.demo_id == demo_id)
        .order_by(ContactInquiry.created_at.desc())
        .all()
    )


@router.get("/email-logs")
def admin_email_logs(
    demo_id: str = Depends(get_demo_id),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return (
        db.query(EmailLog)
        .filter(EmailLog.demo_id == demo_id)
        .order_by(EmailLog.created_at.desc())
        .limit(50)
        .all()
    )


# ---------- ImageKit ----------
@router.get("/imagekit/auth")
def admin_imagekit_auth(_: User = Depends(require_admin)):
    return get_imagekit_auth_params()


@router.post("/media/upload")
async def admin_upload_media(
    file: UploadFile = File(...),
    demo_id: str = Depends(get_demo_id),
    _: User = Depends(require_admin),
):
    raw = await file.read()
    filename = file.filename or f"asset-{uuid.uuid4().hex[:8]}.png"
    ik_url = await upload_to_imagekit(raw, filename, folder=f"/phanore/{demo_id}")
    if ik_url:
        return {"url": ik_url, "provider": "imagekit"}

    uploads_dir = Path(__file__).resolve().parents[4] / "frontend" / "public" / "uploads" / demo_id
    uploads_dir.mkdir(parents=True, exist_ok=True)
    safe_name = f"{uuid.uuid4().hex[:8]}-{Path(filename).name}"
    dest = uploads_dir / safe_name
    dest.write_bytes(raw)
    return {"url": f"/uploads/{demo_id}/{safe_name}", "provider": "local"}
