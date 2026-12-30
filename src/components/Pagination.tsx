"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  className = "",
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalPages <= 1) return null;

  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);

  // Build compact page list (max 5 visible buttons)
  const pages: number[] = [];
  let startPage = Math.max(1, safePage - 2);
  const endPage = Math.min(totalPages, startPage + 4);
  if (endPage - startPage < 4) {
    startPage = Math.max(1, endPage - 4);
  }
  for (let p = startPage; p <= endPage; p++) {
    pages.push(p);
  }

  return (
    <div
      className={`flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#DCE8DD] bg-white px-4 py-3 sm:flex-row ${className}`}
    >
      <p className="text-xs font-medium text-[#52665A]">
        Showing <strong className="text-[#112218]">{startItem}–{endItem}</strong> of{" "}
        <strong className="text-[#112218]">{totalItems}</strong>
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          aria-label="Previous page"
          className="flex h-9 items-center gap-1 rounded-xl border border-[#DCE8DD] bg-[#F8FAF7] px-2.5 text-xs font-bold text-[#112218] transition hover:border-[#006B38] hover:text-[#006B38] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={p === safePage ? "page" : undefined}
            className={`flex h-9 min-w-9 items-center justify-center rounded-xl px-2 text-xs font-bold transition ${
              p === safePage
                ? "bg-[#006B38] text-white shadow-2xs"
                : "border border-[#DCE8DD] bg-white text-[#52665A] hover:border-[#006B38] hover:text-[#006B38]"
            }`}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          aria-label="Next page"
          className="flex h-9 items-center gap-1 rounded-xl border border-[#DCE8DD] bg-[#F8FAF7] px-2.5 text-xs font-bold text-[#112218] transition hover:border-[#006B38] hover:text-[#006B38] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function paginateItems<T>(items: T[], page: number, pageSize: number): T[] {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return items.slice(start, start + pageSize);
}
