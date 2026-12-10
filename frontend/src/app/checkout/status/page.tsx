"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Package, ShieldCheck, XCircle } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { apiFetch } from "@/lib/api";
import { formatDate, formatINR } from "@/lib/format";
import type { Order } from "@/types";

function StatusContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("order") || "";
  const { clearCart } = useCart();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderNumber) {
      setLoading(false);
      return;
    }
    apiFetch<Order>(`/api/v1/orders/${encodeURIComponent(orderNumber)}`)
      .then((data) => {
        setOrder(data);
        if (data.payment_status === "paid") {
          clearCart();
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [orderNumber]);

  if (loading) {
    return <div className="max-w-2xl mx-auto px-4 py-24 text-center">Verifying order status...</div>;
  }

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-editorial text-4xl text-[#2D0A10]">Order Not Found</h1>
        <Link href="/shop" className="inline-block px-7 py-3 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs uppercase tracking-widest">
          Return To Shop
        </Link>
      </div>
    );
  }

  const paid = order.payment_status === "paid";
  const payment = order.payments?.[0];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <div className="bg-white rounded-[2rem] border border-[#EAE0D5] p-8 sm:p-10 space-y-8 shadow-sm">
        <div className="text-center space-y-3">
          {paid ? (
            <CheckCircle2 className="w-14 h-14 text-emerald-700 mx-auto" />
          ) : (
            <XCircle className="w-14 h-14 text-red-700 mx-auto" />
          )}
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#6B5345]">
            {paid ? "Payment Verified via PayU" : "Payment Unsuccessful"}
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#2D0A10]">
            {paid ? "Merci. Your Order is Confirmed." : "Payment Could Not Be Completed"}
          </h1>
          <p className="text-sm text-[#6B5345]">
            Order <strong>{order.order_number}</strong> · Placed on {formatDate(order.created_at)}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F7F1E9] p-5 rounded-2xl border border-[#EAE0D5] text-xs">
          <div className="space-y-1">
            <p className="uppercase tracking-wider font-semibold text-[#6B5345]">Delivery Address</p>
            <p className="font-semibold text-[#2D0A10] text-sm">{order.customer_name}</p>
            <p className="text-[#6B5345]">
              {order.shipping_address.line1}, {order.shipping_address.city},{" "}
              {order.shipping_address.state} {order.shipping_address.postal_code}
            </p>
          </div>
          <div className="space-y-1">
            <p className="uppercase tracking-wider font-semibold text-[#6B5345]">PayU Settlement</p>
            <p className="font-semibold text-[#2D0A10] text-sm">
              {formatINR(order.total_amount)} ({order.payment_status.toUpperCase()})
            </p>
            {payment && (
              <p className="text-[#6B5345] font-mono">
                Ref: {payment.mihpayid || payment.txnid}
                {payment.hash_verified ? " · SHA-512 Verified" : ""}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="font-editorial text-2xl font-semibold text-[#2D0A10] flex items-center gap-2">
            <Package className="w-5 h-5 text-[#3B050E]" /> Curated Items
          </h2>
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between py-3 border-b border-[#EAE0D5] text-sm"
            >
              <div>
                <p className="font-semibold text-[#2D0A10]">{item.product_name}</p>
                <p className="text-xs text-[#6B5345]">
                  {item.variant_name ? `${item.variant_name} · ` : ""}Qty {item.quantity}
                </p>
              </div>
              <span className="font-semibold text-[#2D0A10]">{formatINR(item.line_total)}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link
            href="/account"
            className="px-7 py-3.5 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-[0.2em]"
          >
            View Order History
          </Link>
          <Link
            href="/shop"
            className="px-7 py-3.5 rounded-full border border-[#EAE0D5] text-[#2D0A10] text-xs font-semibold uppercase tracking-[0.2em] hover:border-[#D4AF37]"
          >
            Continue Shopping
          </Link>
        </div>

        <p className="text-center text-[11px] text-[#6B5345] flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#3B050E]" />
          A confirmation receipt has been dispatched to {order.customer_email}.
        </p>
      </div>
    </div>
  );
}

export default function CheckoutStatusPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center">Loading Order Receipt...</div>}>
      <StatusContent />
    </Suspense>
  );
}
