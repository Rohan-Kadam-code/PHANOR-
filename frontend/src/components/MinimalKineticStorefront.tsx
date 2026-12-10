"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useDemo } from "@/context/DemoContext";
import { apiFetch } from "@/lib/api";
import type { Product } from "@/types";
import ProductCard from "@/components/ProductCard";

const KINETIC_STEPS = [
  {
    code: "01",
    name: "PREPARE",
    object: "N°02 Cryo-Peptide Barrier Serum",
    detail: "Copper tripeptides & ectoin calm micro-inflammation and refine skin texture in 30 seconds.",
    image: "/images/demos/min-mist.svg",
  },
  {
    code: "02",
    name: "DIFFUSE",
    object: "N°01 Mineral Veil Skin Fluid",
    detail: "82% bio-ferment essence suspends micro-milled mineral pigments for zero-gravity coverage.",
    image: "/images/demos/min-veil.svg",
  },
  {
    code: "03",
    name: "SCULPT",
    object: "N°03 Architectural Brow & Lash",
    detail: "Botanical pullulan fibers laminate and elevate brow & lash geometry cleanly.",
    image: "/images/demos/min-gel.svg",
  },
  {
    code: "04",
    name: "SEAL",
    object: "N°04 Sheer Ceramide Lip Monolith",
    detail: "Refillable anodized balm repairs barrier lipids with a quiet matte veil.",
    image: "/images/demos/min-balm.svg",
  },
];

