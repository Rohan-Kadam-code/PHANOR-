"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Star } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useDemo } from "@/context/DemoContext";
import { formatINR } from "@/lib/format";
import type { Product } from "@/types";
import ShadeProductVisual, { isModelImage } from "@/components/ShadeProductVisual";

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { demoId } = useDemo();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const isPop = demoId === "pop1";
  const isKinetic = demoId === "kinetic1";
  const isBotanica = demoId === "heritage1";
  const isFuturistic = demoId === "futuristic1";

  const activeVariant = product.variants?.[selectedVariantIdx] ?? null;
  const effectivePrice =
    Number(product.price) + (activeVariant ? Number(activeVariant.price_delta) : 0);

  const gallery = product.images?.length
    ? product.images
    : ["/images/product-foundation.png"];
  const activeImg = gallery[activeImageIdx] || gallery[0];

  const handleSelectShade = (idx: number) => {
    setSelectedVariantIdx(idx);
    // If currently looking at the model photo, jump back to product photo 1 so shade color change is immediately visible
    if (isModelImage(activeImg)) {
      setActiveImageIdx(0);
    }
  };

  if (isPop) {
    if (isBotanica) {
    if (isFuturistic) {
    return (
      <div className="bg-white rounded-3xl border border-[#141522]/15 overflow-hidden flex flex-col group hover:border-[#FF2E7E] hover:shadow-xl transition-all text-[#141522]">
        <div className="relative aspect-[4/5] bg-[#F5F2FC] overflow-hidden">
          <Link href={`/products/${product.slug}`} className="block w-full h-full">
            <ShadeProductVisual
              src={activeImg}
              alt={product.name}
              shadeHex={activeVariant?.shade_hex}
              shadeName={activeVariant?.name}
            />
          </Link>
          {product.badge && (
            <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#FF2E7E] text-white text-[10px] font-bold uppercase tracking-wider z-10">
              {product.badge}
            </span>
          )}
          <button
            type="button"
            onClick={() => addItem(product, activeVariant, 1)}
            className="absolute bottom-4 right-4 flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1D4ED8] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#FF2E7E] transition-colors cursor-pointer z-10 shadow-md"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>

        {gallery.length > 1 && (
          <div className="px-5 py-2.5 bg-[#FAF8FF] border-b border-[#141522]/10 flex items-center gap-1.5">
            {gallery.map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => setActiveImageIdx(i)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase cursor-pointer ${
                  activeImageIdx === i
                    ? "bg-[#FF2E7E] text-white"
                    : "bg-white border border-[#141522]/15 text-[#4A4E69]"
                }`}
              >
                {isModelImage(img) ? "Model" : `0${i + 1}`}
              </button>
            ))}
          </div>
        )}

        <div className="p-5 flex-1 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[#1D4ED8]">
              <span>{product.category?.name || "NEO-ATELIER"}</span>
              <span className="inline-flex items-center gap-1 text-[#141522]">
                <Star className="w-3 h-3 fill-[#FF2E7E] text-[#FF2E7E]" /> {Number(product.rating).toFixed(1)}
              </span>
            </div>
            <Link href={`/products/${product.slug}`}>
              <h3 className="text-lg font-bold mt-1 group-hover:text-[#FF2E7E]">
                {product.name}
              </h3>
            </Link>
            {product.subtitle && <p className="text-xs text-[#6B708A] mt-0.5">{product.subtitle}</p>}
          </div>

          <div className="pt-3 border-t border-[#141522]/10 flex items-center justify-between">
            <div className="flex gap-1.5">
              {product.variants?.slice(0, 5).map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  title={v.name}
                  onClick={() => handleSelectShade(idx)}
                  className={`w-4 h-4 rounded-full border cursor-pointer ${
                    idx === selectedVariantIdx ? "ring-2 ring-[#FF2E7E] scale-110" : "border-black/20"
                  }`}
                  style={{ backgroundColor: v.shade_hex || "#FF2E7E" }}
                />
              ))}
            </div>
            <span className="text-base font-bold text-[#141522]">{formatINR(effectivePrice)}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
      <div className="bg-white rounded-3xl border border-[#E2DDD2] overflow-hidden flex flex-col group hover:shadow-xl transition-shadow">
        <div className="relative aspect-[4/5] bg-[#F4F1EA] overflow-hidden">
          <Link href={`/products/${product.slug}`} className="block w-full h-full">
            <ShadeProductVisual
              src={activeImg}
              alt={product.name}
              shadeHex={activeVariant?.shade_hex}
              shadeName={activeVariant?.name}
            />
          </Link>
          {product.badge && (
            <span className="absolute top-4 left-4 px-3.5 py-1 rounded-full bg-[#1E3A2F] text-[#FBF9F4] text-[11px] font-bold uppercase tracking-wider z-10">
              {product.badge}
            </span>
          )}
          <button
            type="button"
            onClick={() => addItem(product, activeVariant, 1)}
            className="absolute bottom-4 right-4 flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#B85D3B] text-white text-xs font-bold uppercase tracking-wider shadow-md hover:bg-[#1E3A2F] transition-colors cursor-pointer z-10"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>

        {gallery.length > 1 && (
          <div className="px-5 py-2.5 bg-[#FBF9F4] border-b border-[#E2DDD2] flex items-center gap-1.5">
            {gallery.map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => setActiveImageIdx(i)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase cursor-pointer ${
                  activeImageIdx === i
                    ? "bg-[#1E3A2F] text-white"
                    : "bg-white border border-[#E2DDD2] text-[#4B5850]"
                }`}
              >
                {isModelImage(img) ? "Model" : `View ${i + 1}`}
              </button>
            ))}
          </div>
        )}

        <div className="p-5 flex-1 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#5A685F]">
              <span>{product.category?.name || "Botanica"}</span>
              <span className="inline-flex items-center gap-1 text-[#19241E]">
                <Star className="w-3.5 h-3.5 fill-[#B85D3B] text-[#B85D3B]" />
                {Number(product.rating).toFixed(1)}
              </span>
            </div>
            <Link href={`/products/${product.slug}`}>
              <h3 className="font-editorial text-2xl font-semibold text-[#19241E] group-hover:text-[#1E3A2F]">
                {product.name}
              </h3>
            </Link>
            {product.subtitle && <p className="text-xs text-[#5A685F]">{product.subtitle}</p>}
          </div>

          <div className="pt-3 border-t border-[#E2DDD2] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {product.variants?.slice(0, 5).map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  title={v.name}
                  onClick={() => handleSelectShade(idx)}
                  className={`w-5 h-5 rounded-full border cursor-pointer ${
                    idx === selectedVariantIdx ? "ring-2 ring-[#1E3A2F] ring-offset-1 scale-110" : "border-black/20"
                  }`}
                  style={{ backgroundColor: v.shade_hex || "#D8A76E" }}
                />
              ))}
            </div>
            <span className="text-lg font-bold text-[#1E3A2F]">{formatINR(effectivePrice)}</span>
          </div>
        </div>
      </div>
    );
  }

  if (isFuturistic) {
    return (
      <div className="bg-white rounded-3xl border border-[#141522]/15 overflow-hidden flex flex-col group hover:border-[#FF2E7E] hover:shadow-xl transition-all text-[#141522]">
        <div className="relative aspect-[4/5] bg-[#F5F2FC] overflow-hidden">
          <Link href={`/products/${product.slug}`} className="block w-full h-full">
            <ShadeProductVisual
              src={activeImg}
              alt={product.name}
              shadeHex={activeVariant?.shade_hex}
              shadeName={activeVariant?.name}
            />
          </Link>
          {product.badge && (
            <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#FF2E7E] text-white text-[10px] font-bold uppercase tracking-wider z-10">
              {product.badge}
            </span>
          )}
          <button
            type="button"
            onClick={() => addItem(product, activeVariant, 1)}
            className="absolute bottom-4 right-4 flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1D4ED8] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#FF2E7E] transition-colors cursor-pointer z-10 shadow-md"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>

        {gallery.length > 1 && (
          <div className="px-5 py-2.5 bg-[#FAF8FF] border-b border-[#141522]/10 flex items-center gap-1.5">
            {gallery.map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => setActiveImageIdx(i)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase cursor-pointer ${
                  activeImageIdx === i
                    ? "bg-[#FF2E7E] text-white"
                    : "bg-white border border-[#141522]/15 text-[#4A4E69]"
                }`}
              >
                {isModelImage(img) ? "Model" : `0${i + 1}`}
              </button>
            ))}
          </div>
        )}

        <div className="p-5 flex-1 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[#1D4ED8]">
              <span>{product.category?.name || "NEO-ATELIER"}</span>
              <span className="inline-flex items-center gap-1 text-[#141522]">
                <Star className="w-3 h-3 fill-[#FF2E7E] text-[#FF2E7E]" /> {Number(product.rating).toFixed(1)}
              </span>
            </div>
            <Link href={`/products/${product.slug}`}>
              <h3 className="text-lg font-bold mt-1 group-hover:text-[#FF2E7E]">
                {product.name}
              </h3>
            </Link>
            {product.subtitle && <p className="text-xs text-[#6B708A] mt-0.5">{product.subtitle}</p>}
          </div>

          <div className="pt-3 border-t border-[#141522]/10 flex items-center justify-between">
            <div className="flex gap-1.5">
              {product.variants?.slice(0, 5).map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  title={v.name}
                  onClick={() => handleSelectShade(idx)}
                  className={`w-4 h-4 rounded-full border cursor-pointer ${
                    idx === selectedVariantIdx ? "ring-2 ring-[#FF2E7E] scale-110" : "border-black/20"
                  }`}
                  style={{ backgroundColor: v.shade_hex || "#FF2E7E" }}
                />
              ))}
            </div>
            <span className="text-base font-bold text-[#141522]">{formatINR(effectivePrice)}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
      <div className="pop-card rounded-3xl overflow-hidden flex flex-col group">
        <div className="relative aspect-[4/4] bg-[#FFFDF5] border-b-2 border-[#111111]">
          <Link href={`/products/${product.slug}`} className="block w-full h-full">
            <ShadeProductVisual
              src={activeImg}
              alt={product.name}
              shadeHex={activeVariant?.shade_hex}
              shadeName={activeVariant?.name}
            />
          </Link>
          {product.badge && (
            <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#E8FF3B] border-2 border-[#111111] text-[10px] font-black uppercase text-[#111111] z-10">
              {product.badge}
            </span>
          )}
          <button
            type="button"
            onClick={() => addItem(product, activeVariant, 1)}
            className="absolute bottom-3 right-3 px-4 py-2 rounded-full bg-[#FF3B5C] text-white border-2 border-[#111111] shadow-[3px_3px_0_#111111] text-xs font-black uppercase flex items-center gap-1 cursor-pointer hover:bg-[#1D39FF] z-10"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>

        {/* 3 Product + 1 Model View Switcher */}
        {gallery.length > 1 && (
          <div className="px-4 py-2 bg-[#FFFDF5] border-b border-[#111111]/15 flex items-center gap-1.5">
            {gallery.map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => setActiveImageIdx(i)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border cursor-pointer transition-colors ${
                  activeImageIdx === i
                    ? "bg-[#111111] text-[#E8FF3B] border-[#111111]"
                    : "bg-white text-[#111111] border-[#111111]/25 hover:border-[#111111]"
                }`}
              >
                {isModelImage(img) ? "Model" : `0${i + 1}`}
              </button>
            ))}
          </div>
        )}

        <div className="p-5 flex-1 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between text-[11px] font-black uppercase text-[#1D39FF]">
              <span>{product.category?.name || "POP! Drop"}</span>
              <span className="inline-flex items-center gap-1 text-[#111111]">
                <Star className="w-3.5 h-3.5 fill-[#FF3B5C] text-[#111111]" />
                {Number(product.rating).toFixed(1)}
              </span>
            </div>
            <Link href={`/products/${product.slug}`}>
              <h3 className="text-xl font-black uppercase tracking-tight mt-1 text-[#111111] group-hover:text-[#FF3B5C]">
                {product.name}
              </h3>
            </Link>
            {product.subtitle && <p className="text-xs text-[#444] mt-1">{product.subtitle}</p>}
          </div>

          <div className="pt-3 border-t-2 border-[#111111]/10 flex items-center justify-between">
            <div className="flex gap-1.5">
              {product.variants?.slice(0, 5).map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  title={v.name}
                  onClick={() => handleSelectShade(idx)}
                  className={`w-5 h-5 rounded-full border-2 border-[#111111] cursor-pointer ${
                    idx === selectedVariantIdx ? "scale-125 ring-2 ring-[#FF3B5C]" : ""
                  }`}
                  style={{ backgroundColor: v.shade_hex || "#FF3B5C" }}
                />
              ))}
            </div>
            <span className="text-lg font-black text-[#111111]">{formatINR(effectivePrice)}</span>
          </div>
        </div>
      </div>
    );
  }

  if (isKinetic) {
    if (isBotanica) {
    if (isFuturistic) {
    return (
      <div className="bg-white rounded-3xl border border-[#141522]/15 overflow-hidden flex flex-col group hover:border-[#FF2E7E] hover:shadow-xl transition-all text-[#141522]">
        <div className="relative aspect-[4/5] bg-[#F5F2FC] overflow-hidden">
          <Link href={`/products/${product.slug}`} className="block w-full h-full">
            <ShadeProductVisual
              src={activeImg}
              alt={product.name}
              shadeHex={activeVariant?.shade_hex}
              shadeName={activeVariant?.name}
            />
          </Link>
          {product.badge && (
            <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#FF2E7E] text-white text-[10px] font-bold uppercase tracking-wider z-10">
              {product.badge}
            </span>
          )}
          <button
            type="button"
            onClick={() => addItem(product, activeVariant, 1)}
            className="absolute bottom-4 right-4 flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1D4ED8] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#FF2E7E] transition-colors cursor-pointer z-10 shadow-md"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>

        {gallery.length > 1 && (
          <div className="px-5 py-2.5 bg-[#FAF8FF] border-b border-[#141522]/10 flex items-center gap-1.5">
            {gallery.map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => setActiveImageIdx(i)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase cursor-pointer ${
                  activeImageIdx === i
                    ? "bg-[#FF2E7E] text-white"
                    : "bg-white border border-[#141522]/15 text-[#4A4E69]"
                }`}
              >
                {isModelImage(img) ? "Model" : `0${i + 1}`}
              </button>
            ))}
          </div>
        )}

        <div className="p-5 flex-1 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[#1D4ED8]">
              <span>{product.category?.name || "NEO-ATELIER"}</span>
              <span className="inline-flex items-center gap-1 text-[#141522]">
                <Star className="w-3 h-3 fill-[#FF2E7E] text-[#FF2E7E]" /> {Number(product.rating).toFixed(1)}
              </span>
            </div>
            <Link href={`/products/${product.slug}`}>
              <h3 className="text-lg font-bold mt-1 group-hover:text-[#FF2E7E]">
                {product.name}
              </h3>
            </Link>
            {product.subtitle && <p className="text-xs text-[#6B708A] mt-0.5">{product.subtitle}</p>}
          </div>

          <div className="pt-3 border-t border-[#141522]/10 flex items-center justify-between">
            <div className="flex gap-1.5">
              {product.variants?.slice(0, 5).map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  title={v.name}
                  onClick={() => handleSelectShade(idx)}
                  className={`w-4 h-4 rounded-full border cursor-pointer ${
                    idx === selectedVariantIdx ? "ring-2 ring-[#FF2E7E] scale-110" : "border-black/20"
                  }`}
                  style={{ backgroundColor: v.shade_hex || "#FF2E7E" }}
                />
              ))}
            </div>
            <span className="text-base font-bold text-[#141522]">{formatINR(effectivePrice)}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
      <div className="bg-white rounded-3xl border border-[#E2DDD2] overflow-hidden flex flex-col group hover:shadow-xl transition-shadow">
        <div className="relative aspect-[4/5] bg-[#F4F1EA] overflow-hidden">
          <Link href={`/products/${product.slug}`} className="block w-full h-full">
            <ShadeProductVisual
              src={activeImg}
              alt={product.name}
              shadeHex={activeVariant?.shade_hex}
              shadeName={activeVariant?.name}
            />
          </Link>
          {product.badge && (
            <span className="absolute top-4 left-4 px-3.5 py-1 rounded-full bg-[#1E3A2F] text-[#FBF9F4] text-[11px] font-bold uppercase tracking-wider z-10">
              {product.badge}
            </span>
          )}
          <button
            type="button"
            onClick={() => addItem(product, activeVariant, 1)}
            className="absolute bottom-4 right-4 flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#B85D3B] text-white text-xs font-bold uppercase tracking-wider shadow-md hover:bg-[#1E3A2F] transition-colors cursor-pointer z-10"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>

        {gallery.length > 1 && (
          <div className="px-5 py-2.5 bg-[#FBF9F4] border-b border-[#E2DDD2] flex items-center gap-1.5">
            {gallery.map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => setActiveImageIdx(i)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase cursor-pointer ${
                  activeImageIdx === i
                    ? "bg-[#1E3A2F] text-white"
                    : "bg-white border border-[#E2DDD2] text-[#4B5850]"
                }`}
              >
                {isModelImage(img) ? "Model" : `View ${i + 1}`}
              </button>
            ))}
          </div>
        )}

        <div className="p-5 flex-1 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#5A685F]">
              <span>{product.category?.name || "Botanica"}</span>
              <span className="inline-flex items-center gap-1 text-[#19241E]">
                <Star className="w-3.5 h-3.5 fill-[#B85D3B] text-[#B85D3B]" />
                {Number(product.rating).toFixed(1)}
              </span>
            </div>
            <Link href={`/products/${product.slug}`}>
              <h3 className="font-editorial text-2xl font-semibold text-[#19241E] group-hover:text-[#1E3A2F]">
                {product.name}
              </h3>
            </Link>
            {product.subtitle && <p className="text-xs text-[#5A685F]">{product.subtitle}</p>}
          </div>

          <div className="pt-3 border-t border-[#E2DDD2] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {product.variants?.slice(0, 5).map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  title={v.name}
                  onClick={() => handleSelectShade(idx)}
                  className={`w-5 h-5 rounded-full border cursor-pointer ${
                    idx === selectedVariantIdx ? "ring-2 ring-[#1E3A2F] ring-offset-1 scale-110" : "border-black/20"
                  }`}
                  style={{ backgroundColor: v.shade_hex || "#D8A76E" }}
                />
              ))}
            </div>
            <span className="text-lg font-bold text-[#1E3A2F]">{formatINR(effectivePrice)}</span>
          </div>
        </div>
      </div>
    );
  }

  if (isFuturistic) {
    return (
      <div className="bg-white rounded-3xl border border-[#141522]/15 overflow-hidden flex flex-col group hover:border-[#FF2E7E] hover:shadow-xl transition-all text-[#141522]">
        <div className="relative aspect-[4/5] bg-[#F5F2FC] overflow-hidden">
          <Link href={`/products/${product.slug}`} className="block w-full h-full">
            <ShadeProductVisual
              src={activeImg}
              alt={product.name}
              shadeHex={activeVariant?.shade_hex}
              shadeName={activeVariant?.name}
            />
          </Link>
          {product.badge && (
            <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#FF2E7E] text-white text-[10px] font-bold uppercase tracking-wider z-10">
              {product.badge}
            </span>
          )}
          <button
            type="button"
            onClick={() => addItem(product, activeVariant, 1)}
            className="absolute bottom-4 right-4 flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1D4ED8] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#FF2E7E] transition-colors cursor-pointer z-10 shadow-md"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>

        {gallery.length > 1 && (
          <div className="px-5 py-2.5 bg-[#FAF8FF] border-b border-[#141522]/10 flex items-center gap-1.5">
            {gallery.map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => setActiveImageIdx(i)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase cursor-pointer ${
                  activeImageIdx === i
                    ? "bg-[#FF2E7E] text-white"
                    : "bg-white border border-[#141522]/15 text-[#4A4E69]"
                }`}
              >
                {isModelImage(img) ? "Model" : `0${i + 1}`}
              </button>
            ))}
          </div>
        )}

        <div className="p-5 flex-1 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[#1D4ED8]">
              <span>{product.category?.name || "NEO-ATELIER"}</span>
              <span className="inline-flex items-center gap-1 text-[#141522]">
                <Star className="w-3 h-3 fill-[#FF2E7E] text-[#FF2E7E]" /> {Number(product.rating).toFixed(1)}
              </span>
            </div>
            <Link href={`/products/${product.slug}`}>
              <h3 className="text-lg font-bold mt-1 group-hover:text-[#FF2E7E]">
                {product.name}
              </h3>
            </Link>
            {product.subtitle && <p className="text-xs text-[#6B708A] mt-0.5">{product.subtitle}</p>}
          </div>

          <div className="pt-3 border-t border-[#141522]/10 flex items-center justify-between">
            <div className="flex gap-1.5">
              {product.variants?.slice(0, 5).map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  title={v.name}
                  onClick={() => handleSelectShade(idx)}
                  className={`w-4 h-4 rounded-full border cursor-pointer ${
                    idx === selectedVariantIdx ? "ring-2 ring-[#FF2E7E] scale-110" : "border-black/20"
                  }`}
                  style={{ backgroundColor: v.shade_hex || "#FF2E7E" }}
                />
              ))}
            </div>
            <span className="text-base font-bold text-[#141522]">{formatINR(effectivePrice)}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
      <div className="bg-white border border-[#0D0D0D]/15 p-5 flex flex-col justify-between transition-all duration-300 hover:border-[#0D0D0D] hover:-translate-y-1 hover:shadow-xl group">
        <div>
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-[#666666] mb-3">
            <span>{product.category?.name || "OBJECT"}</span>
            <span>{product.badge || "ATELIER"}</span>
          </div>
          <Link href={`/products/${product.slug}`} className="block aspect-[4/4] bg-[#F6F5F2] overflow-hidden">
            <ShadeProductVisual
              src={activeImg}
              alt={product.name}
              shadeHex={activeVariant?.shade_hex}
              shadeName={activeVariant?.name}
            />
          </Link>

          {gallery.length > 1 && (
            <div className="flex items-center gap-1.5 mt-3">
              {gallery.map((img, i) => (
                <button
                  key={img + i}
                  type="button"
                  onClick={() => setActiveImageIdx(i)}
                  className={`px-2 py-0.5 text-[10px] font-mono uppercase border cursor-pointer ${
                    activeImageIdx === i
                      ? "bg-[#0D0D0D] text-[#F6F5F2] border-[#0D0D0D]"
                      : "bg-transparent text-[#666666] border-[#0D0D0D]/20 hover:border-[#0D0D0D]"
                  }`}
                >
                  {isModelImage(img) ? "Model" : `0${i + 1}`}
                </button>
              ))}
            </div>
          )}

          <div className="mt-4 space-y-1">
            <Link href={`/products/${product.slug}`}>
              <h3 className="text-lg font-medium text-[#0D0D0D] hover:underline">{product.name}</h3>
            </Link>
            {product.subtitle && <p className="text-xs text-[#666666]">{product.subtitle}</p>}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {product.variants && product.variants.length > 0 && (
            <div className="flex items-center gap-1.5">
              {product.variants.slice(0, 5).map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  title={v.name}
                  onClick={() => handleSelectShade(idx)}
                  className={`w-4 h-4 rounded-full border cursor-pointer ${
                    idx === selectedVariantIdx ? "ring-2 ring-[#0D0D0D] ring-offset-1 scale-110" : "border-black/20"
                  }`}
                  style={{ backgroundColor: v.shade_hex || "#DFCEBC" }}
                />
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-[#0D0D0D]/10 flex items-center justify-between">
            <span className="font-mono text-sm font-semibold">{formatINR(effectivePrice)}</span>
            <button
              type="button"
              onClick={() => addItem(product, activeVariant, 1)}
              className="inline-flex items-center gap-1 px-4 py-2 bg-[#0D0D0D] text-[#F6F5F2] text-[11px] font-mono uppercase tracking-widest cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Acquire
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isBotanica) {
    if (isFuturistic) {
    return (
      <div className="bg-white rounded-3xl border border-[#141522]/15 overflow-hidden flex flex-col group hover:border-[#FF2E7E] hover:shadow-xl transition-all text-[#141522]">
        <div className="relative aspect-[4/5] bg-[#F5F2FC] overflow-hidden">
          <Link href={`/products/${product.slug}`} className="block w-full h-full">
            <ShadeProductVisual
              src={activeImg}
              alt={product.name}
              shadeHex={activeVariant?.shade_hex}
              shadeName={activeVariant?.name}
            />
          </Link>
          {product.badge && (
            <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#FF2E7E] text-white text-[10px] font-bold uppercase tracking-wider z-10">
              {product.badge}
            </span>
          )}
          <button
            type="button"
            onClick={() => addItem(product, activeVariant, 1)}
            className="absolute bottom-4 right-4 flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1D4ED8] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#FF2E7E] transition-colors cursor-pointer z-10 shadow-md"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>

        {gallery.length > 1 && (
          <div className="px-5 py-2.5 bg-[#FAF8FF] border-b border-[#141522]/10 flex items-center gap-1.5">
            {gallery.map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => setActiveImageIdx(i)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase cursor-pointer ${
                  activeImageIdx === i
                    ? "bg-[#FF2E7E] text-white"
                    : "bg-white border border-[#141522]/15 text-[#4A4E69]"
                }`}
              >
                {isModelImage(img) ? "Model" : `0${i + 1}`}
              </button>
            ))}
          </div>
        )}

        <div className="p-5 flex-1 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[#1D4ED8]">
              <span>{product.category?.name || "NEO-ATELIER"}</span>
              <span className="inline-flex items-center gap-1 text-[#141522]">
                <Star className="w-3 h-3 fill-[#FF2E7E] text-[#FF2E7E]" /> {Number(product.rating).toFixed(1)}
              </span>
            </div>
            <Link href={`/products/${product.slug}`}>
              <h3 className="text-lg font-bold mt-1 group-hover:text-[#FF2E7E]">
                {product.name}
              </h3>
            </Link>
            {product.subtitle && <p className="text-xs text-[#6B708A] mt-0.5">{product.subtitle}</p>}
          </div>

          <div className="pt-3 border-t border-[#141522]/10 flex items-center justify-between">
            <div className="flex gap-1.5">
              {product.variants?.slice(0, 5).map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  title={v.name}
                  onClick={() => handleSelectShade(idx)}
                  className={`w-4 h-4 rounded-full border cursor-pointer ${
                    idx === selectedVariantIdx ? "ring-2 ring-[#FF2E7E] scale-110" : "border-black/20"
                  }`}
                  style={{ backgroundColor: v.shade_hex || "#FF2E7E" }}
                />
              ))}
            </div>
            <span className="text-base font-bold text-[#141522]">{formatINR(effectivePrice)}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
      <div className="bg-white rounded-3xl border border-[#E2DDD2] overflow-hidden flex flex-col group hover:shadow-xl transition-shadow">
        <div className="relative aspect-[4/5] bg-[#F4F1EA] overflow-hidden">
          <Link href={`/products/${product.slug}`} className="block w-full h-full">
            <ShadeProductVisual
              src={activeImg}
              alt={product.name}
              shadeHex={activeVariant?.shade_hex}
              shadeName={activeVariant?.name}
            />
          </Link>
          {product.badge && (
            <span className="absolute top-4 left-4 px-3.5 py-1 rounded-full bg-[#1E3A2F] text-[#FBF9F4] text-[11px] font-bold uppercase tracking-wider z-10">
              {product.badge}
            </span>
          )}
          <button
            type="button"
            onClick={() => addItem(product, activeVariant, 1)}
            className="absolute bottom-4 right-4 flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#B85D3B] text-white text-xs font-bold uppercase tracking-wider shadow-md hover:bg-[#1E3A2F] transition-colors cursor-pointer z-10"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>

        {gallery.length > 1 && (
          <div className="px-5 py-2.5 bg-[#FBF9F4] border-b border-[#E2DDD2] flex items-center gap-1.5">
            {gallery.map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => setActiveImageIdx(i)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase cursor-pointer ${
                  activeImageIdx === i
                    ? "bg-[#1E3A2F] text-white"
                    : "bg-white border border-[#E2DDD2] text-[#4B5850]"
                }`}
              >
                {isModelImage(img) ? "Model" : `View ${i + 1}`}
              </button>
            ))}
          </div>
        )}

        <div className="p-5 flex-1 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#5A685F]">
              <span>{product.category?.name || "Botanica"}</span>
              <span className="inline-flex items-center gap-1 text-[#19241E]">
                <Star className="w-3.5 h-3.5 fill-[#B85D3B] text-[#B85D3B]" />
                {Number(product.rating).toFixed(1)}
              </span>
            </div>
            <Link href={`/products/${product.slug}`}>
              <h3 className="font-editorial text-2xl font-semibold text-[#19241E] group-hover:text-[#1E3A2F]">
                {product.name}
              </h3>
            </Link>
            {product.subtitle && <p className="text-xs text-[#5A685F]">{product.subtitle}</p>}
          </div>

          <div className="pt-3 border-t border-[#E2DDD2] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {product.variants?.slice(0, 5).map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  title={v.name}
                  onClick={() => handleSelectShade(idx)}
                  className={`w-5 h-5 rounded-full border cursor-pointer ${
                    idx === selectedVariantIdx ? "ring-2 ring-[#1E3A2F] ring-offset-1 scale-110" : "border-black/20"
                  }`}
                  style={{ backgroundColor: v.shade_hex || "#D8A76E" }}
                />
              ))}
            </div>
            <span className="text-lg font-bold text-[#1E3A2F]">{formatINR(effectivePrice)}</span>
          </div>
        </div>
      </div>
    );
  }

  if (isFuturistic) {
    return (
      <div className="bg-white rounded-3xl border border-[#141522]/15 overflow-hidden flex flex-col group hover:border-[#FF2E7E] hover:shadow-xl transition-all text-[#141522]">
        <div className="relative aspect-[4/5] bg-[#F5F2FC] overflow-hidden">
          <Link href={`/products/${product.slug}`} className="block w-full h-full">
            <ShadeProductVisual
              src={activeImg}
              alt={product.name}
              shadeHex={activeVariant?.shade_hex}
              shadeName={activeVariant?.name}
            />
          </Link>
          {product.badge && (
            <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#FF2E7E] text-white text-[10px] font-bold uppercase tracking-wider z-10">
              {product.badge}
            </span>
          )}
          <button
            type="button"
            onClick={() => addItem(product, activeVariant, 1)}
            className="absolute bottom-4 right-4 flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1D4ED8] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#FF2E7E] transition-colors cursor-pointer z-10 shadow-md"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>

        {gallery.length > 1 && (
          <div className="px-5 py-2.5 bg-[#FAF8FF] border-b border-[#141522]/10 flex items-center gap-1.5">
            {gallery.map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => setActiveImageIdx(i)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase cursor-pointer ${
                  activeImageIdx === i
                    ? "bg-[#FF2E7E] text-white"
                    : "bg-white border border-[#141522]/15 text-[#4A4E69]"
                }`}
              >
                {isModelImage(img) ? "Model" : `0${i + 1}`}
              </button>
            ))}
          </div>
        )}

        <div className="p-5 flex-1 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[#1D4ED8]">
              <span>{product.category?.name || "NEO-ATELIER"}</span>
              <span className="inline-flex items-center gap-1 text-[#141522]">
                <Star className="w-3 h-3 fill-[#FF2E7E] text-[#FF2E7E]" /> {Number(product.rating).toFixed(1)}
              </span>
            </div>
            <Link href={`/products/${product.slug}`}>
              <h3 className="text-lg font-bold mt-1 group-hover:text-[#FF2E7E]">
                {product.name}
              </h3>
            </Link>
            {product.subtitle && <p className="text-xs text-[#6B708A] mt-0.5">{product.subtitle}</p>}
          </div>

          <div className="pt-3 border-t border-[#141522]/10 flex items-center justify-between">
            <div className="flex gap-1.5">
              {product.variants?.slice(0, 5).map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  title={v.name}
                  onClick={() => handleSelectShade(idx)}
                  className={`w-4 h-4 rounded-full border cursor-pointer ${
                    idx === selectedVariantIdx ? "ring-2 ring-[#FF2E7E] scale-110" : "border-black/20"
                  }`}
                  style={{ backgroundColor: v.shade_hex || "#FF2E7E" }}
                />
              ))}
            </div>
            <span className="text-base font-bold text-[#141522]">{formatINR(effectivePrice)}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="luxury-card rounded-3xl overflow-hidden flex flex-col group">
      <div className="relative aspect-[4/5] bg-[#F7F1E9] overflow-hidden">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <ShadeProductVisual
            src={activeImg}
            alt={product.name}
            shadeHex={activeVariant?.shade_hex}
            shadeName={activeVariant?.name}
          />
        </Link>

        {product.badge && (
          <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#3B050E] text-[#FDFBF7] text-[10px] font-semibold tracking-[0.18em] uppercase shadow-md z-10">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={() => addItem(product, activeVariant, 1)}
          className="absolute bottom-4 right-4 flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/95 backdrop-blur-sm text-[#2D0A10] border border-[#EAE0D5] text-xs font-semibold tracking-wider uppercase shadow-md hover:bg-[#3B050E] hover:text-[#FDFBF7] hover:border-[#3B050E] transition-all cursor-pointer z-10"
        >
          <Plus className="w-3.5 h-3.5" />
          Quick Add
        </button>
      </div>

      {/* 3 Product Views + 1 Model View Bar */}
      {gallery.length > 1 && (
        <div className="px-5 py-2.5 bg-[#FDFBF7] border-b border-[#EAE0D5] flex items-center gap-1.5">
          {gallery.map((img, i) => (
            <button
              key={img + i}
              type="button"
              onClick={() => setActiveImageIdx(i)}
              className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                activeImageIdx === i
                  ? "bg-[#3B050E] text-[#FDFBF7]"
                  : "bg-white border border-[#EAE0D5] text-[#6B5345] hover:border-[#D4AF37]"
              }`}
            >
              {isModelImage(img) ? "Model" : `View ${i + 1}`}
            </button>
          ))}
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#6B5345]">
            <span>{product.category?.name || "Phanoré Edit"}</span>
            <span className="inline-flex items-center gap-1 text-[#2D0A10] font-medium tracking-normal">
              <Star className="w-3 h-3 fill-[#D4AF37] text-[#D4AF37]" />
              {Number(product.rating).toFixed(1)} ({product.review_count})
            </span>
          </div>

          <Link href={`/products/${product.slug}`} className="block">
            <h3 className="font-editorial text-xl font-semibold text-[#2D0A10] group-hover:text-[#3B050E] transition-colors leading-snug">
              {product.name}
            </h3>
          </Link>

          {product.subtitle && (
            <p className="text-xs text-[#6B5345] line-clamp-1">{product.subtitle}</p>
          )}
        </div>

        <div className="pt-2 border-t border-[#EAE0D5]/70 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {product.variants?.slice(0, 5).map((v, idx) => (
              <button
                key={v.id}
                type="button"
                title={v.name}
                onClick={() => handleSelectShade(idx)}
                className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                  idx === selectedVariantIdx
                    ? "ring-2 ring-[#3B050E] ring-offset-1 scale-110"
                    : "border-black/15 hover:scale-110"
                }`}
                style={{ backgroundColor: v.shade_hex || "#D4AF37" }}
              />
            ))}
          </div>

          <div className="text-right">
            <span className="text-base font-semibold text-[#2D0A10]">
              {formatINR(effectivePrice)}
            </span>
            {product.compare_at_price && Number(product.compare_at_price) > effectivePrice && (
              <span className="ml-2 text-xs text-[#6B5345] line-through">
                {formatINR(product.compare_at_price)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
