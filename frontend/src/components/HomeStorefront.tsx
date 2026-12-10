"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Droplets, ShieldCheck, Sparkles, Star } from "lucide-react";
import { useDemo } from "@/context/DemoContext";
import { apiFetch } from "@/lib/api";
import type { Category, Product } from "@/types";
import ProductCard from "@/components/ProductCard";

const RITUAL_STEPS = [
  {
    step: "01",
    title: "Prep & Prime",
    description:
      "Cleanse and hydrate, then mist Luminous Glow Setting Spray & Primer to create a supple, gripping long-wear canvas.",
  },
  {
    step: "02",
    title: "Blend to Perfection",
    description:
      "Apply 1–2 pumps of Radiant Silk Liquid Foundation with a damp sponge or kabuki brush, sweeping outward from the center.",
  },
  {
    step: "03",
    title: "Set & Glow",
    description:
      "Seal your complexion with a feather-light mist and finish with Velvet Matte Lip Gloss for an all-day Parisian radiance.",
  },
];

const TESTIMONIALS = [
  {
    initials: "AR",
    name: "Amelia Ross",
    location: "Verified Buyer · New York",
    quote:
      "The most weightless foundation I have ever worn. My shade matched on the first try and lasts through my entire workday without creasing.",
  },
  {
    initials: "PN",
    name: "Priya Nair",
    location: "Verified Buyer · Mumbai",
    quote:
      "Phanoré genuinely feels like skincare and couture makeup in one. My skin looks hydrated and luminous, never cakey. Worth every rupee.",
  },
  {
    initials: "SL",
    name: "Sophie Laurent",
    location: "Verified Buyer · Paris",
    quote:
      "The Shade Concierge team helped me find my exact undertone online. Courier delivery was prompt and the coffret feels genuinely sculptural.",
  },
];

