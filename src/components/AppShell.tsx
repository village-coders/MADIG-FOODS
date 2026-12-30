"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Store, ShoppingBag, User, Instagram, Facebook } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { CartDrawer } from "./CartDrawer";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { totalItems, openCart } = useCart();
  const { customer } = useCustomerAuth();

  // Direct sales link checkout (/pay/...) and Admin Portal (/admin) use their own dedicated app shells
  const isStandaloneShell =
    pathname.startsWith("/pay/") || pathname.startsWith("/admin");

  if (isStandaloneShell) {
    return (
      <>
        {children}
        <CartDrawer />
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col pb-20 md:pb-0">
      {/* Desktop & Mobile Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#E4ECE5] bg-white/90 backdrop-blur-md pt-safe">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/images/madig-logo.jpg"
              alt="MADIG FOODS"
              className="h-10 w-auto object-contain sm:h-11"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 md:flex">
            <Link
              href="/"
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                pathname === "/"
                  ? "bg-[#006B38]/10 text-[#006B38]"
                  : "text-[#52665A] hover:bg-[#F1F5F2] hover:text-[#112218]"
              }`}
            >
              Home
            </Link>
            <Link
              href="/shop"
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                pathname === "/shop"
                  ? "bg-[#006B38]/10 text-[#006B38]"
                  : "text-[#52665A] hover:bg-[#F1F5F2] hover:text-[#112218]"
              }`}
            >
              Storefront
            </Link>
            <Link
              href="/shop?type=wholesale"
              className="rounded-full px-4 py-2 text-sm font-semibold text-[#52665A] transition hover:bg-[#F1F5F2] hover:text-[#112218]"
            >
              Wholesale Packs
            </Link>
            <Link
              href="/account"
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                pathname.startsWith("/account")
                  ? "bg-[#006B38]/10 text-[#006B38]"
                  : "text-[#52665A] hover:bg-[#F1F5F2] hover:text-[#112218]"
              }`}
            >
              {customer ? "My Orders" : "Sign In"}
            </Link>
          </nav>

          {/* Right Action */}
          <div className="flex items-center gap-2">
            <a
              href="https://www.instagram.com/madigfoods_?gwpx=NnppeWxoM3BzYjI4&utm_source=qr"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow MADIG FOODS on Instagram"
              title="Follow @madigfoods_ on Instagram"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DCE8DD] bg-[#F8FAF7] text-[#112218] transition hover:border-[#E8322E] hover:text-[#E8322E]"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href="https://www.facebook.com/share/1HVdeavGrJ/?mibextid=wwXIfr"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow MADIG FOODS on Facebook"
              title="Follow MADIG FOODS on Facebook"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DCE8DD] bg-[#F8FAF7] text-[#112218] transition hover:border-[#1877F2] hover:text-[#1877F2]"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a
              href="https://www.tiktok.com/@madigfoods?_r=1&_t=ZN-9Ce1ihiGrrC"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow MADIG FOODS on TikTok"
              title="Follow @madigfoods on TikTok"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DCE8DD] bg-[#F8FAF7] text-[#112218] transition hover:border-[#112218] hover:bg-[#112218] hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
              </svg>
            </a>
            <button
              type="button"
              onClick={openCart}
              className="relative flex h-11 items-center gap-2 rounded-full bg-[#006B38] px-4 text-sm font-bold text-white shadow-xs transition hover:bg-[#00522A] active:scale-95"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Basket</span>
              {totalItems > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E8322E] px-1.5 text-[11px] font-extrabold text-white">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <main className="flex-1">{children}</main>

      {/* Native Mobile Bottom Tab Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#E4ECE5] bg-white/95 backdrop-blur-lg md:hidden pb-safe"
      >
        <div className="grid grid-cols-4 px-2 pt-1.5">
          <Link
            href="/"
            className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
              pathname === "/" ? "text-[#006B38]" : "text-[#52665A]"
            }`}
          >
            <Home className={`h-5 w-5 ${pathname === "/" ? "stroke-[2.4]" : ""}`} />
            Home
          </Link>

          <Link
            href="/shop"
            className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
              pathname === "/shop" ? "text-[#006B38]" : "text-[#52665A]"
            }`}
          >
            <Store className={`h-5 w-5 ${pathname === "/shop" ? "stroke-[2.4]" : ""}`} />
            Shop
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold text-[#52665A]"
          >
            <div className="relative">
              <ShoppingBag className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E8322E] px-1 text-[10px] font-bold text-white">
                  {totalItems}
                </span>
              )}
            </div>
            Basket
          </button>

          <Link
            href="/account"
            className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
              pathname.startsWith("/account") ? "text-[#006B38]" : "text-[#52665A]"
            }`}
          >
            <User className={`h-5 w-5 ${pathname.startsWith("/account") ? "stroke-[2.4]" : ""}`} />
            {customer ? "Orders" : "Account"}
          </Link>
        </div>
      </nav>

      <CartDrawer />
    </div>
  );
}
