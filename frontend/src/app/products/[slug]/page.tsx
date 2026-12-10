"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useDemo } from "@/context/DemoContext";
import { apiFetch } from "@/lib/api";
import { formatINR } from "@/lib/format";
import type { Product, ProductVariant } from "@/types";
import ShadeProductVisual, { isModelImage } from "@/components/ShadeProductVisual";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const { addItem } = useCart();
  const { demoId } = useDemo();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"ingredients" | "ritual" | "guarantee">("ingredients");

  useEffect(() => {
    if (!params?.slug) return;
    setLoading(true);
    apiFetch<Product>(`/api/v1/products/${params.slug}`, {}, null, demoId)
      .then((data) => {
        setProduct(data);
        setSelectedVariant(data.variants?.[0] ?? null);
        setActiveImageIdx(0);
        setError(null);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Product not found"))
      .finally(() => setLoading(false));
  }, [params?.slug, demoId]);

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="aspect-[4/5] rounded-3xl bg-[#F7F1E9] animate-pulse" />
        <div className="space-y-4 py-8">
          <div className="h-6 w-40 bg-[#F7F1E9] rounded animate-pulse" />
          <div className="h-12 w-3/4 bg-[#F7F1E9] rounded animate-pulse" />
          <div className="h-32 w-full bg-[#F7F1E9] rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="font-editorial text-4xl text-[#2D0A10]">Formulation Unavailable</h1>
        <p className="text-sm text-[#6B5345]">{error || "We could not locate this product."}</p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-[0.2em]"
        >
          <ArrowLeft className="w-4 h-4" /> Return To Shop
        </Link>
      </div>
    );
  }

  const effectivePrice =
    Number(product.price) + (selectedVariant ? Number(selectedVariant.price_delta) : 0);
  const availableStock = selectedVariant ? selectedVariant.stock : product.stock;
  const images = product.images?.length ? product.images : ["/images/product-foundation.png"];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-[#6B5345] mb-8">
        <Link href="/" className="hover:text-[#3B050E]">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#3B050E]">Shop</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link href={`/shop?category=${product.category.slug}`} className="hover:text-[#3B050E]">
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#2D0A10] font-medium">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Gallery: 3 Product Images + 1 Model Image */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-[4/5] rounded-[2rem] overflow-hidden bg-[#F7F1E9] border border-[#EAE0D5] group">
            <ShadeProductVisual
              src={images[activeImageIdx] || images[0]}
              alt={product.name}
              shadeHex={selectedVariant?.shade_hex}
              shadeName={selectedVariant?.name}
            />
            {product.badge && (
              <span className="absolute top-5 left-5 px-4 py-1.5 rounded-full bg-[#3B050E] text-[#FDFBF7] text-[11px] font-semibold uppercase tracking-[0.2em] z-10">
                {product.badge}
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, i) => (
                <button
                  key={img + i}
                  type="button"
                  onClick={() => setActiveImageIdx(i)}
                  className={`relative aspect-[4/5] rounded-2xl overflow-hidden border-2 cursor-pointer transition-all ${
                    activeImageIdx === i ? "border-[#3B050E] ring-1 ring-[#3B050E]" : "border-[#EAE0D5] opacity-75 hover:opacity-100"
                  }`}
                >
                  <ShadeProductVisual
                    src={img}
                    alt={`${product.name} view ${i + 1}`}
                    shadeHex={selectedVariant?.shade_hex}
                    shadeName={selectedVariant?.name}
                  />
                  <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-semibold uppercase">
                    {isModelImage(img) ? "Model" : `0${i + 1}`}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#6B5345]">
                {product.category?.name || "Phanoré Paris"}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2D0A10]">
                <Star className="w-4 h-4 fill-[#D4AF37] text-[#D4AF37]" />
                {Number(product.rating).toFixed(2)} ({product.review_count} verified reviews)
              </span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#2D0A10] leading-tight">
              {product.name}
            </h1>
            {product.subtitle && (
              <p className="text-sm uppercase tracking-[0.16em] text-[#5C1824] font-medium">
                {product.subtitle}
              </p>
            )}
          </div>

          <div className="flex items-baseline gap-3 pt-1">
            <span className="font-editorial text-4xl font-semibold text-[#3B050E]">
              {formatINR(effectivePrice)}
            </span>
            {product.compare_at_price && Number(product.compare_at_price) > effectivePrice && (
              <span className="text-base text-[#6B5345] line-through">
                {formatINR(product.compare_at_price)}
              </span>
            )}
            <span className="text-xs text-[#6B5345]">Inclusive of all taxes</span>
          </div>

          <p className="text-sm sm:text-base text-[#2D0A10]/85 leading-relaxed">
            {product.description}
          </p>

          {/* Key Specs */}
          <div className="grid grid-cols-3 gap-3 py-4 border-y border-[#EAE0D5] text-xs">
            <div>
              <p className="text-[#6B5345] uppercase tracking-wider text-[10px]">Finish</p>
              <p className="font-semibold text-[#2D0A10] mt-0.5">{product.finish || "Luminous"}</p>
            </div>
            <div>
              <p className="text-[#6B5345] uppercase tracking-wider text-[10px]">Skin Type</p>
              <p className="font-semibold text-[#2D0A10] mt-0.5">{product.skin_type || "All Skin"}</p>
            </div>
            <div>
              <p className="text-[#6B5345] uppercase tracking-wider text-[10px]">Volume</p>
              <p className="font-semibold text-[#2D0A10] mt-0.5">{product.volume || "Standard"}</p>
            </div>
          </div>

          {/* Shades / Variants */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.18em] font-semibold text-[#2D0A10]">
                  Select Shade / Edition
                </span>
                <span className="text-[#6B5345] font-medium">
                  {selectedVariant?.name}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {product.variants.map((v) => {
                  const active = selectedVariant?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariant(v);
                        if (isModelImage(images[activeImageIdx] || "")) {
                          setActiveImageIdx(0);
                        }
                      }}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? "border-[#3B050E] bg-[#3B050E]/5 ring-1 ring-[#3B050E]"
                          : "border-[#EAE0D5] bg-white hover:border-[#D4AF37]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-5 h-5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: v.shade_hex || "#D4AF37" }}
                        />
                        <span className="text-xs font-medium text-[#2D0A10] truncate">
                          {v.name}
                        </span>
                      </div>
                      {active && <Check className="w-3.5 h-3.5 text-[#3B050E] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + Add to Bag */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <div className="inline-flex items-center justify-between sm:justify-center rounded-full border border-[#EAE0D5] bg-white px-4 py-3">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-1 text-[#2D0A10] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-5 text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(availableStock || 1, q + 1))}
                className="p-1 text-[#2D0A10] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={availableStock <= 0}
              onClick={() => addItem(product, selectedVariant, quantity)}
              className="flex-1 py-4 px-8 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-[0.22em] hover:bg-[#5C1824] transition-colors shadow-lg shadow-[#3B050E]/20 cursor-pointer disabled:opacity-50"
            >
              {availableStock > 0
                ? `Add To Couture Bag — ${formatINR(effectivePrice * quantity)}`
                : "Temporarily Out of Stock"}
            </button>
          </div>

          <div className="flex flex-wrap gap-5 text-xs text-[#6B5345] pt-1">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-[#3B050E]" /> Free shipping above ₹2,500
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#3B050E]" /> 30-Day Shade Guarantee
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#D4AF37]" /> {availableStock} in Atelier stock
            </span>
          </div>

          {/* Formulation Tabs */}
          <div className="pt-4">
            <div className="flex gap-2 border-b border-[#EAE0D5]">
              {[
                { id: "ingredients", label: "Ingredients (INCI)" },
                { id: "ritual", label: "Usage & Ritual" },
                { id: "guarantee", label: "Shade Guarantee" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`pb-3 px-3 text-xs font-semibold uppercase tracking-[0.14em] border-b-2 transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? "border-[#3B050E] text-[#3B050E]"
                      : "border-transparent text-[#6B5345] hover:text-[#2D0A10]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="py-5 text-sm text-[#2D0A10]/85 leading-relaxed bg-white/70 rounded-b-2xl px-4 border border-t-0 border-[#EAE0D5]">
              {activeTab === "ingredients" && (
                <p>{product.ingredients || "Dermatologist-tested mineral pigments and botanical hyaluronic complex."}</p>
              )}
              {activeTab === "ritual" && (
                <p>{product.usage_ritual || "Apply evenly from the center of the face outward for a second-skin luminous finish."}</p>
              )}
              {activeTab === "guarantee" && (
                <p>
                  Unsure about your shade? Every Phanoré Paris order is protected by our 30-Day Shade Guarantee. Contact our Shade Concierge at concierge@phanorebeauty.com for a complimentary shade exchange.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
