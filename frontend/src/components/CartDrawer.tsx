"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Sparkles, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useDemo } from "@/context/DemoContext";
import { resolveImageUrl } from "@/lib/api";
import { formatINR } from "@/lib/format";

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, updateQuantity, removeItem, subtotal } = useCart();
  const { demoId } = useDemo();

  if (!isOpen) return null;

  const isPop = demoId === "pop1";
  const isKinetic = demoId === "kinetic1";
  const isBotanica = demoId === "heritage1";
  const isFuturistic = demoId === "futuristic1";

  const freeShippingThreshold = 2500;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs"
        onClick={() => setIsOpen(false)}
      />

      <aside
        className={`relative z-10 w-full max-w-md h-full shadow-2xl flex flex-col ${
          isPop
            ? "bg-[#FFFDF5] border-l-4 border-[#111111] text-[#111111]"
            : isKinetic
            ? "bg-[#F6F5F2] border-l border-[#0D0D0D]/20 text-[#0D0D0D]"
            : isBotanica
            ? "bg-[#FBF9F4] border-l border-[#E2DDD2] text-[#19241E]"
            : isFuturistic
            ? "bg-[#0D111C] border-l border-[#00E5FF]/35 text-[#F4F7FB]"
            : "bg-[#FDFBF7] border-l border-[#EAE0D5] text-[#2D0A10]"
        }`}
      >
        <div
          className={`px-6 py-5 border-b flex items-center justify-between ${
            isPop
              ? "bg-[#E8FF3B] border-b-2 border-[#111111]"
              : isKinetic
              ? "bg-white border-[#0D0D0D]/15"
              : "bg-white border-[#EAE0D5]"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5" />
            <h2
              className={`text-2xl ${
                isPop
                  ? "font-black uppercase tracking-tight"
                  : isKinetic
                  ? "font-mono text-base uppercase tracking-[0.22em]"
                  : "font-editorial font-semibold"
              }`}
            >
              {isPop ? "Your Pop Bag" : isKinetic ? "Selection Bag" : "Your Couture Bag"}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="p-2 rounded-full hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div
          className={`px-6 py-3.5 border-b ${
            isPop ? "bg-[#FFFDF5] border-[#111111]" : "bg-white/60 border-black/10"
          }`}
        >
          <div className="flex items-center gap-2 text-xs mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#FF3B5C]" />
            {remainingForFreeShipping === 0 ? (
              <span>Complimentary express shipping unlocked.</span>
            ) : (
              <span>
                Add <strong>{formatINR(remainingForFreeShipping)}</strong> more for free express shipping.
              </span>
            )}
          </div>
          <div className="w-full h-1.5 bg-black/10 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                isPop ? "bg-[#FF3B5C]" : isKinetic ? "bg-[#0D0D0D]" : isBotanica ? "bg-[#1E3A2F]" : "bg-[#3B050E]"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <p className={isPop ? "text-2xl font-black uppercase" : "font-editorial text-2xl"}>
                Your bag is empty.
              </p>
              <Link
                href="/shop"
                onClick={() => setIsOpen(false)}
                className={`inline-block px-7 py-3 text-xs font-bold uppercase tracking-[0.2em] ${
                  isPop
                    ? "rounded-full bg-[#FF3B5C] text-white border-2 border-[#111111] shadow-[3px_3px_0_#111111]"
                    : isKinetic
                    ? "bg-[#0D0D0D] text-[#F6F5F2]"
                    : isBotanica
                    ? "rounded-full bg-[#1E3A2F] text-[#FBF9F4]"
                    : "rounded-full bg-[#3B050E] text-[#FDFBF7]"
                }`}
              >
                Explore Drop
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className={`flex gap-4 p-3.5 bg-white ${
                  isPop
                    ? "rounded-2xl border-2 border-[#111111] shadow-[3px_3px_0_#111111]"
                    : isKinetic
                    ? "border border-[#0D0D0D]/15"
                    : "rounded-2xl border border-[#EAE0D5]"
                }`}
              >
                <Link
                  href={`/products/${item.slug}`}
                  onClick={() => setIsOpen(false)}
                  className="w-20 h-24 rounded-xl bg-black/5 overflow-hidden shrink-0"
                >
                  <img
                    src={resolveImageUrl(item.image_url)}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => setIsOpen(false)}
                        className="font-semibold text-sm leading-tight truncate"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        className="opacity-60 hover:opacity-100 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {item.variant_name && (
                      <div className="flex items-center gap-1.5 mt-1">
                        {item.shade_hex && (
                          <span
                            className="w-3 h-3 rounded-full border border-black/15 inline-block"
                            style={{ backgroundColor: item.shade_hex }}
                          />
                        )}
                        <span className="text-xs opacity-70">{item.variant_name}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center rounded-full border border-black/15 bg-black/5">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        className="p-1.5 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        className="p-1.5 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-bold">
                      {formatINR(item.unit_price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 bg-white border-t border-black/15 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="opacity-70">Subtotal</span>
              <span className="text-2xl font-bold">{formatINR(subtotal)}</span>
            </div>
            <Link
              href="/checkout"
              onClick={() => setIsOpen(false)}
              className={`block w-full text-center py-4 text-xs font-bold uppercase tracking-[0.22em] transition-colors ${
                isPop
                  ? "rounded-full bg-[#FF3B5C] text-white border-2 border-[#111111] shadow-[4px_4px_0_#111111]"
                  : isKinetic
                  ? "bg-[#0D0D0D] text-[#F6F5F2]"
                  : isBotanica
                  ? "rounded-full bg-[#1E3A2F] text-[#FBF9F4]"
                  : "rounded-full bg-[#3B050E] text-[#FDFBF7]"
              }`}
            >
              Proceed To Checkout
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
