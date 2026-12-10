"use client";

import React from "react";
import { resolveImageUrl } from "@/lib/api";

interface ShadeProductVisualProps {
  src: string;
  alt: string;
  shadeHex?: string | null;
  shadeName?: string | null;
  className?: string;
}

export function isModelImage(src: string): boolean {
  const lower = src.toLowerCase();
  return lower.includes("model-") || lower.includes("hero-atelier");
}

export default function ShadeProductVisual({
  src,
  alt,
  shadeHex,
  shadeName,
  className = "",
}: ShadeProductVisualProps) {
  const hex = shadeHex || "#C8956B";
  const lower = src.toLowerCase();

  // 1. Model Photos (render crisp & untinted with subtle look badge)
  if (isModelImage(src)) {
    return (
      <div className={`relative w-full h-full overflow-hidden ${className}`}>
        <img
          src={resolveImageUrl(src)}
          alt={alt}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-sm text-white text-[10px] font-semibold tracking-wider uppercase">
          <span
            className="w-2.5 h-2.5 rounded-full border border-white/60"
            style={{ backgroundColor: hex }}
          />
          <span>Model Look{shadeName ? ` · ${shadeName.split("(")[0].trim()}` : ""}</span>
        </div>
      </div>
    );
  }

  // 2. Dynamic Shade-Colored SVG Product & Texture Views
  if (lower.includes("lux-texture.svg")) {
    return (
      <svg viewBox="0 0 600 720" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
        <rect width="600" height="720" fill="#FDFBF7" />
        <ellipse cx="300" cy="390" rx="185" ry="155" fill={hex} fillOpacity="0.22" />
        <path
          d="M125 465 C150 275, 265 190, 395 215 C495 235, 515 355, 438 445 C375 515, 215 555, 125 465 Z"
          fill={hex}
        />
        <path
          d="M180 425 C215 305, 315 248, 412 275"
          stroke="#FFFFFF"
          strokeOpacity="0.45"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <circle cx="305" cy="548" r="32" fill={hex} />
        <circle cx="300" cy="542" r="10" fill="#FFFFFF" fillOpacity="0.4" />
        <text x="300" y="648" textAnchor="middle" fontFamily="Georgia, serif" fontSize="15" letterSpacing="4" fill="#3B050E">
          SILK PIGMENT TEXTURE
        </text>
      </svg>
    );
  }

  if (lower.includes("lux-detail.svg")) {
    return (
      <svg viewBox="0 0 600 720" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
        <rect width="600" height="720" fill="#F7F1E9" />
        <rect x="215" y="130" width="170" height="450" rx="22" fill="#FFFFFF" stroke="#D4AF37" strokeWidth="2.5" />
        <rect x="235" y="215" width="130" height="335" rx="12" fill={hex} />
        <rect x="246" y="228" width="18" height="300" rx="9" fill="#FFFFFF" fillOpacity="0.28" />
        <rect x="235" y="96" width="130" height="94" rx="8" fill="#3B050E" />
        <rect x="235" y="176" width="130" height="16" fill="#D4AF37" />
        <text x="300" y="645" textAnchor="middle" fontFamily="sans-serif" fontSize="12" letterSpacing="3" fill="#6B5345">
          ATELIER BOTTLE DETAIL
        </text>
      </svg>
    );
  }

  if (lower.includes("product-lip-velvet.svg")) {
    return (
      <svg viewBox="0 0 600 760" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
        <rect width="600" height="760" fill="#FDFBF7" />
        <ellipse cx="300" cy="645" rx="120" ry="18" fill="#2D0A10" fillOpacity="0.16" />
        <rect x="234" y="310" width="132" height="328" rx="18" fill="#FFFFFF" fillOpacity="0.7" stroke="#D4AF37" strokeWidth="2" />
        <rect x="248" y="326" width="104" height="278" rx="12" fill={hex} />
        <rect x="256" y="336" width="14" height="255" rx="7" fill="#FFFFFF" fillOpacity="0.28" />
        <rect x="244" y="286" width="112" height="26" rx="3" fill="#D4AF37" />
        <rect x="240" y="135" width="120" height="152" rx="12" fill="#D4AF37" />
        <rect x="240" y="135" width="120" height="16" rx="6" fill="#3B050E" />
        <text x="300" y="468" textAnchor="middle" fontFamily="Georgia, serif" fontSize="16" letterSpacing="4" fill="#FDFBF7">
          PHANORÉ
        </text>
        <text x="300" y="488" textAnchor="middle" fontFamily="sans-serif" fontSize="8" letterSpacing="3" fill="#FDFBF7">
          VELVET MATTE
        </text>
      </svg>
    );
  }

  if (lower.includes("product-primer.svg")) {
    return (
      <svg viewBox="0 0 600 760" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
        <rect width="600" height="760" fill="#FDFBF7" />
        <ellipse cx="300" cy="642" rx="145" ry="22" fill="#2D0A10" fillOpacity="0.14" />
        <rect x="208" y="245" width="184" height="388" rx="22" fill={hex} fillOpacity="0.72" stroke="#D4AF37" strokeWidth="2" />
        <rect x="220" y="260" width="160" height="358" rx="14" fill="#FFFFFF" fillOpacity="0.25" />
        <line x1="300" y1="245" x2="300" y2="615" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="3" />
        <rect x="234" y="340" width="132" height="190" rx="4" fill="#FDFBF7" fillOpacity="0.94" stroke="#D4AF37" strokeWidth="1.2" />
        <text x="300" y="395" textAnchor="middle" fontFamily="Georgia, serif" fontSize="18" letterSpacing="4" fill="#3B050E">
          PHANORÉ
        </text>
        <text x="300" y="454" textAnchor="middle" fontFamily="Georgia, serif" fontSize="13" fill="#2D0A10">
          Luminous Glow
        </text>
        <text x="300" y="474" textAnchor="middle" fontFamily="sans-serif" fontSize="9" letterSpacing="1.5" fill="#6B5345">
          SETTING &amp; PRIMER
        </text>
        <rect x="272" y="216" width="56" height="30" rx="3" fill="#D4AF37" />
        <rect x="262" y="142" width="76" height="74" rx="10" fill="#D4AF37" />
        <rect x="262" y="142" width="76" height="12" rx="4" fill="#3B050E" />
      </svg>
    );
  }

  if (lower.includes("product-eye-duo.svg")) {
    return (
      <svg viewBox="0 0 600 760" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
        <rect width="600" height="760" fill="#FDFBF7" />
        <path d="M120 560 C210 470, 390 470, 480 390" stroke={hex} strokeWidth="22" strokeLinecap="round" strokeOpacity="0.35" />
        <g transform="translate(185, 130)">
          <rect x="0" y="155" width="66" height="350" rx="14" fill={hex} stroke="#3B050E" strokeWidth="2" />
          <rect x="0" y="142" width="66" height="18" fill="#D4AF37" />
          <rect x="6" y="10" width="54" height="132" rx="10" fill="#D4AF37" />
        </g>
        <g transform="translate(345, 115)">
          <polygon points="22,0 28,48 16,48" fill={hex} />
          <rect x="14" y="48" width="16" height="44" fill="#D4AF37" />
          <rect x="8" y="92" width="28" height="425" rx="10" fill={hex} stroke="#3B050E" strokeWidth="2" />
          <rect x="8" y="210" width="28" height="8" fill="#D4AF37" />
        </g>
      </svg>
    );
  }

  if (lower.includes("pop-blush.svg")) {
    return (
      <svg viewBox="0 0 600 720" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
        <rect width="600" height="720" fill="#FFFDF5" />
        <circle cx="300" cy="360" r="220" fill="#E8FF3B" stroke="#111111" strokeWidth="5" />
        <rect x="195" y="180" width="210" height="360" rx="44" fill={hex} stroke="#111111" strokeWidth="6" />
        <rect x="195" y="140" width="210" height="80" rx="22" fill="#1D39FF" stroke="#111111" strokeWidth="6" />
        <rect x="220" y="275" width="160" height="190" rx="16" fill="#FFFDF5" stroke="#111111" strokeWidth="4" />
        <text x="300" y="340" textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize="24" fill="#111111">
          POP!
        </text>
        <text x="300" y="378" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="14" fill={hex}>
          CLOUD JELLY
        </text>
        <text x="300" y="404" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="12" fill="#111111">
          BLUSH STICK
        </text>
      </svg>
    );
  }

  if (lower.includes("pop-lip.svg")) {
    return (
      <svg viewBox="0 0 600 720" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
        <rect width="600" height="720" fill="#E8FF3B" />
        <rect x="60" y="60" width="480" height="600" rx="36" fill="#FFFDF5" stroke="#111111" strokeWidth="6" />
        <rect x="235" y="250" width="130" height="295" rx="24" fill={hex} stroke="#111111" strokeWidth="6" />
        <rect x="248" y="270" width="22" height="240" rx="11" fill="#FFFFFF" fillOpacity="0.4" />
        <rect x="225" y="135" width="150" height="125" rx="18" fill="#111111" stroke="#111111" strokeWidth="5" />
        <rect x="242" y="152" width="116" height="24" rx="8" fill="#E8FF3B" />
        <text x="300" y="410" textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize="18" fill="#FFFDF5">
          YUZU
        </text>
        <text x="300" y="434" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="11" fill="#E8FF3B">
          PEPTIDE GLAZE
        </text>
      </svg>
    );
  }

  if (lower.includes("pop-liner.svg")) {
    return (
      <svg viewBox="0 0 600 720" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
        <rect width="600" height="720" fill="#FFFDF5" />
        <path d="M80 540 C190 360, 410 360, 520 180" stroke={hex} strokeWidth="26" strokeLinecap="round" />
        <path d="M90 565 C200 385, 420 385, 530 205" stroke="#E8FF3B" strokeWidth="12" strokeLinecap="round" />
        <g transform="rotate(-24 300 360)">
          <rect x="268" y="120" width="64" height="420" rx="18" fill={hex} stroke="#111111" strokeWidth="6" />
          <polygon points="300,55 322,120 278,120" fill="#111111" />
          <rect x="268" y="210" width="64" height="28" fill="#E8FF3B" stroke="#111111" strokeWidth="4" />
          <text x="300" y="370" textAnchor="middle" transform="rotate(-90 300 370)" fontFamily="Arial Black, sans-serif" fontSize="18" fill="#FFFDF5">
            CHROME INK
          </text>
        </g>
      </svg>
    );
  }

  if (lower.includes("pop-mist.svg")) {
    return (
      <svg viewBox="0 0 600 720" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
        <rect width="600" height="720" fill="#1D39FF" />
        <rect x="55" y="55" width="490" height="610" rx="40" fill="#FFFDF5" stroke="#111111" strokeWidth="6" />
        <rect x="195" y="225" width="210" height="350" rx="34" fill={hex} stroke="#111111" strokeWidth="6" />
        <rect x="245" y="135" width="110" height="90" rx="16" fill="#FF3B5C" stroke="#111111" strokeWidth="6" />
        <rect x="222" y="300" width="156" height="190" rx="18" fill="#FFFDF5" stroke="#111111" strokeWidth="4" />
        <text x="300" y="365" textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize="22" fill="#111111">
          MATCHA
        </text>
        <text x="300" y="395" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="13" fill="#1D39FF">
          GRIP + GLOW
        </text>
      </svg>
    );
  }

  if (lower.includes("pop-box.svg")) {
    return (
      <svg viewBox="0 0 600 720" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
        <rect width="600" height="720" fill="#FFFDF5" />
        <rect x="100" y="160" width="400" height="410" rx="28" fill="#1D39FF" stroke="#111111" strokeWidth="7" />
        <rect x="128" y="188" width="344" height="354" rx="18" fill="#E8FF3B" stroke="#111111" strokeWidth="5" />
        <rect x="155" y="255" width="290" height="220" rx="16" fill={hex} stroke="#111111" strokeWidth="5" />
        <text x="300" y="345" textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize="30" fill="#FFFDF5">
          POP! BOX
        </text>
        <text x="300" y="385" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="14" fill="#111111">
          4-PIECE DROP KIT
        </text>
      </svg>
    );
  }

  if (lower.includes("pop-texture.svg")) {
    return (
      <svg viewBox="0 0 600 720" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
        <rect width="600" height="720" fill="#FFFDF5" />
        <path
          d="M110 430 C160 210, 410 180, 480 330 C520 420, 410 530, 260 515 C160 505, 95 480, 110 430 Z"
          fill={hex}
          stroke="#111111"
          strokeWidth="6"
        />
        <circle cx="430" cy="195" r="46" fill="#E8FF3B" stroke="#111111" strokeWidth="5" />
        <text x="300" y="645" textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize="18" fill="#111111">
          PIGMENT SWATCH
        </text>
      </svg>
    );
  }

  if (lower.includes("pop-detail.svg")) {
    return (
      <svg viewBox="0 0 600 720" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
        <rect width="600" height="720" fill="#E8FF3B" />
        <rect x="175" y="135" width="250" height="445" rx="34" fill="#FFFDF5" stroke="#111111" strokeWidth="6" />
        <rect x="220" y="210" width="160" height="295" rx="22" fill={hex} stroke="#111111" strokeWidth="5" />
        <rect x="220" y="160" width="160" height="55" rx="14" fill="#1D39FF" stroke="#111111" strokeWidth="5" />
        <text x="300" y="645" textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize="16" fill="#111111">
          STUDIO SILHOUETTE
        </text>
      </svg>
    );
  }

  if (
    lower.includes("min-veil.svg") ||
    lower.includes("min-mist.svg") ||
    lower.includes("min-gel.svg") ||
    lower.includes("min-balm.svg") ||
    lower.includes("min-edit.svg") ||
    lower.includes("min-texture.svg") ||
    lower.includes("min-detail.svg")
  ) {
    if (lower.includes("min-texture.svg")) {
      return (
        <svg viewBox="0 0 600 720" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
          <rect width="600" height="720" fill="#F6F5F2" />
          <circle cx="300" cy="340" r="155" fill={hex} />
          <circle cx="300" cy="340" r="185" stroke="#0D0D0D" strokeOpacity="0.25" strokeWidth="1.5" />
          <text x="300" y="635" textAnchor="middle" fontFamily="monospace" fontSize="12" letterSpacing="4" fill="#0D0D0D">
            BIO-FERMENT SWATCH
          </text>
        </svg>
      );
    }
    if (lower.includes("min-detail.svg")) {
      return (
        <svg viewBox="0 0 600 720" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
          <rect width="600" height="720" fill="#EFECE6" />
          <rect x="220" y="140" width="160" height="420" fill="#FFFFFF" stroke="#0D0D0D" strokeWidth="1.5" />
          <rect x="240" y="215" width="120" height="310" fill={hex} />
          <rect x="240" y="140" width="120" height="75" fill="#0D0D0D" />
          <text x="300" y="635" textAnchor="middle" fontFamily="monospace" fontSize="12" letterSpacing="4" fill="#0D0D0D">
            ARCHITECTURAL PROFILE
          </text>
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 600 720" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
        <rect width="600" height="720" fill="#F6F5F2" />
        <rect x="210" y="205" width="180" height="370" rx="4" fill={hex} stroke="#0D0D0D" strokeWidth="1.5" />
        <rect x="242" y="125" width="116" height="80" fill="#0D0D0D" />
        <line x1="210" y1="305" x2="390" y2="305" stroke="#0D0D0D" strokeWidth="1" />
        <text x="300" y="375" textAnchor="middle" fontFamily="Helvetica, Arial, sans-serif" fontSize="22" letterSpacing="6" fill="#0D0D0D">
          N°0
        </text>
        <text x="300" y="408" textAnchor="middle" fontFamily="Helvetica, Arial, sans-serif" fontSize="10" letterSpacing="3" fill="#0D0D0D">
          ATELIER FORMULA
        </text>
      </svg>
    );
  }

  if (
    lower.includes("bot-serum.svg") ||
    lower.includes("bot-tint.svg") ||
    lower.includes("bot-eye.svg") ||
    lower.includes("bot-balm.svg") ||
    lower.includes("bot-set.svg") ||
    lower.includes("bot-detail.svg") ||
    lower.includes("bot-texture.svg")
  ) {
    if (lower.includes("bot-texture.svg")) {
      return (
        <svg viewBox="0 0 600 720" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
          <rect width="600" height="720" fill="#FBF9F4" />
          <path
            d="M135 450 C175 245, 395 215, 455 340 C490 420, 390 520, 240 505 C155 495, 115 480, 135 450 Z"
            fill={hex}
            fillOpacity="0.9"
          />
          <circle cx="405" cy="215" r="34" fill="#1E3A2F" fillOpacity="0.14" />
          <text x="300" y="645" textAnchor="middle" fontFamily="Georgia, serif" fontSize="15" letterSpacing="4" fill="#1E3A2F">
            BOTANICAL TEXTURE
          </text>
        </svg>
      );
    }
    if (lower.includes("bot-detail.svg")) {
      return (
        <svg viewBox="0 0 600 720" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
          <rect width="600" height="720" fill="#F4F1EA" />
          <rect x="220" y="140" width="160" height="430" rx="22" fill="#FFFFFF" stroke="#1E3A2F" strokeWidth="2" />
          <rect x="238" y="220" width="124" height="315" rx="14" fill={hex} />
          <rect x="238" y="125" width="124" height="90" rx="10" fill="#1E3A2F" />
          <text x="300" y="645" textAnchor="middle" fontFamily="sans-serif" fontSize="12" letterSpacing="3" fill="#1E3A2F">
            REFILLABLE APOTHECARY GLASS
          </text>
        </svg>
      );
    }
    if (lower.includes("bot-balm.svg")) {
      return (
        <svg viewBox="0 0 600 720" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
          <rect width="600" height="720" fill="#F7F3EA" />
          <ellipse cx="300" cy="605" rx="115" ry="16" fill="#1E3A2F" fillOpacity="0.14" />
          <rect x="235" y="300" width="130" height="285" rx="20" fill="#1E3A2F" />
          <rect x="252" y="175" width="96" height="130" rx="14" fill={hex} />
          <text x="300" y="455" textAnchor="middle" fontFamily="Georgia, serif" fontSize="15" letterSpacing="3" fill="#FBF9F4">
            CHEEK &amp; LIP
          </text>
        </svg>
      );
    }
    if (lower.includes("bot-set.svg")) {
      return (
        <svg viewBox="0 0 600 720" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
          <rect width="600" height="720" fill="#FBF9F4" />
          <rect x="115" y="185" width="370" height="390" rx="22" fill="#1E3A2F" stroke={hex} strokeWidth="4" />
          <rect x="140" y="210" width="320" height="340" rx="14" fill="none" stroke="#D8C3A5" strokeWidth="1.2" />
          <circle cx="300" cy="295" r="24" fill={hex} />
          <text x="300" y="365" textAnchor="middle" fontFamily="Georgia, serif" fontSize="24" letterSpacing="4" fill="#FBF9F4">
            PHANORÉ
          </text>
          <text x="300" y="398" textAnchor="middle" fontFamily="sans-serif" fontSize="11" letterSpacing="3" fill="#D8C3A5">
            MULTI-GEN RADIANCE
          </text>
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 600 720" className={`w-full h-full ${className}`} fill="none" aria-label={alt}>
        <rect width="600" height="720" fill="#FBF9F4" />
        <ellipse cx="300" cy="605" rx="135" ry="18" fill="#1E3A2F" fillOpacity="0.14" />
        <rect x="210" y="235" width="180" height="355" rx="24" fill={hex} fillOpacity="0.92" stroke="#1E3A2F" strokeWidth="2" />
        <rect x="234" y="335" width="132" height="165" rx="6" fill="#FBF9F4" stroke="#1E3A2F" strokeWidth="1.2" />
        <text x="300" y="390" textAnchor="middle" fontFamily="Georgia, serif" fontSize="16" letterSpacing="3" fill="#1E3A2F">
          PHANORÉ
        </text>
        <text x="300" y="415" textAnchor="middle" fontFamily="sans-serif" fontSize="9" letterSpacing="3" fill="#B85D3B">
          BOTANICA
        </text>
        <text x="300" y="455" textAnchor="middle" fontFamily="Georgia, serif" fontSize="12" fill="#19241E">
          Clean Apothecary
        </text>
        <rect x="255" y="155" width="90" height="80" rx="10" fill="#1E3A2F" />
      </svg>
    );
  }

  // 3. Real Raster Studio Bottle Photo (e.g. product-foundation.png) with live Shade Tint Overlay
  return (
    <div
      className={`relative w-full h-full overflow-hidden flex items-center justify-center ${className}`}
      style={{
        background: `radial-gradient(circle at 50% 48%, ${hex}44 0%, #F7F1E9 70%)`,
      }}
    >
      <img
        src={resolveImageUrl(src)}
        alt={alt}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      {/* Localized optical pigment glaze centered on the glass bottle body */}
      {shadeHex && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[24%] top-[28%] bottom-[16%] rounded-3xl transition-colors duration-300"
          style={{
            backgroundColor: hex,
            mixBlendMode: "color",
            opacity: 0.72,
          }}
        />
      )}
      {shadeHex && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[26%] top-[32%] bottom-[18%] rounded-3xl transition-colors duration-300"
          style={{
            backgroundColor: hex,
            mixBlendMode: "multiply",
            opacity: 0.25,
          }}
        />
      )}
      {shadeHex && (
        <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm border border-black/10 text-[10px] font-semibold text-[#2D0A10]">
          <span
            className="w-3 h-3 rounded-full border border-black/20"
            style={{ backgroundColor: hex }}
          />
          <span>{shadeName ? shadeName.split("(")[0].trim() : "Shade Tone"}</span>
        </div>
      )}
    </div>
  );
}