export default function MinimalKineticStorefront() {
  const { setDemoId } = useDemo();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setDemoId("kinetic1");
    let active = true;
    apiFetch<Product[]>("/api/v1/products", {}, null, "kinetic1")
      .then((prods) => {
        if (active) setProducts(prods);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [setDemoId]);

  // Auto-advance kinetic ritual stage gently
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStepIdx((i) => (i + 1) % KINETIC_STEPS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const ry = ((e.clientY - rect.top) / rect.height - 0.5) * -14;
    setTilt({ x: rx, y: ry });
  };

  const activeStep = KINETIC_STEPS[activeStepIdx];

  return (
    <div className="bg-[#F6F5F2] text-[#0D0D0D] overflow-x-hidden">
      {/* Kinetic Minimalist Hero with Mouse-Reactive 3D Stage */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center border-b border-[#0D0D0D]/15">
        <div className="lg:col-span-6 space-y-8 animate-kinetic-rise">
          <div className="inline-flex items-center gap-3 text-[11px] font-mono uppercase tracking-[0.35em] text-[#555555]">
            <span className="w-2 h-2 rounded-full bg-[#0D0D0D] animate-pulse" />
            MONOLITH COLLECTION 00
          </div>

          <h1 className="text-5xl sm:text-7xl font-light tracking-[-0.03em] leading-[0.98]">
            Sculpted Skin. <br />
            <span className="font-editorial italic font-normal text-[#555555]">Kinetic</span> Form.
          </h1>

          <p className="text-base text-[#555555] max-w-md leading-relaxed">
            Architectural minimalism meets clinical bio-ferments. Five numbered formulations engineered for weightless precision.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/shop"
              className="group inline-flex items-center gap-3 px-8 py-4 bg-[#0D0D0D] text-[#F6F5F2] text-xs font-mono uppercase tracking-[0.25em] hover:bg-[#2B2B2B] transition-all"
            >
              Enter Gallery
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
            </Link>
            <a
              href="#sequence"
              className="px-7 py-4 border border-[#0D0D0D]/30 text-xs font-mono uppercase tracking-[0.22em] hover:border-[#0D0D0D] transition-colors"
            >
              01–04 Sequence
            </a>
          </div>
        </div>

        {/* Interactive 3D-Tilt Kinetic Product Orbit Stage */}
        <div
          className="lg:col-span-6 relative flex items-center justify-center py-6"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        >
          <div className="relative w-full max-w-md aspect-square flex items-center justify-center">
            {/* Orbital Rings */}
            <div className="absolute inset-4 rounded-full border border-dashed border-[#0D0D0D]/20 animate-orbit-slow" />
            <div className="absolute inset-12 rounded-full border border-[#0D0D0D]/15 animate-pulse-ring" />

            {/* Interactive Tilted Object */}
            <div
              className="relative z-10 w-72 sm:w-80 aspect-[4/5] bg-white border border-[#0D0D0D]/15 shadow-2xl p-6 transition-transform duration-200 ease-out"
              style={{
                transform: `perspective(900px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
              }}
            >
              <img
                src="/images/demos/min-veil.svg"
                alt="N°01 Mineral Veil Skin Fluid"
                className="w-full h-full object-contain animate-float-slow"
              />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-[#555555]">
                <span>OBJ N°01</span>
                <span>MOVE CURSOR TO TILT</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Kinetic Continuous Marquee */}
      <div className="border-b border-[#0D0D0D]/15 py-4 bg-white overflow-hidden">
        <div className="animate-marquee gap-12 text-xs font-mono uppercase tracking-[0.3em] text-[#555555]">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className="inline-flex items-center gap-10">
              <span>01 MINERAL VEIL FLUID</span>
              <span>02 CRYO-PEPTIDE SERUM</span>
              <span>03 BROW &amp; LASH SCULPTOR</span>
              <span>04 CERAMIDE LIP MONOLITH</span>
              <span>00 THE MONOLITH EDIT</span>
            </span>
          ))}
        </div>
      </div>

      {/* Numbered Architectural Catalog Grid */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-[#666666]">
              Index 01 — 05
            </p>
            <h2 className="text-4xl font-light tracking-tight mt-1">Architectural Formulations</h2>
          </div>
          <Link
            href="/shop"
            className="text-xs font-mono uppercase tracking-[0.24em] underline underline-offset-4 hover:opacity-70"
          >
            Full Index →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-[440px] bg-white animate-pulse border border-[#0D0D0D]/10" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        )}
      </section>

      {/* Interactive Kinetic Sequence Explorer */}
      <section id="sequence" className="bg-[#0D0D0D] text-[#F6F5F2] py-20">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-[11px] font-mono uppercase tracking-[0.32em] text-[#9E9A93]">
              Kinetic Application Sequence
            </p>
            <div className="space-y-3">
              {KINETIC_STEPS.map((st, idx) => {
                const active = idx === activeStepIdx;
                return (
                  <button
                    key={st.code}
                    type="button"
                    onClick={() => setActiveStepIdx(idx)}
                    className={`w-full text-left p-5 border transition-all duration-300 cursor-pointer ${
                      active
                        ? "border-[#F6F5F2] bg-white/10 translate-x-2"
                        : "border-white/15 hover:border-white/40 opacity-65"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs tracking-[0.25em] text-[#9E9A93]">
                        {st.code} · {st.name}
                      </span>
                      {active && <span className="w-2 h-2 rounded-full bg-[#F6F5F2] animate-ping" />}
                    </div>
                    <p className="text-lg font-medium mt-1">{st.object}</p>
                    {active && (
                      <p className="text-xs text-[#9E9A93] mt-2 leading-relaxed">{st.detail}</p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="w-full max-w-md aspect-[4/5] bg-[#161616] border border-white/15 p-10 flex flex-col items-center justify-between">
              <div className="w-full flex justify-between text-[11px] font-mono text-[#9E9A93]">
                <span>ACTIVE STAGE</span>
                <span>{activeStep.code} / 04</span>
              </div>
              <img
                key={activeStep.code}
                src={activeStep.image}
                alt={activeStep.object}
                className="w-64 h-72 object-contain animate-kinetic-rise"
              />
              <p className="text-xs font-mono uppercase tracking-[0.25em] text-center">
                {activeStep.object}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
