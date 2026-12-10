"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, CreditCard, Lock, ShieldCheck, XCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatINR } from "@/lib/format";
import type { Order } from "@/types";

interface PendingPayU {
  order: Order;
  mode: string;
  params: Record<string, string>;
}

function PayUSimulatorContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderParam = searchParams.get("order") || "";

  const [pending, setPending] = useState<PendingPayU | null>(null);
  const [method, setMethod] = useState<"upi" | "card" | "netbanking">("upi");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("phanore_payu_pending");
      if (raw) {
        setPending(JSON.parse(raw));
      }
    } catch {
      // ignore
    }
  }, []);

  const handleOutcome = async (outcome: "success" | "failure") => {
    if (!pending?.params?.txnid) return;
    setProcessing(true);
    setError(null);
    try {
      const res = await apiFetch<{
        order_number: string;
        payment_status: string;
      }>("/api/v1/payments/payu/simulate", {
        method: "POST",
        body: JSON.stringify({
          txnid: pending.params.txnid,
          outcome,
        }),
      });
      sessionStorage.removeItem("phanore_payu_pending");
      router.push(
        `/checkout/status?order=${encodeURIComponent(res.order_number)}&status=${encodeURIComponent(res.payment_status)}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment simulation failed");
      setProcessing(false);
    }
  };

  if (!pending) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-editorial text-3xl text-[#2D0A10]">PayU Session Expired</h1>
        <p className="text-sm text-[#6B5345]">
          No active PayU checkout payload found for order {orderParam || "unknown"}.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl border border-[#EAE0D5] shadow-xl overflow-hidden">
        <div className="bg-[#3B050E] text-[#FDFBF7] p-6 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#D4AF37] font-semibold">
              PayU India · Test Gateway Simulator
            </p>
            <h1 className="font-editorial text-2xl font-semibold mt-1">
              Phanoré Paris Merchant Checkout
            </h1>
          </div>
          <Lock className="w-6 h-6 text-[#D4AF37]" />
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="p-4 rounded-2xl bg-[#F7F1E9] border border-[#EAE0D5] flex items-center justify-between">
            <div>
              <p className="text-xs text-[#6B5345]">Order {pending.order.order_number}</p>
              <p className="text-xs font-mono text-[#2D0A10] mt-0.5">
                TXN: {pending.params.txnid}
              </p>
            </div>
            <p className="font-editorial text-3xl font-semibold text-[#3B050E]">
              {formatINR(pending.order.total_amount)}
            </p>
          </div>

          <div className="text-xs text-[#6B5345] bg-[#FDFBF7] p-3.5 rounded-xl border border-[#EAE0D5] space-y-1">
            <p className="font-semibold text-[#2D0A10] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              Server SHA-512 Request Signature Attached
            </p>
            <p className="font-mono text-[10px] break-all opacity-75">
              hash: {pending.params.hash.slice(0, 48)}...
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6B5345]">
              Select Payment Method
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: "upi", label: "UPI / QR" },
                { id: "card", label: "Credit / Debit" },
                { id: "netbanking", label: "NetBanking" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id as typeof method)}
                  className={`py-3 px-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                    method === m.id
                      ? "border-[#3B050E] bg-[#3B050E]/5 text-[#3B050E]"
                      : "border-[#EAE0D5] text-[#6B5345]"
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              disabled={processing}
              onClick={() => handleOutcome("success")}
              className="py-3.5 px-5 rounded-full bg-emerald-700 text-white text-xs font-semibold uppercase tracking-wider hover:bg-emerald-800 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" />
              {processing ? "Verifying..." : "Authorize Payment"}
            </button>
            <button
              type="button"
              disabled={processing}
              onClick={() => handleOutcome("failure")}
              className="py-3.5 px-5 rounded-full border border-red-300 text-red-700 text-xs font-semibold uppercase tracking-wider hover:bg-red-50 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <XCircle className="w-4 h-4" />
              Simulate Failure
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PayUSimulatorPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center">Loading PayU Gateway...</div>}>
      <PayUSimulatorContent />
    </Suspense>
  );
}
