export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  display_order: number;
  is_active: boolean;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  name: string;
  shade_hex?: string | null;
  sku: string;
  price_delta: string | number;
  stock: number;
  is_active: boolean;
}

export interface Product {
  id: number;
  category_id: number;
  category?: Category | null;
  name: string;
  slug: string;
  subtitle?: string | null;
  description: string;
  price: string | number;
  compare_at_price?: string | number | null;
  sku: string;
  stock: number;
  is_published: boolean;
  is_featured: boolean;
  badge?: string | null;
  rating: string | number;
  review_count: number;
  images: string[];
  ingredients?: string | null;
  usage_ritual?: string | null;
  skin_type?: string | null;
  finish?: string | null;
  volume?: string | null;
  variants: ProductVariant[];
  created_at: string;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  phone?: string | null;
  role: "customer" | "admin" | string;
  is_active: boolean;
  created_at: string;
}

export interface Address {
  id: number;
  user_id: number;
  label: string;
  recipient_name: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean;
  created_at: string;
}

export interface OrderItem {
  id: number;
  product_id?: number | null;
  variant_id?: number | null;
  product_name: string;
  variant_name?: string | null;
  sku: string;
  unit_price: string | number;
  quantity: number;
  line_total: string | number;
  image_url?: string | null;
}

export interface Payment {
  id: number;
  provider: string;
  txnid: string;
  mihpayid?: string | null;
  amount: string | number;
  status: string;
  payu_mode: string;
  hash_verified: boolean;
  created_at: string;
}

export interface Order {
  id: number;
  order_number: string;
  user_id?: number | null;
  customer_email: string;
  customer_name: string;
  customer_phone: string;
  shipping_address: Record<string, string>;
  subtotal: string | number;
  discount_amount: string | number;
  shipping_amount: string | number;
  tax_amount: string | number;
  total_amount: string | number;
  currency: string;
  status: string;
  payment_status: string;
  payment_method: string;
  notes?: string | null;
  items: OrderItem[];
  payments: Payment[];
  created_at: string;
}

export interface CartItem {
  key: string;
  product_id: number;
  slug: string;
  name: string;
  variant_id?: number | null;
  variant_name?: string | null;
  shade_hex?: string | null;
  unit_price: number;
  quantity: number;
  image_url: string;
  max_stock: number;
}
