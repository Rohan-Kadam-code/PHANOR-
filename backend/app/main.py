from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from app.api.v1 import admin, auth, catalog, demos, engagement, orders
from app.core.config import get_settings
from app.core.database import Base, SessionLocal, engine
from app.seed import seed_database

settings = get_settings()


def _ensure_modular_demo_schema() -> None:
    """Idempotently add demo_id columns & composite constraints on existing DBs."""
    statements = [
        "ALTER TABLE IF EXISTS categories ADD COLUMN IF NOT EXISTS demo_id VARCHAR(32) NOT NULL DEFAULT 'lux1';",
        "ALTER TABLE IF EXISTS products ADD COLUMN IF NOT EXISTS demo_id VARCHAR(32) NOT NULL DEFAULT 'lux1';",
        "ALTER TABLE IF EXISTS orders ADD COLUMN IF NOT EXISTS demo_id VARCHAR(32) NOT NULL DEFAULT 'lux1';",
        "ALTER TABLE IF EXISTS newsletter_subscribers ADD COLUMN IF NOT EXISTS demo_id VARCHAR(32) NOT NULL DEFAULT 'lux1';",
        "ALTER TABLE IF EXISTS contact_inquiries ADD COLUMN IF NOT EXISTS demo_id VARCHAR(32) NOT NULL DEFAULT 'lux1';",
        "ALTER TABLE IF EXISTS email_logs ADD COLUMN IF NOT EXISTS demo_id VARCHAR(32) NOT NULL DEFAULT 'lux1';",
        # Drop legacy single-column unique constraints so multi-demo slugs/SKUs/emails coexist cleanly
        "ALTER TABLE IF EXISTS categories DROP CONSTRAINT IF EXISTS categories_name_key;",
        "ALTER TABLE IF EXISTS categories DROP CONSTRAINT IF EXISTS categories_slug_key;",
        "DROP INDEX IF EXISTS ix_categories_slug;",
        "CREATE INDEX IF NOT EXISTS ix_categories_slug ON categories (slug);",
        "ALTER TABLE IF EXISTS products DROP CONSTRAINT IF EXISTS products_slug_key;",
        "ALTER TABLE IF EXISTS products DROP CONSTRAINT IF EXISTS products_sku_key;",
        "DROP INDEX IF EXISTS ix_products_slug;",
        "CREATE INDEX IF NOT EXISTS ix_products_slug ON products (slug);",
        "ALTER TABLE IF EXISTS newsletter_subscribers DROP CONSTRAINT IF EXISTS newsletter_subscribers_email_key;",
        "DROP INDEX IF EXISTS ix_newsletter_subscribers_email;",
        "CREATE INDEX IF NOT EXISTS ix_newsletter_subscribers_email ON newsletter_subscribers (email);",
    ]
    with engine.begin() as conn:
        for stmt in statements:
            conn.execute(text(stmt))


@asynccontextmanager
async def lifespan(_: FastAPI):
    _ensure_modular_demo_schema()
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(demos.router)
app.include_router(auth.router)
app.include_router(catalog.router)
app.include_router(orders.router)
app.include_router(admin.router)
app.include_router(engagement.router)


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "phanore-paris-modular-api", "demos": ["lux1", "pop1", "kinetic1", "heritage1", "futuristic1"]}
