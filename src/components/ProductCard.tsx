"use client";

import React, { useState } from "react";
import { Package, ShoppingBag, Plus, Minus, Check, X, Layers } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice, formatQuantity } from "@/lib/api";
import type { Product } from "@/types";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [modalQty, setModalQty] = useState(1);

  const isWholesale = product.type === "wholesale";
  const outOfStock = product.quantity <= 0;

  const handleAdd = (qty = 1) => {
    addToCart(product, qty);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <>
      <article className="group flex flex-col overflow-hidden rounded-3xl border border-[#E4ECE5] bg-white shadow-2xs transition-all duration-300 hover:-translate-y-1.5 hover:border-[#006B38]/30 hover:shadow-xl hover:shadow-[#006B38]/8">
        {/* Image Container — clickable to view full product modal */}
        <button
          type="button"
          onClick={() => {
            setModalQty(1);
            setDetailOpen(true);
          }}
          className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1F5F2] text-left"
        >
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
            loading="lazy"
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#112218]/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

          {/* Type Badge */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold tracking-wide uppercase shadow-xs backdrop-blur-md transition-transform duration-300 group-hover:scale-105 ${
                isWholesale
                  ? "bg-[#006B38]/95 text-white"
                  : "bg-white/95 text-[#112218]"
              }`}
            >
              {isWholesale && <Package className="h-3 w-3" />}
              {isWholesale ? "Wholesale · Pack" : "Retail"}
            </span>
          </div>

          {/* Stock Badge */}
          <div className="absolute right-3 bottom-3">
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold shadow-xs backdrop-blur-md ${
                outOfStock
                  ? "bg-[#E8322E] text-white"
                  : product.quantity <= 10
                    ? "bg-amber-500/95 text-white"
                    : "bg-[#112218]/80 text-white"
              }`}
            >
              {outOfStock
                ? "Sold Out"
                : `${formatQuantity(product.quantity, product.type)} left`}
            </span>
          </div>
        </button>

        {/* Content */}
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#659B34]">
            <span className="truncate uppercase tracking-wider">{product.category}</span>
            {isWholesale && product.unitsPerPack && (
              <span className="shrink-0 rounded-md bg-[#F1F5F2] px-2 py-0.5 text-[#52665A]">
                {product.unitsPerPack} pcs/pack
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setModalQty(1);
              setDetailOpen(true);
            }}
            className="mt-1.5 text-left"
          >
            <h3 className="line-clamp-2 text-base font-bold leading-snug text-[#112218] transition-colors group-hover:text-[#006B38]">
              {product.name}
            </h3>
          </button>

          {product.description && (
            <div className="mt-1.5">
              <p className="line-clamp-2 text-xs leading-relaxed text-[#52665A]">
                {product.description}
              </p>
              <button
                type="button"
                onClick={() => {
                  setModalQty(1);
                  setDetailOpen(true);
                }}
                className="mt-1 text-[11px] font-bold text-[#006B38] hover:underline"
              >
                Read more →
              </button>
            </div>
          )}

          <div className="mt-auto flex items-end justify-between gap-3 pt-4">
            <div>
              <p className="text-[11px] font-medium text-[#52665A]">
                {isWholesale ? "Price per pack" : "Unit price"}
              </p>
              <p className="text-xl font-extrabold tracking-tight text-[#006B38]">
                {formatPrice(product.price)}
              </p>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => handleAdd(1)}
              className={`flex h-11 items-center gap-1.5 rounded-2xl px-4 text-xs font-bold text-white transition-all duration-200 active:scale-95 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 ${
                justAdded
                  ? "bg-[#659B34] scale-105"
                  : "bg-[#112218] hover:bg-[#006B38]"
              }`}
            >
              {outOfStock ? (
                "Unavailable"
              ) : justAdded ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Added!</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  <span>Add</span>
                  <ShoppingBag className="hidden h-3.5 w-3.5 sm:inline" />
                </>
              )}
            </button>
          </div>
        </div>
      </article>

      {/* FULL PRODUCT DETAIL MODAL */}
      {detailOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#112218]/55 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setDetailOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-[2rem] bg-white shadow-2xl sm:rounded-[2rem]"
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
          >
            {/* Full Product Image */}
            <div className="relative h-64 w-full shrink-0 bg-[#F1F5F2] sm:h-72">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setDetailOpen(false)}
                aria-label="Close product details"
                className="absolute top-3.5 right-3.5 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#112218] shadow-md backdrop-blur-xs transition hover:bg-white"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute bottom-3.5 left-3.5 flex flex-wrap gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold uppercase shadow-xs ${
                    isWholesale
                      ? "bg-[#006B38] text-white"
                      : "bg-white/95 text-[#112218]"
                  }`}
                >
                  {isWholesale && <Package className="h-3.5 w-3.5" />}
                  {isWholesale ? "Wholesale · Pack" : "Retail"}
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-bold shadow-xs ${
                    outOfStock
                      ? "bg-[#E8322E] text-white"
                      : "bg-[#112218]/85 text-white"
                  }`}
                >
                  {outOfStock
                    ? "Sold Out"
                    : `${formatQuantity(product.quantity, product.type)} in stock`}
                </span>
              </div>
            </div>

            {/* Full Product Info */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#659B34] uppercase">
                  <span>{product.category}</span>
                  <span className="text-[#DCE8DD]">•</span>
                  <span className="font-mono text-[#52665A]">SKU: {product.sku}</span>
                </div>
                <h2 className="mt-1.5 font-display text-2xl font-bold text-[#112218]">
                  {product.name}
                </h2>
              </div>

              {isWholesale && product.unitsPerPack && (
                <div className="inline-flex items-center gap-2 rounded-xl bg-[#006B38]/8 px-3.5 py-2 text-xs font-bold text-[#006B38]">
                  <Layers className="h-4 w-4" />
                  Each wholesale pack contains {product.unitsPerPack} units
                </div>
              )}

              <div>
                <p className="text-xs font-bold tracking-wide text-[#52665A] uppercase">
                  Product Description
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#112218]">
                  {product.description || "Freshly shipped quality food from MADIG FOODS."}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4ECE5] bg-[#F8FAF7] p-4">
                <div>
                  <p className="text-[11px] font-semibold text-[#52665A]">
                    {isWholesale ? "Price per pack" : "Unit price"}
                  </p>
                  <p className="text-2xl font-extrabold text-[#006B38]">
                    {formatPrice(product.price)}
                  </p>
                </div>

                {!outOfStock && (
                  <div className="flex items-center gap-2 rounded-xl border border-[#DCE8DD] bg-white p-1.5">
                    <button
                      type="button"
                      onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                      disabled={modalQty <= 1}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F8FAF7] text-[#112218] active:scale-95 disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[68px] text-center text-xs font-extrabold text-[#112218]">
                      {formatQuantity(modalQty, product.type)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setModalQty((q) => Math.min(product.quantity, q + 1))
                      }
                      disabled={modalQty >= product.quantity}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F8FAF7] text-[#112218] active:scale-95 disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Footer CTA */}
            <div className="border-t border-[#E4ECE5] bg-white px-5 py-4 pb-safe">
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => {
                  handleAdd(modalQty);
                  setDetailOpen(false);
                }}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#006B38] text-sm font-bold text-white shadow-sm transition hover:bg-[#00522A] active:scale-[0.98] disabled:bg-gray-200 disabled:text-gray-400"
              >
                <ShoppingBag className="h-4 w-4" />
                {outOfStock
                  ? "Currently Sold Out"
                  : `Add ${formatQuantity(modalQty, product.type)} to Basket · ${formatPrice(
                      product.price * modalQty
                    )}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
