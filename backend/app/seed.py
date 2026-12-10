from decimal import Decimal
from sqlalchemy.orm import Session
from app.core.security import hash_password
from app.demos.registry import DEMO_REGISTRY
from app.models.catalog import Category, Product, ProductVariant
from app.models.order import Order, OrderItem, Payment
from app.models.user import Address, User


def seed_database(db: Session) -> None:
    # 1. Ensure shared admin & demo customer exist
    admin = db.query(User).filter(User.email == "admin@phanore.com").first()
    if not admin:
        admin = User(
            email="admin@phanore.com",
            full_name="Camille Moreau",
            phone="+33 1 42 68 55 00",
            password_hash=hash_password("PhanoreAdmin2026!"),
            role="admin",
        )
        db.add(admin)
        db.flush()

    customer = db.query(User).filter(User.email == "sophie@phanore.com").first()
    if not customer:
        customer = User(
            email="sophie@phanore.com",
            full_name="Sophie Laurent",
            phone="+91 98201 44510",
            password_hash=hash_password("PhanoreClient2026!"),
            role="customer",
        )
        db.add(customer)
        db.flush()

        db.add(
            Address(
                user_id=customer.id,
                label="Mumbai Residence",
                recipient_name="Sophie Laurent",
                phone="+91 98201 44510",
                line1="14B Heritage Crescent, Altamount Road",
                line2="Cumballa Hill",
                city="Mumbai",
                state="Maharashtra",
                postal_code="400026",
                country="India",
                is_default=True,
            )
        )

    # 2. Seed every demo in DEMO_REGISTRY idempotently
    for demo in DEMO_REGISTRY.values():
        existing_cats = db.query(Category).filter(Category.demo_id == demo.id).count()
        if existing_cats > 0:
            # Ensure seeded demo products have the full 4-image (3 product + 1 model) gallery
            for p in demo.products:
                existing_prod = (
                    db.query(Product)
                    .filter(Product.demo_id == demo.id, Product.slug == p["slug"])
                    .first()
                )
                if existing_prod and len(existing_prod.images or []) != len(p["images"]):
                    existing_prod.images = list(p["images"])
            continue

        cat_map: dict[str, Category] = {}
        for c in demo.categories:
            cat = Category(demo_id=demo.id, **c)
            db.add(cat)
            db.flush()
            cat_map[c["slug"]] = cat

        created_products: list[Product] = []
        for p in demo.products:
            pdata = dict(p)
            category_slug = pdata.pop("category_slug")
            variants_data = pdata.pop("variants", [])
            prod = Product(
                demo_id=demo.id,
                category_id=cat_map[category_slug].id,
                is_published=True,
                **pdata,
            )
            for v in variants_data:
                prod.variants.append(ProductVariant(**v))
            db.add(prod)
            db.flush()
            created_products.append(prod)

        # Sample order per demo if none exists
        if created_products and db.query(Order).filter(Order.demo_id == demo.id).count() == 0:
            first_prod = created_products[0]
            first_variant = first_prod.variants[0] if first_prod.variants else None
            order_num = f"{demo.id.upper()}-SAMPLE01"
            if not db.query(Order).filter(Order.order_number == order_num).first():
                sample_order = Order(
                    demo_id=demo.id,
                    order_number=order_num,
                    user_id=customer.id,
                    customer_email=customer.email,
                    customer_name=customer.full_name,
                    customer_phone=customer.phone or "+91 98201 44510",
                    shipping_address={
                        "recipient_name": "Sophie Laurent",
                        "phone": "+91 98201 44510",
                        "line1": "14B Heritage Crescent, Altamount Road",
                        "city": "Mumbai",
                        "state": "Maharashtra",
                        "postal_code": "400026",
                        "country": "India",
                    },
                    subtotal=first_prod.price,
                    discount_amount=Decimal("0.00"),
                    shipping_amount=Decimal("0.00"),
                    tax_amount=Decimal("0.00"),
                    total_amount=first_prod.price,
                    currency=demo.currency,
                    status="delivered",
                    payment_status="paid",
                    payment_method="payu",
                    items=[
                        OrderItem(
                            product_id=first_prod.id,
                            variant_id=first_variant.id if first_variant else None,
                            product_name=first_prod.name,
                            variant_name=first_variant.name if first_variant else None,
                            sku=first_variant.sku if first_variant else first_prod.sku,
                            unit_price=first_prod.price,
                            quantity=1,
                            line_total=first_prod.price,
                            image_url=first_prod.images[0] if first_prod.images else None,
                        )
                    ],
                )
                db.add(sample_order)
                db.flush()
                db.add(
                    Payment(
                        order_id=sample_order.id,
                        provider="payu",
                        txnid=f"TXN-{demo.id.upper()}-SAMPLE01",
                        mihpayid=f"PAYU-{demo.id.upper()}-9988",
                        amount=first_prod.price,
                        status="success",
                        payu_mode="sandbox",
                        hash_verified=True,
                    )
                )

    db.commit()
