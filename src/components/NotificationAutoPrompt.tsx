"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, X, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { usePushNotifications } from "@/hooks/usePushNotifications";

const DISMISS_KEY = "madig_push_prompt_dismissed_v1";

export function NotificationAutoPrompt() {
  const pathname = usePathname();
  const { user: adminUser } = useAuth();
  const { customer } = useCustomerAuth();

  const isAdminRoute = pathname.startsWith("/admin");
  const audience: "admin" | "customer" =
    isAdminRoute && adminUser ? "admin" : "customer";

  const push = usePushNotifications({
    audience,
    customerEmail: customer?.email,
    customerId: customer?.id,
    adminUserId: adminUser?.id,
    adminName: adminUser?.name,
  });

  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!push.supported || push.subscribed) {
      setVisible(false);
      return;
    }

    // Do not prompt unauthenticated visitors on the /admin login gate
    if (isAdminRoute && !adminUser) {
      setVisible(false);
      return;
    }

    // Do not prompt if user already blocked notifications at browser level
    if (typeof Notification !== "undefined" && Notification.permission === "denied") {
      return;
    }

    try {
      if (sessionStorage.getItem(DISMISS_KEY) === "1") return;
    } catch {
      // ignore storage errors
    }

    const timer = setTimeout(() => {
      setVisible(true);
    }, 2500);

    return () => clearTimeout(timer);
  }, [push.supported, push.subscribed, isAdminRoute, adminUser]);

  if (!visible || !push.supported || push.subscribed) return null;

  const handleDismiss = () => {
    setVisible(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore
    }
  };

  const handleEnable = async () => {
    const ok = await push.subscribe();
    if (ok) {
      setVisible(false);
    }
  };

  return (
    <div className="fixed top-18 right-3 left-3 z-40 mx-auto max-w-md animate-fade-up md:right-6 md:left-auto">
      <div className="rounded-3xl border border-[#006B38]/25 bg-white/95 p-4 shadow-2xl shadow-[#006B38]/15 backdrop-blur-lg">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#006B38]/10 text-[#006B38]">
            <Bell className="h-5 w-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-extrabold text-[#112218]">
                  {audience === "admin"
                    ? "Enable Admin Order Alerts"
                    : "Turn On MADIG FOODS Alerts"}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#52665A]">
                  {audience === "admin"
                    ? "Get instant mobile notifications for new customer orders and app installs."
                    : "Get instant mobile updates on order tracking, fresh shipments & special offers."}
                </p>
              </div>
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Dismiss notification prompt"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F1F5F2] text-[#52665A] transition hover:bg-[#E4ECE5] hover:text-[#112218]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {push.error && (
              <p className="mt-2 rounded-lg bg-[#E8322E]/8 px-2.5 py-1.5 text-[11px] font-semibold text-[#B81D1A]">
                {push.error}
              </p>
            )}

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                disabled={push.loading}
                onClick={() => void handleEnable()}
                className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#006B38] px-4 text-xs font-bold text-white shadow-xs transition hover:bg-[#00522A] active:scale-[0.98] disabled:opacity-60"
              >
                {push.loading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Bell className="h-3.5 w-3.5" />
                )}
                Allow Alerts
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                className="h-10 rounded-xl border border-[#DCE8DD] px-3.5 text-xs font-bold text-[#52665A] transition hover:bg-[#F8FAF7]"
              >
                Not Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
