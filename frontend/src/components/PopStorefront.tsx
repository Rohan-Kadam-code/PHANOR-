"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Flame, Plus, Sparkles, Zap } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useDemo } from "@/context/DemoContext";
import { apiFetch } from "@/lib/api";
import { formatINR } from "@/lib/format";
import type { Category, Product } from "@/types";
import ProductCard from "@/components/ProductCard";

const LOOKBOOK_MODELS = [
  {
    id: "cobalt",
    modelName: "Nadia · Paris Studio",
    lookTitle: "Electric Wing & Glass Skin",
    badge: "LOOK 01",
    image: "/images/demos/pop-model-cobalt.jpg",
    accent: "#1D39FF",
    pillBg: "#E8FF3B",
    productSlug: "hyper-pop-graphic-chrome-liner",
    shadeNote: "Wearing Cobalt Voltage Liner",
  },
  {
    id: "coral",
    modelName: "Mila · Tokyo Studio",
    lookTitle: "Cloud Jelly Flush & Glass Skin",
    badge: "LOOK 02",
    image: "/images/demos/pop-model-coral.jpg",
    accent: "#FF3B5C",
    pillBg: "#FFFDF5",
    productSlug: "pixel-blur-cloud-jelly-blush",
    shadeNote: "Wearing Hyper Coral Blush",
  },
  {
    id: "yuzu",
    modelName: "Zoe · Seoul Studio",
    lookTitle: "Yuzu Vinyl Lip Glaze",
    badge: "LOOK 03",
    image: "/images/demos/pop-model-yuzu.jpg",
    accent: "#E8FF3B",
    pillBg: "#FF3B5C",
    productSlug: "electric-yuzu-peptide-lip-glaze",
    shadeNote: "Wearing Cherry Soda Glaze",
  },
];

