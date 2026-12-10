"use client";

import React, { useState } from "react";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function ContactPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState("Shade Match & Product Inquiry");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      await apiFetch("/api/v1/contact", {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName,
          email,
          phone: phone || null,
          topic,
          message,
        }),
      });
      setStatus("Merci. Our Beauty Concierge has received your inquiry and will reply within 24 hours.");
      setFullName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Could not send inquiry");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6B5345]">
          Get In Touch
        </p>
        <h1 className="font-editorial text-5xl font-medium text-[#2D0A10]">
          We&apos;d Love To Hear From You
        </h1>
        <p className="text-sm sm:text-base text-[#6B5345]">
          Have questions about finding your exact shade match, order tracking, or private salon consultations? Our Beauty Concierge is at your service.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          {[
            { icon: Phone, title: "Beauty Concierge (Call or WhatsApp)", detail: "+1 (800) 555-9082 · +371 22831315" },
            { icon: Mail, title: "Email Support", detail: "concierge@phanorebeauty.com · support@phanorebeauty.com" },
            { icon: MapPin, title: "Flagship Studio", detail: "Ziepniekkalns & Bolderaja Studios, Riga · Paris Salon" },
            { icon: Clock, title: "Studio Hours", detail: "Mon – Sat: 09:00 AM – 08:00 PM · Sunday: Closed" },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.title} className="bg-white rounded-2xl border border-[#EAE0D5] p-5 flex gap-4">
                <div className="w-10 h-10 rounded-full bg-[#F7F1E9] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#3B050E]" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6B5345]">{c.title}</p>
                  <p className="text-sm font-medium text-[#2D0A10] mt-1">{c.detail}</p>
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white rounded-3xl border border-[#EAE0D5] p-7 sm:p-9 space-y-4"
        >
          <h2 className="font-editorial text-3xl font-medium text-[#2D0A10]">Send Us A Message</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Full Name *"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
            />
            <input
              type="email"
              required
              placeholder="Email Address *"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
            />
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
            >
              <option>Shade Match &amp; Product Inquiry</option>
              <option>Order &amp; Delivery Status</option>
              <option>Studio / Salon Appointment</option>
              <option>Wholesale &amp; Partnership</option>
            </select>
          </div>
          <textarea
            required
            rows={4}
            placeholder="How may our Beauty Concierge assist you? *"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
          />

          {status && (
            <p className="text-xs text-[#3B050E] bg-[#F7F1E9] border border-[#D4AF37]/40 p-3.5 rounded-xl">
              {status}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#5C1824] cursor-pointer disabled:opacity-60"
          >
            <Send className="w-4 h-4 text-[#D4AF37]" />
            {submitting ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </div>
  );
}
