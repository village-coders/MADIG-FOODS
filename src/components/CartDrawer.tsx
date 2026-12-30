"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  ArrowRight,
  Mail,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { formatPrice, formatQuantity } from "@/lib/api";
import { PayPalCardCheckout } from "./PayPalCardCheckout";
import type { Order } from "@/types";

export function CartDrawer() {
  const { items, isOpen, subtotal, closeCart, updateQuantity, removeItem, clearCart } =
    useCart();
  const { customer } = useCustomerAuth();
  const [step, setStep] = useState<"cart" | "checkout" | "receipt">("cart");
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

  if (!isOpen) return null;

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleClose = () => {
    closeCart();
    if (step === "receipt") {
      setStep("cart");
      setCompletedOrder(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#112218]/45 backdrop-blur-xs">
      <div
        className="flex h-full w-full max-w-md flex-col bg-[#F8FAF7] shadow-2xl sm:rounded-l-3xl"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E4ECE5] bg-white px-5 py-4 sm:rounded-tl-3xl">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#006B38]/10 text-[#006B38]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#112218]">
                {step === "cart"
                  ? "Your Basket"
                  : step === "checkout"
                    ? "Guest Card Checkout"
                    : "Order Confirmed"}
              </h2>
              <p className="text-xs text-[#52665A]">
                {step === "receipt"
                  ? "MADIG FOODS Receipt"
                  : `${items.length} ${items.length === 1 ? "product" : "products"}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F1F5F2] text-[#112218] transition hover:bg-[#E4ECE5]"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {step === "receipt" && completedOrder ? (
            <div className="space-y-4 py-4 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#006B38]/10 text-[#006B38]">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold text-[#112218]">
                  Thank you for your order!
                </h3>
                <p className="mt-1 text-sm text-[#52665A]">
                  Receipt sent to{" "}
                  <span className="font-semibold text-[#112218]">
                    {completedOrder.customerEmail}
                  </span>
                </p>
              </div>

              <div className="rounded-2xl border border-[#E4ECE5] bg-white p-4 text-left">
                <div className="flex items-center justify-between border-b border-[#E4ECE5] pb-2.5 text-xs">
                  <span className="text-[#52665A]">Order Number</span>
                  <span className="font-mono font-bold text-[#006B38]">
                    {completedOrder.orderNumber}
                  </span>
                </div>
                <div className="divide-y divide-[#F1F5F2] py-2">
                  {completedOrder.items.map((item, idx) => (
                    <div
                      key={`${item.productId}-${idx}`}
                      className="flex items-center justify-between py-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#112218]">{item.productName}</p>
                        <p className="text-[#52665A]">
                          {formatQuantity(item.quantity, item.type)} ×{" "}
                          {formatPrice(item.unitPrice)}
                        </p>
                      </div>
                      <span className="font-bold text-[#112218]">
                        {formatPrice(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between border-t border-[#E4ECE5] pt-2.5 text-sm font-bold text-[#112218]">
                  <span>Total Paid</span>
                  <span className="text-[#006B38]">
                    {formatPrice(completedOrder.totalAmount, completedOrder.currency)}
                  </span>
                </div>
              </div>

              <Link
                href={`/account?email=${encodeURIComponent(completedOrder.customerEmail)}`}
                onClick={handleClose}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#006B38] text-sm font-bold text-white transition hover:bg-[#00522A]"
              >
                Track Order &amp; Billing
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={handleClose}
                className="h-11 w-full rounded-xl border border-[#DCE8DD] text-xs font-bold text-[#112218] transition hover:bg-[#F8FAF7]"
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#006B38]/10 text-[#006B38]">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="mt-4 text-base font-bold text-[#112218]">Your basket is empty</p>
              <p className="mt-1 max-w-xs text-xs text-[#52665A]">
                Add wholesale packs or retail essentials from our fresh MADIG FOODS shipments.
              </p>
            </div>
          ) : step === "cart" ? (
            <div className="space-y-3">
              {items.map(({ product, quantity }) => (
                <div
                  key={product._id}
                  className="flex gap-3 rounded-2xl border border-[#E4ECE5] bg-white p-3"
                >
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            product.type === "wholesale"
                              ? "bg-[#006B38]/10 text-[#006B38]"
                              : "bg-[#659B34]/15 text-[#4A7523]"
                          }`}
                        >
                          {product.type === "wholesale" ? "Wholesale Pack" : "Retail"}
                        </span>
                        <p className="mt-1 truncate text-sm font-bold text-[#112218]">
                          {product.name}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(product._id)}
                        className="rounded-lg p-1.5 text-[#52665A] hover:bg-red-50 hover:text-[#E8322E]"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 rounded-xl border border-[#E4ECE5] bg-[#F8FAF7] p-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product._id, quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#112218] shadow-2xs active:scale-95"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[44px] text-center text-xs font-bold text-[#112218]">
                          {formatQuantity(quantity, product.type)}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product._id, quantity + 1)}
                          disabled={quantity >= product.quantity}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#112218] shadow-2xs active:scale-95 disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-extrabold text-[#006B38]">
                        {formatPrice(product.price * quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setStep("cart")}
                className="text-xs font-semibold text-[#006B38] hover:underline"
              >
                ← Back to basket items
              </button>

              <div className="space-y-3 rounded-2xl border border-[#E4ECE5] bg-white p-4">
                <p className="text-xs font-bold tracking-wide text-[#52665A] uppercase">
                  Customer Details (No Login Needed)
                </p>
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#112218]">
                    <Mail className="h-3.5 w-3.5 text-[#006B38]" />
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white focus:ring-2 focus:ring-[#006B38]/15"
                  />
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name (optional)"
                    className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone (optional)"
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

              <PayPalCardCheckout
                amount={subtotal}
                disabled={!isEmailValid}
                disabledReason={
                  !isEmailValid
                    ? "Enter your email address above to continue to card payment."
                    : undefined
                }
                createOrderPayload={() => ({
                  source: "storefront",
                  items: items.map((i) => ({
                    productId: i.product._id,
                    quantity: i.quantity,
                  })),
                  customerEmail: email.trim(),
                  customerName: name.trim() || undefined,
                  customerPhone: phone.trim() || undefined,
                  deliveryAddress: address.trim() || undefined,
                })}
                onSuccess={(order) => {
                  setCompletedOrder(order);
                  clearCart();
                  setStep("receipt");
                }}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && step === "cart" && (
          <div className="border-t border-[#E4ECE5] bg-white px-5 py-4 pb-safe">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-medium text-[#52665A]">Subtotal</span>
              <span className="text-xl font-extrabold text-[#112218]">
                {formatPrice(subtotal)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setStep("checkout")}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#006B38] text-sm font-bold text-white shadow-sm transition hover:bg-[#00522A] active:scale-[0.98]"
            >
              Proceed to Card Checkout
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
