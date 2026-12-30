"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Minus,
  Package,
  Link2,
  Receipt,
  Search,
  Edit3,
  Trash2,
  History,
  Copy,
  Check,
  Share2,
  LogOut,
  UserCheck,
  ExternalLink,
  RefreshCw,
  ToggleLeft,
  ToggleRight,
  Users,
  UserPlus,
  LayoutGrid,
  List,
  AlertTriangle,
  Download,
  Wifi,
  WifiOff,
  Store,
  Smartphone,
  Image as ImageIcon,
  Activity,
  Bell,
  BellOff,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { CURRENCY_OPTIONS, useCurrency } from "@/context/CurrencyContext";
import { usePwa } from "@/components/PwaManager";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import {
  api,
  formatPrice,
  formatQuantity,
  formatRelativeTime,
} from "@/lib/api";
import { AdminAuthGate } from "@/components/admin/AdminAuthGate";
import { ProductFormModal } from "@/components/admin/ProductFormModal";
import { QuantityModal } from "@/components/admin/QuantityModal";
import { SalesLinkModal } from "@/components/admin/SalesLinkModal";
import { AddStaffModal } from "@/components/admin/AddStaffModal";
import { SlideFormModal } from "@/components/admin/SlideFormModal";
import { LiveMonitorPanel } from "@/components/admin/LiveMonitorPanel";
import { Pagination, paginateItems } from "@/components/Pagination";
import type {
  AdminUser,
  HeroSlideItem,
  Order,
  Product,
  SalesLink,
  SupportedCurrency,
} from "@/types";

type AdminTab = "inventory" | "links" | "orders" | "slides" | "live" | "staff";
type InventoryFilter = "all" | "wholesale" | "retail" | "low" | "out";
type OrderFilter = "all" | "new" | "processing" | "shipped" | "delivered";

