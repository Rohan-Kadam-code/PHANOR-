"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, HeartHandshake, Leaf, ShieldCheck, Sparkles, Sun } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useDemo } from "@/context/DemoContext";
import { apiFetch } from "@/lib/api";
import { formatINR } from "@/lib/format";
import type { Category, Product } from "@/types";
import ProductCard from "@/components/ProductCard";

const LIFE_CHAPTERS = [
  {
    id: "20s",
    badge: "20s · Barrier & Glass Glow",
    title: "Fresh, Breathable & Breakouts-Safe",
    routine:
      "Lightweight 5-ceramide hydration and plant-derived bakuchiol give dewy skin bounce without heavy silicones or pore congestion.",
    productSlug: "whipped-shea-hibiscus-balm",
    highlight: "2-in-1 Cheek & Lip Dew in 10 Seconds",
  },
  {
    id: "30s40s",
    badge: "30s–40s · Radiance & Bounce",
    title: "Zero-Crease Luminosity All Workday",
    routine:
      "Niacinamide and mineral pigments smooth uneven tone while a cooling ceramic eye cream erases tired mornings.",
    productSlug: "second-skin-ceramide-serum-tint",
    highlight: "Settles Into Skin, Never Into Fine Lines",
  },
  {
    id: "50plus",
    badge: "50s+ · Firmness & Deep Comfort",
    title: "Gentle Phyto-Retinol Without Irritation",
    routine:
      "Cold-pressed rosehip seed oil and 1% bakuchiol visibly soften expression lines while cushioning dry, mature skin barriers.",
    productSlug: "phyto-retinol-rosehip-glow-drops",
    highlight: "Dermatologist Validated For Sensitive Skin",
  },
];

const HERO_PORTRAITS = [
  {
    src: "/images/demos/bot-model-timeless.jpg",
    caption: "Elena, 52 · Wearing Phyto-Retinol Glow Drops",
  },
  {
    src: "/images/demos/pop-model-coral.jpg",
    caption: "Ananya, 24 · Wearing Ceramide Tint + Hibiscus Balm",
  },
];

