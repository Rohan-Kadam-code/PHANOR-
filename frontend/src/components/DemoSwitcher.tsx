"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Layers } from "lucide-react";
import { DEMO_PROFILES, DemoId, useDemo } from "@/context/DemoContext";
import { useCart } from "@/context/CartContext";

export default function DemoSwitcher() {
  const router = useRouter();
  const { demoId, setDemoId } = useDemo();
  const { clearCart } = useCart();

  const switchDemo = (id: DemoId, route: string) => {
    if (id !== demoId) {
      clearCart();
      setDemoId(id);
    }
    router.push(route);
  };

  return (
    <div className="fixed bottom-4 left-4 z-40 hidden sm:flex items-center gap-1.5 bg-white/95 backdrop-blur-md border border-[#111111]/15 rounded-full p-1.5 shadow-xl">
      <span className="inline-flex items-center gap-1.5 pl-3 pr-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#6B5345]">
        <Layers className="w-3.5 h-3.5 text-[#D4AF37]" />
        Demos
      </span>
      {DEMO_PROFILES.map((d) => {
        const active = demoId === d.id;
        return (
          <button
            key={d.id}
            type="button"
            onClick={() => switchDemo(d.id, d.route)}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-wider transition-all cursor-pointer ${
              active
                ? "text-white shadow-sm"
                : "text-[#2D0A10] hover:bg-black/5"
            }`}
            style={active ? { backgroundColor: d.badgeColor } : undefined}
          >
            {d.label}
          </button>
        );
      })}
    </div>
  );
}