export default function HomeStorefront() {
  const { setDemoId } = useDemo();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setDemoId("lux1");
    let active = true;
    Promise.all([
      apiFetch<Product[]>("/api/v1/products?featured=true", {}, null, "lux1"),
      apiFetch<Category[]>("/api/v1/categories", {}, null, "lux1"),
    ])
      .then(([prods, cats]) => {
        if (!active) return;
        setProducts(prods);
        setCategories(cats);
      })
      .catch(() => {
        // graceful fallback handled by empty state
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-[#FDFBF7]">
      {/* 1. Classic Editorial Hero */}
      <section className="relative overflow-hidden border-b border-[#EAE0D5]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-7">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#3B050E]/6 border border-[#D4AF37]/40 text-[11px] font-semibold tracking-[0.25em] uppercase text-[#3B050E]">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              New Luxury Collection
            </div>

            <h1 className="font-editorial text-5xl sm:text-6xl lg:text-7xl font-medium text-[#2D0A10] leading-[1.03] tracking-tight">
              Rise Into <br />
              <span className="italic text-[#3B050E]">Timeless</span> Beauty
            </h1>

            <p className="text-base sm:text-lg text-[#6B5345] leading-relaxed max-w-xl">
              Discover Phanoré Paris — crafted for weightless micro-coverage, luminous finish, and effortless wear. Our botanical mineral formulas blend seamlessly across every skin tone, delivering radiant confidence from dawn until night.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-[0.22em] hover:bg-[#5C1824] transition-all shadow-lg shadow-[#3B050E]/20"
              >
                Discover Collection
                <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
              </Link>
              <Link
                href="#ritual"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-full border border-[#3B050E]/25 bg-white text-[#2D0A10] text-xs font-semibold uppercase tracking-[0.2em] hover:border-[#D4AF37] transition-colors"
              >
                The Phanore Ritual
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-[#EAE0D5]">
              {[
                { label: "30+ Shades", sub: "Inclusive Undertones" },
                { label: "99% Match", sub: "Client Satisfaction" },
                { label: "24H Wear", sub: "Clinically Tested" },
                { label: "30-Day", sub: "Shade Guarantee" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-editorial text-2xl font-semibold text-[#3B050E]">{stat.label}</p>
                  <p className="text-[11px] uppercase tracking-wider text-[#6B5345]">{stat.sub}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Hero Visual */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-[2rem] overflow-hidden border border-[#D4AF37]/40 shadow-2xl shadow-[#3B050E]/15 bg-[#F7F1E9] aspect-[4/3] lg:aspect-[16/13]">
              <img
                src="/images/hero-atelier.jpg"
                alt="Phanore Paris Atelier Luxury Foundation Collection"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2D0A10]/45 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 bg-white/92 backdrop-blur-md rounded-2xl p-4 border border-[#EAE0D5]">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#6B5345]">
                    Signature Formula
                  </p>
                  <p className="font-editorial text-xl font-semibold text-[#2D0A10]">
                    Radiant Silk Liquid Foundation
                  </p>
                </div>
                <Link
                  href="/products/radiant-silk-liquid-foundation"
                  className="shrink-0 px-4 py-2 rounded-full bg-[#3B050E] text-[#FDFBF7] text-[11px] font-semibold uppercase tracking-widest hover:bg-[#5C1824]"
                >
                  View Shade Edit
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Promotional Editorial Banners */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="relative rounded-3xl overflow-hidden bg-[#3B050E] text-[#FDFBF7] p-8 sm:p-10 flex flex-col justify-between min-h-[260px] border border-[#D4AF37]/30">
            <div className="space-y-2 max-w-md">
              <span className="inline-block px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#D4AF37] text-[10px] font-semibold uppercase tracking-[0.22em]">
                Use Code SILK25 · 25% Privilege
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium">
                Flawless Silk Finish Deals
              </h2>
              <p className="text-sm text-[#FDFBF7]/75">
                Crafted for weightless coverage and an authentic, radiant complexional glow.
              </p>
            </div>
            <div className="pt-6">
              <Link
                href="/shop?category=face-complexion"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37] hover:underline"
              >
                Shop Complexion <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="relative rounded-3xl overflow-hidden bg-[#F7F1E9] text-[#2D0A10] p-8 sm:p-10 flex flex-col justify-between min-h-[260px] border border-[#D4AF37]/40">
            <div className="space-y-2 max-w-md">
              <span className="inline-block px-3 py-1 rounded-full bg-[#3B050E]/10 text-[#3B050E] text-[10px] font-semibold uppercase tracking-[0.22em]">
                Use Code VELVET20 · 20% Privilege
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium">
                Save Big on Velvet Glow Sets
              </h2>
              <p className="text-sm text-[#6B5345]">
                Indulge in curated Parisian coffrets formulated for long-lasting perfection.
              </p>
            </div>
            <div className="pt-6">
              <Link
                href="/shop?category=luxury-sets"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#3B050E] hover:underline"
              >
                Explore Coffrets <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Category Pills */}
      {categories.length > 0 && (
        <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-6">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/shop"
              className="px-5 py-2.5 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-[0.18em]"
            >
              All Formulations
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="px-5 py-2.5 rounded-full bg-white border border-[#EAE0D5] text-[#2D0A10] text-xs font-medium uppercase tracking-[0.16em] hover:border-[#D4AF37] transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 4. Fresh From Our Lab — Featured Products */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6B5345]">
              Fresh From Our Lab
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-medium text-[#2D0A10] mt-1">
              The Curated Collection
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#3B050E] hover:text-[#5C1824]"
          >
            View Complete Boutique <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-[460px] rounded-3xl bg-[#F7F1E9] animate-pulse border border-[#EAE0D5]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 5. The Phanore Ritual */}
      <section id="ritual" className="bg-[#F7F1E9] border-y border-[#EAE0D5] py-20">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#3B050E]">
              Application Guide
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-medium text-[#2D0A10]">
              The Phanore Ritual
            </h2>
            <p className="text-sm sm:text-base text-[#6B5345]">
              Three deliberate steps to a luminous, breathable second-skin finish every single day.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {RITUAL_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-3xl p-8 border border-[#EAE0D5] space-y-4 shadow-sm"
              >
                <span className="inline-block font-editorial text-4xl italic text-[#D4AF37]">
                  Step {item.step}
                </span>
                <h3 className="font-editorial text-2xl font-semibold text-[#2D0A10]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#6B5345] leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. The Phanore Secret */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-[#3B050E] text-[#FDFBF7] rounded-[2.25rem] p-8 sm:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center border border-[#D4AF37]/35">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D4AF37]">
              Crafted For Radiant Complexions
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-medium leading-tight">
              The Phanore Secret: <br />
              <span className="italic text-[#D4AF37]">Science Meets Timeless Luxury</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[#D4AF37]">
                  <Sparkles className="w-4 h-4" />
                  <h3 className="font-editorial text-xl font-semibold text-[#FDFBF7]">
                    Flawless Micro-Coverage
                  </h3>
                </div>
                <p className="text-sm text-[#FDFBF7]/75 leading-relaxed">
                  Light-diffusing mineral pigments blur pores and redness while preserving natural skin texture for up to 24 hours.
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[#D4AF37]">
                  <Droplets className="w-4 h-4" />
                  <h3 className="font-editorial text-xl font-semibold text-[#FDFBF7]">
                    Hydrating Elixir Base
                  </h3>
                </div>
                <p className="text-sm text-[#FDFBF7]/75 leading-relaxed">
                  Infused with Rosa Damascena floral water, niacinamide, and hyaluronic acid so skin stays visibly plump.
                </p>
              </div>
            </div>
            <div className="pt-2 flex flex-wrap gap-4">
              <Link
                href="/about"
                className="px-7 py-3.5 rounded-full bg-[#D4AF37] text-[#2D0A10] text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#e5c352] transition-colors"
              >
                Explore Formulations
              </Link>
              <Link
                href="/contact"
                className="px-7 py-3.5 rounded-full border border-[#FDFBF7]/30 text-[#FDFBF7] text-xs font-semibold uppercase tracking-[0.2em] hover:border-[#D4AF37]"
              >
                Shade Concierge
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#2D0A10] rounded-3xl p-7 border border-[#D4AF37]/25 space-y-5">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-[#D4AF37]" />
              <p className="font-editorial text-2xl text-[#FDFBF7]">30-Day Shade Guarantee</p>
            </div>
            <p className="text-sm text-[#FDFBF7]/75 leading-relaxed">
              Every Phanoré Paris order includes complimentary concierge shade verification and free 30-day shade exchanges.
            </p>
            <ul className="space-y-2.5 text-xs text-[#FDFBF7]/85">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" /> Dermatologist &amp; Ophthalmologist Tested
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" /> 100% Cruelty-Free &amp; Paraben-Free
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" /> Secured by PayU Encrypted Checkout
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 7. Community Reviews */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="text-center max-w-xl mx-auto mb-12 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6B5345]">
            Loved Worldwide
          </p>
          <h2 className="font-editorial text-4xl font-medium text-[#2D0A10]">
            What Our Community Says
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="bg-white rounded-3xl p-7 border border-[#EAE0D5] flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex gap-1 text-[#D4AF37]">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-4 h-4 fill-[#D4AF37]" />
                  ))}
                </div>
                <p className="font-editorial text-xl italic text-[#2D0A10] leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-[#EAE0D5]">
                <span className="w-10 h-10 rounded-full bg-[#3B050E] text-[#D4AF37] font-semibold text-xs flex items-center justify-center">
                  {t.initials}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#2D0A10]">{t.name}</p>
                  <p className="text-xs text-[#6B5345]">{t.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
