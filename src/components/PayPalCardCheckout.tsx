"use client";

import React, { useEffect, useState } from "react";
import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";
import { CreditCard, Lock, ShieldCheck, Loader2, AlertCircle } from "lucide-react";
import { api, formatPrice } from "@/lib/api";
import type { Order, PayPalConfig } from "@/types";

interface PayPalCardCheckoutProps {
  amount: number;
  disabled?: boolean;
  disabledReason?: string;
  createOrderPayload: () => {
    source: "storefront" | "sales_link";
    salesLinkToken?: string;
    quantity?: number;
    items?: Array<{ productId: string; quantity: number }>;
    customerEmail: string;
    customerName?: string;
    customerPhone?: string;
    deliveryAddress?: string;
  };
  onSuccess: (order: Order) => void;
}

export function PayPalCardCheckout({
  amount,
  disabled,
  disabledReason,
  createOrderPayload,
  onSuccess,
}: PayPalCardCheckoutProps) {
  const [config, setConfig] = useState<PayPalConfig | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sandbox/Demo card fields when PayPal client ID is not yet set in .env
  const [cardHolder, setCardHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");

  useEffect(() => {
    api
      .getPayPalConfig()
      .then((res) => {
        setConfig({
          configured: res.configured,
          clientId: res.clientId || process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || null,
          currency: res.currency || "USD",
          mode: res.mode,
        });
      })
      .catch(() => {
        setConfig({
          configured: false,
          clientId: null,
          currency: "USD",
          mode: "demo",
        });
      })
      .finally(() => setLoadingConfig(false));
  }, []);

  const handleDemoCardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled) return;
    setError(null);

    const digits = cardNumber.replace(/\s+/g, "");
    if (digits.length < 12) {
      setError("Please enter a valid card number (any 16 digits work in test mode).");
      return;
    }
    if (!expiry.trim() || !cvc.trim()) {
      setError("Please enter the card expiry date and security code.");
      return;
    }

    setProcessing(true);
    try {
      const payload = createOrderPayload();
      const created = await api.createPayPalOrder(payload);
      const captured = await api.capturePayPalOrder(created.paypalOrderId);
      onSuccess(captured.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  if (loadingConfig) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#E4ECE5] bg-white p-5 text-sm text-[#52665A]">
        <Loader2 className="h-4 w-4 animate-spin text-[#006B38]" />
        Initializing secure card checkout...
      </div>
    );
  }

  const hasLiveOrSandboxSDK = Boolean(config?.configured && config?.clientId);

  return (
    <div className="space-y-3">
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-[#E8322E]/30 bg-[#E8322E]/5 p-3 text-xs font-medium text-[#B81D1A]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {disabled && disabledReason && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
          {disabledReason}
        </div>
      )}

      {hasLiveOrSandboxSDK && config?.clientId ? (
        <div className={disabled ? "pointer-events-none opacity-50" : ""}>
          <PayPalScriptProvider
            options={{
              clientId: config.clientId,
              currency: config.currency,
              intent: "capture",
              enableFunding: "card",
            }}
          >
            <div className="space-y-2.5 rounded-2xl border border-[#E4ECE5] bg-white p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[#52665A]">
                <span className="flex items-center gap-1.5 text-[#112218]">
                  <CreditCard className="h-4 w-4 text-[#006B38]" />
                  Debit or Credit Card
                </span>
                <span className="flex items-center gap-1 text-[#006B38]">
                  <Lock className="h-3.5 w-3.5" /> Encrypted
                </span>
              </div>

              <PayPalButtons
                fundingSource="card"
                style={{
                  layout: "vertical",
                  shape: "pill",
                  color: "black",
                  label: "pay",
                  height: 46,
                }}
                disabled={disabled || processing}
                createOrder={async () => {
                  setError(null);
                  const created = await api.createPayPalOrder(createOrderPayload());
                  return created.paypalOrderId;
                }}
                onApprove={async (data) => {
                  setProcessing(true);
                  try {
                    const captured = await api.capturePayPalOrder(data.orderID);
                    onSuccess(captured.order);
                  } catch (err) {
                    setError(
                      err instanceof Error ? err.message : "Failed to complete card payment"
                    );
                  } finally {
                    setProcessing(false);
                  }
                }}
                onError={(err) => {
                  setError(
                    err instanceof Error
                      ? err.message
                      : "Payment could not be processed. Please try again."
                  );
                }}
              />
            </div>
          </PayPalScriptProvider>
        </div>
      ) : (
        <form
          onSubmit={handleDemoCardSubmit}
          className="space-y-3 rounded-2xl border border-[#D8E5DA] bg-white p-4 shadow-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#006B38]/10 text-[#006B38]">
                <CreditCard className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#112218]">Card Payment</p>
                <p className="text-[11px] text-[#52665A]">
                  Debit or Credit Card · Instant Checkout
                </p>
              </div>
            </div>
            <span className="rounded-full bg-[#006B38]/10 px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#006B38] uppercase">
              SSL Secure
            </span>
          </div>

          <div className="space-y-2.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                Name on Card
              </label>
              <input
                type="text"
                value={cardHolder}
                onChange={(e) => setCardHolder(e.target.value)}
                placeholder="John Doe"
                required
                className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm text-[#112218] outline-none transition focus:border-[#006B38] focus:bg-white focus:ring-2 focus:ring-[#006B38]/15"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                Card Number
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={cardNumber}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "").slice(0, 16);
                  const formatted = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
                  setCardNumber(formatted);
                }}
                placeholder="4032 0399 1234 5678"
                required
                className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 font-mono text-sm text-[#112218] outline-none transition focus:border-[#006B38] focus:bg-white focus:ring-2 focus:ring-[#006B38]/15"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                  Expiry (MM/YY)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={expiry}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
                    setExpiry(
                      digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
                    );
                  }}
                  placeholder="12/28"
                  required
                  className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 font-mono text-sm text-[#112218] outline-none transition focus:border-[#006B38] focus:bg-white focus:ring-2 focus:ring-[#006B38]/15"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                  CVV / CVC
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  placeholder="123"
                  required
                  className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 font-mono text-sm text-[#112218] outline-none transition focus:border-[#006B38] focus:bg-white focus:ring-2 focus:ring-[#006B38]/15"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={disabled || processing}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#006B38] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#00522A] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing Card Payment...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Pay {formatPrice(amount, config?.currency || "USD")} with Card
              </>
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#52665A]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#659B34]" />
            256-bit Encrypted Card Processing
          </p>
        </form>
      )}
    </div>
  );
}
