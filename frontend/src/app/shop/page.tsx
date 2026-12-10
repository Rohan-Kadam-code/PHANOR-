"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useDemo } from "@/context/DemoContext";
import { apiFetch } from "@/lib/api";
import type { Category, Product } from "@/types";
import ProductCard from "@/components/ProductCard";

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { demoId, demoMeta } = useDemo();
  const isPop = demoId === "pop1";
  const isKinetic = demoId === "kinetic1";
  const isBotanica = demoId === "heritage1";
  const isFuturistic = demoId === "futuristic1";

  const initialCategory = searchParams.get("category") || "all";
  const initialSearch = searchParams.get("search") || "";
  const initialSort = searchParams.get("sort") || "featured";

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const [finish, setFinish] = useState("all");
  const [sort, setSort] = useState(initialSort);

  useEffect(() => {
    setCategory(searchParams.get("category") || "all");
    setSearch(searchParams.get("search") || "");
    setSort(searchParams.get("sort") || "featured");
  }, [searchParams]);

  useEffect(() => {
    apiFetch<Category[]>("/api/v1/categories", {}, null, demoId)
      .then(setCategories)
      .catch(() => {});
  }, [demoId]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category && category !== "all") params.set("category", category);
    if (search.trim()) params.set("search", search.trim());
    if (finish && finish !== "all") params.set("finish", finish);
    if (sort) params.set("sort", sort);

    apiFetch<Product[]>(`/api/v1/products?${params.toString()}`, {}, null, demoId)
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category, search, finish, sort, demoId]);

  const updateCategory = (slug: string) => {
    setCategory(slug);
    const params = new URLSearchParams();
    if (slug !== "all") params.set("category", slug);
    if (search.trim()) params.set("search", search.trim());
    if (sort !== "featured") params.set("sort", sort);
    const qs = params.toString();
    router.replace(qs ? `/shop?${qs}` : "/shop");
  };

  return (
    <div
      className={`min-h-screen transition-colors ${
        isPop
          ? "bg-[#FFFDF5] text-[#111111]"
          : isKinetic
          ? "bg-[#F6F5F2] text-[#0D0D0D]"
          : isBotanica
          ? "bg-[#FBF9F4] text-[#19241E]"
          : isFuturistic
          ? "bg-gradient-to-b from-[#EFEAFD] to-[#FFFDF8] text-[#141522]"
          : ""
      }`}
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] opacity-70">
            {demoMeta?.brand_title || "La Boutique Phanoré"} · {demoMeta?.code || "LUX1"}
          </p>
          <h1
            className={`text-5xl ${
              isPop
                ? "font-black uppercase tracking-tight"
                : isKinetic
                ? "font-light tracking-[-0.03em]"
                : "font-editorial font-medium text-[#2D0A10]"
            }`}
          >
            {isPop
              ? "Shop All Drops"
              : isKinetic
              ? "Architectural Index"
              : isBotanica
              ? "Clean Botanical Essentials"
              : "Curated Luxury Formulations"}
          </h1>
          <p className="text-sm sm:text-base opacity-75">
            {demoMeta?.hero_subheadline ||
              "Explore skincare-infused foundations, radiant setting mists, and couture lip elixirs crafted for luminous confidence."}
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-8">
          <button
            type="button"
            onClick={() => updateCategory("all")}
            className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer ${
              isKinetic ? "rounded-none" : "rounded-full"
            } ${
              category === "all"
                ? isPop
                  ? "bg-[#FF3B5C] text-white border-2 border-[#111111] shadow-[3px_3px_0_#111111]"
                  : isKinetic
                  ? "bg-[#0D0D0D] text-[#F6F5F2]"
                  : isBotanica
                  ? "bg-[#1E3A2F] text-[#FBF9F4]"
                  : "bg-[#3B050E] text-[#FDFBF7]"
                : "bg-white border border-black/15 text-[#111111]"
            }`}
          >
            All ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateCategory(cat.slug)}
              className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                isKinetic ? "rounded-none" : "rounded-full"
              } ${
                category === cat.slug
                  ? isPop
                    ? "bg-[#FF3B5C] text-white border-2 border-[#111111] shadow-[3px_3px_0_#111111]"
                    : isKinetic
                    ? "bg-[#0D0D0D] text-[#F6F5F2]"
                    : isBotanica
                    ? "bg-[#1E3A2F] text-[#FBF9F4]"
                    : "bg-[#3B050E] text-[#FDFBF7]"
                  : "bg-white border border-black/15 text-[#111111]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

      {/* Search, Finish & Sort Bar */}
      <div className="bg-white rounded-2xl border border-[#EAE0D5] p-4 mb-10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#6B5345] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name, ingredient, or benefit..."
            className="w-full pl-11 pr-10 py-2.5 rounded-full border border-[#EAE0D5] bg-[#FDFBF7] text-sm focus:outline-none focus:border-[#3B050E]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B5345] hover:text-[#3B050E]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-[#6B5345]">
            <SlidersHorizontal className="w-4 h-4" />
            <span>Finish:</span>
            <select
              value={finish}
              onChange={(e) => setFinish(e.target.value)}
              className="px-3.5 py-2 rounded-full border border-[#EAE0D5] bg-[#FDFBF7] text-xs font-medium text-[#2D0A10] focus:outline-none"
            >
              <option value="all">All Finishes</option>
              <option value="Radiant">Radiant Silk</option>
              <option value="Dewy">Dewy Luminous</option>
              <option value="Velvet">Velvet Matte</option>
              <option value="Noir">Satin Noir</option>
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#6B5345]">
            <span>Sort:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-3.5 py-2 rounded-full border border-[#EAE0D5] bg-[#FDFBF7] text-xs font-medium text-[#2D0A10] focus:outline-none"
            >
              <option value="featured">Maison Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-[460px] rounded-3xl bg-[#F7F1E9] animate-pulse border border-[#EAE0D5]" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-[#EAE0D5] space-y-4">
          <p className="font-editorial text-3xl text-[#2D0A10]">
            No formulations matched your selection.
          </p>
          <p className="text-sm text-[#6B5345]">
            Try clearing your search or selecting another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setFinish("all");
              updateCategory("all");
            }}
            className="px-6 py-3 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="max-w-[1360px] mx-auto px-4 py-20 text-center">Loading Boutique...</div>}>
      <ShopContent />
    </Suspense>
  );
}
