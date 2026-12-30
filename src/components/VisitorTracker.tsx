"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { api } from "@/lib/api";

export const VISITOR_ID_KEY = "madig_foods_visitor_id_v1";

export function getOrCreateVisitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_ID_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(VISITOR_ID_KEY, generated);
    return generated;
  } catch {
    return `v-${Date.now()}`;
  }
}

export function VisitorTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const visitorId = getOrCreateVisitorId();
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    const ping = () => {
      if (document.visibilityState === "hidden") return;
      void api
        .sendVisitorHeartbeat({
          visitorId,
          path: pathname || "/",
          appInstalled: isStandalone,
        })
        .catch(() => undefined);
    };

    ping();
    const interval = setInterval(ping, 25_000);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        ping();
      }
    };

    const onAppInstalled = () => {
      void api.reportAppInstalled(visitorId).catch(() => undefined);
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, [pathname]);

  return null;
}
