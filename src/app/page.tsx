"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Package,
  Truck,
  Sparkles,
  Link2,
  ShieldCheck,
  CreditCard,
  Leaf,
  ChevronRight,
  Flame,
  Award,
} from "lucide-react";
import { api, formatQuantity } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import type { Product } from "@/types";

const MARQUEE_ITEMS = [
  "JOLLOF PEPPER MIX HOT",
  "100% NATURAL INGREDIENTS",
  "WHITE CORN PAP · 8 IN A PACK",
  "CHOPPED PEPPER MIX",
  "HALAL CERTIFIED",
  "YELLOW CORN PAP",
  "CASSAVA FUFU FLOUR",
  "DRY MANGO FLAKES",
  "WHOLESALE PACKS & RETAIL",
];

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeTab, setActiveTab] = useState<"all" | "wholesale" | "retail">("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getProducts({ inStockOnly: true })
      .then((res) => setProducts(res.products))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered =
    activeTab === "all"
      ? products.slice(0, 6)
      : products.filter((p) => p.type === activeTab).slice(0, 6);

  const wholesaleCount = products.filter((p) => p.type === "wholesale").length;
  const retailCount = products.filter((p) => p.type === "retail").length;

  return (
    <div className="overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F3F9F2] to-[#F8FAF7] px-4 pt-8 pb-14 sm:px-6 sm:pt-14 sm:pb-20 lg:px-8">
        {/* Animated Organic Aura Blobs */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#659B34]/15 blur-3xl animate-pulse-soft" />
        <div className="pointer-events-none absolute top-32 -left-24 h-80 w-80 rounded-full bg-[#006B38]/12 blur-3xl animate-pulse-soft" />
        <div className="pointer-events-none absolute right-1/3 bottom-0 h-52 w-52 rounded-full bg-[#E8322E]/10 blur-3xl animate-pulse-soft" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy */}
          <div className="animate-fade-up lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#006B38]/20 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-[#006B38] shadow-xs backdrop-blur-xs">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E8322E] opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#E8322E]" />
              </span>
              Fresh Shipments Live · Wholesale Packs &amp; Retail Pantry
            </div>

            <h1 className="mt-5 font-display text-4xl leading-[1.06] font-bold tracking-tight text-[#112218] sm:text-5xl lg:text-[3.5rem]">
              Where <span className="text-[#006B38]">Quality</span> meets{" "}
              <span className="relative inline-block text-[#E8322E]">
                Flavour
                <svg
                  className="absolute -bottom-1.5 left-0 w-full text-[#659B34]"
                  viewBox="0 0 200 10"
                  fill="none"
                >
                  <path
                    d="M2 7C55 2 145 2 198 7"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              , straight from shipment to table.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#52665A] sm:text-lg">
              Authentic, kitchen-ready{" "}
              <strong className="font-semibold text-[#112218]">
                Jollof &amp; Chopped Pepper Mixes
              </strong>
              ,{" "}
              <strong className="font-semibold text-[#112218]">
                Halal Corn Pap &amp; Cassava Fufu
              </strong>
              , and{" "}
              <strong className="font-semibold text-[#112218]">Dry Mango Flakes</strong>{" "}
              — supplied in sealed{" "}
              <strong className="font-semibold text-[#006B38]">wholesale packs</strong>{" "}
              and{" "}
              <strong className="font-semibold text-[#006B38]">retail pouches</strong>.
            </p>

            {/* Primary CTAs */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/shop"
                className="group flex h-13 items-center justify-center gap-2 rounded-2xl bg-[#006B38] px-7 text-sm font-bold text-white shadow-lg shadow-[#006B38]/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#00522A] active:scale-[0.98]"
              >
                Explore Storefront
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/shop?type=wholesale"
                className="flex h-13 items-center justify-center gap-2 rounded-2xl border border-[#D4E2D6] bg-white px-6 text-sm font-bold text-[#112218] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#006B38] hover:text-[#006B38] active:scale-[0.98]"
              >
                <Package className="h-4 w-4 text-[#659B34]" />
                Order Wholesale Packs
              </Link>
            </div>

            {/* Trust Stats */}
            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-[#E4ECE5] pt-6 sm:max-w-md">
              <div className="rounded-2xl bg-white/80 p-3 shadow-2xs">
                <p className="text-xl font-extrabold text-[#006B38] sm:text-2xl">
                  {wholesaleCount || 4}+
                </p>
                <p className="text-[11px] font-semibold text-[#52665A]">Wholesale Packs</p>
              </div>
              <div className="rounded-2xl bg-white/80 p-3 shadow-2xs">
                <p className="text-xl font-extrabold text-[#659B34] sm:text-2xl">
                  {retailCount || 5}+
                </p>
                <p className="text-[11px] font-semibold text-[#52665A]">Retail Lines</p>
              </div>
              <div className="rounded-2xl bg-white/80 p-3 shadow-2xs">
                <p className="text-xl font-extrabold text-[#E8322E] sm:text-2xl">100%</p>
                <p className="text-[11px] font-semibold text-[#52665A]">Natural Flavour</p>
              </div>
            </div>
          </div>

          {/* Right Dynamic Floating Packaging Collage */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-xl">
              {/* Floating Quality Badge */}
              <div className="animate-float-reverse absolute -top-4 -left-2 z-20 hidden items-center gap-2 rounded-2xl border border-[#DCE8DD] bg-white/95 px-3.5 py-2.5 shadow-lg backdrop-blur-md sm:flex">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8322E]/10 text-[#E8322E]">
                  <Flame className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-[#112218]">100% Natural</p>
                  <p className="text-[10px] font-medium text-[#52665A]">Zero Preservatives</p>
                </div>
              </div>

              {/* Floating Halal Badge */}
              <div className="animate-float-slow absolute -right-2 bottom-20 z-20 hidden items-center gap-2 rounded-2xl border border-[#DCE8DD] bg-white/95 px-3.5 py-2.5 shadow-lg backdrop-blur-md sm:flex">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#006B38]/10 text-[#006B38]">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-[#112218]">Halal Certified</p>
                  <p className="text-[10px] font-medium text-[#52665A]">Fresh Shipment</p>
                </div>
              </div>

              <div className="relative rounded-[2.25rem] border border-[#DCE8DD] bg-white/90 p-4 shadow-2xl shadow-[#006B38]/10 backdrop-blur-sm sm:p-5">
                {/* Brand Plate */}
                <div className="flex items-center justify-between rounded-2xl bg-[#F8FAF7] px-4 py-3">
                  <img
                    src="/images/madig-logo.jpg"
                    alt="MADIG FOODS Logo"
                    className="h-9 w-auto object-contain"
                  />
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#006B38]/10 px-3 py-1 text-[11px] font-bold text-[#006B38]">
                    <Truck className="h-3.5 w-3.5" />
                    In Stock Now
                  </span>
                </div>

                {/* Animated 3-Card Real Product Showcase */}
                <div className="mt-4 grid grid-cols-12 gap-3">
                  <div className="group relative col-span-7 overflow-hidden rounded-2xl bg-[#112218] shadow-md">
                    <img
                      src="/images/products/jollof-pepper-mix-hot.jpg"
                      alt="Jollof Pepper Mix Hot"
                      className="h-56 w-full object-cover transition-transform duration-700 group-hover:scale-108 sm:h-64"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#112218]/90 via-[#112218]/40 to-transparent p-3.5">
                      <span className="rounded-full bg-[#E8322E] px-2.5 py-0.5 text-[10px] font-bold text-white uppercase">
                        Bestseller
                      </span>
                      <p className="mt-1 text-sm font-bold text-white">
                        Jollof Pepper Mix Hot
                      </p>
                    </div>
                  </div>

                  <div className="col-span-5 flex flex-col gap-3">
                    <div className="group relative flex-1 overflow-hidden rounded-2xl bg-[#112218] shadow-md">
                      <img
                        src="/images/products/white-corn-pap.jpg"
                        alt="White Corn Pap"
                        className="h-26 w-full object-cover transition-transform duration-700 group-hover:scale-110 sm:h-30"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#112218]/85 to-transparent p-2.5">
                        <p className="text-[11px] font-bold text-white">
                          White Corn Pap
                        </p>
                      </div>
                    </div>

                    <div className="group relative flex-1 overflow-hidden rounded-2xl bg-[#112218] shadow-md">
                      <img
                        src="/images/products/dry-mango-flakes.jpg"
                        alt="Dry Mango Flakes"
                        className="h-26 w-full object-cover transition-transform duration-700 group-hover:scale-110 sm:h-30"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#112218]/85 to-transparent p-2.5">
                        <p className="text-[11px] font-bold text-white">
                          Dry Mango Flakes
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Instant Pay Link Highlight */}
                <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#006B38] to-[#00522A] p-4 text-white shadow-md">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                      <Link2 className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold">Instant Guest Checkout Link</p>
                      <p className="text-[11px] text-white/80">
                        Pick quantity &amp; pay by card — zero login needed
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/pay/madig-jollof-hot"
                    className="flex h-9 shrink-0 items-center gap-1 rounded-xl bg-white px-3 text-xs font-bold text-[#006B38] transition hover:scale-105"
                  >
                    Try
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INFINITE FLAVOUR MARQUEE RIBBON */}
      <div className="overflow-hidden border-y border-[#00522A] bg-[#006B38] py-3.5 text-white">
        <div className="animate-marquee flex items-center gap-8">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="flex shrink-0 items-center gap-3 text-xs font-extrabold tracking-[0.16em] uppercase"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#9FE070]" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* VALUE PILLARS */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Truck,
              title: "Fresh Shipment Intake",
              desc: "Every incoming container is logged directly into live inventory by our operations team.",
              color: "text-[#006B38] bg-[#006B38]/10",
            },
            {
              icon: Package,
              title: "Wholesale Packs & Retail",
              desc: "Buy sealed wholesale packs for your store or single retail units for home cooking.",
              color: "text-[#659B34] bg-[#659B34]/12",
            },
            {
              icon: CreditCard,
              title: "Instant Card Checkout",
              desc: "Fast debit & credit card payments with zero account sign-up required.",
              color: "text-[#E8322E] bg-[#E8322E]/10",
            },
            {
              icon: ShieldCheck,
              title: "Verified Quality",
              desc: "Strict sourcing, authentic aromas, and real-time stock accuracy on every product.",
              color: "text-[#006B38] bg-[#006B38]/10",
            },
          ].map((item, idx) => (
            <Reveal key={item.title} delay={idx * 80}>
              <div className="group h-full rounded-3xl border border-[#E4ECE5] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#006B38]/35 hover:shadow-lg hover:shadow-[#006B38]/6">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${item.color}`}
                >
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-[#112218]">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#52665A]">{item.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* LIVE INVENTORY SHOWCASE */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#659B34] uppercase">
                <Leaf className="h-3.5 w-3.5" />
                Just Unloaded
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-[#112218] sm:text-4xl">
                Featured Shipments
              </h2>
            </div>

            {/* Segmented Filter */}
            <div className="inline-flex self-start rounded-2xl border border-[#E4ECE5] bg-white p-1 shadow-2xs">
              {(
                [
                  { id: "all", label: "All Goods" },
                  { id: "wholesale", label: "Wholesale (Packs)" },
                  { id: "retail", label: "Retail" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all duration-200 ${
                    activeTab === tab.id
                      ? "bg-[#006B38] text-white shadow-xs"
                      : "text-[#52665A] hover:text-[#112218]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-84 animate-pulse rounded-3xl border border-[#E4ECE5] bg-white"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-[#E4ECE5] bg-white p-10 text-center">
            <p className="text-sm font-semibold text-[#52665A]">
              No products available in this category yet.
            </p>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((product, idx) => (
              <Reveal key={product._id} delay={idx * 70}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        )}

        <Reveal delay={150}>
          <div className="mt-9 text-center">
            <Link
              href="/shop"
              className="group inline-flex h-12 items-center gap-2 rounded-2xl border border-[#006B38] bg-white px-7 text-sm font-bold text-[#006B38] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#006B38] hover:text-white hover:shadow-md"
            >
              View Complete Catalog
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* WHOLESALE & RETAIL SPOTLIGHT BANNER */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.25rem] bg-[#112218] px-6 py-10 text-white shadow-xl sm:px-10 sm:py-14">
            <div className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-[#006B38]/45 blur-3xl animate-pulse-soft" />
            <div className="pointer-events-none absolute -bottom-20 left-10 h-60 w-60 rounded-full bg-[#E8322E]/25 blur-3xl animate-pulse-soft" />

            <div className="relative grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#9FE070]">
                  <Sparkles className="h-3.5 w-3.5" />
                  For Grocers, Caterers &amp; Households
                </div>
                <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
                  Stocking your store in bulk packs or cooking at home?
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                  Order sealed wholesale packs for your supermarket or pick up individual
                  retail pouches and jars — all freshly shipped with fast card checkout
                  and zero account sign-up required.
                </p>
                {products[0] && (
                  <p className="mt-3 text-xs font-semibold text-[#9FE070]">
                    Live stock: {products[0].name} —{" "}
                    {formatQuantity(products[0].quantity, products[0].type)} currently
                    available.
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col">
                <Link
                  href="/shop?type=wholesale"
                  className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#659B34] px-6 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#57862C]"
                >
                  Shop Wholesale Packs
                </Link>
                <Link
                  href="/shop?type=retail"
                  className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/20"
                >
                  Shop Retail Pantry
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* FOOTER */}
      <footer className="mt-8 border-t border-[#E4ECE5] bg-white px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex flex-col items-center gap-2 sm:items-start">
            <img
              src="/images/madig-logo.jpg"
              alt="MADIG FOODS"
              className="h-10 w-auto object-contain"
            />
            <p className="text-xs text-[#52665A]">
              Where Quality meets Flavour · Wholesale &amp; Retail Food Distribution
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-semibold text-[#52665A]">
            <Link href="/shop" className="hover:text-[#006B38]">
              Storefront
            </Link>
            <Link href="/shop?type=wholesale" className="hover:text-[#006B38]">
              Wholesale
            </Link>
            <Link href="/shop?type=retail" className="hover:text-[#006B38]">
              Retail
            </Link>
            <span>© {new Date().getFullYear()} MADIG FOODS</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