export default function PopStorefront() {
  const { setDemoId } = useDemo();
  const { addItem } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeLookIdx, setActiveLookIdx] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setDemoId("pop1");
    let active = true;
    Promise.all([
      apiFetch<Product[]>("/api/v1/products?featured=true", {}, null, "pop1"),
      apiFetch<Category[]>("/api/v1/categories", {}, null, "pop1"),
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

  const activeLook = LOOKBOOK_MODELS[activeLookIdx];
  const heroMatchedProduct =
    products.find((p) => p.slug === activeLook.productSlug) || products[0];

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -14;
    setTilt({ x, y });
  };

  return (
    <div className="bg-[#FFFDF5] text-[#111111] overflow-x-hidden">
      {/* 1. Continuous High-Voltage Pop Ticker */}
      <div className="bg-[#E8FF3B] border-b-2 border-[#111111] py-2.5 overflow-hidden">
        <div className="animate-marquee gap-8 text-xs font-black uppercase tracking-[0.22em]">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="inline-flex items-center gap-3">
              <Zap className="w-3.5 h-3.5 fill-[#FF3B5C] text-[#111111]" />
              COLOR WITHOUT APOLOGY
              <span className="px-2 py-0.5 bg-[#111111] text-[#E8FF3B] rounded-full text-[10px]">
                POP20 FOR 20% OFF
              </span>
              CHROME INK · YUZU GLAZE · JELLY BLUSH
            </span>
          ))}
        </div>
      </div>

      {/* 2. Pure 3D Pop Model Interactive Hero (Zero LUX1 Layout Crossover) */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1D39FF] text-[#E8FF3B] border-2 border-[#111111] shadow-[4px_4px_0_#111111] text-xs font-black uppercase tracking-[0.18em]">
            <Flame className="w-4 h-4" />
            DROP 01 · ELECTRIC PARIS
          </div>

          <h1 className="text-5xl sm:text-7xl font-black tracking-tight leading-[0.94] uppercase">
            Bold Color. <br />
            <span className="inline-block bg-[#FF3B5C] text-white px-4 py-1 border-2 border-[#111111] shadow-[6px_6px_0_#111111] rotate-1">
              Zero Rules.
            </span>
          </h1>

          <p className="text-base sm:text-lg font-medium text-[#2A2A2A] max-w-lg leading-relaxed">
            High-voltage jelly blushes, liquid chrome liners, and vinyl peptide glazes designed to pop on camera and wear weightlessly all day.
          </p>

          {/* Interactive Look Switcher Pills */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#1D39FF]">
              Explore The Looks:
            </p>
            <div className="flex flex-wrap gap-2.5">
              {LOOKBOOK_MODELS.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveLookIdx(idx)}
                  className={`px-4 py-2 rounded-full border-2 border-[#111111] text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                    activeLookIdx === idx
                      ? "bg-[#111111] text-[#E8FF3B] shadow-[3px_3px_0_#FF3B5C]"
                      : "bg-white text-[#111111] hover:bg-[#E8FF3B]"
                  }`}
                >
                  {m.id === "cobalt" ? "01 Cobalt Wing" : m.id === "coral" ? "02 Hyper Coral" : "03 Yuzu Glaze"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#FF3B5C] text-white font-black text-xs uppercase tracking-[0.2em] border-2 border-[#111111] shadow-[5px_5px_0_#111111] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[8px_8px_0_#111111] transition-all"
            >
              Shop All Drops <ArrowUpRight className="w-4 h-4" />
            </Link>
            {heroMatchedProduct && (
              <button
                type="button"
                onClick={() =>
                  addItem(heroMatchedProduct, heroMatchedProduct.variants?.[0], 1)
                }
                className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-[#E8FF3B] text-[#111111] font-black text-xs uppercase tracking-[0.18em] border-2 border-[#111111] shadow-[5px_5px_0_#111111] hover:bg-[#d8f120] transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Shop Her Look
              </button>
            )}
          </div>
        </div>

        {/* Interactive 3D Tilt Model Stage */}
        <div
          className="lg:col-span-6 flex justify-center"
          onMouseMove={handleStageMove}
          onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        >
          <div
            className="relative w-full max-w-md rounded-[2.25rem] border-3 border-[#111111] p-4 shadow-[10px_10px_0_#111111] transition-transform duration-200 ease-out"
            style={{
              backgroundColor: activeLook.accent,
              transform: `perspective(950px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
            }}
          >
            <span className="absolute -top-4 left-6 px-4 py-1.5 rounded-full bg-[#E8FF3B] text-[#111111] text-[11px] font-black uppercase border-2 border-[#111111] shadow-[3px_3px_0_#111111] z-20">
              {activeLook.badge}
            </span>

            <div className="rounded-[1.6rem] overflow-hidden border-2 border-[#111111] bg-[#FFFDF5] aspect-[3/4]">
              <img
                key={activeLook.id}
                src={activeLook.image}
                alt={activeLook.lookTitle}
                className="w-full h-full object-cover animate-kinetic-rise"
              />
            </div>

            <div className="mt-4 bg-white border-2 border-[#111111] rounded-2xl p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-[#1D39FF]">
                  {activeLook.modelName}
                </p>
                <p className="font-black text-base">{activeLook.shadeNote}</p>
              </div>
              {heroMatchedProduct && (
                <button
                  type="button"
                  onClick={() =>
                    addItem(heroMatchedProduct, heroMatchedProduct.variants?.[0], 1)
                  }
                  className="shrink-0 px-4 py-2 rounded-full bg-[#111111] text-[#E8FF3B] text-xs font-black uppercase cursor-pointer hover:bg-[#FF3B5C] hover:text-white transition-colors"
                >
                  + {formatINR(heroMatchedProduct.price)}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Faces of POP! — 3D Model Lookbook Trio */}
      <section className="bg-[#1D39FF] border-y-3 border-[#111111] py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4 text-white">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#E8FF3B] text-[#111111] border-2 border-[#111111] text-[10px] font-black uppercase tracking-widest mb-2">
                CAMPAIGN LOOKBOOK
              </span>
              <h2 className="text-4xl sm:text-5xl font-black uppercase tracking-tight">
                Faces of Phanoré
              </h2>
            </div>
            <p className="text-sm font-semibold text-white/85 max-w-sm">
              Tap any look to add the exact signature pigment straight into your bag.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {LOOKBOOK_MODELS.map((m) => {
              const prod = products.find((p) => p.slug === m.productSlug) || products[0];
              return (
                <div
                  key={m.id}
                  className="pop-card rounded-[2rem] overflow-hidden flex flex-col bg-[#FFFDF5]"
                >
                  <div className="relative aspect-[3/4] overflow-hidden border-b-2 border-[#111111]">
                    <img
                      src={m.image}
                      alt={m.lookTitle}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#111111] text-[#E8FF3B] text-[10px] font-black uppercase">
                      {m.badge}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-wider text-[#FF3B5C]">
                        {m.modelName}
                      </p>
                      <h3 className="text-2xl font-black uppercase tracking-tight mt-0.5">
                        {m.lookTitle}
                      </h3>
                      <p className="text-xs font-semibold text-[#444] mt-1">{m.shadeNote}</p>
                    </div>
                    {prod && (
                      <button
                        type="button"
                        onClick={() => addItem(prod, prod.variants?.[0], 1)}
                        className="w-full py-3 rounded-full bg-[#E8FF3B] text-[#111111] border-2 border-[#111111] shadow-[3px_3px_0_#111111] text-xs font-black uppercase tracking-wider hover:bg-[#FF3B5C] hover:text-white transition-colors cursor-pointer"
                      >
                        Add Her Shade — {formatINR(prod.price)}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Category Stickers & Bento Product Drops */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#FF3B5C]">
              DROP 01 CATALOG
            </p>
            <h2 className="text-4xl sm:text-5xl font-black uppercase tracking-tight">
              The Dopamine Lineup
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat, idx) => {
              const colors = ["#FF3B5C", "#E8FF3B", "#1D39FF", "#A3E635", "#FF7A2F"];
              const bg = colors[idx % colors.length];
              const dark = bg === "#E8FF3B" || bg === "#A3E635";
              return (
                <Link
                  key={cat.id}
                  href={`/shop?category=${cat.slug}`}
                  className="px-4 py-2 rounded-full border-2 border-[#111111] shadow-[3px_3px_0_#111111] text-[11px] font-black uppercase tracking-wider"
                  style={{ backgroundColor: bg, color: dark ? "#111111" : "#FFFFFF" }}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[440px] rounded-3xl bg-[#E8FF3B]/30 animate-pulse border-2 border-[#111111]"
              />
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

      {/* 5. Bold Pop Offer Banner */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-[#FF3B5C] text-white border-3 border-[#111111] rounded-[2rem] p-8 sm:p-12 shadow-[8px_8px_0_#111111] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8FF3B] text-[#111111] border-2 border-[#111111] text-xs font-black uppercase">
              <Sparkles className="w-3.5 h-3.5" /> INSTANT CHECKOUT PRIVILEGE
            </span>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight">
              Take 20% Off With Code POP20
            </h2>
          </div>
          <Link
            href="/shop"
            className="shrink-0 px-8 py-4 rounded-full bg-[#111111] text-[#E8FF3B] border-2 border-[#FFFDF5] text-xs font-black uppercase tracking-[0.2em] hover:bg-[#1D39FF] hover:text-white transition-colors"
          >
            Build Your Pop Bag →
          </Link>
        </div>
      </section>
    </div>
  );
}
