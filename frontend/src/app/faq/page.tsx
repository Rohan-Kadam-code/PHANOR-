"use client";

import React, { useState } from "react";

const FAQS = [
  {
    category: "Shade Matching",
    q: "How do I find my exact foundation shade match?",
    a: "Identify your skin depth (Fair, Light, Medium, Tan, or Deep) and undertone (Cool, Warm, or Neutral). Our Shade Concierge team is also happy to verify your match via concierge@phanorebeauty.com.",
  },
  {
    category: "Shipping & Returns",
    q: "What if the shade I ordered isn't the right match for my skin?",
    a: "Every order includes our 30-Day Shade Guarantee. Contact our concierge team with your order number and we will arrange a complimentary exchange for your ideal shade.",
  },
  {
    category: "Formula & Ingredients",
    q: "Are Phanoré Paris formulations suitable for sensitive skin?",
    a: "Yes. All Phanoré complexion products are dermatologist-tested, paraben-free, cruelty-free, and enriched with Rosa Damascena water and hyaluronic acid.",
  },
  {
    category: "Application",
    q: "How do I achieve 24-hour crease-free luminous wear?",
    a: "Follow The Phanore Ritual: prep with Luminous Glow Setting Spray & Primer, blend 1–2 pumps of Radiant Silk Liquid Foundation outward with a damp sponge, and mist once more to lock.",
  },
  {
    category: "Shipping & Returns",
    q: "How quickly are orders dispatched and delivered?",
    a: "Orders are dispatched within 24–48 business hours via insured courier. Delivery is complimentary on all orders above ₹2,500.",
  },
];

export default function FaqPage() {
  const [filter, setFilter] = useState("All");
  const categories = ["All", "Shade Matching", "Formula & Ingredients", "Application", "Shipping & Returns"];
  const visible = filter === "All" ? FAQS : FAQS.filter((f) => f.category === filter);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-10">
      <div className="text-center space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6B5345]">
          Got Questions?
        </p>
        <h1 className="font-editorial text-5xl font-medium text-[#2D0A10]">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider cursor-pointer ${
              filter === cat ? "bg-[#3B050E] text-[#FDFBF7]" : "bg-white border border-[#EAE0D5] text-[#2D0A10]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {visible.map((item) => (
          <div key={item.q} className="bg-white rounded-2xl border border-[#EAE0D5] p-6 space-y-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
              {item.category}
            </span>
            <h2 className="font-editorial text-2xl font-semibold text-[#2D0A10]">{item.q}</h2>
            <p className="text-sm text-[#6B5345] leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
