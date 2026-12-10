from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.api.deps import get_demo_id
from app.core.database import get_db
from app.demos.registry import get_demo_config
from app.models.engagement import ContactInquiry, NewsletterSubscriber
from app.schemas import ContactIn, ContactOut, NewsletterIn

router = APIRouter(tags=["engagement"])


@router.post("/api/v1/newsletter", status_code=status.HTTP_201_CREATED)
def subscribe_newsletter(
    payload: NewsletterIn,
    demo_id: str = Depends(get_demo_id),
    db: Session = Depends(get_db),
):
    cfg = get_demo_config(demo_id)
    default_code = next(iter(cfg.promo_codes.keys()), "PHANORE15")
    email = payload.email.lower().strip()
    existing = (
        db.query(NewsletterSubscriber)
        .filter(NewsletterSubscriber.demo_id == demo_id, NewsletterSubscriber.email == email)
        .first()
    )
    if existing:
        return {"message": f"Already subscribed to {cfg.brand_title}", "code": default_code}
    sub = NewsletterSubscriber(demo_id=demo_id, email=email)
    db.add(sub)
    db.commit()
    return {
        "message": f"Welcome to {cfg.brand_title}. Enjoy privilege code {default_code}.",
        "code": default_code,
    }


@router.post("/api/v1/contact", response_model=ContactOut, status_code=status.HTTP_201_CREATED)
def submit_contact_inquiry(
    payload: ContactIn,
    demo_id: str = Depends(get_demo_id),
    db: Session = Depends(get_db),
):
    inquiry = ContactInquiry(demo_id=demo_id, **payload.model_dump())
    db.add(inquiry)
    db.commit()
    db.refresh(inquiry)
    return inquiry
