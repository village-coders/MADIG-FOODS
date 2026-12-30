"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Package,
  Minus,
  Plus,
  Mail,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import { api, formatPrice, formatQuantity } from "@/lib/api";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { PayPalCardCheckout } from "@/components/PayPalCardCheckout";
import type { Order, PublicSalesLinkPayload } from "@/types";

export default function DirectSalesLinkCheckoutPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token ?? "";
  const { customer } = useCustomerAuth();

  const [data, setData] = useState<PublicSalesLinkPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [quantity, setQuantity] = useState(1);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (customer) {
      setEmail((prev) => prev || customer.email);
      setName((prev) => prev || customer.name);
      setPhone((prev) => prev || customer.phone || "");
      setAddress((prev) => prev || customer.deliveryAddress || "");
    }
  }, [customer]);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    api
      .getPublicSalesLink(token)
      .then((res) => {
        setData({ salesLink: res.salesLink, product: res.product });
        setError(null);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Sales link unavailable");
      })
      .finally(() => setLoading(false));
  }, [token]);

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  return (
    <div className="min-h-screen bg-[#F8FAF7] pb-12 pt-safe">
      {/* Clean Distraction-Free Brand Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E4ECE5] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <img
              src="/images/madig-logo.jpg"
              alt="MADIG FOODS"
              className="h-9 w-auto object-contain"
            />
          </Link>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#006B38]/10 px-3 py-1 text-[11px] font-bold text-[#006B38]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Direct Guest Pay
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-4 pt-6">
        {loading ? (
          <div className="space-y-4">
            <div className="h-56 animate-pulse rounded-3xl bg-white" />
            <div className="h-64 animate-pulse rounded-3xl bg-white" />
          </div>
        ) : error || !data ? (
          <div className="rounded-3xl border border-[#E4ECE5] bg-white p-8 text-center shadow-xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E8322E]/10 text-[#E8322E]">
              <AlertCircle className="h-7 w-7" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-[#112218]">
              Sales Link Unavailable
            </h1>
            <p className="mt-2 text-sm text-[#52665A]">
              {error || "This link may have expired or been deactivated by MADIG FOODS."}
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-2xl bg-[#006B38] px-6 text-sm font-bold text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Browse MADIG FOODS Storefront
            </Link>
          </div>
        ) : completedOrder ? (
          /* Instant Mobile Receipt */
          <div className="rounded-[2rem] border border-[#DCE8DD] bg-white p-6 text-center shadow-lg sm:p-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#006B38]/10 text-[#006B38]">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <span className="mt-4 inline-block rounded-full bg-[#659B34]/15 px-3 py-1 text-[11px] font-bold text-[#3D631B] uppercase">
              Payment Successful
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold text-[#112218]">
              Order Confirmed!
            </h1>
            <p className="mt-1.5 text-sm text-[#52665A]">
              Thank you for shopping with <strong>MADIG FOODS</strong>. Confirmation sent
              to <span className="font-semibold text-[#112218]">{completedOrder.customerEmail}</span>.
            </p>

            <div className="mt-6 space-y-2.5 rounded-2xl border border-[#E4ECE5] bg-[#F8FAF7] p-4 text-left text-xs">
              <div className="flex justify-between">
                <span className="text-[#52665A]">Order Number</span>
                <span className="font-mono font-bold text-[#006B38]">
                  {completedOrder.orderNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52665A]">Payment Reference</span>
                <span className="font-mono font-semibold text-[#112218]">
                  {completedOrder.paypalCaptureId || completedOrder.paypalOrderId}
                </span>
              </div>
              {completedOrder.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex justify-between border-t border-[#E4ECE5] pt-2.5"
                >
                  <span className="font-semibold text-[#112218]">
                    {item.productName} ({formatQuantity(item.quantity, item.type)})
                  </span>
                  <span className="font-bold text-[#112218]">
                    {formatPrice(item.lineTotal, completedOrder.currency)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between border-t border-[#E4ECE5] pt-2.5 text-sm font-extrabold text-[#006B38]">
                <span>Total Paid</span>
                <span>
                  {formatPrice(completedOrder.totalAmount, completedOrder.currency)}
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <Link
                href={`/account?email=${encodeURIComponent(completedOrder.customerEmail)}`}
                className="flex h-12 w-full items-center justify-center rounded-2xl bg-[#006B38] text-sm font-bold text-white transition hover:bg-[#00522A]"
              >
                Track Order &amp; View Billing in Your Account
              </Link>
              <Link
                href="/shop"
                className="flex h-11 w-full items-center justify-center rounded-2xl border border-[#DCE8DD] text-xs font-bold text-[#112218] transition hover:bg-[#F8FAF7]"
              >
                Explore More MADIG FOODS Products
              </Link>
            </div>
          </div>
        ) : (
          /* Direct Checkout Flow — NO LOGIN */
          <div className="space-y-5">
            {/* Product Hero Card */}
            <div className="overflow-hidden rounded-[2rem] border border-[#DCE8DD] bg-white shadow-sm">
              <div className="relative h-56 w-full bg-[#F1F5F2] sm:h-64">
                <img
                  src={data.product.imageUrl}
                  alt={data.product.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute top-3.5 left-3.5 flex gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold uppercase shadow-xs ${
                      data.product.type === "wholesale"
                        ? "bg-[#006B38] text-white"
                        : "bg-white/95 text-[#112218]"
                    }`}
                  >
                    {data.product.type === "wholesale" && (
                      <Package className="h-3.5 w-3.5" />
                    )}
                    {data.product.type === "wholesale" ? "Wholesale · Pack" : "Retail"}
                  </span>
                </div>
                <div className="absolute right-3.5 bottom-3.5 rounded-full bg-[#112218]/80 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs">
                  {data.product.quantity > 0
                    ? `${formatQuantity(data.product.quantity, data.product.type)} available`
                    : "Out of stock"}
                </div>
              </div>

              <div className="p-5">
                {data.salesLink.note && (
                  <div className="mb-3 inline-flex items-center gap-1.5 rounded-xl bg-[#659B34]/12 px-3 py-1.5 text-xs font-bold text-[#3D631B]">
                    <Sparkles className="h-3.5 w-3.5" />
                    {data.salesLink.note}
                  </div>
                )}

                <h1 className="font-display text-2xl font-bold text-[#112218]">
                  {data.product.name}
                </h1>
                {data.product.description && (
                  <p className="mt-1.5 text-xs leading-relaxed text-[#52665A]">
                    {data.product.description}
                  </p>
                )}

                <div className="mt-4 flex items-baseline justify-between border-t border-[#F1F5F2] pt-4">
                  <div>
                    <p className="text-[11px] font-semibold text-[#52665A]">
                      {data.product.type === "wholesale"
                        ? "Price per pack"
                        : "Price per unit"}
                    </p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-extrabold text-[#006B38]">
                        {formatPrice(data.product.price)}
                      </span>
                      {data.product.price < data.product.originalPrice && (
                        <span className="text-sm text-[#52665A] line-through">
                          {formatPrice(data.product.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                  {data.product.unitsPerPack && (
                    <span className="rounded-xl bg-[#F8FAF7] px-3 py-1.5 text-xs font-bold text-[#52665A]">
                      {data.product.unitsPerPack} pcs / pack
                    </span>
                  )}
                </div>
              </div>
            </div>

            {data.product.maxOrderableQuantity <= 0 ? (
              <div className="rounded-3xl border border-[#E8322E]/30 bg-white p-6 text-center">
                <p className="text-sm font-bold text-[#B81D1A]">
                  This product is currently sold out.
                </p>
                <p className="mt-1 text-xs text-[#52665A]">
                  Please contact MADIG FOODS for the next shipment arrival.
                </p>
              </div>
            ) : (
              <>
                {/* Quantity + Email Selection Card */}
                <div className="space-y-4 rounded-[2rem] border border-[#DCE8DD] bg-white p-5 shadow-xs">
                  {/* Quantity Stepper */}
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#F8FAF7] p-3.5">
                    <div>
                      <p className="text-xs font-bold text-[#112218]">
                        Select Quantity
                      </p>
                      <p className="text-[11px] text-[#52665A]">
                        Max {formatQuantity(data.product.maxOrderableQuantity, data.product.type)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={quantity <= 1}
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DCE8DD] bg-white text-[#112218] shadow-2xs active:scale-95 disabled:opacity-40"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <div className="min-w-[80px] text-center">
                        <span className="text-base font-extrabold text-[#006B38]">
                          {formatQuantity(quantity, data.product.type)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((q) =>
                            Math.min(data.product.maxOrderableQuantity, q + 1)
                          )
                        }
                        disabled={quantity >= data.product.maxOrderableQuantity}
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DCE8DD] bg-white text-[#112218] shadow-2xs active:scale-95 disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Email & Optional Details */}
                  <div className="space-y-3">
                    <div>
                      <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#112218]">
                        <Mail className="h-3.5 w-3.5 text-[#006B38]" />
                        Your Email Address (for receipt) *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="h-12 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none transition focus:border-[#006B38] focus:bg-white focus:ring-2 focus:ring-[#006B38]/15"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your Name (optional)"
                        className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
                      />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Phone Number (optional)"
                        className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
                      />
                    </div>

                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Delivery Address (optional)"
                      className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
                    />
                  </div>

                  {/* Order Total Strip */}
                  <div className="flex items-center justify-between rounded-2xl bg-[#006B38]/8 px-4 py-3">
                    <span className="text-xs font-bold text-[#112218]">
                      Total ({formatQuantity(quantity, data.product.type)})
                    </span>
                    <span className="text-xl font-extrabold text-[#006B38]">
                      {formatPrice(data.product.price * quantity)}
                    </span>
                  </div>
                </div>

                {/* Card Payment */}
                <PayPalCardCheckout
                  amount={Number((data.product.price * quantity).toFixed(2))}
                  disabled={!isEmailValid}
                  disabledReason={
                    !isEmailValid
                      ? "Enter your email address above to pay by card (no login needed)."
                      : undefined
                  }
                  createOrderPayload={() => ({
                    source: "sales_link",
                    salesLinkToken: data.salesLink.token,
                    quantity,
                    customerEmail: email.trim(),
                    customerName: name.trim() || undefined,
                    customerPhone: phone.trim() || undefined,
                    deliveryAddress: address.trim() || undefined,
                  })}
                  onSuccess={(order) => setCompletedOrder(order)}
                />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
