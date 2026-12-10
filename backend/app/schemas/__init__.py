from datetime import datetime
from decimal import Decimal
from typing import Any, List, Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field


# ---------- Auth & User ----------
class UserRegister(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=160)
    phone: Optional[str] = Field(default=None, max_length=40)
    password: str = Field(min_length=6, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=160)
    phone: Optional[str] = Field(default=None, max_length=40)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: EmailStr
    full_name: str
    phone: Optional[str] = None
    role: str
    is_active: bool
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class AddressIn(BaseModel):
    label: str = Field(default="Home", max_length=60)
    recipient_name: str = Field(min_length=2, max_length=160)
    phone: str = Field(min_length=6, max_length=40)
    line1: str = Field(min_length=3, max_length=255)
    line2: Optional[str] = Field(default=None, max_length=255)
    city: str = Field(min_length=2, max_length=120)
    state: str = Field(min_length=2, max_length=120)
    postal_code: str = Field(min_length=3, max_length=32)
    country: str = Field(default="India", max_length=100)
    is_default: bool = False


class AddressOut(AddressIn):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: int
    created_at: datetime


# ---------- Catalog ----------
class CategoryIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    slug: str = Field(min_length=2, max_length=140)
    description: Optional[str] = None
    image_url: Optional[str] = None
    display_order: int = 0
    is_active: bool = True


class CategoryOut(CategoryIn):
    model_config = ConfigDict(from_attributes=True)
    id: int


class ProductVariantIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    shade_hex: Optional[str] = Field(default=None, max_length=20)
    sku: str = Field(min_length=1, max_length=80)
    price_delta: Decimal = Decimal("0.00")
    stock: int = Field(default=25, ge=0)
    is_active: bool = True


class ProductVariantOut(ProductVariantIn):
    model_config = ConfigDict(from_attributes=True)
    id: int
    product_id: int


class ProductIn(BaseModel):
    category_id: int
    name: str = Field(min_length=2, max_length=200)
    slug: str = Field(min_length=2, max_length=220)
    subtitle: Optional[str] = None
    description: str = Field(min_length=5)
    price: Decimal = Field(gt=0)
    compare_at_price: Optional[Decimal] = None
    sku: str = Field(min_length=2, max_length=80)
    stock: int = Field(default=50, ge=0)
    is_published: bool = True
    is_featured: bool = False
    badge: Optional[str] = None
    images: List[str] = Field(default_factory=list)
    ingredients: Optional[str] = None
    usage_ritual: Optional[str] = None
    skin_type: Optional[str] = None
    finish: Optional[str] = None
    volume: Optional[str] = None
    variants: List[ProductVariantIn] = Field(default_factory=list)


class ProductUpdate(BaseModel):
    category_id: Optional[int] = None
    name: Optional[str] = None
    slug: Optional[str] = None
    subtitle: Optional[str] = None
    description: Optional[str] = None
    price: Optional[Decimal] = None
    compare_at_price: Optional[Decimal] = None
    sku: Optional[str] = None
    stock: Optional[int] = Field(default=None, ge=0)
    is_published: Optional[bool] = None
    is_featured: Optional[bool] = None
    badge: Optional[str] = None
    images: Optional[List[str]] = None
    ingredients: Optional[str] = None
    usage_ritual: Optional[str] = None
    skin_type: Optional[str] = None
    finish: Optional[str] = None
    volume: Optional[str] = None
    variants: Optional[List[ProductVariantIn]] = None


class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    category_id: int
    category: Optional[CategoryOut] = None
    name: str
    slug: str
    subtitle: Optional[str] = None
    description: str
    price: Decimal
    compare_at_price: Optional[Decimal] = None
    sku: str
    stock: int
    is_published: bool
    is_featured: bool
    badge: Optional[str] = None
    rating: Decimal
    review_count: int
    images: List[str]
    ingredients: Optional[str] = None
    usage_ritual: Optional[str] = None
    skin_type: Optional[str] = None
    finish: Optional[str] = None
    volume: Optional[str] = None
    variants: List[ProductVariantOut] = Field(default_factory=list)
    created_at: datetime


# ---------- Orders & PayU ----------
class CheckoutItemIn(BaseModel):
    product_id: int
    variant_id: Optional[int] = None
    quantity: int = Field(ge=1, le=20)


class ShippingAddressIn(BaseModel):
    recipient_name: str = Field(min_length=2, max_length=160)
    phone: str = Field(min_length=6, max_length=40)
    line1: str = Field(min_length=3, max_length=255)
    line2: Optional[str] = None
    city: str = Field(min_length=2, max_length=120)
    state: str = Field(min_length=2, max_length=120)
    postal_code: str = Field(min_length=3, max_length=32)
    country: str = Field(default="India", max_length=100)


class CheckoutInitIn(BaseModel):
    customer_email: EmailStr
    customer_name: str = Field(min_length=2, max_length=160)
    customer_phone: str = Field(min_length=6, max_length=40)
    shipping_address: ShippingAddressIn
    items: List[CheckoutItemIn] = Field(min_length=1)
    promo_code: Optional[str] = None
    notes: Optional[str] = None


class OrderItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    product_id: Optional[int] = None
    variant_id: Optional[int] = None
    product_name: str
    variant_name: Optional[str] = None
    sku: str
    unit_price: Decimal
    quantity: int
    line_total: Decimal
    image_url: Optional[str] = None


class PaymentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    provider: str
    txnid: str
    mihpayid: Optional[str] = None
    amount: Decimal
    status: str
    payu_mode: str
    hash_verified: bool
    created_at: datetime


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    order_number: str
    user_id: Optional[int] = None
    customer_email: EmailStr
    customer_name: str
    customer_phone: str
    shipping_address: dict[str, Any]
    subtotal: Decimal
    discount_amount: Decimal
    shipping_amount: Decimal
    tax_amount: Decimal
    total_amount: Decimal
    currency: str
    status: str
    payment_status: str
    payment_method: str
    notes: Optional[str] = None
    items: List[OrderItemOut] = Field(default_factory=list)
    payments: List[PaymentOut] = Field(default_factory=list)
    created_at: datetime


class PayUCheckoutPayload(BaseModel):
    order: OrderOut
    mode: str
    action_url: str
    params: dict[str, str]


class OrderStatusUpdate(BaseModel):
    status: str = Field(pattern="^(pending|paid|processing|shipped|delivered|cancelled)$")


# ---------- Engagement ----------
class NewsletterIn(BaseModel):
    email: EmailStr


class ContactIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=160)
    email: EmailStr
    phone: Optional[str] = None
    topic: str = Field(min_length=2, max_length=120)
    message: str = Field(min_length=5, max_length=3000)


class ContactOut(ContactIn):
    model_config = ConfigDict(from_attributes=True)
    id: int
    status: str
    created_at: datetime
