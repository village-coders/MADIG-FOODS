"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { api } from "@/lib/api";

export interface HeroSlide {
  id: string;
  title: string;
  badge: string;
  image: string;
  hideOverlay?: boolean;
}

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: "featured-white-corn-pap",
    title: "My Go-To White Corn Pap!",
    badge: "Featured",
    image: "/images/hero-white-corn-pap-featured.jpg",
    hideOverlay: true,
  },
  {
    id: "jollof-pepper-mix-hot",
    title: "Jollof Pepper Mix Hot",
    badge: "Bestseller",
    image: "/images/products/jollof-pepper-mix-hot.jpg",
  },
  {
    id: "white-corn-pap",
    title: "White Corn Pap",
    badge: "8 in a Pack",
    image: "/images/products/white-corn-pap.jpg",
  },
  {
    id: "dry-mango-flakes",
    title: "Dry Mango Flakes",
    badge: "100% Natural",
    image: "/images/products/dry-mango-flakes.jpg",
  },
  {
    id: "yellow-corn-pap",
    title: "Yellow Corn Pap",
    badge: "Halal Certified",
    image: "/images/products/yellow-corn-pap.jpg",
  },
  {
    id: "cassava-fufu-flour",
    title: "Cassava Fufu Flour",
    badge: "1kg Pack",
    image: "/images/products/cassava-fufu-flour.jpg",
  },
];

export function HeroSlideShow() {
  const [slides, setSlides] = useState<HeroSlide[]>(DEFAULT_HERO_SLIDES);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  // Load live admin-managed slides from backend
  useEffect(() => {
    api
      .getSlides(false)
      .then((res) => {
        if (res.slides && res.slides.length > 0) {
          setSlides(
            res.slides.map((s) => ({
              id: s._id,
              title: s.title,
              badge: s.badge,
              image: s.imageUrl,
              hideOverlay: s.hideOverlay,
            }))
          );
          setActive(0);
        }
      })
      .catch(() => {
        // Keep instant fallback slides if offline
      });
  }, []);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  const safeActive = slides.length > 0 ? active % slides.length : 0;
  const goPrev = () =>
    setActive((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActive((prev) => (prev + 1) % slides.length);

  return (
    <div
      className="group relative h-72 w-full overflow-hidden rounded-2xl bg-[#112218] shadow-md sm:h-88 lg:h-96"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
        setPaused(true);
      }}
      onTouchEnd={(e) => {
        const endX = e.changedTouches[0]?.clientX ?? null;
        if (touchStartX.current !== null && endX !== null) {
          const delta = touchStartX.current - endX;
          if (delta > 35) goNext();
          else if (delta < -35) goPrev();
        }
        touchStartX.current = null;
        setPaused(false);
      }}
    >
      {/* Slides Track */}
      <div
        className="flex h-full w-full transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${safeActive * 100}%)` }}
      >
        {slides.map((slide) => (
          <div key={slide.id} className="relative h-full w-full shrink-0">
            <img
              src={slide.image}
              alt={slide.title}
              className="h-full w-full object-cover object-top"
            />
            {!slide.hideOverlay && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#112218]/90 via-[#112218]/40 to-transparent p-3.5">
                <span className="inline-block rounded-full bg-[#006B38] px-2.5 py-0.5 text-[10px] font-bold text-white uppercase">
                  {slide.badge}
                </span>
                <p className="mt-1 text-sm font-bold text-white">{slide.title}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Prev / Next Controls */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous product slide"
            className="absolute top-1/2 left-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#112218] shadow-sm backdrop-blur-xs transition hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next product slide"
            className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#112218] shadow-sm backdrop-blur-xs transition hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Slide Indicator Dots */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-[#112218]/55 px-2.5 py-1.5 backdrop-blur-xs">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActive(idx)}
                aria-label={`Show ${s.title}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === safeActive ? "w-5 bg-white" : "w-1.5 bg-white/50"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