export default function BotanicaStorefront() {
  const { setDemoId } = useDemo();
  const { addItem } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [portraitIdx, setPortraitIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setDemoId("heritage1");
    let active = true;
    Promise.all([
      apiFetch<Product[]>("/api/v1/products?featured=true", {}, null, "heritage1"),
      apiFetch<Category[]>("/api/v1/categories", {}, null, "heritage1"),
    ])
      .then(([prods, cats]) => {
        if (!active) return;
        setProducts(prods);
        setCategories(cats);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [setDemoId]);

  const activeChapter = LIFE_CHAPTERS[chapterIdx];
  const recommendedProduct =
    products.find((p) => p.slug === activeChapter.productSlug) || products[0];

  return (
    <div className="bg-[#FBF9F4] text-[#19241E]">
      {/* 1. Warm Cross-Generational Hero — High Readability + Clean Modern Bento */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center border-b border-[#E2DDD2]">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1E3A2F]/10 border border-[#1E3A2F]/25 text-xs font-bold uppercase tracking-[0.18em] text-[#1E3A2F]">
            <Leaf className="w-4 h-4 text-[#B85D3B]" />
            Phanoré Botanica · Ages 20 to 70+
          </div>

          <h1 className="font-editorial text-5xl sm:text-6xl lg:text-[4.25rem] font-semibold text-[#19241E] leading-[1.04]">
            Clean Rituals For{" "}
            <span className="italic text-[#1E3A2F]">Every Chapter.</span>
          </h1>

          <p className="text-base sm:text-lg text-[#4B5850] leading-relaxed max-w-xl">
            Designed to bridge generations—gentle plant-retinol bakuchiol, 5-ceramide skin tints, and cooling peptide creams that feel comforting, look natural, and stay effortless to read and apply.
          </p>

          {/* Accessible Clear CTAs */}
          <div className="flex flex-wrap gap-4 pt-1">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#1E3A2F] text-[#FBF9F4] text-sm font-semibold tracking-wide hover:bg-[#162C23] transition-colors shadow-md"
            >
              Shop Clean Essentials <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#chapters"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-full border-2 border-[#1E3A2F]/30 bg-white text-[#19241E] text-sm font-semibold hover:border-[#1E3A2F] transition-colors"
            >
              Find Your Skin Chapter
            </a>
          </div>

          {/* High-Contrast Trust Strip */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#E2DDD2]">
            {[
              { title: "Zero Harsh Retinol", sub: "1% Plant Bakuchiol" },
              { title: "Crease-Free", sub: "5-Ceramide Cushion" },
              { title: "Refillable Glass", sub: "Dermatologist Tested" },
            ].map((item) => (
              <div key={item.title}>
                <p className="text-sm font-bold text-[#1E3A2F]">{item.title}</p>
                <p className="text-xs text-[#5A685F] mt-0.5">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Dual-Generation Portrait Switcher */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative rounded-[2rem] overflow-hidden border border-[#E2DDD2] bg-white shadow-xl aspect-[4/4]">
            <img
              src={HERO_PORTRAITS[portraitIdx].src}
              alt={HERO_PORTRAITS[portraitIdx].caption}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 left-4 right-4 bg-[#FBF9F4]/95 backdrop-blur-sm rounded-2xl p-4 border border-[#E2DDD2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[#19241E]">
                {HERO_PORTRAITS[portraitIdx].caption}
              </p>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPortraitIdx(0)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                    portraitIdx === 0
                      ? "bg-[#1E3A2F] text-white"
                      : "bg-white border border-[#1E3A2F]/25 text-[#19241E]"
                  }`}
                >
                  Timeless (50s+)
                </button>
                <button
                  type="button"
                  onClick={() => setPortraitIdx(1)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                    portraitIdx === 1
                      ? "bg-[#1E3A2F] text-white"
                      : "bg-white border border-[#1E3A2F]/25 text-[#19241E]"
                  }`}
                >
                  New Gen (20s)
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive "Find Your Chapter" Generational Recommender */}
      <section id="chapters" className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-[2rem] border border-[#E2DDD2] p-7 sm:p-12 shadow-sm space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#B85D3B]">
                Personalized For Every Age
              </p>
              <h2 className="font-editorial text-4xl font-semibold text-[#19241E] mt-1">
                Choose Your Skin Chapter
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {LIFE_CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setChapterIdx(idx)}
                  className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                    chapterIdx === idx
                      ? "bg-[#1E3A2F] text-[#FBF9F4]"
                      : "bg-[#F4F1EA] text-[#19241E] hover:bg-[#E7E2D6]"
                  }`}
                >
                  {ch.badge}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#FBF9F4] rounded-3xl p-6 sm:p-8 border border-[#E2DDD2]">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#B85D3B]">
                <Sparkles className="w-4 h-4" /> {activeChapter.highlight}
              </span>
              <h3 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#19241E]">
                {activeChapter.title}
              </h3>
              <p className="text-base text-[#4B5850] leading-relaxed">{activeChapter.routine}</p>
            </div>

            {recommendedProduct && (
              <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-[#E2DDD2] flex flex-col sm:flex-row lg:flex-col gap-4 justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1E3A2F]">
                    Recommended Hero
                  </p>
                  <p className="font-editorial text-2xl font-semibold text-[#19241E] mt-0.5">
                    {recommendedProduct.name}
                  </p>
                  <p className="text-sm text-[#5A685F] mt-1">{recommendedProduct.subtitle}</p>
                </div>
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E2DDD2]">
                  <span className="text-xl font-bold text-[#1E3A2F]">
                    {formatINR(recommendedProduct.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      addItem(recommendedProduct, recommendedProduct.variants?.[0], 1)
                    }
                    className="px-6 py-2.5 rounded-full bg-[#B85D3B] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9C4A2B] cursor-pointer"
                  >
                    Add To Bag
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. Category Filter Pills & Product Catalogue */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#B85D3B]">
              Clean Clinicals · Refillable Glass
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#19241E] mt-1">
              The Apothecary Edit
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="px-4 py-2 rounded-full bg-white border border-[#E2DDD2] text-xs font-semibold text-[#1E3A2F] hover:border-[#1E3A2F]"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-[460px] rounded-3xl bg-[#F4F1EA] animate-pulse" />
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

      {/* 4. Plain-English Ingredient Clarity + Shared Reviews */}
      <section className="bg-[#1E3A2F] text-[#FBF9F4] py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Sun,
                title: "1% Plant Bakuchiol",
                text: "All the firming and glow benefits of classic retinol with zero redness, flaking, or sun sensitivity.",
              },
              {
                icon: ShieldCheck,
                title: "5-Ceramide Moisture Mesh",
                text: "Rebuilds dry skin barriers for mature skin while calming post-blemish stress for younger skin.",
              },
              {
                icon: HeartHandshake,
                title: "Shared Across Generations",
                text: "Large-print labels, refillable bottles, and gentle fragrance-free formulas made for both mother and daughter.",
              },
            ].map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="bg-[#162C23] border border-[#FBF9F4]/15 rounded-3xl p-7 space-y-3"
                >
                  <Icon className="w-6 h-6 text-[#D8C3A5]" />
                  <h3 className="font-editorial text-2xl font-semibold">{pillar.title}</h3>
                  <p className="text-sm text-[#FBF9F4]/80 leading-relaxed">{pillar.text}</p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                quote:
                  "My 23-year-old daughter introduced me to the Ceramide Tint, and now we both keep the Bakuchiol Drops on our vanities. Zero creasing and so gentle on my sensitive skin.",
                author: "Meera Kapoor, 57 · Architect, Mumbai",
              },
              {
                quote:
                  "Finally a clean beauty brand that feels chic and aesthetic without irritating my barrier. The Hibiscus Balm gives the prettiest sunlit flush in five seconds.",
                author: "Riya Verma, 23 · Product Designer, Bengaluru",
              },
            ].map((rev) => (
              <div
                key={rev.author}
                className="bg-[#FBF9F4] text-[#19241E] rounded-3xl p-7 space-y-3"
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1E3A2F]">
                  <CheckCircle2 className="w-4 h-4 text-[#B85D3B]" /> Verified All-Gen Review
                </div>
                <p className="font-editorial text-2xl italic leading-relaxed">&ldquo;{rev.quote}&rdquo;</p>
                <p className="text-xs font-bold text-[#5A685F]">{rev.author}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
