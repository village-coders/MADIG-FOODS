"use client";

import React, { useState } from "react";
import { X, Minus, Plus, History, UserCheck, Loader2, AlertCircle } from "lucide-react";
import { api, formatQuantity, formatRelativeTime } from "@/lib/api";
import type { Product } from "@/types";

interface QuantityModalProps {
  token: string;
  editorName: string;
  product: Product;
  onClose: () => void;
  onUpdated: (product: Product) => void;
}

export function QuantityModal({
  token,
  editorName,
  product,
  onClose,
  onUpdated,
}: QuantityModalProps) {
  const [mode, setMode] = useState<"decrement" | "increment" | "set">("decrement");
  const [amount, setAmount] = useState("1");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const numericAmount = Math.max(0, parseInt(amount || "0", 10) || 0);
  const projectedQty =
    mode === "decrement"
      ? Math.max(0, product.quantity - numericAmount)
      : mode === "increment"
        ? product.quantity + numericAmount
        : numericAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.adjustQuantity(token, product._id, {
        mode,
        amount: numericAmount,
        note: note.trim() || undefined,
      });
      onUpdated(res.product);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update quantity");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#112218]/50 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E4ECE5] px-5 py-4">
          <div className="min-w-0 pr-2">
            <h2 className="truncate text-base font-bold text-[#112218]">
              Update Stock Quantity
            </h2>
            <p className="truncate text-xs text-[#52665A]">{product.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F1F5F2] text-[#112218]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Current Stock & Editor Attribution Banner */}
          <div className="flex items-center justify-between rounded-2xl bg-[#F8FAF7] p-4">
            <div>
              <p className="text-[11px] font-bold tracking-wide text-[#52665A] uppercase">
                Current Stock
              </p>
              <p className="mt-0.5 text-2xl font-extrabold text-[#006B38]">
                {formatQuantity(product.quantity, product.type)}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#006B38]/10 px-2.5 py-1 text-[11px] font-bold text-[#006B38]">
                <UserCheck className="h-3.5 w-3.5" />
                Editing as {editorName}
              </span>
              <p className="mt-1 text-[11px] text-[#52665A]">
                Last by {product.lastUpdatedByName}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-[#E8322E]/30 bg-[#E8322E]/5 p-3 text-xs font-medium text-[#B81D1A]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Mode Selector */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setMode("decrement")}
                className={`flex h-11 items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition ${
                  mode === "decrement"
                    ? "border-[#E8322E] bg-[#E8322E]/10 text-[#B81D1A]"
                    : "border-[#DCE8DD] bg-white text-[#52665A]"
                }`}
              >
                <Minus className="h-3.5 w-3.5" />
                Sold (-)
              </button>
              <button
                type="button"
                onClick={() => setMode("increment")}
                className={`flex h-11 items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition ${
                  mode === "increment"
                    ? "border-[#006B38] bg-[#006B38]/10 text-[#006B38]"
                    : "border-[#DCE8DD] bg-white text-[#52665A]"
                }`}
              >
                <Plus className="h-3.5 w-3.5" />
                Restock (+)
              </button>
              <button
                type="button"
                onClick={() => setMode("set")}
                className={`flex h-11 items-center justify-center rounded-xl border text-xs font-bold transition ${
                  mode === "set"
                    ? "border-[#112218] bg-[#112218] text-white"
                    : "border-[#DCE8DD] bg-white text-[#52665A]"
                }`}
              >
                Set Exact
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                  {mode === "decrement"
                    ? `Sold (${product.type === "wholesale" ? "packs" : "units"})`
                    : mode === "increment"
                      ? `Add (${product.type === "wholesale" ? "packs" : "units"})`
                      : `New Total (${product.type === "wholesale" ? "packs" : "units"})`}
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-base font-bold text-[#112218] outline-none focus:border-[#006B38] focus:bg-white"
                />
              </div>
              <div className="flex flex-col justify-center rounded-xl border border-[#E4ECE5] bg-[#F8FAF7] px-3.5">
                <span className="text-[10px] font-bold tracking-wide text-[#52665A] uppercase">
                  New Stock After Save
                </span>
                <span className="text-lg font-extrabold text-[#112218]">
                  {formatQuantity(projectedQty, product.type)}
                </span>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                Note / Sale Reference (optional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Sold to City Mart, Cash Counter Sale..."
                className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#006B38] text-sm font-bold text-white shadow-sm transition hover:bg-[#00522A] active:scale-[0.98] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Stock Update
            </button>
          </form>

          {/* Audit History Log */}
          <div className="border-t border-[#E4ECE5] pt-4">
            <div className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#112218] uppercase">
              <History className="h-4 w-4 text-[#006B38]" />
              Quantity Update Audit Log
            </div>

            <div className="mt-3 space-y-2">
              {product.quantityHistory?.length ? (
                product.quantityHistory.slice(0, 12).map((entry, idx) => (
                  <div
                    key={entry._id ?? idx}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#E4ECE5] bg-[#F8FAF7] px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#112218]">
                        {entry.updatedByName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#52665A]">
                        {entry.note || "Stock adjusted"} ·{" "}
                        {formatQuantity(entry.previousQuantity, product.type)} →{" "}
                        <strong className="text-[#112218]">
                          {formatQuantity(entry.newQuantity, product.type)}
                        </strong>
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                          entry.delta < 0
                            ? "bg-[#E8322E]/10 text-[#B81D1A]"
                            : "bg-[#006B38]/10 text-[#006B38]"
                        }`}
                      >
                        {entry.delta > 0 ? `+${entry.delta}` : entry.delta}
                      </span>
                      <p className="mt-0.5 text-[10px] text-[#52665A]">
                        {formatRelativeTime(entry.createdAt)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#52665A]">No stock updates recorded yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