export default function AdminDashboardPage() {
  const { user, token, loading: authLoading, logout } = useAuth();
  const { currency, updating: updatingCurrency, updateCurrency } = useCurrency();
  const { canInstall, isInstalled, isIos, isOnline, promptInstall } = usePwa();
  const adminPush = usePushNotifications({
    audience: "admin",
    adminUserId: user?.id,
    adminName: user?.name,
  });

  const [activeTab, setActiveTab] = useState<AdminTab>("inventory");
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [showIosInstallTip, setShowIosInstallTip] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [salesLinks, setSalesLinks] = useState<SalesLink[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [slides, setSlides] = useState<HeroSlideItem[]>([]);
  const [staffList, setStaffList] = useState<Array<AdminUser & { createdAt: string }>>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [loadingData, setLoadingData] = useState(false);
  const [quickUpdatingId, setQuickUpdatingId] = useState<string | null>(null);

  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [invFilter, setInvFilter] = useState<InventoryFilter>("all");
  const [orderFilter, setOrderFilter] = useState<OrderFilter>("all");
  const [invPage, setInvPage] = useState(1);
  const [linksPage, setLinksPage] = useState(1);
  const [ordersPage, setOrdersPage] = useState(1);
  const [slidesPage, setSlidesPage] = useState(1);
  const [staffPage, setStaffPage] = useState(1);

  useEffect(() => {
    setInvPage(1);
  }, [search, invFilter]);

  useEffect(() => {
    setOrdersPage(1);
  }, [orderFilter]);

  // Modals
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [qtyModalProduct, setQtyModalProduct] = useState<Product | null>(null);
  const [linkModalProduct, setLinkModalProduct] = useState<Product | null>(null);
  const [addStaffModalOpen, setAddStaffModalOpen] = useState(false);
  const [slideModalOpen, setSlideModalOpen] = useState(false);
  const [editingSlide, setEditingSlide] = useState<HeroSlideItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (!token) return;
    setLoadingData(true);
    try {
      const [prodRes, linkRes, orderRes, staffRes, slideRes] = await Promise.all([
        api.getProducts({ includeInactive: true }),
        api.getSalesLinks(token),
        api.getOrders(token),
        api.getStaff(token),
        api.getSlides(true),
      ]);
      setProducts(prodRes.products);
      setSalesLinks(linkRes.salesLinks);
      setOrders(orderRes.orders);
      setStaffList(staffRes.staff);
      setSlides(slideRes.slides);
      setTotalRevenue(orderRes.summary.totalRevenue);
    } catch {
      // handled gracefully
    } finally {
      setLoadingData(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      void loadAll();
    }
  }, [token, loadAll]);

  const lowStockCount = useMemo(
    () => products.filter((p) => p.quantity > 0 && p.quantity <= 10).length,
    [products]
  );
  const outOfStockCount = useMemo(
    () => products.filter((p) => p.quantity === 0).length,
    [products]
  );
  const wholesalePacksCount = useMemo(
    () =>
      products
        .filter((p) => p.type === "wholesale")
        .reduce((sum, p) => sum + p.quantity, 0),
    [products]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (invFilter === "wholesale" && p.type !== "wholesale") return false;
      if (invFilter === "retail" && p.type !== "retail") return false;
      if (invFilter === "low" && !(p.quantity > 0 && p.quantity <= 10)) return false;
      if (invFilter === "out" && p.quantity !== 0) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.shipmentBatch.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.lastUpdatedByName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, invFilter, search]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === "all") return orders;
    return orders.filter((o) => o.fulfillmentStatus === orderFilter);
  }, [orders, orderFilter]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAF7] text-sm font-medium text-[#52665A]">
        Loading MADIG FOODS Admin...
      </div>
    );
  }

  if (!user || !token) {
    return (
      <div className="min-h-screen bg-[#F8FAF7] pt-safe">
        <AdminAuthGate />
      </div>
    );
  }

  const handleQuickAdjust = async (product: Product, mode: "decrement" | "increment") => {
    if (mode === "decrement" && product.quantity <= 0) return;
    setQuickUpdatingId(product._id);
    try {
      const res = await api.adjustQuantity(token, product._id, {
        mode,
        amount: 1,
        note: mode === "decrement" ? "Quick sale (-1)" : "Quick restock (+1)",
      });
      setProducts((prev) =>
        prev.map((p) => (p._id === res.product._id ? res.product : p))
      );
    } finally {
      setQuickUpdatingId(null);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!confirm(`Delete "${product.name}" from inventory?`)) return;
    await api.deleteProduct(token, product._id);
    setProducts((prev) => prev.filter((p) => p._id !== product._id));
  };

  const handleCopyLink = async (link: SalesLink) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = origin ? `${origin}/pay/${link.token}` : link.shareUrl || "";
    await navigator.clipboard.writeText(url);
    setCopiedId(link._id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleShareLink = async (link: SalesLink) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = origin ? `${origin}/pay/${link.token}` : link.shareUrl || "";
    const prodName =
      typeof link.productId === "object" && link.productId
        ? link.productId.name
        : "MADIG FOODS product";

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `MADIG FOODS — ${prodName}`,
          text: `Order ${prodName} directly from MADIG FOODS:`,
          url,
        });
        return;
      } catch {
        // fallback to WhatsApp
      }
    }
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`Order ${prodName} from MADIG FOODS: ${url}`)}`,
      "_blank"
    );
  };

  const handleToggleLink = async (link: SalesLink) => {
    const res = await api.toggleSalesLink(token, link._id);
    setSalesLinks((prev) =>
      prev.map((l) => (l._id === link._id ? { ...l, isActive: res.salesLink.isActive } : l))
    );
  };

  const handleFulfillmentChange = async (
    orderId: string,
    fulfillmentStatus: "new" | "processing" | "shipped" | "delivered"
  ) => {
    const res = await api.updateOrderFulfillment(token, orderId, fulfillmentStatus);
    setOrders((prev) => prev.map((o) => (o._id === orderId ? res.order : o)));
  };

  const handleDeleteSlide = async (slide: HeroSlideItem) => {
    if (!confirm(`Delete slide "${slide.title}"?`)) return;
    await api.deleteSlide(token, slide._id);
    setSlides((prev) => prev.filter((s) => s._id !== slide._id));
  };

  const handleDeleteStaff = async (member: AdminUser) => {
    if (!confirm(`Remove staff account "${member.name}" (${member.email})?`)) return;
    await api.deleteStaff(token, member.id);
    setStaffList((prev) => prev.filter((s) => s.id !== member.id));
  };

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }> = [
    { id: "inventory", label: "Inventory", icon: Package, count: products.length },
    { id: "orders", label: "Orders", icon: Receipt, count: orders.length },
    { id: "links", label: "Links", icon: Link2, count: salesLinks.length },
    { id: "slides", label: "Slides", icon: ImageIcon, count: slides.length },
    { id: "live", label: "Live", icon: Activity },
    { id: "staff", label: "Staff", icon: Users, count: staffList.length },
  ];

  const getInitials = (fullName: string) =>
    fullName
      .split(" ")
      .map((s) => s[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <div className="flex min-h-screen bg-[#F4F7F4] pb-20 lg:pb-0">
      {/* DESKTOP SIDEBAR */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-[#DCE8DD] bg-white lg:flex">
        <div className="flex items-center justify-between border-b border-[#E4ECE5] px-5 py-4">
          <Link href="/" title="Back to Landing Page" className="transition hover:opacity-85">
            <img
              src="/images/madig-logo.jpg"
              alt="MADIG FOODS"
              className="h-9 w-auto object-contain"
            />
          </Link>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
              isOnline
                ? "bg-[#006B38]/10 text-[#006B38]"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            {isOnline ? "Live" : "Offline"}
          </span>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          <p className="px-3 pt-1 pb-2 text-[10px] font-bold tracking-wider text-[#52665A] uppercase">
            Operations
          </p>
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-bold transition ${
                  active
                    ? "bg-[#006B38] text-white shadow-sm"
                    : "text-[#52665A] hover:bg-[#F4F7F4] hover:text-[#112218]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.count !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#EFF4EF] text-[#112218]"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-4">
            <p className="px-3 pb-2 text-[10px] font-bold tracking-wider text-[#52665A] uppercase">
              Quick Access
            </p>
            <Link
              href="/"
              className="flex w-full items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-[#52665A] transition hover:bg-[#F4F7F4] hover:text-[#112218]"
            >
              <Store className="h-4 w-4" />
              View Storefront
            </Link>

            {canInstall && (
              <button
                type="button"
                onClick={() => void promptInstall()}
                className="mt-1 flex w-full items-center gap-2.5 rounded-2xl bg-[#659B34]/12 px-3.5 py-2.5 text-xs font-bold text-[#3D631B] transition hover:bg-[#659B34]/20"
              >
                <Download className="h-4 w-4" />
                Install Admin App
              </button>
            )}
          </div>
        </nav>

        {/* Signed-in Staff Card */}
        <div className="border-t border-[#E4ECE5] p-3">
          <div className="flex items-center gap-2.5 rounded-2xl bg-[#F8FAF7] p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#006B38] text-xs font-extrabold text-white">
              {getInitials(user.name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-[#112218]">{user.name}</p>
              <p className="truncate text-[10px] font-semibold text-[#52665A] uppercase">
                {user.role}
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              title="Sign Out"
              className="flex h-8 w-8 items-center justify-center rounded-xl text-[#52665A] hover:bg-red-50 hover:text-[#E8322E]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* TOP HEADER BAR (Mobile & Desktop) */}
        <header className="sticky top-0 z-30 border-b border-[#DCE8DD] bg-white/95 backdrop-blur-md pt-safe">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <Link href="/" title="Back to Landing Page" className="lg:hidden transition hover:opacity-85">
                <img
                  src="/images/madig-logo.jpg"
                  alt="MADIG FOODS"
                  className="h-8 w-auto object-contain"
                />
              </Link>
              <div className="hidden lg:block">
                <h1 className="text-base font-extrabold text-[#112218] capitalize">
                  {activeTab === "links"
                    ? "Customer Sales Links"
                    : activeTab === "slides"
                      ? "Landing Page Slider"
                      : activeTab === "live"
                        ? "Live Monitor & Push Alerts"
                        : activeTab}
                </h1>
                <p className="text-[11px] text-[#52665A]">
                  Signed in as <strong className="text-[#112218]">{user.name}</strong> ·
                  All stock edits are attributed to you
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                aria-label="Store Currency"
                title="Change Store Currency"
                disabled={updatingCurrency}
                value={currency}
                onChange={(e) =>
                  void updateCurrency(token, e.target.value as SupportedCurrency)
                }
                className="h-10 rounded-xl border border-[#DCE8DD] bg-[#F8FAF7] px-2.5 text-xs font-extrabold text-[#006B38] outline-none transition hover:border-[#006B38] focus:border-[#006B38] disabled:opacity-60"
              >
                {CURRENCY_OPTIONS.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.symbol} {c.code}
                  </option>
                ))}
              </select>

              {!isOnline && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                  <WifiOff className="h-3.5 w-3.5" />
                  Offline
                </span>
              )}

              {adminPush.supported && (
                <button
                  type="button"
                  disabled={adminPush.loading}
                  onClick={() =>
                    void (adminPush.subscribed
                      ? adminPush.unsubscribe()
                      : adminPush.subscribe())
                  }
                  className={`flex h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition ${
                    adminPush.subscribed
                      ? "border border-[#006B38]/25 bg-[#006B38]/10 text-[#006B38]"
                      : "border border-[#DCE8DD] bg-[#F8FAF7] text-[#112218] hover:bg-[#EFF5F0]"
                  }`}
                  title="Toggle mobile push alerts for new orders & app installs"
                >
                  {adminPush.subscribed ? (
                    <Bell className="h-4 w-4" />
                  ) : (
                    <BellOff className="h-4 w-4" />
                  )}
                  <span className="hidden sm:inline">
                    {adminPush.subscribed ? "Alerts On" : "Enable Alerts"}
                  </span>
                </button>
              )}

              {(canInstall || isIos) && !isInstalled && (
                <button
                  type="button"
                  onClick={() => {
                    if (canInstall) {
                      void promptInstall();
                    } else {
                      setShowIosInstallTip((v) => !v);
                    }
                  }}
                  className="flex h-10 items-center gap-1.5 rounded-xl bg-[#659B34]/15 px-3 text-xs font-bold text-[#3D631B] transition hover:bg-[#659B34]/25"
                >
                  <Smartphone className="h-4 w-4" />
                  <span className="hidden sm:inline">Install App</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => void loadAll()}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE8DD] bg-[#F8FAF7] text-[#112218] transition hover:bg-[#EFF5F0]"
                title="Refresh data"
              >
                <RefreshCw className={`h-4 w-4 ${loadingData ? "animate-spin" : ""}`} />
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setProductModalOpen(true);
                }}
                className="flex h-10 items-center gap-1.5 rounded-xl bg-[#006B38] px-3.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#00522A] active:scale-95"
              >
                <Plus className="h-4 w-4" />
                <span>Record</span>
                <span className="hidden sm:inline">Shipment</span>
              </button>

              <button
                type="button"
                onClick={logout}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8322E]/25 bg-[#E8322E]/5 text-[#B81D1A] lg:hidden"
                title="Sign Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Push notification error banner if browser blocked or failed */}
          {adminPush.error && (
            <div className="border-t border-[#E8322E]/25 bg-[#E8322E]/5 px-4 py-2 text-xs font-semibold text-[#B81D1A]">
              {adminPush.error}
            </div>
          )}

          {/* iOS Add to Home Screen helper banner */}
          {showIosInstallTip && (
            <div className="border-t border-[#DCE8DD] bg-[#006B38]/8 px-4 py-2.5 text-xs text-[#112218]">
              <strong>Install MADIG Admin on iPhone/iPad:</strong> Tap the Safari{" "}
              <strong>Share</strong> icon and choose{" "}
              <strong>&ldquo;Add to Home Screen&rdquo;</strong> for a full-screen native
              admin app.
            </div>
          )}
        </header>

        {/* WORKSPACE BODY */}
        <div className="mx-auto w-full max-w-6xl flex-1 space-y-5 p-4 sm:p-6">
          {/* KPI Summary Row */}
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <div className="rounded-2xl border border-[#DCE8DD] bg-white p-4 shadow-2xs">
              <p className="text-[11px] font-bold tracking-wide text-[#52665A] uppercase">
                Total Products
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#112218]">
                {products.length}
              </p>
              <p className="mt-0.5 text-[11px] text-[#52665A]">
                {wholesalePacksCount} wholesale packs live
              </p>
            </div>

            <div className="rounded-2xl border border-[#DCE8DD] bg-white p-4 shadow-2xs">
              <p className="text-[11px] font-bold tracking-wide text-[#52665A] uppercase">
                Stock Alerts
              </p>
              <p className="mt-1 text-2xl font-extrabold text-amber-600">
                {lowStockCount + outOfStockCount}
              </p>
              <p className="mt-0.5 text-[11px] text-[#52665A]">
                {lowStockCount} low · {outOfStockCount} sold out
              </p>
            </div>

            <div className="rounded-2xl border border-[#DCE8DD] bg-white p-4 shadow-2xs">
              <p className="text-[11px] font-bold tracking-wide text-[#52665A] uppercase">
                Active Sales Links
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#659B34]">
                {salesLinks.filter((l) => l.isActive).length}
              </p>
              <p className="mt-0.5 text-[11px] text-[#52665A]">
                {salesLinks.reduce((s, l) => s + l.ordersCount, 0)} direct orders
              </p>
            </div>

            <div className="rounded-2xl border border-[#DCE8DD] bg-white p-4 shadow-2xs">
              <p className="text-[11px] font-bold tracking-wide text-[#52665A] uppercase">
                Paid Revenue
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#006B38]">
                {formatPrice(totalRevenue)}
              </p>
              <p className="mt-0.5 text-[11px] text-[#52665A]">
                {orders.filter((o) => o.paymentStatus === "paid").length} paid orders
              </p>
            </div>
          </div>

          {/* Low Stock Alert Strip */}
          {activeTab === "inventory" && (lowStockCount > 0 || outOfStockCount > 0) && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <span className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                {outOfStockCount > 0
                  ? `${outOfStockCount} product(s) are sold out and ${lowStockCount} running low.`
                  : `${lowStockCount} product(s) have 10 or fewer remaining.`}
              </span>
              <button
                type="button"
                onClick={() => setInvFilter(outOfStockCount > 0 ? "out" : "low")}
                className="rounded-lg bg-amber-600 px-3 py-1.5 text-[11px] font-bold text-white"
              >
                View Alerts
              </button>
            </div>
          )}

          {/* TAB 1: INVENTORY */}
          {activeTab === "inventory" && (
            <div className="space-y-4">
              {/* Toolbar */}
              <div className="flex flex-col gap-3 rounded-2xl border border-[#DCE8DD] bg-white p-3.5 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#52665A]" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search product, SKU, batch, or staff editor name..."
                    className="h-10 w-full rounded-xl border border-[#DCE8DD] bg-[#F8FAF7] pr-4 pl-10 text-sm outline-none focus:border-[#006B38] focus:bg-white"
                  />
                </div>

                <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                  {(
                    [
                      { id: "all", label: "All" },
                      { id: "wholesale", label: "Wholesale" },
                      { id: "retail", label: "Retail" },
                      { id: "low", label: "Low Stock" },
                      { id: "out", label: "Sold Out" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setInvFilter(f.id)}
                      className={`h-9 shrink-0 rounded-xl px-3 text-xs font-bold transition ${
                        invFilter === f.id
                          ? "bg-[#112218] text-white"
                          : "bg-[#F4F7F4] text-[#52665A] hover:bg-[#E4ECE5]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Desktop Table/Card View Switch */}
                <div className="hidden items-center rounded-xl border border-[#DCE8DD] bg-[#F8FAF7] p-1 md:flex">
                  <button
                    type="button"
                    onClick={() => setViewMode("table")}
                    className={`rounded-lg p-1.5 ${
                      viewMode === "table"
                        ? "bg-white text-[#006B38] shadow-2xs"
                        : "text-[#52665A]"
                    }`}
                    title="Table view"
                  >
                    <List className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("cards")}
                    className={`rounded-lg p-1.5 ${
                      viewMode === "cards"
                        ? "bg-white text-[#006B38] shadow-2xs"
                        : "text-[#52665A]"
                    }`}
                    title="Card view"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* DESKTOP ORGANIZED TABLE VIEW */}
              {viewMode === "table" && (
                <div className="hidden overflow-hidden rounded-3xl border border-[#DCE8DD] bg-white shadow-2xs md:block">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#E4ECE5] bg-[#F8FAF7] text-[11px] font-bold tracking-wide text-[#52665A] uppercase">
                        <tr>
                          <th className="px-4 py-3.5">Product</th>
                          <th className="px-4 py-3.5">Type</th>
                          <th className="px-4 py-3.5">Price</th>
                          <th className="px-4 py-3.5">Stock Qty</th>
                          <th className="px-4 py-3.5">Last Updated By</th>
                          <th className="px-4 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFF4EF]">
                        {paginateItems(filteredProducts, invPage, 8).map((product) => (
                          <tr
                            key={product._id}
                            className="transition hover:bg-[#F8FAF7]/80"
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <img
                                  src={product.imageUrl}
                                  alt={product.name}
                                  className="h-12 w-12 shrink-0 rounded-xl object-cover bg-[#F1F5F2]"
                                />
                                <div className="min-w-0">
                                  <p className="max-w-[230px] truncate font-bold text-[#112218]">
                                    {product.name}
                                  </p>
                                  <p className="font-mono text-[10px] text-[#52665A]">
                                    {product.sku} · {product.shipmentBatch}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                  product.type === "wholesale"
                                    ? "bg-[#006B38] text-white"
                                    : "bg-[#659B34]/15 text-[#3D631B]"
                                }`}
                              >
                                {product.type === "wholesale" ? "Wholesale" : "Retail"}
                              </span>
                            </td>
                            <td className="px-4 py-3 font-extrabold text-[#006B38]">
                              {formatPrice(product.price)}
                              <span className="font-normal text-[#52665A]">
                                /{product.type === "wholesale" ? "pack" : "unit"}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={
                                    product.quantity <= 0 ||
                                    quickUpdatingId === product._id
                                  }
                                  onClick={() => void handleQuickAdjust(product, "decrement")}
                                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#DCE8DD] bg-white text-[#112218] hover:border-[#E8322E] hover:text-[#E8322E] disabled:opacity-40"
                                  title="Sold 1"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span
                                  className={`min-w-[68px] text-center font-extrabold ${
                                    product.quantity === 0
                                      ? "text-[#E8322E]"
                                      : product.quantity <= 10
                                        ? "text-amber-600"
                                        : "text-[#112218]"
                                  }`}
                                >
                                  {formatQuantity(product.quantity, product.type)}
                                </span>
                                <button
                                  type="button"
                                  disabled={quickUpdatingId === product._id}
                                  onClick={() => void handleQuickAdjust(product, "increment")}
                                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#DCE8DD] bg-white text-[#112218] hover:border-[#006B38] hover:text-[#006B38] disabled:opacity-40"
                                  title="Add 1"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-bold text-[#112218]">
                                {product.lastUpdatedByName}
                              </p>
                              <p className="text-[10px] text-[#52665A]">
                                {formatRelativeTime(product.lastUpdatedAt)}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setQtyModalProduct(product)}
                                  className="flex h-8 items-center gap-1 rounded-lg bg-[#006B38] px-2.5 text-[11px] font-bold text-white hover:bg-[#00522A]"
                                >
                                  <History className="h-3.5 w-3.5" />
                                  Qty / Log
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setLinkModalProduct(product)}
                                  className="flex h-8 items-center gap-1 rounded-lg bg-[#659B34]/15 px-2.5 text-[11px] font-bold text-[#3D631B] hover:bg-[#659B34]/25"
                                >
                                  <Link2 className="h-3.5 w-3.5" />
                                  Link
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingProduct(product);
                                    setProductModalOpen(true);
                                  }}
                                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE8DD] text-[#112218] hover:bg-[#F4F7F4]"
                                  title="Edit product"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteProduct(product)}
                                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E8322E]/25 text-[#B81D1A] hover:bg-[#E8322E]/5"
                                  title="Delete product"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* MOBILE-NATIVE & CARD GRID VIEW */}
              <div
                className={`grid grid-cols-1 gap-4 lg:grid-cols-2 ${
                  viewMode === "table" ? "md:hidden" : ""
                }`}
              >
                {paginateItems(filteredProducts, invPage, 8).map((product) => (
                  <div
                    key={product._id}
                    className="flex flex-col gap-3.5 rounded-3xl border border-[#DCE8DD] bg-white p-4 shadow-2xs"
                  >
                    <div className="flex gap-3.5">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-22 w-22 shrink-0 rounded-2xl object-cover bg-[#F1F5F2]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                              product.type === "wholesale"
                                ? "bg-[#006B38] text-white"
                                : "bg-[#659B34]/15 text-[#3D631B]"
                            }`}
                          >
                            {product.type === "wholesale" ? "Wholesale · Pack" : "Retail"}
                          </span>
                          <span className="rounded-full bg-[#F1F5F2] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#52665A]">
                            {product.shipmentBatch}
                          </span>
                        </div>

                        <h3 className="mt-1.5 line-clamp-1 text-sm font-bold text-[#112218]">
                          {product.name}
                        </h3>

                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="text-base font-extrabold text-[#006B38]">
                            {formatPrice(product.price)}
                            <span className="text-[11px] font-normal text-[#52665A]">
                              /{product.type === "wholesale" ? "pack" : "unit"}
                            </span>
                          </span>

                          {/* Quick +/- 1-tap stock stepper */}
                          <div className="flex items-center gap-1 rounded-xl border border-[#DCE8DD] bg-[#F8FAF7] p-1">
                            <button
                              type="button"
                              disabled={
                                product.quantity <= 0 || quickUpdatingId === product._id
                              }
                              onClick={() => void handleQuickAdjust(product, "decrement")}
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#112218] shadow-2xs active:scale-90 disabled:opacity-40"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[54px] text-center text-xs font-extrabold text-[#112218]">
                              {formatQuantity(product.quantity, product.type)}
                            </span>
                            <button
                              type="button"
                              disabled={quickUpdatingId === product._id}
                              onClick={() => void handleQuickAdjust(product, "increment")}
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#112218] shadow-2xs active:scale-90 disabled:opacity-40"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Staff Attribution Bar */}
                    <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#F8FAF7] px-3.5 py-2 text-xs">
                      <div className="flex min-w-0 items-center gap-1.5 text-[#52665A]">
                        <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#006B38]" />
                        <span className="truncate">
                          Updated by{" "}
                          <strong className="font-bold text-[#112218]">
                            {product.lastUpdatedByName}
                          </strong>
                        </span>
                      </div>
                      <span className="shrink-0 text-[11px] text-[#52665A]">
                        {formatRelativeTime(product.lastUpdatedAt)}
                      </span>
                    </div>

                    {/* Action Row */}
                    <div className="grid grid-cols-4 gap-2">
                      <button
                        type="button"
                        onClick={() => setQtyModalProduct(product)}
                        className="col-span-2 flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#006B38] text-xs font-bold text-white"
                      >
                        <History className="h-3.5 w-3.5" />
                        Qty &amp; Log
                      </button>
                      <button
                        type="button"
                        onClick={() => setLinkModalProduct(product)}
                        className="flex h-10 items-center justify-center gap-1 rounded-xl bg-[#659B34]/15 text-xs font-bold text-[#3D631B]"
                      >
                        <Link2 className="h-3.5 w-3.5" />
                        Link
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(product);
                          setProductModalOpen(true);
                        }}
                        className="flex h-10 items-center justify-center rounded-xl border border-[#DCE8DD] text-xs font-bold text-[#112218]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <Pagination
                currentPage={invPage}
                totalItems={filteredProducts.length}
                pageSize={8}
                onPageChange={setInvPage}
              />
            </div>
          )}

          {/* TAB 2: GENERATED SALES LINKS */}
          {activeTab === "links" && (
            <div className="space-y-3">
              {salesLinks.length === 0 ? (
                <div className="rounded-3xl border border-[#DCE8DD] bg-white p-10 text-center">
                  <p className="text-sm font-bold text-[#112218]">
                    No sales links generated yet
                  </p>
                  <p className="mt-1 text-xs text-[#52665A]">
                    Click &ldquo;Link&rdquo; on any product in Inventory to create a direct
                    no-login checkout URL.
                  </p>
                </div>
              ) : (
                <>
                  {paginateItems(salesLinks, linksPage, 6).map((link) => {
                  const prod =
                    typeof link.productId === "object" && link.productId
                      ? link.productId
                      : null;
                  const origin =
                    typeof window !== "undefined" ? window.location.origin : "";
                  const url = origin ? `${origin}/pay/${link.token}` : link.shareUrl || "";

                  return (
                    <div
                      key={link._id}
                      className="flex flex-col gap-4 rounded-3xl border border-[#DCE8DD] bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        {prod?.imageUrl && (
                          <img
                            src={prod.imageUrl}
                            alt={prod.name}
                            className="h-16 w-16 shrink-0 rounded-2xl object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                link.isActive
                                  ? "bg-[#006B38]/10 text-[#006B38]"
                                  : "bg-gray-100 text-gray-500"
                              }`}
                            >
                              {link.isActive ? "Active" : "Paused"}
                            </span>
                            <span className="text-[11px] text-[#52665A]">
                              by {link.createdByName}
                              {link.lastUpdatedByName
                                ? ` · updated by ${link.lastUpdatedByName}`
                                : ""}
                            </span>
                          </div>
                          <p className="mt-1 truncate text-sm font-bold text-[#112218]">
                            {prod?.name || "Product"}
                          </p>
                          <p className="mt-0.5 truncate font-mono text-xs text-[#006B38]">
                            {url}
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-3 text-[11px] font-semibold text-[#52665A]">
                            <span>
                              Price: {formatPrice(link.customPrice ?? prod?.price ?? 0)}
                            </span>
                            <span>Views: {link.viewsCount}</span>
                            <span>Orders: {link.ordersCount}</span>
                            <span>
                              Sold:{" "}
                              {prod
                                ? formatQuantity(link.totalUnitsSold, prod.type)
                                : link.totalUnitsSold}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleCopyLink(link)}
                          className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#006B38] px-3.5 text-xs font-bold text-white sm:flex-none"
                        >
                          {copiedId === link._id ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {copiedId === link._id ? "Copied" : "Copy"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleShareLink(link)}
                          className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#659B34]/15 px-3.5 text-xs font-bold text-[#3D631B] sm:flex-none"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                          Share
                        </button>
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex h-10 items-center justify-center rounded-xl border border-[#DCE8DD] px-3 text-xs font-bold text-[#112218]"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => void handleToggleLink(link)}
                          className="flex h-10 items-center justify-center rounded-xl border border-[#DCE8DD] px-3"
                        >
                          {link.isActive ? (
                            <ToggleRight className="h-5 w-5 text-[#006B38]" />
                          ) : (
                            <ToggleLeft className="h-5 w-5 text-gray-400" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
                  <Pagination
                    currentPage={linksPage}
                    totalItems={salesLinks.length}
                    pageSize={6}
                    onPageChange={setLinksPage}
                  />
                </>
              )}
            </div>
          )}

          {/* TAB 3: ORDERS */}
          {activeTab === "orders" && (
            <div className="space-y-4">
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-[#DCE8DD] bg-white p-2">
                {(["all", "new", "processing", "shipped", "delivered"] as const).map(
                  (status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setOrderFilter(status)}
                      className={`h-9 shrink-0 rounded-xl px-3.5 text-xs font-bold capitalize transition ${
                        orderFilter === status
                          ? "bg-[#006B38] text-white"
                          : "text-[#52665A] hover:bg-[#F4F7F4]"
                      }`}
                    >
                      {status}
                    </button>
                  )
                )}
              </div>

              {filteredOrders.length === 0 ? (
                <div className="rounded-3xl border border-[#DCE8DD] bg-white p-10 text-center">
                  <p className="text-sm font-bold text-[#112218]">No matching orders</p>
                  <p className="mt-1 text-xs text-[#52665A]">
                    Customer orders from the storefront and direct sales links appear here.
                  </p>
                </div>
              ) : (
                <>
                  {paginateItems(filteredOrders, ordersPage, 6).map((order) => (
                  <div
                    key={order._id}
                    className="rounded-3xl border border-[#DCE8DD] bg-white p-4 shadow-2xs sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F1F5F2] pb-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-extrabold text-[#006B38]">
                            {order.orderNumber}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                              order.paymentStatus === "paid"
                                ? "bg-[#006B38]/10 text-[#006B38]"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {order.paymentStatus}
                          </span>
                          <span className="rounded-full bg-[#F1F5F2] px-2.5 py-0.5 text-[10px] font-bold text-[#52665A] uppercase">
                            {order.source === "sales_link" ? "Sales Link" : "Storefront"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-semibold text-[#112218]">
                          {order.customerEmail}
                          {order.customerName ? ` · ${order.customerName}` : ""}
                        </p>
                        <p className="text-[11px] text-[#52665A]">
                          {formatRelativeTime(order.createdAt)} · Ref:{" "}
                          <span className="font-mono">{order.paypalOrderId}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-lg font-extrabold text-[#112218]">
                          {formatPrice(order.totalAmount, order.currency)}
                        </span>
                        <select
                          value={order.fulfillmentStatus}
                          onChange={(e) =>
                            void handleFulfillmentChange(
                              order._id,
                              e.target.value as
                                | "new"
                                | "processing"
                                | "shipped"
                                | "delivered"
                            )
                          }
                          className="h-9 rounded-xl border border-[#DCE8DD] bg-[#F8FAF7] px-2.5 text-xs font-bold text-[#112218] outline-none focus:border-[#006B38]"
                        >
                          <option value="new">New</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                        </select>
                      </div>
                    </div>

                    <div className="mt-3 space-y-1.5">
                      {order.items.map((item, idx) => (
                        <div
                          key={`${item.productId}-${idx}`}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="text-[#112218]">
                            <strong className="font-bold">
                              {formatQuantity(item.quantity, item.type)}
                            </strong>{" "}
                            × {item.productName}
                          </span>
                          <span className="font-bold text-[#52665A]">
                            {formatPrice(item.lineTotal, order.currency)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Order Status Attribution & History */}
                    {order.lastUpdatedByName && (
                      <div className="mt-3.5 rounded-2xl bg-[#F8FAF7] px-3.5 py-2.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-[#52665A]">
                            <UserCheck className="h-3.5 w-3.5 text-[#006B38]" />
                            Status changed to{" "}
                            <strong className="capitalize text-[#006B38]">
                              {order.fulfillmentStatus}
                            </strong>{" "}
                            by{" "}
                            <strong className="text-[#112218]">
                              {order.lastUpdatedByName}
                            </strong>
                          </span>
                          {order.lastUpdatedAt && (
                            <span className="text-[10px] text-[#52665A]">
                              {formatRelativeTime(order.lastUpdatedAt)}
                            </span>
                          )}
                        </div>
                        {order.fulfillmentHistory && order.fulfillmentHistory.length > 1 && (
                          <div className="mt-2 flex flex-wrap gap-1.5 border-t border-[#E4ECE5] pt-2">
                            {order.fulfillmentHistory.slice(0, 4).map((h, i) => (
                              <span
                                key={h._id ?? i}
                                className="rounded-full bg-white px-2.5 py-0.5 text-[10px] text-[#52665A] border border-[#E4ECE5]"
                              >
                                {h.previousStatus} → {h.newStatus} ({h.updatedByName})
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
                  <Pagination
                    currentPage={ordersPage}
                    totalItems={filteredOrders.length}
                    pageSize={6}
                    onPageChange={setOrdersPage}
                  />
                </>
              )}
            </div>
          )}

          {/* TAB 4: LANDING PAGE SLIDES */}
          {activeTab === "slides" && (
            <div className="space-y-4">
              <div className="flex flex-col justify-between gap-3 rounded-3xl border border-[#DCE8DD] bg-white p-4 shadow-2xs sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-base font-bold text-[#112218]">
                    Landing Page Hero Slider
                  </h2>
                  <p className="text-xs text-[#52665A]">
                    Add, reorder, or update the images shown in the homepage slider.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingSlide(null);
                    setSlideModalOpen(true);
                  }}
                  className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#006B38] px-4 text-xs font-bold text-white shadow-sm hover:bg-[#00522A]"
                >
                  <Plus className="h-4 w-4" />
                  Add New Slide
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {paginateItems(slides, slidesPage, 6).map((slide) => (
                  <div
                    key={slide._id}
                    className="flex flex-col overflow-hidden rounded-3xl border border-[#DCE8DD] bg-white shadow-2xs"
                  >
                    <div className="relative h-48 w-full bg-[#F1F5F2]">
                      <img
                        src={slide.imageUrl}
                        alt={slide.title}
                        className="h-full w-full object-cover object-top"
                      />
                      <span className="absolute top-3 left-3 rounded-full bg-[#112218]/80 px-2.5 py-0.5 text-[10px] font-bold text-white">
                        Order #{slide.order}
                      </span>
                      <span
                        className={`absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          slide.isActive
                            ? "bg-[#006B38] text-white"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {slide.isActive ? "Active" : "Hidden"}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <p className="text-sm font-bold text-[#112218]">{slide.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#52665A]">
                        Badge: {slide.badge} ·{" "}
                        {slide.hideOverlay ? "No overlay" : "With overlay"}
                      </p>
                      <p className="mt-2 flex items-center gap-1 text-[11px] text-[#52665A]">
                        <UserCheck className="h-3.5 w-3.5 text-[#006B38]" />
                        Updated by{" "}
                        <strong className="text-[#112218]">
                          {slide.lastUpdatedByName}
                        </strong>
                      </p>

                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSlide(slide);
                            setSlideModalOpen(true);
                          }}
                          className="flex h-9 flex-1 items-center justify-center gap-1 rounded-xl border border-[#DCE8DD] text-xs font-bold text-[#112218] hover:bg-[#F8FAF7]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteSlide(slide)}
                          className="flex h-9 items-center justify-center rounded-xl border border-[#E8322E]/25 px-3 text-xs font-bold text-[#B81D1A] hover:bg-[#E8322E]/5"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <Pagination
                currentPage={slidesPage}
                totalItems={slides.length}
                pageSize={6}
                onPageChange={setSlidesPage}
              />
            </div>
          )}

          {/* TAB 5: LIVE MONITOR & PUSH NOTIFICATIONS */}
          {activeTab === "live" && <LiveMonitorPanel token={token} />}

          {/* TAB 4: STAFF MANAGEMENT */}
          {activeTab === "staff" && (
            <div className="space-y-4">
              <div className="flex flex-col justify-between gap-3 rounded-3xl border border-[#DCE8DD] bg-white p-4 shadow-2xs sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-base font-bold text-[#112218]">
                    Authorized MADIG FOODS Staff
                  </h2>
                  <p className="text-xs text-[#52665A]">
                    Add staff members here. Every quantity edit records the logged-in
                    staff member&apos;s name automatically.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAddStaffModalOpen(true)}
                  className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#006B38] px-4 text-xs font-bold text-white shadow-sm hover:bg-[#00522A]"
                >
                  <UserPlus className="h-4 w-4" />
                  Add New Staff
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {paginateItems(staffList, staffPage, 9).map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#DCE8DD] bg-white p-4 shadow-2xs"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#006B38]/10 text-sm font-extrabold text-[#006B38]">
                        {getInitials(member.name)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-bold text-[#112218]">
                            {member.name}
                          </p>
                          <span className="rounded-full bg-[#006B38]/10 px-2 py-0.5 text-[10px] font-bold text-[#006B38] uppercase">
                            {member.role}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-[#52665A]">
                          {member.email}
                        </p>
                        <p className="mt-1 text-[10px] text-[#52665A]">
                          Added {formatRelativeTime(member.createdAt)}
                        </p>
                      </div>
                    </div>

                    {member.id !== user.id && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteStaff(member)}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E8322E]/25 text-[#B81D1A] transition hover:bg-[#E8322E]/5"
                        title={`Remove ${member.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <Pagination
                currentPage={staffPage}
                totalItems={staffList.length}
                pageSize={9}
                onPageChange={setStaffPage}
              />
            </div>
          )}
        </div>
      </div>

      {/* NATIVE MOBILE ADMIN BOTTOM TAB BAR */}
      <nav
        aria-label="Admin Mobile Navigation"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#DCE8DD] bg-white/95 backdrop-blur-lg lg:hidden pb-safe"
      >
        <div className="grid grid-cols-6 px-1 pt-1.5">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold transition ${
                  active ? "text-[#006B38]" : "text-[#52665A]"
                }`}
              >
                <item.icon className={`h-4.5 w-4.5 ${active ? "stroke-[2.4]" : ""}`} />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* MODALS */}
      {productModalOpen && (
        <ProductFormModal
          token={token}
          product={editingProduct}
          onClose={() => {
            setProductModalOpen(false);
            setEditingProduct(null);
          }}
          onSaved={(saved) => {
            setProducts((prev) => {
              const exists = prev.some((p) => p._id === saved._id);
              return exists
                ? prev.map((p) => (p._id === saved._id ? saved : p))
                : [saved, ...prev];
            });
            setProductModalOpen(false);
            setEditingProduct(null);
          }}
        />
      )}

      {qtyModalProduct && (
        <QuantityModal
          token={token}
          editorName={user.name}
          product={qtyModalProduct}
          onClose={() => setQtyModalProduct(null)}
          onUpdated={(updated) => {
            setProducts((prev) =>
              prev.map((p) => (p._id === updated._id ? updated : p))
            );
            setQtyModalProduct(updated);
          }}
        />
      )}

      {linkModalProduct && (
        <SalesLinkModal
          token={token}
          product={linkModalProduct}
          onClose={() => setLinkModalProduct(null)}
          onCreated={(created) => {
            setSalesLinks((prev) => [created, ...prev]);
          }}
        />
      )}

      {addStaffModalOpen && (
        <AddStaffModal
          token={token}
          onClose={() => setAddStaffModalOpen(false)}
          onCreated={(newMember) => {
            setStaffList((prev) => [newMember, ...prev]);
            setAddStaffModalOpen(false);
          }}
        />
      )}

      {slideModalOpen && (
        <SlideFormModal
          token={token}
          slide={editingSlide}
          defaultOrder={slides.length}
          onClose={() => {
            setSlideModalOpen(false);
            setEditingSlide(null);
          }}
          onSaved={(saved) => {
            setSlides((prev) => {
              const exists = prev.some((s) => s._id === saved._id);
              const next = exists
                ? prev.map((s) => (s._id === saved._id ? saved : s))
                : [...prev, saved];
              return next.sort((a, b) => a.order - b.order);
            });
            setSlideModalOpen(false);
            setEditingSlide(null);
          }}
        />
      )}
    </div>
  );
}
