"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LogOut, MapPin, Package, Plus, ShieldCheck, Trash2, User as UserIcon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import { formatDate, formatINR } from "@/lib/format";
import type { Address, Order } from "@/types";

export default function AccountPage() {
  const { user, token, loading, login, register, logout, refreshProfile } = useAuth();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [tab, setTab] = useState<"orders" | "addresses" | "profile">("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);

  // Profile edit
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  // Address form
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrRecipient, setAddrRecipient] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrLine1, setAddrLine1] = useState("");
  const [addrLine2, setAddrLine2] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("");
  const [addrPostal, setAddrPostal] = useState("");

  const loadAccountData = useCallback(async () => {
    if (!token) return;
    try {
      const [ord, addr] = await Promise.all([
        apiFetch<Order[]>("/api/v1/account/orders", {}, token),
        apiFetch<Address[]>("/api/v1/account/addresses", {}, token),
      ]);
      setOrders(ord);
      setAddresses(addr);
    } catch {
      // ignore
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      setEditName(user.full_name);
      setEditPhone(user.phone || "");
      loadAccountData();
    }
  }, [user, loadAccountData]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setAuthError(null);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register({ email, full_name: fullName, phone, password });
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setProfileMsg(null);
    await apiFetch(
      "/api/v1/account/me",
      {
        method: "PUT",
        body: JSON.stringify({ full_name: editName, phone: editPhone }),
      },
      token
    );
    await refreshProfile();
    setProfileMsg("Profile updated.");
  };

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    await apiFetch(
      "/api/v1/account/addresses",
      {
        method: "POST",
        body: JSON.stringify({
          label: addrLabel,
          recipient_name: addrRecipient,
          phone: addrPhone,
          line1: addrLine1,
          line2: addrLine2 || null,
          city: addrCity,
          state: addrState,
          postal_code: addrPostal,
          country: "India",
          is_default: addresses.length === 0,
        }),
      },
      token
    );
    setShowAddrForm(false);
    setAddrLine1("");
    setAddrCity("");
    setAddrState("");
    setAddrPostal("");
    loadAccountData();
  };

  const handleDeleteAddress = async (id: number) => {
    if (!token) return;
    await apiFetch(`/api/v1/account/addresses/${id}`, { method: "DELETE" }, token);
    loadAccountData();
  };

  if (loading) {
    return <div className="py-24 text-center text-sm text-[#6B5345]">Loading Maison Account...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-[2rem] border border-[#EAE0D5] p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#6B5345]">
              Phanoré Client Circle
            </p>
            <h1 className="font-editorial text-4xl font-medium text-[#2D0A10]">
              {mode === "login" ? "Welcome Back" : "Create Account"}
            </h1>
          </div>

          <div className="flex rounded-full bg-[#F7F1E9] p-1 border border-[#EAE0D5]">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 py-2 rounded-full text-xs font-semibold uppercase tracking-wider cursor-pointer ${
                mode === "login" ? "bg-[#3B050E] text-[#FDFBF7]" : "text-[#6B5345]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`flex-1 py-2 rounded-full text-xs font-semibold uppercase tracking-wider cursor-pointer ${
                mode === "register" ? "bg-[#3B050E] text-[#FDFBF7]" : "text-[#6B5345]"
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B5345] mb-1">
                    Full Name
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
                    placeholder="Sophie Laurent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B5345] mb-1">
                    Phone
                  </label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
                    placeholder="+91 98201 44510"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B5345] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
                placeholder="sophie@phanore.com"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B5345] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
                placeholder="••••••••"
              />
            </div>

            {authError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#5C1824] cursor-pointer disabled:opacity-60"
            >
              {submitting ? "Please Wait..." : mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          {mode === "login" && (
            <div className="pt-4 border-t border-[#EAE0D5] space-y-2">
              <p className="text-[11px] uppercase tracking-wider text-[#6B5345] text-center">
                Quick Demo Access
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => login("sophie@phanore.com", "PhanoreClient2026!")}
                  className="py-2 px-3 rounded-xl border border-[#EAE0D5] text-[11px] font-medium hover:border-[#D4AF37] cursor-pointer"
                >
                  Customer (Sophie)
                </button>
                <button
                  type="button"
                  onClick={() => login("admin@phanore.com", "PhanoreAdmin2026!")}
                  className="py-2 px-3 rounded-xl border border-[#D4AF37]/60 bg-[#3B050E]/5 text-[11px] font-semibold text-[#3B050E] hover:bg-[#3B050E] hover:text-[#FDFBF7] cursor-pointer"
                >
                  Admin (Camille)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-[#EAE0D5] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#6B5345] font-semibold">
            {user.role === "admin" ? "Maison Administrator" : "The Inner Circle Member"}
          </p>
          <h1 className="font-editorial text-4xl font-medium text-[#2D0A10] mt-1">
            Bonjour, {user.full_name}
          </h1>
          <p className="text-sm text-[#6B5345]">{user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-wider"
            >
              <ShieldCheck className="w-4 h-4 text-[#D4AF37]" /> Open Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#EAE0D5] text-xs font-semibold uppercase tracking-wider text-[#6B5345] hover:text-[#3B050E] cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "orders", label: `Order History (${orders.length})`, icon: Package },
          { id: "addresses", label: `Saved Addresses (${addresses.length})`, icon: MapPin },
          { id: "profile", label: "Profile Details", icon: UserIcon },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider cursor-pointer ${
                tab === t.id
                  ? "bg-[#3B050E] text-[#FDFBF7]"
                  : "bg-white border border-[#EAE0D5] text-[#2D0A10]"
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab: Orders */}
      {tab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#EAE0D5] p-12 text-center space-y-4">
              <p className="font-editorial text-2xl text-[#2D0A10]">No orders placed yet.</p>
              <Link
                href="/shop"
                className="inline-block px-7 py-3 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-widest"
              >
                Explore Formulations
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-[#EAE0D5] p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#EAE0D5]">
                  <div>
                    <p className="font-editorial text-2xl font-semibold text-[#2D0A10]">
                      Order {order.order_number}
                    </p>
                    <p className="text-xs text-[#6B5345]">
                      Placed {formatDate(order.created_at)} · Payment: {order.payment_status.toUpperCase()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3.5 py-1.5 rounded-full bg-[#F7F1E9] border border-[#D4AF37]/50 text-[#3B050E] text-xs font-semibold uppercase tracking-wider">
                      {order.status}
                    </span>
                    <span className="font-editorial text-2xl font-semibold text-[#3B050E]">
                      {formatINR(order.total_amount)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-sm">
                      <span className="text-[#2D0A10]">
                        {item.product_name}{" "}
                        {item.variant_name ? `(${item.variant_name})` : ""} × {item.quantity}
                      </span>
                      <span className="font-medium text-[#2D0A10]">
                        {formatINR(item.line_total)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab: Addresses */}
      {tab === "addresses" && (
        <div className="space-y-5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowAddrForm((v) => !v)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add New Address
            </button>
          </div>

          {showAddrForm && (
            <form
              onSubmit={handleCreateAddress}
              className="bg-white rounded-3xl border border-[#EAE0D5] p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <input
                required
                placeholder="Label (Home, Studio)"
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
              />
              <input
                required
                placeholder="Recipient Name"
                value={addrRecipient}
                onChange={(e) => setAddrRecipient(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
              />
              <input
                required
                placeholder="Phone"
                value={addrPhone}
                onChange={(e) => setAddrPhone(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
              />
              <input
                required
                placeholder="Street Line 1"
                value={addrLine1}
                onChange={(e) => setAddrLine1(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
              />
              <input
                placeholder="Line 2 (Optional)"
                value={addrLine2}
                onChange={(e) => setAddrLine2(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
              />
              <input
                required
                placeholder="City"
                value={addrCity}
                onChange={(e) => setAddrCity(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
              />
              <input
                required
                placeholder="State"
                value={addrState}
                onChange={(e) => setAddrState(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
              />
              <input
                required
                placeholder="Postal Code"
                value={addrPostal}
                onChange={(e) => setAddrPostal(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
              />
              <div className="sm:col-span-2 flex justify-end gap-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Save Address
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="bg-white rounded-3xl border border-[#EAE0D5] p-6 flex justify-between items-start gap-4"
              >
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#3B050E]">
                      {addr.label}
                    </span>
                    {addr.is_default && (
                      <span className="px-2 py-0.5 rounded-full bg-[#D4AF37]/25 text-[10px] font-semibold text-[#2D0A10]">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-[#2D0A10]">{addr.recipient_name}</p>
                  <p className="text-xs text-[#6B5345]">{addr.line1}</p>
                  {addr.line2 && <p className="text-xs text-[#6B5345]">{addr.line2}</p>}
                  <p className="text-xs text-[#6B5345]">
                    {addr.city}, {addr.state} {addr.postal_code} · {addr.country}
                  </p>
                  <p className="text-xs text-[#6B5345]">{addr.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAddress(addr.id)}
                  className="p-2 text-[#6B5345] hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Profile */}
      {tab === "profile" && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-3xl border border-[#EAE0D5] p-6 sm:p-8 max-w-xl space-y-4"
        >
          <h2 className="font-editorial text-2xl font-semibold text-[#2D0A10]">
            Personal Details
          </h2>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B5345] mb-1">
              Full Name
            </label>
            <input
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B5345] mb-1">
              Phone
            </label>
            <input
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] text-sm"
            />
          </div>
          {profileMsg && <p className="text-xs text-emerald-700">{profileMsg}</p>}
          <button
            type="submit"
            className="px-7 py-3 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-widest cursor-pointer"
          >
            Update Profile
          </button>
        </form>
      )}
    </div>
  );
}
