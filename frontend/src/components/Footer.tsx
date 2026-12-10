"use client";

import React, { useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { useDemo } from "@/context/DemoContext";

export default function Footer() {
  const { demoId, demoMeta } = useDemo();
  const [email, setEmail] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isPop = demoId === "pop1";
  const isKinetic = demoId === "kinetic1";
  const isBotanica = demoId === "heritage1";
  const isFuturistic = demoId === "futuristic1";

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await apiFetch<{ message: string }>(
        "/api/v1/newsletter",
        {
          method: "POST",
          body: JSON.stringify({ email }),
        },
        null,
        demoId
      );
      setStatusMsg(res.message);
      setEmail("");
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Subscription failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (isPop) {
    if (isBotanica) {
    if (isFuturistic) {
    return (
      <footer className="bg-[#07090F] text-[#F4F7FB] border-t border-white/15">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-3">
              <p className="font-mono text-2xl tracking-[0.2em] text-[#00E5FF]">
                PHANORÉ NEO-ATELIER
              </p>
              <p className="text-xs uppercase tracking-[0.25em] text-[#E6C17A]">
                Walk. Inspect. Wear The Future.
              </p>
              <p className="text-sm text-white/70 max-w-sm">
                Interactive 3D flagship showroom pairing sculpted couture outerwear with refillable photon beauty tech.
              </p>
            </div>
            <div className="md:col-span-3 space-y-2.5 text-xs font-mono uppercase tracking-[0.18em]">
              <p className="text-[#E6C17A] pb-1">Showroom</p>
              <Link href="/demos/atelier-3d" className="block hover:text-[#00E5FF]">3D Flagship Floor</Link>
              <Link href="/shop" className="block hover:text-[#00E5FF]">Full Catalog</Link>
              <Link href="/account" className="block hover:text-[#00E5FF]">Client Pass</Link>
            </div>
            <div className="md:col-span-4 space-y-3">
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#00E5FF]">
                Private Access · Code FUTURE20
              </p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ENTER EMAIL"
                  className="flex-1 px-4 py-3 rounded-full bg-[#0D111C] border border-white/20 text-xs font-mono text-white focus:outline-none focus:border-[#00E5FF]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-full bg-[#00E5FF] text-[#07090F] text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {submitting ? "..." : "Join"}
                </button>
              </form>
              {statusMsg && <p className="text-xs text-[#00E5FF]">{statusMsg}</p>}
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-white/10 flex justify-between text-[11px] font-mono text-white/55">
            <span>© {new Date().getFullYear()} PHANORÉ NEO-ATELIER 2030</span>
            <span>WEBGL 3D FLAGSHIP</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
      <footer className="bg-[#162C23] text-[#FBF9F4] border-t border-[#D8C3A5]/30">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-3">
              <p className="font-editorial text-3xl tracking-[0.14em] font-semibold">
                PHANORÉ BOTANICA
              </p>
              <p className="text-xs uppercase tracking-[0.25em] text-[#D8C3A5]">
                Clean Rituals For Every Chapter
              </p>
              <p className="text-sm text-[#FBF9F4]/80 max-w-sm leading-relaxed">
                Refillable apothecary skincare &amp; breathable mineral tints formulated for both twenty-somethings and silver-haired grace.
              </p>
            </div>
            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-[#D8C3A5]">Apothecary</p>
              <Link href="/demos/botanica" className="block hover:text-[#D8C3A5]">Botanica Home</Link>
              <Link href="/shop" className="block hover:text-[#D8C3A5]">All Clean Formulas</Link>
              <Link href="/faq" className="block hover:text-[#D8C3A5]">Ingredients &amp; FAQ</Link>
              <Link href="/contact" className="block hover:text-[#D8C3A5]">Skin Concierge</Link>
            </div>
            <div className="md:col-span-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#D8C3A5]">
                Gentle Notes &amp; 15% Off (BOTANICA15)
              </p>
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-3 rounded-full bg-[#1E3A2F] border border-[#D8C3A5]/40 text-sm text-white placeholder:text-white/50 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-full bg-[#B85D3B] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {submitting ? "..." : "Subscribe"}
                </button>
              </form>
              {statusMsg && <p className="text-xs text-[#D8C3A5]">{statusMsg}</p>}
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-white/15 flex flex-wrap justify-between gap-4 text-xs text-white/65">
            <span>© {new Date().getFullYear()} Phanoré Botanica · Dermatologist Tested</span>
            <span>Refillable · Fragrance-Free · Cruelty-Free</span>
          </div>
        </div>
      </footer>
    );
  }

  if (isFuturistic) {
    return (
      <footer className="bg-[#07090F] text-[#F4F7FB] border-t border-white/15">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-3">
              <p className="font-mono text-2xl tracking-[0.2em] text-[#00E5FF]">
                PHANORÉ NEO-ATELIER
              </p>
              <p className="text-xs uppercase tracking-[0.25em] text-[#E6C17A]">
                Walk. Inspect. Wear The Future.
              </p>
              <p className="text-sm text-white/70 max-w-sm">
                Interactive 3D flagship showroom pairing sculpted couture outerwear with refillable photon beauty tech.
              </p>
            </div>
            <div className="md:col-span-3 space-y-2.5 text-xs font-mono uppercase tracking-[0.18em]">
              <p className="text-[#E6C17A] pb-1">Showroom</p>
              <Link href="/demos/atelier-3d" className="block hover:text-[#00E5FF]">3D Flagship Floor</Link>
              <Link href="/shop" className="block hover:text-[#00E5FF]">Full Catalog</Link>
              <Link href="/account" className="block hover:text-[#00E5FF]">Client Pass</Link>
            </div>
            <div className="md:col-span-4 space-y-3">
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#00E5FF]">
                Private Access · Code FUTURE20
              </p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ENTER EMAIL"
                  className="flex-1 px-4 py-3 rounded-full bg-[#0D111C] border border-white/20 text-xs font-mono text-white focus:outline-none focus:border-[#00E5FF]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-full bg-[#00E5FF] text-[#07090F] text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {submitting ? "..." : "Join"}
                </button>
              </form>
              {statusMsg && <p className="text-xs text-[#00E5FF]">{statusMsg}</p>}
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-white/10 flex justify-between text-[11px] font-mono text-white/55">
            <span>© {new Date().getFullYear()} PHANORÉ NEO-ATELIER 2030</span>
            <span>WEBGL 3D FLAGSHIP</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
      <footer className="bg-[#111111] text-[#FFFDF5] border-t-4 border-[#FF3B5C]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-4">
              <div className="inline-block px-3 py-1 rounded-full bg-[#E8FF3B] text-[#111111] text-[10px] font-black uppercase tracking-widest">
                DROP 01 · PHANORÉ POP!
              </div>
              <p className="text-4xl font-black tracking-tight uppercase text-[#FFFDF5]">
                PHANORÉ POP!
              </p>
              <p className="text-sm text-[#FFFDF5]/75 max-w-sm">
                Color without apology. High-voltage jelly pigments, peptide lip glazes, and chrome ink engineered to pop IRL.
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#E8FF3B]">
                Explore Drops
              </h3>
              <ul className="space-y-2 text-sm font-semibold text-[#FFFDF5]/85">
                <li><Link href="/demos/pop" className="hover:text-[#FF3B5C]">POP! Home</Link></li>
                <li><Link href="/shop" className="hover:text-[#FF3B5C]">All Drops</Link></li>
                <li><Link href="/shop?category=jelly-blushes" className="hover:text-[#FF3B5C]">Jelly Blushes</Link></li>
                <li><Link href="/shop?category=glazed-lips" className="hover:text-[#FF3B5C]">Peptide Lip Glazes</Link></li>
                <li><Link href="/shop?category=chrome-eyes" className="hover:text-[#FF3B5C]">Chrome Liners</Link></li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-4">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#E8FF3B]">
                Get First Dibs (Code POP20)
              </h3>
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="flex-1 px-4 py-3 rounded-full bg-[#222222] border-2 border-[#E8FF3B]/40 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#E8FF3B]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-full bg-[#FF3B5C] text-white text-xs font-black uppercase tracking-wider border-2 border-[#FFFDF5] hover:bg-[#1D39FF] transition-colors cursor-pointer"
                >
                  {submitting ? "..." : "Join Pop"}
                </button>
              </form>
              {statusMsg && <p className="text-xs font-bold text-[#E8FF3B]">{statusMsg}</p>}
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/15 flex flex-wrap justify-between gap-4 text-xs text-white/60">
            <p>© {new Date().getFullYear()} PHANORÉ POP! · 100% Vegan &amp; Cruelty-Free</p>
            <div className="flex gap-5">
              <Link href="/faq" className="hover:text-[#E8FF3B]">FAQ</Link>
              <Link href="/contact" className="hover:text-[#E8FF3B]">Support</Link>
              <Link href="/policies/shipping-returns" className="hover:text-[#E8FF3B]">Shipping</Link>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  if (isKinetic) {
    if (isBotanica) {
    if (isFuturistic) {
    return (
      <footer className="bg-[#07090F] text-[#F4F7FB] border-t border-white/15">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-3">
              <p className="font-mono text-2xl tracking-[0.2em] text-[#00E5FF]">
                PHANORÉ NEO-ATELIER
              </p>
              <p className="text-xs uppercase tracking-[0.25em] text-[#E6C17A]">
                Walk. Inspect. Wear The Future.
              </p>
              <p className="text-sm text-white/70 max-w-sm">
                Interactive 3D flagship showroom pairing sculpted couture outerwear with refillable photon beauty tech.
              </p>
            </div>
            <div className="md:col-span-3 space-y-2.5 text-xs font-mono uppercase tracking-[0.18em]">
              <p className="text-[#E6C17A] pb-1">Showroom</p>
              <Link href="/demos/atelier-3d" className="block hover:text-[#00E5FF]">3D Flagship Floor</Link>
              <Link href="/shop" className="block hover:text-[#00E5FF]">Full Catalog</Link>
              <Link href="/account" className="block hover:text-[#00E5FF]">Client Pass</Link>
            </div>
            <div className="md:col-span-4 space-y-3">
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#00E5FF]">
                Private Access · Code FUTURE20
              </p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ENTER EMAIL"
                  className="flex-1 px-4 py-3 rounded-full bg-[#0D111C] border border-white/20 text-xs font-mono text-white focus:outline-none focus:border-[#00E5FF]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-full bg-[#00E5FF] text-[#07090F] text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {submitting ? "..." : "Join"}
                </button>
              </form>
              {statusMsg && <p className="text-xs text-[#00E5FF]">{statusMsg}</p>}
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-white/10 flex justify-between text-[11px] font-mono text-white/55">
            <span>© {new Date().getFullYear()} PHANORÉ NEO-ATELIER 2030</span>
            <span>WEBGL 3D FLAGSHIP</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
      <footer className="bg-[#162C23] text-[#FBF9F4] border-t border-[#D8C3A5]/30">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-3">
              <p className="font-editorial text-3xl tracking-[0.14em] font-semibold">
                PHANORÉ BOTANICA
              </p>
              <p className="text-xs uppercase tracking-[0.25em] text-[#D8C3A5]">
                Clean Rituals For Every Chapter
              </p>
              <p className="text-sm text-[#FBF9F4]/80 max-w-sm leading-relaxed">
                Refillable apothecary skincare &amp; breathable mineral tints formulated for both twenty-somethings and silver-haired grace.
              </p>
            </div>
            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-[#D8C3A5]">Apothecary</p>
              <Link href="/demos/botanica" className="block hover:text-[#D8C3A5]">Botanica Home</Link>
              <Link href="/shop" className="block hover:text-[#D8C3A5]">All Clean Formulas</Link>
              <Link href="/faq" className="block hover:text-[#D8C3A5]">Ingredients &amp; FAQ</Link>
              <Link href="/contact" className="block hover:text-[#D8C3A5]">Skin Concierge</Link>
            </div>
            <div className="md:col-span-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#D8C3A5]">
                Gentle Notes &amp; 15% Off (BOTANICA15)
              </p>
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-3 rounded-full bg-[#1E3A2F] border border-[#D8C3A5]/40 text-sm text-white placeholder:text-white/50 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-full bg-[#B85D3B] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {submitting ? "..." : "Subscribe"}
                </button>
              </form>
              {statusMsg && <p className="text-xs text-[#D8C3A5]">{statusMsg}</p>}
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-white/15 flex flex-wrap justify-between gap-4 text-xs text-white/65">
            <span>© {new Date().getFullYear()} Phanoré Botanica · Dermatologist Tested</span>
            <span>Refillable · Fragrance-Free · Cruelty-Free</span>
          </div>
        </div>
      </footer>
    );
  }

  if (isFuturistic) {
    return (
      <footer className="bg-[#07090F] text-[#F4F7FB] border-t border-white/15">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-3">
              <p className="font-mono text-2xl tracking-[0.2em] text-[#00E5FF]">
                PHANORÉ NEO-ATELIER
              </p>
              <p className="text-xs uppercase tracking-[0.25em] text-[#E6C17A]">
                Walk. Inspect. Wear The Future.
              </p>
              <p className="text-sm text-white/70 max-w-sm">
                Interactive 3D flagship showroom pairing sculpted couture outerwear with refillable photon beauty tech.
              </p>
            </div>
            <div className="md:col-span-3 space-y-2.5 text-xs font-mono uppercase tracking-[0.18em]">
              <p className="text-[#E6C17A] pb-1">Showroom</p>
              <Link href="/demos/atelier-3d" className="block hover:text-[#00E5FF]">3D Flagship Floor</Link>
              <Link href="/shop" className="block hover:text-[#00E5FF]">Full Catalog</Link>
              <Link href="/account" className="block hover:text-[#00E5FF]">Client Pass</Link>
            </div>
            <div className="md:col-span-4 space-y-3">
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#00E5FF]">
                Private Access · Code FUTURE20
              </p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ENTER EMAIL"
                  className="flex-1 px-4 py-3 rounded-full bg-[#0D111C] border border-white/20 text-xs font-mono text-white focus:outline-none focus:border-[#00E5FF]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-full bg-[#00E5FF] text-[#07090F] text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {submitting ? "..." : "Join"}
                </button>
              </form>
              {statusMsg && <p className="text-xs text-[#00E5FF]">{statusMsg}</p>}
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-white/10 flex justify-between text-[11px] font-mono text-white/55">
            <span>© {new Date().getFullYear()} PHANORÉ NEO-ATELIER 2030</span>
            <span>WEBGL 3D FLAGSHIP</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
      <footer className="bg-[#0D0D0D] text-[#F6F5F2] border-t border-white/15">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-3">
              <p className="font-mono text-2xl tracking-[0.28em]">N°0 ATELIER</p>
              <p className="text-xs font-mono uppercase tracking-[0.25em] text-[#9E9A93]">
                Sculpted Skin · Kinetic Form
              </p>
              <p className="text-sm text-[#9E9A93] max-w-sm pt-2">
                Architectural beauty stripped to five essential gestures. Fragrance-free, bio-ferment formulations.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-xs font-mono uppercase tracking-[0.2em]">
              <p className="text-[#9E9A93] pb-1">Index</p>
              <Link href="/demos/minimal" className="block hover:underline">00 · Gallery</Link>
              <Link href="/shop" className="block hover:underline">01 · Formulations</Link>
              <Link href="/about" className="block hover:underline">02 · Philosophy</Link>
              <Link href="/contact" className="block hover:underline">03 · Concierge</Link>
            </div>

            <div className="md:col-span-4 space-y-3">
              <p className="text-xs font-mono uppercase tracking-[0.22em] text-[#9E9A93]">
                Dispatch (Code ATELIER15)
              </p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="EMAIL ADDRESS"
                  className="flex-1 px-4 py-3 bg-[#171717] border border-white/25 text-xs font-mono text-white focus:outline-none focus:border-white"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 bg-[#F6F5F2] text-[#0D0D0D] text-xs font-mono uppercase tracking-widest cursor-pointer"
                >
                  {submitting ? "..." : "Send"}
                </button>
              </form>
              {statusMsg && <p className="text-xs font-mono text-[#F6F5F2]">{statusMsg}</p>}
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/15 flex justify-between text-[11px] font-mono text-[#9E9A93]">
            <span>© {new Date().getFullYear()} N°0 ATELIER</span>
            <span>{demoMeta?.code || "MINIMAL"} EDITION</span>
          </div>
        </div>
      </footer>
    );
  }

  if (isBotanica) {
    if (isFuturistic) {
    return (
      <footer className="bg-[#07090F] text-[#F4F7FB] border-t border-white/15">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-3">
              <p className="font-mono text-2xl tracking-[0.2em] text-[#00E5FF]">
                PHANORÉ NEO-ATELIER
              </p>
              <p className="text-xs uppercase tracking-[0.25em] text-[#E6C17A]">
                Walk. Inspect. Wear The Future.
              </p>
              <p className="text-sm text-white/70 max-w-sm">
                Interactive 3D flagship showroom pairing sculpted couture outerwear with refillable photon beauty tech.
              </p>
            </div>
            <div className="md:col-span-3 space-y-2.5 text-xs font-mono uppercase tracking-[0.18em]">
              <p className="text-[#E6C17A] pb-1">Showroom</p>
              <Link href="/demos/atelier-3d" className="block hover:text-[#00E5FF]">3D Flagship Floor</Link>
              <Link href="/shop" className="block hover:text-[#00E5FF]">Full Catalog</Link>
              <Link href="/account" className="block hover:text-[#00E5FF]">Client Pass</Link>
            </div>
            <div className="md:col-span-4 space-y-3">
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#00E5FF]">
                Private Access · Code FUTURE20
              </p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ENTER EMAIL"
                  className="flex-1 px-4 py-3 rounded-full bg-[#0D111C] border border-white/20 text-xs font-mono text-white focus:outline-none focus:border-[#00E5FF]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-full bg-[#00E5FF] text-[#07090F] text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {submitting ? "..." : "Join"}
                </button>
              </form>
              {statusMsg && <p className="text-xs text-[#00E5FF]">{statusMsg}</p>}
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-white/10 flex justify-between text-[11px] font-mono text-white/55">
            <span>© {new Date().getFullYear()} PHANORÉ NEO-ATELIER 2030</span>
            <span>WEBGL 3D FLAGSHIP</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
      <footer className="bg-[#162C23] text-[#FBF9F4] border-t border-[#D8C3A5]/30">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-3">
              <p className="font-editorial text-3xl tracking-[0.14em] font-semibold">
                PHANORÉ BOTANICA
              </p>
              <p className="text-xs uppercase tracking-[0.25em] text-[#D8C3A5]">
                Clean Rituals For Every Chapter
              </p>
              <p className="text-sm text-[#FBF9F4]/80 max-w-sm leading-relaxed">
                Refillable apothecary skincare &amp; breathable mineral tints formulated for both twenty-somethings and silver-haired grace.
              </p>
            </div>
            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-[#D8C3A5]">Apothecary</p>
              <Link href="/demos/botanica" className="block hover:text-[#D8C3A5]">Botanica Home</Link>
              <Link href="/shop" className="block hover:text-[#D8C3A5]">All Clean Formulas</Link>
              <Link href="/faq" className="block hover:text-[#D8C3A5]">Ingredients &amp; FAQ</Link>
              <Link href="/contact" className="block hover:text-[#D8C3A5]">Skin Concierge</Link>
            </div>
            <div className="md:col-span-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#D8C3A5]">
                Gentle Notes &amp; 15% Off (BOTANICA15)
              </p>
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-3 rounded-full bg-[#1E3A2F] border border-[#D8C3A5]/40 text-sm text-white placeholder:text-white/50 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-full bg-[#B85D3B] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {submitting ? "..." : "Subscribe"}
                </button>
              </form>
              {statusMsg && <p className="text-xs text-[#D8C3A5]">{statusMsg}</p>}
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-white/15 flex flex-wrap justify-between gap-4 text-xs text-white/65">
            <span>© {new Date().getFullYear()} Phanoré Botanica · Dermatologist Tested</span>
            <span>Refillable · Fragrance-Free · Cruelty-Free</span>
          </div>
        </div>
      </footer>
    );
  }

  if (isFuturistic) {
    return (
      <footer className="bg-[#07090F] text-[#F4F7FB] border-t border-white/15">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-3">
              <p className="font-mono text-2xl tracking-[0.2em] text-[#00E5FF]">
                PHANORÉ NEO-ATELIER
              </p>
              <p className="text-xs uppercase tracking-[0.25em] text-[#E6C17A]">
                Walk. Inspect. Wear The Future.
              </p>
              <p className="text-sm text-white/70 max-w-sm">
                Interactive 3D flagship showroom pairing sculpted couture outerwear with refillable photon beauty tech.
              </p>
            </div>
            <div className="md:col-span-3 space-y-2.5 text-xs font-mono uppercase tracking-[0.18em]">
              <p className="text-[#E6C17A] pb-1">Showroom</p>
              <Link href="/demos/atelier-3d" className="block hover:text-[#00E5FF]">3D Flagship Floor</Link>
              <Link href="/shop" className="block hover:text-[#00E5FF]">Full Catalog</Link>
              <Link href="/account" className="block hover:text-[#00E5FF]">Client Pass</Link>
            </div>
            <div className="md:col-span-4 space-y-3">
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#00E5FF]">
                Private Access · Code FUTURE20
              </p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ENTER EMAIL"
                  className="flex-1 px-4 py-3 rounded-full bg-[#0D111C] border border-white/20 text-xs font-mono text-white focus:outline-none focus:border-[#00E5FF]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-full bg-[#00E5FF] text-[#07090F] text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {submitting ? "..." : "Join"}
                </button>
              </form>
              {statusMsg && <p className="text-xs text-[#00E5FF]">{statusMsg}</p>}
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-white/10 flex justify-between text-[11px] font-mono text-white/55">
            <span>© {new Date().getFullYear()} PHANORÉ NEO-ATELIER 2030</span>
            <span>WEBGL 3D FLAGSHIP</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-[#3B050E] text-[#FDFBF7] border-t border-[#D4AF37]/30">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-5">
            <div>
              <p className="font-editorial text-3xl tracking-[0.22em] font-semibold text-[#FDFBF7]">
                PHANORÉ PARIS
              </p>
              <p className="text-[11px] tracking-[0.32em] uppercase text-[#D4AF37] mt-1">
                Rise Into Timeless Beauty
              </p>
            </div>
            <p className="text-sm text-[#FDFBF7]/75 leading-relaxed max-w-sm">
              Luxury complexion and skincare-infused cosmetics crafted for women who wear confidence, not trends.
            </p>
            <div className="text-xs text-[#FDFBF7]/70 space-y-1">
              <p>Shade Concierge: +1 (800) 555-0199</p>
              <p>Email: concierge@phanorebeauty.com</p>
              <p>Flagship Studio: Riga &amp; Paris Maison</p>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#D4AF37]">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FDFBF7]/80">
              <li><Link href="/shop" className="hover:text-[#D4AF37] transition-colors">All Formulations</Link></li>
              <li><Link href="/shop?category=face-complexion" className="hover:text-[#D4AF37] transition-colors">Face &amp; Complexion</Link></li>
              <li><Link href="/shop?category=skincare-prep" className="hover:text-[#D4AF37] transition-colors">Skincare Prep</Link></li>
              <li><Link href="/shop?category=eye-collection" className="hover:text-[#D4AF37] transition-colors">Eye Collection</Link></li>
              <li><Link href="/shop?category=lips" className="hover:text-[#D4AF37] transition-colors">Velvet Lips</Link></li>
              <li><Link href="/shop?category=luxury-sets" className="hover:text-[#D4AF37] transition-colors">Luxury Coffrets</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#D4AF37]">
              La Maison
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FDFBF7]/80">
              <li><Link href="/about" className="hover:text-[#D4AF37] transition-colors">Our Story</Link></li>
              <li><Link href="/contact" className="hover:text-[#D4AF37] transition-colors">Shade Concierge</Link></li>
              <li><Link href="/faq" className="hover:text-[#D4AF37] transition-colors">FAQ &amp; Shade Guarantee</Link></li>
              <li><Link href="/account" className="hover:text-[#D4AF37] transition-colors">Client Account</Link></li>
              <li><Link href="/policies/shipping-returns" className="hover:text-[#D4AF37] transition-colors">Shipping &amp; Returns</Link></li>
              <li><Link href="/policies/privacy" className="hover:text-[#D4AF37] transition-colors">Privacy &amp; Terms</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#D4AF37]">
              Join The Inner Circle
            </h3>
            <p className="text-sm text-[#FDFBF7]/80 leading-relaxed">
              Receive 15% off your inaugural ritual, early shade releases, and private Paris salon invitations.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 px-4 py-3 rounded-full bg-[#2D0A10] border border-[#D4AF37]/35 text-sm text-[#FDFBF7] placeholder:text-[#FDFBF7]/45 focus:outline-none focus:border-[#D4AF37]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-full bg-[#D4AF37] text-[#2D0A10] text-xs font-bold uppercase tracking-[0.18em] hover:bg-[#e5c352] transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? "Joining..." : "Subscribe"}
              </button>
            </form>
            {statusMsg && <p className="text-xs text-[#D4AF37]">{statusMsg}</p>}
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-[#FDFBF7]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FDFBF7]/60">
          <p>© {new Date().getFullYear()} Phanoré Paris Beauty. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/policies/privacy" className="hover:text-[#D4AF37]">Privacy Policy</Link>
            <Link href="/policies/terms" className="hover:text-[#D4AF37]">Terms of Service</Link>
            <Link href="/policies/shipping-returns" className="hover:text-[#D4AF37]">30-Day Shade Guarantee</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
