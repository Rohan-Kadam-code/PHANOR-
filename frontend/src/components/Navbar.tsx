"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, ShieldCheck, ShoppingBag, User as UserIcon, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { DEMO_PROFILES, useDemo } from "@/context/DemoContext";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const { totalCount, setIsOpen, clearCart } = useCart();
  const { demoId, setDemoId, demoMeta } = useDemo();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const isPop = demoId === "pop1";
  const isKinetic = demoId === "kinetic1";
  const isBotanica = demoId === "heritage1";
  const isFuturistic = demoId === "futuristic1";

  const homeHref =
    demoId === "pop1"
      ? "/demos/pop"
      : demoId === "kinetic1"
      ? "/demos/minimal"
      : demoId === "heritage1"
      ? "/demos/botanica"
      : demoId === "futuristic1"
      ? "/demos/atelier-3d"
      : "/";

  const navLinks = [
    { href: homeHref, label: "Home" },
    { href: "/shop", label: "Shop" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
    { href: "/faq", label: "FAQ" },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    router.push(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
  };

  const defaultPromo = demoMeta
    ? Object.keys(demoMeta.promo_codes || {})[0] || "PHANORE15"
    : "PHANORE15";

  return (
    <header
      className={`sticky top-0 z-40 w-full backdrop-blur-md border-b transition-colors ${
        isPop
          ? "bg-[#FFFDF5]/95 border-[#111111]"
          : isKinetic
          ? "bg-[#F6F5F2]/95 border-[#0D0D0D]/15"
          : isBotanica
          ? "bg-[#FBF9F4]/95 border-[#E2DDD2]"
          : isFuturistic
          ? "bg-[#F6F4FE]/95 border-[#141522]/15 text-[#141522]"
          : "bg-[#FDFBF7]/92 border-[#EAE0D5]"
      }`}
    >
      {/* Announcement Bar */}
      <div
        className={`text-[11px] tracking-[0.22em] uppercase py-2 px-4 text-center transition-colors ${
          isPop
            ? "bg-[#111111] text-[#E8FF3B] font-bold"
            : isKinetic
            ? "bg-[#0D0D0D] text-[#F6F5F2]"
            : isBotanica
            ? "bg-[#1E3A2F] text-[#FBF9F4]"
            : isFuturistic
            ? "bg-gradient-to-r from-[#FF2E7E] via-[#4F46E5] to-[#00B4D8] text-white font-bold"
            : "bg-[#3B050E] text-[#FDFBF7]"
        }`}
      >
        {demoMeta?.code || "LUX1"} Edition &nbsp;•&nbsp; Complimentary Delivery Above ₹2,500
        &nbsp;•&nbsp; Code <span className="underline font-bold">{defaultPromo}</span>
      </div>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand Mark */}
        <Link href={homeHref} className="flex items-center gap-3 group shrink-0">
          {!isKinetic && !isPop && !isBotanica && !isFuturistic && (
            <img
              src="/images/phanore-logo.png"
              alt="Phanore Paris"
              className="h-11 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
          )}
          <div className="flex flex-col leading-none">
            <span
              className={`text-xl tracking-[0.2em] font-semibold ${
                isPop
                  ? "font-black text-[#111111] tracking-tight"
                  : isKinetic
                  ? "font-mono text-[#0D0D0D] tracking-[0.28em]"
                  : isBotanica
                  ? "font-editorial text-[#1E3A2F]"
                  : isFuturistic
                  ? "font-mono text-[#141522] tracking-[0.18em]"
                  : "font-editorial text-[#3B050E]"
              }`}
            >
              {demoMeta?.brand_title || "PHANORÉ"}
            </span>
            <span
              className={`text-[9px] tracking-[0.32em] uppercase mt-0.5 ${
                isFuturistic ? "text-[#FF2E7E] font-bold" : "text-[#6B5345]"
              }`}
            >
              {isPop
                ? "Dopamine Beauty"
                : isKinetic
                ? "Kinetic Minimalism"
                : isBotanica
                ? "Clean Botanical Apothecary"
                : isFuturistic
                ? "2030 Interactive Flagship"
                : "Paris • Haute Beauté"}
            </span>
          </div>
        </Link>

        {/* Center Pill Nav */}
        <nav
          aria-label="Primary"
          className={`hidden lg:flex items-center p-1.5 gap-1 transition-all ${
            isPop
              ? "bg-[#E8FF3B] rounded-full border-2 border-[#111111] shadow-[3px_3px_0_#111111]"
              : isKinetic
              ? "bg-white rounded-none border border-[#0D0D0D]/20"
              : "bg-white rounded-full border border-[#EAE0D5] shadow-[0_4px_20px_rgba(59,5,14,0.05)]"
          }`}
        >
          {navLinks.map((link) => {
            const active =
              link.href === "/" || link.href.startsWith("/demos/")
                ? pathname === link.href || (link.href === "/" && pathname === "/")
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-5 py-2 text-[13px] font-medium tracking-[0.06em] transition-all duration-200 ${
                  isKinetic ? "rounded-none" : "rounded-full"
                } ${
                  active
                    ? isPop
                      ? "bg-[#FF3B5C] text-white font-bold"
                      : isKinetic
                      ? "bg-[#0D0D0D] text-[#F6F5F2]"
                      : isBotanica
                      ? "bg-[#1E3A2F] text-[#FBF9F4]"
                      : "bg-[#3B050E] text-[#FDFBF7] shadow-sm"
                    : "text-[#2D0A10] hover:bg-black/5"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Utility Icons */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user?.role === "admin" && (
            <Link
              href="/admin"
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#D4AF37]/60 bg-[#3B050E]/5 text-[#3B050E] text-xs font-semibold tracking-wider uppercase hover:bg-[#3B050E] hover:text-[#FDFBF7] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
              Admin
            </Link>
          )}

          <button
            type="button"
            aria-label="Search catalog"
            onClick={() => setSearchOpen((v) => !v)}
            className="p-2.5 rounded-full border border-black/15 bg-white text-[#2D0A10] hover:border-[#D4AF37] transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          <Link
            href="/account"
            aria-label="Account"
            className="flex items-center gap-2 px-3 py-2 rounded-full border border-black/15 bg-white text-[#2D0A10] hover:border-[#D4AF37] transition-colors text-xs font-medium"
          >
            <UserIcon className="w-4 h-4" />
            <span className="hidden md:inline">
              {user ? user.full_name.split(" ")[0] : "Account"}
            </span>
          </Link>

          <button
            type="button"
            aria-label="Open shopping bag"
            onClick={() => setIsOpen(true)}
            className={`relative flex items-center gap-2 px-4 py-2 text-xs font-semibold tracking-wider uppercase cursor-pointer transition-colors ${
              isPop
                ? "rounded-full bg-[#FF3B5C] text-white border-2 border-[#111111] shadow-[2px_2px_0_#111111]"
                : isKinetic
                ? "rounded-none bg-[#0D0D0D] text-[#F6F5F2]"
                : isBotanica
                ? "rounded-full bg-[#1E3A2F] text-[#FBF9F4]"
                : isFuturistic
                ? "rounded-full bg-[#FF2E7E] text-white"
                : "rounded-full bg-[#3B050E] text-[#FDFBF7] shadow-sm"
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Bag</span>
            <span
              className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold ${
                isPop
                  ? "bg-[#E8FF3B] text-[#111111]"
                  : isKinetic
                  ? "bg-[#F6F5F2] text-[#0D0D0D]"
                  : "bg-[#D4AF37] text-[#2D0A10]"
              }`}
            >
              {totalCount}
            </span>
          </button>

          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2.5 rounded-full border border-black/15 bg-white text-[#2D0A10]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-black/10 bg-white px-4 py-3">
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex gap-2">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={`Search ${demoMeta?.brand_title || "Phanoré"} formulations...`}
              className="flex-1 px-4 py-2.5 rounded-full border border-black/15 bg-[#FDFBF7] text-sm focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#111111] text-white text-xs font-semibold uppercase tracking-widest cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Nav + Mobile Demo Switcher */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-black/10 bg-white px-4 py-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-4 py-3 rounded-xl text-sm font-medium text-[#2D0A10] hover:bg-black/5"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-black/10 flex flex-wrap gap-2">
            {DEMO_PROFILES.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  clearCart();
                  setDemoId(d.id);
                  setMobileOpen(false);
                  router.push(d.route);
                }}
                className={`px-3.5 py-2 rounded-full text-xs font-bold ${
                  demoId === d.id ? "text-white" : "bg-black/5 text-[#111111]"
                }`}
                style={demoId === d.id ? { backgroundColor: d.badgeColor } : undefined}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
