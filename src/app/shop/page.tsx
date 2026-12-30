"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Package, Sparkles, SlidersHorizontal } from "lucide-react";
import { api } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import { Pagination, paginateItems } from "@/components/Pagination";
import type { Product } from "@/types";

const SHOP_PAGE_SIZE = 9;

function ShopCatalogInner() {
  const searchParams = useSearchParams();
  const initialType =
    searchParams.get("type") === "wholesale"
      ? "wholesale"
      : searchParams.get("type") === "retail"
        ? "retail"
        : "all";

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [typeFilter, setTypeFilter] = useState<"all" | "wholesale" | "retail">(
    initialType
  );
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
    setLoading(true);
    api
      .getProducts({
        type: typeFilter,
        category: categoryFilter,
        search,
        inStockOnly,
      })
      .then((res) => {
        setProducts(res.products);
        setCategories(res.categories);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [typeFilter, categoryFilter, search, inStockOnly]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#006B38] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            MADIG FOODS Storefront
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#112218] sm:text-4xl">
            Fresh Goods &amp; Bulk Packs
          </h1>
        </div>
        <p className="text-xs font-medium text-[#52665A]">
          Wholesale quantities are sold in sealed packs · Pay securely by Debit or Credit Card
        </p>
      </div>

      {/* Sticky Mobile-Friendly Controls */}
      <div className="mt-6 space-y-3 rounded-3xl border border-[#E4ECE5] bg-white p-3.5 shadow-2xs sm:p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#52665A]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Jollof pepper mix, Ogbono, Mango chopped, Stew mix..."
              className="h-11 w-full rounded-2xl border border-[#DCE8DD] bg-[#F8FAF7] pr-4 pl-10 text-sm text-[#112218] outline-none transition focus:border-[#006B38] focus:bg-white focus:ring-2 focus:ring-[#006B38]/15"
            />
          </div>

          {/* Type Segmented Control */}
          <div className="grid grid-cols-3 rounded-2xl bg-[#F1F5F2] p-1 md:flex">
            {(
              [
                { id: "all", label: "All" },
                { id: "wholesale", label: "Wholesale" },
                { id: "retail", label: "Retail" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTypeFilter(t.id)}
                className={`flex h-9 items-center justify-center gap-1 rounded-xl px-4 text-xs font-bold transition ${
                  typeFilter === t.id
                    ? "bg-[#006B38] text-white shadow-2xs"
                    : "text-[#52665A] hover:text-[#112218]"
                }`}
              >
                {t.id === "wholesale" && <Package className="h-3.5 w-3.5" />}
                {t.label}
              </button>
            ))}
          </div>

          {/* In Stock Toggle */}
          <button
            type="button"
            onClick={() => setInStockOnly((v) => !v)}
            className={`flex h-11 items-center justify-center gap-2 rounded-2xl border px-4 text-xs font-bold transition ${
              inStockOnly
                ? "border-[#006B38] bg-[#006B38]/10 text-[#006B38]"
                : "border-[#DCE8DD] bg-white text-[#52665A]"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            In Stock Only
          </button>
        </div>

        {/* Horizontal Category Pills */}
        {categories.length > 0 && (
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pt-1">
            <button
              type="button"
              onClick={() => setCategoryFilter("all")}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                categoryFilter === "all"
                  ? "bg-[#112218] text-white"
                  : "bg-[#F1F5F2] text-[#52665A] hover:bg-[#E4ECE5]"
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  categoryFilter === cat
                    ? "bg-[#112218] text-white"
                    : "bg-[#F1F5F2] text-[#52665A] hover:bg-[#E4ECE5]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-84 animate-pulse rounded-3xl border border-[#E4ECE5] bg-white"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[#E4ECE5] bg-white p-12 text-center">
          <p className="text-base font-bold text-[#112218]">No matching products found</p>
          <p className="mt-1 text-xs text-[#52665A]">
            Try clearing your search or switching between Wholesale and Retail.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {paginateItems(products, page, SHOP_PAGE_SIZE).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
          <Pagination
            currentPage={page}
            totalItems={products.length}
            pageSize={SHOP_PAGE_SIZE}
            onPageChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="mt-6"
          />
        </>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-[#52665A]">
          Loading MADIG FOODS catalog...
        </div>
      }
    >
      <ShopCatalogInner />
    </Suspense>
  );
}
