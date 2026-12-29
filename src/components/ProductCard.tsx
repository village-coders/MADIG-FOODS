"use client";

import React, { useState } from "react";
import { Package, ShoppingBag, Plus, Check } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice, formatQuantity } from "@/lib/api";
import type { Product } from "@/types";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const isWholesale = product.type === "wholesale";
  const outOfStock = product.quantity <= 0;

  const handleAdd = () => {
    addToCart(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-[#E4ECE5] bg-white shadow-2xs transition-all duration-300 hover:-translate-y-1.5 hover:border-[#006B38]/30 hover:shadow-xl hover:shadow-[#006B38]/8">
      {/* Image Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1F5F2]">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
          loading="lazy"
        />

        {/* Subtle bottom vignette on hover */}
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
      </div>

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

        <h3 className="mt-1.5 line-clamp-2 text-base font-bold leading-snug text-[#112218] transition-colors group-hover:text-[#006B38]">
          {product.name}
        </h3>

        {product.description && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#52665A]">
            {product.description}
          </p>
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
            onClick={handleAdd}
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
  );
}
