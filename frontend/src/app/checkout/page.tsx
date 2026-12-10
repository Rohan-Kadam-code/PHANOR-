"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, MapPin, ShieldCheck, Sparkles, Tag } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useDemo } from "@/context/DemoContext";
import { apiFetch, resolveImageUrl } from "@/lib/api";
import { formatINR } from "@/lib/format";
import type { Address, Order } from "@/types";

interface CheckoutInitResponse {
  order: Order;
  mode: string;
  action_url: string;
  params: Record<string, string>;
}

const FALLBACK_PROMOS: Record<string, number> = {
  PHANORE15: 0.15,
  VELVET20: 0.2,
  SILK25: 0.25,
  POP20: 0.2,
  YUZU15: 0.15,
  ATELIER15: 0.15,
  ZERO20: 0.2,
  BOTANICA15: 0.15,
  GLOW20: 0.2,
  FUTURE20: 0.2,
  NEO15: 0.15,
};

export default function CheckoutPage() {
  const router = useRouter();
  const { user, token } = useAuth();
  const { items, subtotal } = useCart();
  const { demoId, demoMeta } = useDemo();

  const promoMap = demoMeta?.promo_codes || FALLBACK_PROMOS;
  const defaultPromoHint = Object.keys(promoMap)[0] || "PHANORE15";

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | "new">("new");

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("India");
  const [notes, setNotes] = useState("");

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.full_name);
      setCustomerEmail((prev) => prev || user.email);
      setCustomerPhone((prev) => prev || user.phone || "");
    }
  }, [user]);

  useEffect(() => {
    if (!token) return;
    apiFetch<Address[]>("/api/v1/account/addresses", {}, token)
      .then((list) => {
        setAddresses(list);
        const def = list.find((a) => a.is_default) || list[0];
        if (def) {
          setSelectedAddressId(def.id);
          setCustomerName(def.recipient_name);
          setCustomerPhone(def.phone);
          setLine1(def.line1);
          setLine2(def.line2 || "");
          setCity(def.city);
          setStateName(def.state);
          setPostalCode(def.postal_code);
          setCountry(def.country);
        }
      })
      .catch(() => {});
  }, [token]);

  const selectSavedAddress = (addr: Address) => {
    setSelectedAddressId(addr.id);
    setCustomerName(addr.recipient_name);
    setCustomerPhone(addr.phone);
    setLine1(addr.line1);
    setLine2(addr.line2 || "");
    setCity(addr.city);
    setStateName(addr.state);
    setPostalCode(addr.postal_code);
    setCountry(addr.country);
  };

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (promoMap[code]) {
      setAppliedPromo(code);
      setPromoError(null);
    } else {
      setAppliedPromo(null);
      setPromoError(`Invalid code for ${demoMeta?.code || demoId}. Try ${Object.keys(promoMap).join(", ")}.`);
    }
  };

  const discountRate = appliedPromo ? promoMap[appliedPromo] || 0 : 0;
  const discountAmount = Math.round(subtotal * discountRate * 100) / 100;
  const taxable = Math.max(0, subtotal - discountAmount);
  const shippingAmount = taxable >= 2500 || items.length === 0 ? 0 : 149;
  const totalAmount = taxable + shippingAmount;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await apiFetch<CheckoutInitResponse>(
        "/api/v1/checkout/init",
        {
          method: "POST",
          body: JSON.stringify({
            customer_email: customerEmail,
            customer_name: customerName,
            customer_phone: customerPhone,
            shipping_address: {
              recipient_name: customerName,
              phone: customerPhone,
              line1,
              line2: line2 || null,
              city,
              state: stateName,
              postal_code: postalCode,
              country,
            },
            items: items.map((i) => ({
              product_id: i.product_id,
              variant_id: i.variant_id || null,
              quantity: i.quantity,
            })),
            promo_code: appliedPromo,
            notes: notes || null,
          }),
        },
        token,
        demoId
      );

      if (res.mode === "simulator") {
        sessionStorage.setItem("phanore_payu_pending", JSON.stringify(res));
        router.push(`/checkout/payu-simulator?order=${encodeURIComponent(res.order.order_number)}`);
        return;
      }

      const form = document.createElement("form");
      form.method = "POST";
      form.action = res.action_url;
      Object.entries(res.params).forEach(([k, v]) => {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = k;
        input.value = v;
        form.appendChild(input);
      });
      document.body.appendChild(form);
      form.submit();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not initiate checkout");
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="font-editorial text-4xl text-[#2D0A10]">Your Couture Bag is Empty</h1>
        <p className="text-sm text-[#6B5345]">Add a formulation to proceed to PayU checkout.</p>
        <Link
          href="/shop"
          className="inline-block px-8 py-3.5 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-[0.2em]"
        >
          Browse The Boutique
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10 space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#6B5345]">
          Secured Checkout · {demoMeta?.brand_title || "Phanoré Paris"} ({demoMeta?.code || "LUX1"})
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#2D0A10]">
          Order &amp; PayU Settlement
        </h1>
      </div>

      <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-8">
          {addresses.length > 0 && (
            <div className="bg-white rounded-3xl p-6 border border-[#EAE0D5] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-2xl font-semibold text-[#2D0A10] flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#3B050E]" /> Saved Addresses
                </h2>
                <button
                  type="button"
                  onClick={() => setSelectedAddressId("new")}
                  className="text-xs font-semibold uppercase tracking-wider text-[#3B050E] hover:underline cursor-pointer"
                >
                  + Enter New Address
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => selectSavedAddress(addr)}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                      selectedAddressId === addr.id
                        ? "border-[#3B050E] bg-[#3B050E]/5 ring-1 ring-[#3B050E]"
                        : "border-[#EAE0D5] hover:border-[#D4AF37]"
                    }`}
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-[#3B050E]">
                      {addr.label}
                    </p>
                    <p className="text-sm font-semibold text-[#2D0A10] mt-1">{addr.recipient_name}</p>
                    <p className="text-xs text-[#6B5345] mt-0.5">
                      {addr.line1}, {addr.city}, {addr.state} {addr.postal_code}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE0D5] space-y-5">
            <h2 className="font-editorial text-2xl font-semibold text-[#2D0A10]">
              Client &amp; Delivery Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
                placeholder="Full Name *"
              />
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
                placeholder="Email Address *"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
                placeholder="Phone Number *"
              />
              <input
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
              />
            </div>
            <input
              required
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
              placeholder="Street Address *"
            />
            <input
              value={line2}
              onChange={(e) => setLine2(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
              placeholder="Apartment / Landmark"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
                placeholder="City *"
              />
              <input
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
                placeholder="State *"
              />
              <input
                required
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
                placeholder="PIN / Postal Code *"
              />
            </div>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
              placeholder="Optional gift note..."
            />
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE0D5] space-y-6 sticky top-28">
          <h2 className="font-editorial text-2xl font-semibold text-[#2D0A10]">Order Summary</h2>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.key} className="flex items-center gap-3 pb-3 border-b border-[#EAE0D5]">
                <img
                  src={resolveImageUrl(item.image_url)}
                  alt={item.name}
                  className="w-14 h-16 rounded-xl object-cover bg-[#F7F1E9] border border-[#EAE0D5]"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#2D0A10] truncate">{item.name}</p>
                  <p className="text-xs text-[#6B5345]">
                    {item.variant_name ? `${item.variant_name} · ` : ""}Qty {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-semibold text-[#2D0A10]">
                  {formatINR(item.unit_price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-[#6B5345] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder={`Privilege code (${defaultPromoHint})`}
                  className="w-full pl-10 pr-3 py-2.5 rounded-full border border-[#EAE0D5] bg-[#FDFBF7] text-xs"
                />
              </div>
              <button
                type="button"
                onClick={applyPromo}
                className="px-5 py-2.5 rounded-full border border-[#3B050E] text-[#3B050E] text-xs font-semibold uppercase tracking-wider hover:bg-[#3B050E] hover:text-[#FDFBF7] cursor-pointer"
              >
                Apply
              </button>
            </div>
            {appliedPromo && (
              <p className="text-xs text-emerald-700 font-medium flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Code {appliedPromo} applied ({discountRate * 100}% off)
              </p>
            )}
            {promoError && <p className="text-xs text-red-700">{promoError}</p>}
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#EAE0D5] text-sm">
            <div className="flex justify-between text-[#6B5345]">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Privilege Discount ({appliedPromo})</span>
                <span>−{formatINR(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#6B5345]">
              <span>Insured Courier Delivery</span>
              <span>{shippingAmount === 0 ? "Complimentary" : formatINR(shippingAmount)}</span>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-[#EAE0D5]">
              <span className="font-semibold text-[#2D0A10]">Total Payable</span>
              <span className="font-editorial text-3xl font-semibold text-[#3B050E]">
                {formatINR(totalAmount)}
              </span>
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-[0.22em] hover:bg-[#5C1824] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Lock className="w-4 h-4 text-[#D4AF37]" />
            {submitting ? "Initiating PayU Gateway..." : `Pay ${formatINR(totalAmount)} With PayU`}
          </button>

          <p className="text-[11px] text-center text-[#6B5345] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#3B050E]" />
            Server-side SHA-512 signed PayU verification
          </p>
        </div>
      </form>
    </div>
  );
}
