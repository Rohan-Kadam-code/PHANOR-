"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Box,
  CheckCircle2,
  Eye,
  EyeOff,
  FolderTree,
  ImagePlus,
  Mail,
  PackageCheck,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useDemo } from "@/context/DemoContext";
import { apiFetch, API_BASE_URL, resolveImageUrl } from "@/lib/api";
import { formatDate, formatINR } from "@/lib/format";
import type { Category, Order, Product, User } from "@/types";

interface OverviewData {
  total_orders: number;
  paid_revenue: number;
  total_customers: number;
  total_products: number;
  published_products: number;
  low_stock_products: number;
  status_counts: Record<string, number>;
  recent_orders: Order[];
}

interface Inquiry {
  id: number;
  full_name: string;
  email: string;
  topic: string;
  message: string;
  created_at: string;
}

interface EmailLogItem {
  id: number;
  recipient: string;
  subject: string;
  event_type: string;
  status: string;
  created_at: string;
}

export default function AdminDashboardPage() {
  const { user, token, login, loading } = useAuth();
  const { demoId, demoMeta } = useDemo();
  const [adminEmail, setAdminEmail] = useState("admin@phanore.com");
  const [adminPass, setAdminPass] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  const [tab, setTab] = useState<"overview" | "products" | "categories" | "orders" | "customers" | "concierge">(
    "overview"
  );

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLogItem[]>([]);
  const [banner, setBanner] = useState<string | null>(null);

  // Create / Edit Product form
  const [showProdForm, setShowProdForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [pName, setPName] = useState("");
  const [pSlug, setPSlug] = useState("");
  const [pCategoryId, setPCategoryId] = useState<number>(1);
  const [pSubtitle, setPSubtitle] = useState("");
  const [pDescription, setPDescription] = useState("");
  const [pPrice, setPPrice] = useState("2450");
  const [pSku, setPSku] = useState("");
  const [pStock, setPStock] = useState("40");
  const [pImageUrl, setPImageUrl] = useState("/images/product-foundation.png");
  const [pBadge, setPBadge] = useState("");
  const [pIngredients, setPIngredients] = useState("");
  const [pRitual, setPRitual] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  // Category form
  const [cName, setCName] = useState("");
  const [cSlug, setCSlug] = useState("");
  const [cDesc, setCDesc] = useState("");

  const loadAdminData = useCallback(async () => {
    if (!token || user?.role !== "admin") return;
    try {
      const [ov, prods, cats, ords, custs, inqs, logs] = await Promise.all([
        apiFetch<OverviewData>("/api/v1/admin/overview", {}, token, demoId),
        apiFetch<Product[]>("/api/v1/admin/products", {}, token, demoId),
        apiFetch<Category[]>("/api/v1/admin/categories", {}, token, demoId),
        apiFetch<Order[]>("/api/v1/admin/orders", {}, token, demoId),
        apiFetch<User[]>("/api/v1/admin/customers", {}, token, demoId),
        apiFetch<Inquiry[]>("/api/v1/admin/inquiries", {}, token, demoId),
        apiFetch<EmailLogItem[]>("/api/v1/admin/email-logs", {}, token, demoId),
      ]);
      setOverview(ov);
      setProducts(prods);
      setCategories(cats);
      setOrders(ords);
      setCustomers(custs);
      setInquiries(inqs);
      setEmailLogs(logs);
      if (cats.length > 0 && !editingProductId) {
        setPCategoryId(cats[0].id);
      }
    } catch {
      // ignore
    }
  }, [token, user?.role, editingProductId, demoId]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    try {
      const signed = await login(adminEmail, adminPass);
      if (signed.role !== "admin") {
        setLoginError("This account does not have administrator privileges.");
      }
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Sign-in failed");
    }
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setPName("");
    setPSlug("");
    setPSubtitle("");
    setPDescription("");
    setPPrice("2450");
    setPSku("");
    setPStock("40");
    setPImageUrl("/images/product-foundation.png");
    setPBadge("");
    setPIngredients("");
    setPRitual("");
    if (categories[0]) setPCategoryId(categories[0].id);
  };

  const startEditProduct = (prod: Product) => {
    setEditingProductId(prod.id);
    setPName(prod.name);
    setPSlug(prod.slug);
    setPCategoryId(prod.category_id);
    setPSubtitle(prod.subtitle || "");
    setPDescription(prod.description);
    setPPrice(String(prod.price));
    setPSku(prod.sku);
    setPStock(String(prod.stock));
    setPImageUrl(prod.images?.[0] || "/images/product-foundation.png");
    setPBadge(prod.badge || "");
    setPIngredients(prod.ingredients || "");
    setPRitual(prod.usage_ritual || "");
    setShowProdForm(true);
  };

  const handleUploadMedia = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`${API_BASE_URL}/api/v1/admin/media/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "X-Demo-Id": demoId },
        body: fd,
      });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setPImageUrl(data.url);
      setBanner(`Image uploaded via ${data.provider.toUpperCase()}: ${data.url}`);
    } catch (err) {
      setBanner(err instanceof Error ? err.message : "Media upload failed");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const payload = {
      category_id: Number(pCategoryId),
      name: pName,
      slug: pSlug || pName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      subtitle: pSubtitle || null,
      description: pDescription,
      price: Number(pPrice),
      sku: pSku,
      stock: Number(pStock),
      is_published: true,
      is_featured: true,
      badge: pBadge || null,
      images: [pImageUrl],
      ingredients: pIngredients || null,
      usage_ritual: pRitual || null,
    };

    if (editingProductId) {
      await apiFetch(`/api/v1/admin/products/${editingProductId}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      }, token);
      setBanner(`Updated product "${pName}".`);
    } else {
      await apiFetch("/api/v1/admin/products", {
        method: "POST",
        body: JSON.stringify(payload),
      }, token);
      setBanner(`Created product "${pName}".`);
    }
    setShowProdForm(false);
    resetProductForm();
    loadAdminData();
  };

  const handleTogglePublish = async (id: number) => {
    if (!token) return;
    await apiFetch(`/api/v1/admin/products/${id}/publish`, { method: "PATCH" }, token);
    loadAdminData();
  };

  const handleDeleteProduct = async (id: number) => {
    if (!token) return;
    await apiFetch(`/api/v1/admin/products/${id}`, { method: "DELETE" }, token);
    loadAdminData();
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    await apiFetch(
      "/api/v1/admin/categories",
      {
        method: "POST",
        body: JSON.stringify({
          name: cName,
          slug: cSlug || cName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          description: cDesc || null,
          display_order: categories.length + 1,
          is_active: true,
        }),
      },
      token
    );
    setCName("");
    setCSlug("");
    setCDesc("");
    setBanner(`Created category "${cName}".`);
    loadAdminData();
  };

  const handleOrderStatus = async (orderId: number, status: string) => {
    if (!token) return;
    await apiFetch(
      `/api/v1/admin/orders/${orderId}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      },
      token
    );
    setBanner(`Order status updated to ${status.toUpperCase()} & notification email dispatched.`);
    loadAdminData();
  };

  if (loading) {
    return <div className="py-24 text-center text-sm text-[#6B5345]">Loading Atelier Admin...</div>;
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-[2rem] border border-[#EAE0D5] p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <ShieldCheck className="w-10 h-10 text-[#D4AF37] mx-auto" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#6B5345]">
              Role-Based Access
            </p>
            <h1 className="font-editorial text-4xl font-medium text-[#2D0A10]">
              Atelier Admin Sign In
            </h1>
          </div>

          <form onSubmit={handleAdminSignIn} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B5345] mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B5345] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={adminPass}
                onChange={(e) => setAdminPass(e.target.value)}
                placeholder="PhanoreAdmin2026!"
                className="w-full px-4 py-3 rounded-xl border border-[#EAE0D5] bg-[#FDFBF7] text-sm"
              />
            </div>
            {loginError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-[0.2em] cursor-pointer"
            >
              Sign In To Back-Office
            </button>
          </form>

          <button
            type="button"
            onClick={() => login("admin@phanore.com", "PhanoreAdmin2026!")}
            className="w-full py-2.5 rounded-full border border-[#D4AF37]/60 text-xs font-semibold text-[#3B050E] hover:bg-[#F7F1E9] cursor-pointer"
          >
            Demo Sign In (Camille Moreau)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#6B5345]">
            {demoMeta?.brand_title || "Phanoré Paris"} · Demo Scope: {demoMeta?.code || demoId.toUpperCase()}
          </p>
          <h1 className="font-editorial text-4xl font-medium text-[#2D0A10]">
            Atelier Administration Console
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: "overview", label: "Overview" },
            { id: "products", label: `Products (${products.length})` },
            { id: "categories", label: `Categories (${categories.length})` },
            { id: "orders", label: `Orders (${orders.length})` },
            { id: "customers", label: `Customers (${customers.length})` },
            { id: "concierge", label: `Emails & Inquiries` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider cursor-pointer ${
                tab === t.id
                  ? "bg-[#3B050E] text-[#FDFBF7]"
                  : "bg-white border border-[#EAE0D5] text-[#2D0A10]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {banner && (
        <div className="p-4 rounded-2xl bg-[#F7F1E9] border border-[#D4AF37]/50 text-xs font-medium text-[#2D0A10] flex items-center justify-between">
          <span>{banner}</span>
          <button type="button" onClick={() => setBanner(null)} className="underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* TAB: OVERVIEW */}
      {tab === "overview" && overview && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { label: "Verified Paid Revenue", val: formatINR(overview.paid_revenue), icon: CheckCircle2 },
              { label: "Total Orders", val: String(overview.total_orders), icon: PackageCheck },
              { label: "Registered Customers", val: String(overview.total_customers), icon: Users },
              {
                label: "Published Catalogue",
                val: `${overview.published_products} / ${overview.total_products}`,
                icon: Box,
              },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div key={kpi.label} className="bg-white rounded-3xl border border-[#EAE0D5] p-6 space-y-2">
                  <div className="flex items-center justify-between text-[#6B5345]">
                    <span className="text-xs uppercase tracking-wider font-semibold">{kpi.label}</span>
                    <Icon className="w-5 h-5 text-[#D4AF37]" />
                  </div>
                  <p className="font-editorial text-4xl font-semibold text-[#3B050E]">{kpi.val}</p>
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-3xl border border-[#EAE0D5] p-6 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#2D0A10]">Recent Orders</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EAE0D5] text-xs uppercase tracking-wider text-[#6B5345]">
                    <th className="py-3 pr-4">Order</th>
                    <th className="py-3 pr-4">Client</th>
                    <th className="py-3 pr-4">Total</th>
                    <th className="py-3 pr-4">PayU Status</th>
                    <th className="py-3">Order Status</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.recent_orders.map((ord) => (
                    <tr key={ord.id} className="border-b border-[#EAE0D5]/60">
                      <td className="py-3 pr-4 font-semibold text-[#3B050E]">{ord.order_number}</td>
                      <td className="py-3 pr-4">{ord.customer_name}</td>
                      <td className="py-3 pr-4 font-semibold">{formatINR(ord.total_amount)}</td>
                      <td className="py-3 pr-4 uppercase text-xs">{ord.payment_status}</td>
                      <td className="py-3 uppercase text-xs font-semibold">{ord.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: PRODUCTS */}
      {tab === "products" && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                resetProductForm();
                setShowProdForm((v) => !v);
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              <Plus className="w-4 h-4" /> {showProdForm ? "Close Form" : "Add New Formulation"}
            </button>
          </div>

          {showProdForm && (
            <form
              onSubmit={handleSaveProduct}
              className="bg-white rounded-3xl border border-[#EAE0D5] p-6 sm:p-8 space-y-4"
            >
              <h2 className="font-editorial text-2xl font-semibold text-[#2D0A10]">
                {editingProductId ? "Edit Product" : "Create Product"}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  required
                  placeholder="Product Name"
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
                />
                <input
                  placeholder="Slug (auto if blank)"
                  value={pSlug}
                  onChange={(e) => setPSlug(e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
                />
                <select
                  value={pCategoryId}
                  onChange={(e) => setPCategoryId(Number(e.target.value))}
                  className="px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <input
                  required
                  placeholder="SKU (e.g. PH-NEW-006)"
                  value={pSku}
                  onChange={(e) => setPSku(e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
                />
                <input
                  required
                  type="number"
                  placeholder="Price (INR)"
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
                />
                <input
                  required
                  type="number"
                  placeholder="Stock"
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  placeholder="Subtitle"
                  value={pSubtitle}
                  onChange={(e) => setPSubtitle(e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
                />
                <input
                  placeholder="Badge (e.g. Maison Icon)"
                  value={pBadge}
                  onChange={(e) => setPBadge(e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
                />
              </div>

              {/* ImageKit / Media Upload */}
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                <input
                  placeholder="Image URL or ImageKit path"
                  value={pImageUrl}
                  onChange={(e) => setPImageUrl(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
                />
                <label className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#3B050E] text-[#3B050E] text-xs font-semibold uppercase tracking-wider cursor-pointer hover:bg-[#3B050E] hover:text-[#FDFBF7] transition-colors">
                  <ImagePlus className="w-4 h-4" />
                  {uploadingImage ? "Uploading..." : "Upload via ImageKit"}
                  <input type="file" accept="image/*" onChange={handleUploadMedia} className="hidden" />
                </label>
              </div>

              <textarea
                required
                rows={3}
                placeholder="Product Description"
                value={pDescription}
                onChange={(e) => setPDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <textarea
                  rows={2}
                  placeholder="Ingredients (INCI)"
                  value={pIngredients}
                  onChange={(e) => setPIngredients(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Usage & Ritual"
                  value={pRitual}
                  onChange={(e) => setPRitual(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
                />
              </div>

              <button
                type="submit"
                className="px-7 py-3 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-widest cursor-pointer"
              >
                {editingProductId ? "Save Changes" : "Publish Formulation"}
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {products.map((prod) => (
              <div
                key={prod.id}
                className="bg-white rounded-3xl border border-[#EAE0D5] p-5 flex gap-4 items-center"
              >
                <img
                  src={resolveImageUrl(prod.images?.[0])}
                  alt={prod.name}
                  className="w-20 h-24 rounded-2xl object-cover bg-[#F7F1E9] border border-[#EAE0D5]"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-editorial text-xl font-semibold text-[#2D0A10] truncate">
                      {prod.name}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                        prod.is_published
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {prod.is_published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B5345]">
                    SKU: {prod.sku} · Stock: {prod.stock} · {formatINR(prod.price)}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => startEditProduct(prod)}
                      className="px-3 py-1 rounded-full border border-[#EAE0D5] text-xs font-medium hover:border-[#3B050E] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(prod.id)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[#EAE0D5] text-xs font-medium cursor-pointer"
                    >
                      {prod.is_published ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      {prod.is_published ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(prod.id)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-red-200 text-xs text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: CATEGORIES */}
      {tab === "categories" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleCreateCategory}
            className="lg:col-span-5 bg-white rounded-3xl border border-[#EAE0D5] p-6 space-y-4"
          >
            <h2 className="font-editorial text-2xl font-semibold text-[#2D0A10] flex items-center gap-2">
              <FolderTree className="w-5 h-5 text-[#3B050E]" /> Add Category
            </h2>
            <input
              required
              placeholder="Category Name"
              value={cName}
              onChange={(e) => setCName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
            />
            <input
              placeholder="Slug (optional)"
              value={cSlug}
              onChange={(e) => setCSlug(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
            />
            <textarea
              rows={2}
              placeholder="Description"
              value={cDesc}
              onChange={(e) => setCDesc(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#EAE0D5] text-sm"
            />
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#3B050E] text-[#FDFBF7] text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Create Category
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {categories.map((cat) => (
              <div key={cat.id} className="bg-white rounded-2xl border border-[#EAE0D5] p-5 flex justify-between items-center">
                <div>
                  <p className="font-editorial text-2xl font-semibold text-[#2D0A10]">{cat.name}</p>
                  <p className="text-xs text-[#6B5345]">/{cat.slug} · {cat.description}</p>
                </div>
                <span className="text-xs font-semibold text-[#3B050E]">#{cat.display_order}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: ORDERS */}
      {tab === "orders" && (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div key={ord.id} className="bg-white rounded-3xl border border-[#EAE0D5] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-editorial text-2xl font-semibold text-[#2D0A10]">
                    {ord.order_number} · {ord.customer_name}
                  </p>
                  <p className="text-xs text-[#6B5345]">
                    {ord.customer_email} · {ord.customer_phone} · {formatDate(ord.created_at)}
                  </p>
                  {ord.payments?.[0] && (
                    <p className="text-xs font-mono text-[#3B050E] mt-1">
                      PayU TXN: {ord.payments[0].txnid} · MihpayID: {ord.payments[0].mihpayid || "Pending"} ·{" "}
                      {ord.payments[0].hash_verified ? "SHA-512 Verified" : "Unverified"}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-editorial text-2xl font-semibold text-[#3B050E]">
                    {formatINR(ord.total_amount)}
                  </span>
                  <select
                    value={ord.status}
                    onChange={(e) => handleOrderStatus(ord.id, e.target.value)}
                    className="px-4 py-2 rounded-full border border-[#3B050E] bg-[#FDFBF7] text-xs font-semibold uppercase tracking-wider text-[#3B050E]"
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB: CUSTOMERS */}
      {tab === "customers" && (
        <div className="bg-white rounded-3xl border border-[#EAE0D5] p-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#EAE0D5] text-xs uppercase tracking-wider text-[#6B5345]">
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Phone</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="border-b border-[#EAE0D5]/60">
                  <td className="py-3 pr-4 font-semibold text-[#2D0A10]">{c.full_name}</td>
                  <td className="py-3 pr-4">{c.email}</td>
                  <td className="py-3 pr-4">{c.phone || "—"}</td>
                  <td className="py-3 pr-4 uppercase text-xs font-semibold">{c.role}</td>
                  <td className="py-3 text-xs text-[#6B5345]">{formatDate(c.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB: CONCIERGE & EMAILS */}
      {tab === "concierge" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-[#EAE0D5] p-6 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#2D0A10]">
              Beauty Concierge Inquiries ({inquiries.length})
            </h2>
            {inquiries.length === 0 ? (
              <p className="text-sm text-[#6B5345]">No inquiries submitted yet.</p>
            ) : (
              inquiries.map((inq) => (
                <div key={inq.id} className="p-4 rounded-2xl bg-[#FDFBF7] border border-[#EAE0D5] space-y-1">
                  <p className="text-sm font-semibold text-[#2D0A10]">
                    {inq.full_name} · <span className="text-[#3B050E]">{inq.topic}</span>
                  </p>
                  <p className="text-xs text-[#6B5345]">{inq.email}</p>
                  <p className="text-xs text-[#2D0A10] pt-1">{inq.message}</p>
                </div>
              ))
            )}
          </div>

          <div className="bg-white rounded-3xl border border-[#EAE0D5] p-6 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#2D0A10] flex items-center gap-2">
              <Mail className="w-5 h-5 text-[#3B050E]" /> Transactional Email Outbox ({emailLogs.length})
            </h2>
            {emailLogs.length === 0 ? (
              <p className="text-sm text-[#6B5345]">No emails dispatched yet.</p>
            ) : (
              emailLogs.map((log) => (
                <div key={log.id} className="p-4 rounded-2xl bg-[#FDFBF7] border border-[#EAE0D5] space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-[#3B050E] uppercase">{log.event_type}</span>
                    <span className="text-[#6B5345]">{log.status}</span>
                  </div>
                  <p className="text-sm font-medium text-[#2D0A10]">{log.subject}</p>
                  <p className="text-xs text-[#6B5345]">To: {log.recipient}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
