"use client";

import React, { useState } from "react";
import {
  X,
  Link2,
  Copy,
  Check,
  Share2,
  ExternalLink,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { api, formatPrice, formatQuantity } from "@/lib/api";
import type { Product, SalesLink } from "@/types";

interface SalesLinkModalProps {
  token: string;
  product: Product;
  onClose: () => void;
  onCreated: (link: SalesLink) => void;
}

export function SalesLinkModal({
  token,
  product,
  onClose,
  onCreated,
}: SalesLinkModalProps) {
  const [customPrice, setCustomPrice] = useState("");
  const [maxQuantity, setMaxQuantity] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.createSalesLink(token, {
        productId: product._id,
        customPrice: customPrice ? Number(customPrice) : undefined,
        maxQuantity: maxQuantity ? Number(maxQuantity) : undefined,
        note: note.trim() || undefined,
      });

      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const url = origin ? `${origin}/pay/${res.salesLink.token}` : res.shareUrl;
      setGeneratedUrl(url);
      onCreated({ ...res.salesLink, shareUrl: url });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate sales link");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedUrl) return;
    await navigator.clipboard.writeText(generatedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    if (!generatedUrl) return;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `MADIG FOODS — ${product.name}`,
          text: `Order ${product.name} directly from MADIG FOODS (no login required):`,
          url: generatedUrl,
        });
        return;
      } catch {
        // fallback to WhatsApp share
      }
    }
    const waText = encodeURIComponent(
      `Order ${product.name} directly from MADIG FOODS (no login required): ${generatedUrl}`
    );
    window.open(`https://wa.me/?text=${waText}`, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#112218]/50 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl pb-safe">
        <div className="flex items-center justify-between border-b border-[#E4ECE5] pb-3.5">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#006B38]/10 text-[#006B38]">
              <Link2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#112218]">
                Generate Customer Sales Link
              </h2>
              <p className="text-[11px] text-[#52665A]">
                Customer pays directly by card — no login required
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F1F5F2] text-[#112218]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Product Summary */}
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#E4ECE5] bg-[#F8FAF7] p-3">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-14 w-14 rounded-xl object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#112218]">{product.name}</p>
            <p className="text-xs text-[#52665A]">
              {formatPrice(product.price)} ·{" "}
              {formatQuantity(product.quantity, product.type)} in stock
            </p>
          </div>
        </div>

        {generatedUrl ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-[#006B38]/25 bg-[#006B38]/5 p-4">
              <p className="text-xs font-bold text-[#006B38]">
                Sales Link Ready to Send!
              </p>
              <p className="mt-1.5 break-all rounded-xl bg-white p-2.5 font-mono text-xs text-[#112218] select-all">
                {generatedUrl}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#006B38] text-xs font-bold text-white transition hover:bg-[#00522A]"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy Link"}
              </button>
              <button
                type="button"
                onClick={handleNativeShare}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#659B34] text-xs font-bold text-white transition hover:bg-[#57862C]"
              >
                <Share2 className="h-4 w-4" />
                Share to Customer
              </button>
            </div>

            <a
              href={generatedUrl}
              target="_blank"
              rel="noreferrer"
              className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-[#DCE8DD] text-xs font-bold text-[#112218] hover:bg-[#F8FAF7]"
            >
              Preview Checkout Page
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        ) : (
          <form onSubmit={handleGenerate} className="mt-4 space-y-3.5">
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-[#E8322E]/30 bg-[#E8322E]/5 p-3 text-xs font-medium text-[#B81D1A]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                  Custom Price (optional)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  placeholder={String(product.price)}
                  className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3 text-sm outline-none focus:border-[#006B38] focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                  Max Qty / Order (opt.)
                </label>
                <input
                  type="number"
                  min="1"
                  max={product.quantity || undefined}
                  value={maxQuantity}
                  onChange={(e) => setMaxQuantity(e.target.value)}
                  placeholder={String(product.quantity)}
                  className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3 text-sm outline-none focus:border-[#006B38] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                Customer Message / Offer Note (optional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Special wholesale rate for your store"
                className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#006B38] text-sm font-bold text-white shadow-sm transition hover:bg-[#00522A] active:scale-[0.98] disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Link2 className="h-4 w-4" />
              )}
              Create Direct Sales Link
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
