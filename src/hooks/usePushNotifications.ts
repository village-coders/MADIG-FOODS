"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

interface UsePushOptions {
  audience: "customer" | "admin";
  customerEmail?: string;
  customerId?: string;
  adminUserId?: string;
  adminName?: string;
}

export function usePushNotifications(options: UsePushOptions) {
  const [supported, setSupported] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const isSupported =
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      "Notification" in window;
    setSupported(isSupported);

    if (!isSupported) return;

    navigator.serviceWorker
      .register("/sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => {
        setSubscribed(Boolean(sub && Notification.permission === "granted"));
      })
      .catch(() => setSubscribed(false));
  }, []);

  const subscribe = useCallback(async () => {
    if (!supported) {
      setError("Push notifications are not supported on this browser.");
      return false;
    }
    setLoading(true);
    setError(null);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        setError(
          "Notification permission was blocked. Please allow notifications in your browser/app settings."
        );
        return false;
      }

      await navigator.serviceWorker.register("/sw.js");
      const registration = await navigator.serviceWorker.ready;
      const { publicKey } = await api.getVapidPublicKey();

      // Always clear any stale subscription first so VAPID keys match the server 100%
      const existingSub = await registration.pushManager.getSubscription();
      if (existingSub) {
        await existingSub.unsubscribe().catch(() => undefined);
      }

      const sub = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });

      const json = sub.toJSON();
      if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
        throw new Error("Could not read browser push subscription keys.");
      }

      const adminToken =
        options.audience === "admin"
          ? localStorage.getItem("madig_foods_admin_token")
          : null;

      await api.subscribePush(
        {
          subscription: {
            endpoint: json.endpoint,
            keys: {
              p256dh: json.keys.p256dh,
              auth: json.keys.auth,
            },
          },
          audience: options.audience,
          customerEmail: options.customerEmail,
          customerId: options.customerId,
          adminUserId: options.adminUserId,
          adminName: options.adminName,
        },
        adminToken
      );

      setSubscribed(true);
      return true;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to enable push notifications."
      );
      return false;
    } finally {
      setLoading(false);
    }
  }, [
    supported,
    options.audience,
    options.customerEmail,
    options.customerId,
    options.adminUserId,
    options.adminName,
  ]);

  const unsubscribe = useCallback(async () => {
    if (!supported) return;
    setLoading(true);
    setError(null);
    try {
      const registration = await navigator.serviceWorker.ready;
      const sub = await registration.pushManager.getSubscription();
      if (sub) {
        const endpoint = sub.endpoint;
        await sub.unsubscribe();
        await api.unsubscribePush(endpoint).catch(() => undefined);
      }
      setSubscribed(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to disable push notifications."
      );
    } finally {
      setLoading(false);
    }
  }, [supported]);

  return { supported, subscribed, loading, error, subscribe, unsubscribe };
}
