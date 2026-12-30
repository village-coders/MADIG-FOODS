"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { CustomerProfile } from "@/types";

interface CustomerAuthContextValue {
  customer: CustomerProfile | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (body: {
    email: string;
    code: string;
    name: string;
    password: string;
    phone?: string;
    deliveryAddress?: string;
  }) => Promise<void>;
  updateProfile: (body: {
    name?: string;
    phone?: string;
    deliveryAddress?: string;
    billingAddress?: string;
  }) => Promise<void>;
  logout: () => void;
}

const CustomerAuthContext = createContext<CustomerAuthContextValue | null>(null);
const CUSTOMER_TOKEN_KEY = "madig_foods_customer_token";

export function CustomerAuthProvider({ children }: { children: React.ReactNode }) {
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(CUSTOMER_TOKEN_KEY);
    if (!saved) {
      setLoading(false);
      return;
    }

    api
      .customerGetMe(saved)
      .then((res) => {
        setToken(saved);
        setCustomer(res.customer);
      })
      .catch(() => {
        localStorage.removeItem(CUSTOMER_TOKEN_KEY);
        setToken(null);
        setCustomer(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.customerLogin(email, password);
    localStorage.setItem(CUSTOMER_TOKEN_KEY, res.token);
    setToken(res.token);
    setCustomer(res.customer);
  };

  const register = async (body: {
    email: string;
    code: string;
    name: string;
    password: string;
    phone?: string;
    deliveryAddress?: string;
  }) => {
    const res = await api.customerRegister(body);
    localStorage.setItem(CUSTOMER_TOKEN_KEY, res.token);
    setToken(res.token);
    setCustomer(res.customer);
  };

  const updateProfile = async (body: {
    name?: string;
    phone?: string;
    deliveryAddress?: string;
    billingAddress?: string;
  }) => {
    if (!token) return;
    const res = await api.customerUpdateProfile(token, body);
    setCustomer(res.customer);
  };

  const logout = () => {
    localStorage.removeItem(CUSTOMER_TOKEN_KEY);
    setToken(null);
    setCustomer(null);
  };

  return (
    <CustomerAuthContext.Provider
      value={{ customer, token, loading, login, register, updateProfile, logout }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) throw new Error("useCustomerAuth must be used within CustomerAuthProvider");
  return ctx;
}
