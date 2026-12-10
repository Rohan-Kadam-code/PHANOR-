import Link from "next/link";
import { Droplets, ShieldCheck, Sparkles } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6B5345]">
            La Maison Phanoré Paris
          </p>
          <h1 className="font-editorial text-5xl sm:text-6xl font-medium text-[#2D0A10] leading-tight">
            Crafted For Women Who Wear <span className="italic text-[#3B050E]">Confidence</span>, Not Trends.
          </h1>
          <p className="text-base text-[#6B5345] leading-relaxed">
            Born between Parisian formulation laboratories and modern studios, Phanoré Paris bridges haute-beauté artistry with clinically proven skin nourishment. Every bottle is engineered so your complexion breathes, glows, and stays luminous for 24 hours.
          </p>
          <Link
            href="/shop"
            className="inline-block px-8 py-3.5 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-[0.2em]"
          >
            Explore Our Formulations
          </Link>
        </div>

        <div className="lg:col-span-6">
          <img
            src="/images/hero-atelier.jpg"
            alt="Phanore Paris Formulation Studio"
            className="rounded-[2rem] border border-[#EAE0D5] shadow-xl w-full object-cover aspect-[4/3]"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: Sparkles,
            title: "Light-Diffusing Mineral Pigments",
            body: "True-to-tone pigments suspend evenly without oxidizing or settling into fine lines.",
          },
          {
            icon: Droplets,
            title: "Botanical Skincare Elixir",
            body: "Rosa Damascena distillate, niacinamide, and hyaluronic acid nourish skin all day.",
          },
          {
            icon: ShieldCheck,
            title: "30-Day Shade Guarantee",
            body: "Every complexion purchase includes complimentary concierge matching and free shade exchanges.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="bg-white rounded-3xl border border-[#EAE0D5] p-7 space-y-3">
              <Icon className="w-6 h-6 text-[#D4AF37]" />
              <h2 className="font-editorial text-2xl font-semibold text-[#2D0A10]">{item.title}</h2>
              <p className="text-sm text-[#6B5345] leading-relaxed">{item.body}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
