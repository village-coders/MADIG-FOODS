"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { api, setActiveStoreCurrency } from "@/lib/api";
import type { SupportedCurrency } from "@/types";

export const CURRENCY_OPTIONS: Array<{
  code: SupportedCurrency;
  symbol: string;
  label: string;
}> = [
  { code: "GBP", symbol: "£", label: "GBP (£ Pounds)" },
  { code: "USD", symbol: "$", label: "USD ($ Dollars)" },
  { code: "EUR", symbol: "€", label: "EUR (€ Euros)" },
  { code: "CAD", symbol: "CA$", label: "CAD (CA$ Dollars)" },
  { code: "NGN", symbol: "₦", label: "NGN (₦ Naira)" },
];

interface CurrencyContextValue {
  currency: SupportedCurrency;
  updating: boolean;
  updateCurrency: (token: string, next: SupportedCurrency) => Promise<void>;
}

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: "GBP",
  updating: false,
  updateCurrency: async () => {},
});

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrency] = useState<SupportedCurrency>("GBP");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    setActiveStoreCurrency("GBP");
    api
      .getStoreSettings()
      .then((res) => {
        if (res.currency) {
          setActiveStoreCurrency(res.currency);
          setCurrency(res.currency);
        }
      })
      .catch(() => {
        // Keep GBP default
      });
  }, []);

  const updateCurrency = async (token: string, next: SupportedCurrency) => {
    setUpdating(true);
    try {
      const res = await api.updateStoreCurrency(token, next);
      setActiveStoreCurrency(res.currency);
      setCurrency(res.currency);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <CurrencyContext.Provider value={{ currency, updating, updateCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
