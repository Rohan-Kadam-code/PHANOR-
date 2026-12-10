from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import asc, desc, or_
from sqlalchemy.orm import Session, joinedload
from app.api.deps import get_demo_id
from app.core.database import get_db
from app.models.catalog import Category, Product
from app.schemas import CategoryOut, ProductOut

router = APIRouter(tags=["catalog"])


@router.get("/api/v1/categories", response_model=List[CategoryOut])
def list_categories(
    demo_id: str = Depends(get_demo_id),
    db: Session = Depends(get_db),
):
    return (
        db.query(Category)
        .filter(Category.demo_id == demo_id, Category.is_active == True)
        .order_by(Category.display_order.asc(), Category.id.asc())
        .all()
    )


@router.get("/api/v1/products", response_model=List[ProductOut])
def list_products(
    demo_id: str = Depends(get_demo_id),
    search: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    finish: Optional[str] = Query(default=None),
    skin_type: Optional[str] = Query(default=None),
    featured: Optional[bool] = Query(default=None),
    sort: str = Query(default="featured"),
    db: Session = Depends(get_db),
):
    query = (
        db.query(Product)
        .options(joinedload(Product.category), joinedload(Product.variants))
        .filter(Product.demo_id == demo_id, Product.is_published == True)
    )

    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Product.name.ilike(term),
                Product.subtitle.ilike(term),
                Product.description.ilike(term),
                Product.ingredients.ilike(term),
            )
        )

    if category and category.lower() != "all":
        query = query.join(Category).filter(
            Category.demo_id == demo_id, Category.slug == category.strip()
        )

    if finish and finish.lower() != "all":
        query = query.filter(Product.finish.ilike(f"%{finish.strip()}%"))

    if skin_type and skin_type.lower() != "all":
        query = query.filter(Product.skin_type.ilike(f"%{skin_type.strip()}%"))

    if featured is not None:
        query = query.filter(Product.is_featured == featured)

    if sort == "price_asc":
        query = query.order_by(asc(Product.price), asc(Product.id))
    elif sort == "price_desc":
        query = query.order_by(desc(Product.price), asc(Product.id))
    elif sort == "rating":
        query = query.order_by(desc(Product.rating), desc(Product.review_count))
    elif sort == "newest":
        query = query.order_by(desc(Product.created_at), desc(Product.id))
    else:
        query = query.order_by(desc(Product.is_featured), asc(Product.id))

    return query.all()


@router.get("/api/v1/products/{slug}", response_model=ProductOut)
def get_product_by_slug(
    slug: str,
    demo_id: str = Depends(get_demo_id),
    db: Session = Depends(get_db),
):
    product = (
        db.query(Product)
        .options(joinedload(Product.category), joinedload(Product.variants))
        .filter(Product.demo_id == demo_id, Product.slug == slug, Product.is_published == True)
        .first()
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product
