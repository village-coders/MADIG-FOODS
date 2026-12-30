"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Package,
  Receipt,
  User,
  LogOut,
  RefreshCw,
  CheckCircle2,
  Truck,
  Clock,
  Box,
  Link2,
  Store,
  Printer,
  Loader2,
  Save,
  ArrowRight,
  Bell,
  BellOff,
} from "lucide-react";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { CustomerAuthGate } from "@/components/customer/CustomerAuthGate";
import { Pagination, paginateItems } from "@/components/Pagination";
import {
  api,
  formatPrice,
  formatQuantity,
  formatRelativeTime,
} from "@/lib/api";
import type { CustomerBillingSummary, Order } from "@/types";

const TRACKING_STEPS = [
  { key: "new", label: "Placed", icon: Clock },
  { key: "processing", label: "Packing", icon: Box },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
] as const;

function getStepIndex(status: Order["fulfillmentStatus"]): number {
  const idx = TRACKING_STEPS.findIndex((s) => s.key === status);
  return idx === -1 ? 0 : idx;
}

function CustomerAccountInner() {
  const searchParams = useSearchParams();
  const prefillEmail = searchParams.get("email") ?? "";

  const { customer, token, loading: authLoading, updateProfile, logout } =
    useCustomerAuth();

  const push = usePushNotifications({
    audience: "customer",
    customerEmail: customer?.email,
    customerId: customer?.id,
  });

  const [activeTab, setActiveTab] = useState<"orders" | "billing" | "profile">("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [billing, setBilling] = useState<CustomerBillingSummary | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [ordersPage, setOrdersPage] = useState(1);
  const [billingPage, setBillingPage] = useState(1);

  // Profile form state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [billingAddress, setBillingAddress] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!token) return;
    setLoadingData(true);
    try {
      const res = await api.customerGetDashboard(token);
      setOrders(res.orders);
      setBilling(res.billingSummary);
    } catch {
      // handled gracefully
    } finally {
      setLoadingData(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      void loadDashboard();
    }
  }, [token, loadDashboard]);

  useEffect(() => {
    if (customer) {
      setName(customer.name || "");
      setPhone(customer.phone || "");
      setDeliveryAddress(customer.deliveryAddress || "");
      setBillingAddress(customer.billingAddress || "");
    }
  }, [customer]);

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#52665A]">
        Loading your account...
      </div>
    );
  }

  if (!customer || !token) {
    return <CustomerAuthGate initialEmail={prefillEmail} />;
  }

  const initials = customer.name
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSaved(false);
    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        billingAddress: billingAddress.trim(),
      });
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      {/* Header Welcome Card */}
      {push.error && (
        <div className="mb-4 rounded-2xl border border-[#E8322E]/30 bg-[#E8322E]/5 px-4 py-3 text-xs font-semibold text-[#B81D1A]">
          {push.error}
        </div>
      )}
      <div className="flex flex-col gap-4 rounded-3xl border border-[#DCE8DD] bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#006B38] text-base font-extrabold text-white shadow-xs">
            {initials}
          </div>
          <div className="min-w-0">
            <h1 className="truncate font-display text-2xl font-bold text-[#112218]">
              {customer.name}
            </h1>
            <p className="truncate text-xs font-medium text-[#52665A]">
              {customer.email}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {push.supported && (
            <button
              type="button"
              disabled={push.loading}
              onClick={() =>
                void (push.subscribed ? push.unsubscribe() : push.subscribe())
              }
              className={`flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition ${
                push.subscribed
                  ? "border border-[#006B38]/25 bg-[#006B38]/10 text-[#006B38]"
                  : "bg-[#659B34] text-white hover:bg-[#57862C]"
              }`}
            >
              {push.subscribed ? (
                <>
                  <Bell className="h-4 w-4" />
                  Alerts On
                </>
              ) : (
                <>
                  <BellOff className="h-4 w-4" />
                  Enable Alerts
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="flex h-10 items-center gap-1.5 rounded-xl border border-[#DCE8DD] bg-[#F8FAF7] px-3.5 text-xs font-bold text-[#112218] hover:bg-[#EFF5F0]"
          >
            <RefreshCw className={`h-4 w-4 ${loadingData ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <Link
            href="/shop"
            className="flex h-10 items-center gap-1.5 rounded-xl bg-[#006B38] px-3.5 text-xs font-bold text-white hover:bg-[#00522A]"
          >
            Shop Now
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex h-10 items-center gap-1.5 rounded-xl border border-[#E8322E]/25 bg-[#E8322E]/5 px-3 text-xs font-bold text-[#B81D1A] hover:bg-[#E8322E]/10"
            title="Sign Out"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#DCE8DD] bg-white p-4">
          <p className="text-[11px] font-bold tracking-wide text-[#52665A] uppercase">
            Total Orders
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#112218]">
            {billing?.totalOrders ?? orders.length}
          </p>
          <p className="mt-0.5 text-[11px] text-[#52665A]">
            {billing?.salesLinkOrders ?? 0} via direct sales link
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE8DD] bg-white p-4">
          <p className="text-[11px] font-bold tracking-wide text-[#52665A] uppercase">
            In Progress
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#006B38]">
            {billing?.inTransitOrders ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] text-[#52665A]">Active shipments</p>
        </div>

        <div className="rounded-2xl border border-[#DCE8DD] bg-white p-4">
          <p className="text-[11px] font-bold tracking-wide text-[#52665A] uppercase">
            Delivered
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#659B34]">
            {billing?.deliveredOrders ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] text-[#52665A]">Completed orders</p>
        </div>

        <div className="rounded-2xl border border-[#DCE8DD] bg-white p-4">
          <p className="text-[11px] font-bold tracking-wide text-[#52665A] uppercase">
            Total Billed
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#112218]">
            {formatPrice(billing?.totalSpent ?? 0)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#52665A]">
            {billing?.paidOrders ?? 0} paid receipts
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 grid grid-cols-3 rounded-2xl border border-[#DCE8DD] bg-white p-1.5 sm:inline-flex">
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`flex h-10 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold transition ${
            activeTab === "orders"
              ? "bg-[#006B38] text-white shadow-2xs"
              : "text-[#52665A] hover:text-[#112218]"
          }`}
        >
          <Package className="h-4 w-4" />
          Orders &amp; Tracking
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("billing")}
          className={`flex h-10 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold transition ${
            activeTab === "billing"
              ? "bg-[#006B38] text-white shadow-2xs"
              : "text-[#52665A] hover:text-[#112218]"
          }`}
        >
          <Receipt className="h-4 w-4" />
          Billing &amp; Receipts
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={`flex h-10 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold transition ${
            activeTab === "profile"
              ? "bg-[#006B38] text-white shadow-2xs"
              : "text-[#52665A] hover:text-[#112218]"
          }`}
        >
          <User className="h-4 w-4" />
          Profile
        </button>
      </div>

      {/* TAB 1: ORDERS & LIVE TRACKING */}
      {activeTab === "orders" && (
        <div className="mt-5 space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-3xl border border-[#DCE8DD] bg-white p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#006B38]/10 text-[#006B38]">
                <Package className="h-7 w-7" />
              </div>
              <p className="mt-4 text-base font-bold text-[#112218]">No orders yet</p>
              <p className="mt-1 text-xs text-[#52665A]">
                Any order placed with <strong>{customer.email}</strong> (from our
                storefront or a direct sales link) will automatically show up here.
              </p>
              <Link
                href="/shop"
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-[#006B38] px-5 text-xs font-bold text-white"
              >
                Browse MADIG FOODS Storefront
              </Link>
            </div>
          ) : (
            <>
              {paginateItems(orders, ordersPage, 5).map((order) => {
              const stepIdx = getStepIndex(order.fulfillmentStatus);
              return (
                <div
                  key={order._id}
                  className="overflow-hidden rounded-3xl border border-[#DCE8DD] bg-white p-5 shadow-2xs"
                >
                  {/* Order Top Row */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F1F5F2] pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-extrabold text-[#006B38]">
                          {order.orderNumber}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            order.source === "sales_link"
                              ? "bg-[#659B34]/15 text-[#3D631B]"
                              : "bg-[#F1F5F2] text-[#52665A]"
                          }`}
                        >
                          {order.source === "sales_link" ? (
                            <>
                              <Link2 className="h-3 w-3" /> Direct Sales Link
                            </>
                          ) : (
                            <>
                              <Store className="h-3 w-3" /> Storefront
                            </>
                          )}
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
                      </div>
                      <p className="mt-1 text-xs text-[#52665A]">
                        Placed {formatRelativeTime(order.createdAt)} ·{" "}
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-[11px] font-medium text-[#52665A]">Total</p>
                      <p className="text-lg font-extrabold text-[#112218]">
                        {formatPrice(order.totalAmount, order.currency)}
                      </p>
                    </div>
                  </div>

                  {/* 4-Step Visual Order Tracker */}
                  <div className="my-5">
                    <div className="grid grid-cols-4 gap-2">
                      {TRACKING_STEPS.map((step, idx) => {
                        const completed = idx <= stepIdx;
                        const current = idx === stepIdx;
                        return (
                          <div key={step.key} className="flex flex-col items-center text-center">
                            <div
                              className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition ${
                                completed
                                  ? "border-[#006B38] bg-[#006B38] text-white"
                                  : "border-[#DCE8DD] bg-[#F8FAF7] text-[#52665A]"
                              } ${current ? "ring-4 ring-[#006B38]/15" : ""}`}
                            >
                              <step.icon className="h-4 w-4" />
                            </div>
                            <span
                              className={`mt-1.5 text-[11px] font-bold ${
                                completed ? "text-[#006B38]" : "text-[#52665A]"
                              }`}
                            >
                              {step.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Ordered Items */}
                  <div className="space-y-2.5 rounded-2xl bg-[#F8FAF7] p-3.5">
                    {order.items.map((item, idx) => (
                      <div
                        key={`${item.productId}-${idx}`}
                        className="flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <img
                            src={item.productImage}
                            alt={item.productName}
                            className="h-11 w-11 shrink-0 rounded-xl object-cover bg-white"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-bold text-[#112218]">
                              {item.productName}
                            </p>
                            <p className="text-[11px] text-[#52665A]">
                              {formatQuantity(item.quantity, item.type)} ×{" "}
                              {formatPrice(item.unitPrice, order.currency)}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 font-extrabold text-[#112218]">
                          {formatPrice(item.lineTotal, order.currency)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
              <Pagination
                currentPage={ordersPage}
                totalItems={orders.length}
                pageSize={5}
                onPageChange={setOrdersPage}
              />
            </>
          )}
        </div>
      )}

      {/* TAB 2: BILLING & RECEIPTS */}
      {activeTab === "billing" && (
        <div className="mt-5 space-y-3">
          {orders.length === 0 ? (
            <div className="rounded-3xl border border-[#DCE8DD] bg-white p-10 text-center text-sm text-[#52665A]">
              No billing records yet.
            </div>
          ) : (
            <>
              {paginateItems(orders, billingPage, 6).map((order) => (
              <div
                key={order._id}
                className="flex flex-col gap-4 rounded-3xl border border-[#DCE8DD] bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-extrabold text-[#006B38]">
                      Invoice #{order.orderNumber}
                    </span>
                    <span className="rounded-full bg-[#006B38]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#006B38] uppercase">
                      {order.paymentStatus}
                    </span>
                  </div>
                  <p className="text-xs text-[#52665A]">
                    Billed to <strong className="text-[#112218]">{order.customerEmail}</strong>{" "}
                    on{" "}
                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                  <p className="font-mono text-[11px] text-[#52665A]">
                    Payment Ref: {order.paypalCaptureId || order.paypalOrderId}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="text-left sm:text-right">
                    <p className="text-[11px] text-[#52665A]">Amount Paid</p>
                    <p className="text-lg font-extrabold text-[#112218]">
                      {formatPrice(order.totalAmount, order.currency)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex h-10 items-center gap-1.5 rounded-xl border border-[#DCE8DD] bg-[#F8FAF7] px-3.5 text-xs font-bold text-[#112218] hover:bg-[#EFF5F0]"
                  >
                    <Printer className="h-4 w-4 text-[#006B38]" />
                    Print
                  </button>
                </div>
              </div>
            ))}
              <Pagination
                currentPage={billingPage}
                totalItems={orders.length}
                pageSize={6}
                onPageChange={setBillingPage}
              />
            </>
          )}
        </div>
      )}

      {/* TAB 3: PROFILE & BILLING ADDRESS */}
      {activeTab === "profile" && (
        <form
          onSubmit={handleSaveProfile}
          className="mt-5 max-w-xl space-y-4 rounded-3xl border border-[#DCE8DD] bg-white p-6 shadow-2xs"
        >
          <div>
            <h2 className="text-base font-bold text-[#112218]">
              Account &amp; Billing Details
            </h2>
            <p className="text-xs text-[#52665A]">
              Saved details auto-fill whenever you check out on MADIG FOODS.
            </p>
          </div>

          {profileSaved && (
            <div className="flex items-center gap-2 rounded-xl border border-[#006B38]/25 bg-[#006B38]/8 px-3.5 py-2.5 text-xs font-bold text-[#006B38]">
              <CheckCircle2 className="h-4 w-4" />
              Profile &amp; billing details saved!
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#52665A]">
              Email Address (Verified)
            </label>
            <input
              type="email"
              value={customer.email}
              disabled
              className="h-11 w-full rounded-xl border border-[#E4ECE5] bg-[#F1F5F2] px-3.5 text-sm text-[#52665A]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#52665A]">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#52665A]">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 000-0000"
              className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#52665A]">
              Default Delivery Address
            </label>
            <input
              type="text"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Street, City, State, Postal Code"
              className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#52665A]">
              Billing Address
            </label>
            <input
              type="text"
              value={billingAddress}
              onChange={(e) => setBillingAddress(e.target.value)}
              placeholder="Same as delivery or separate billing address"
              className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#006B38] text-sm font-bold text-white shadow-sm hover:bg-[#00522A] disabled:opacity-60"
          >
            {savingProfile ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Changes
          </button>
        </form>
      )}
    </div>
  );
}

export default function CustomerAccountPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#52665A]">
          Loading account...
        </div>
      }
    >
      <CustomerAccountInner />
    </Suspense>
  );
}
