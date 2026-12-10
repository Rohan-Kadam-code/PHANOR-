from fastapi import APIRouter
from app.demos.registry import DEMO_REGISTRY, DemoConfig, get_demo_config

router = APIRouter(prefix="/api/v1/demos", tags=["demos"])


def _serialize_demo(cfg: DemoConfig) -> dict:
    return {
        "id": cfg.id,
        "code": cfg.code,
        "name": cfg.name,
        "brand_title": cfg.brand_title,
        "tagline": cfg.tagline,
        "style_theme": cfg.style_theme,
        "currency": cfg.currency,
        "palette": cfg.palette,
        "hero_badge": cfg.hero_badge,
        "hero_headline": cfg.hero_headline,
        "hero_subheadline": cfg.hero_subheadline,
        "promo_codes": {k: float(v) for k, v in cfg.promo_codes.items()},
    }


@router.get("")
def list_demos():
    return [_serialize_demo(cfg) for cfg in DEMO_REGISTRY.values()]


@router.get("/{demo_id}")
def get_demo(demo_id: str):
    return _serialize_demo(get_demo_config(demo_id))
