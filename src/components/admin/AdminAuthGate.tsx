"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Lock, Mail, Loader2, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export function AdminAuthGate() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid email or password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-10">
      <div className="rounded-[2rem] border border-[#DCE8DD] bg-white p-6 shadow-xl shadow-[#006B38]/6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Link href="/" title="Back to Landing Page" className="transition hover:opacity-85">
            <img
              src="/images/madig-logo.jpg"
              alt="MADIG FOODS"
              className="h-11 w-auto object-contain"
            />
          </Link>
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#006B38]/10 px-3 py-1 text-xs font-bold text-[#006B38]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Authorized Staff Only
          </div>
          <h1 className="mt-3 font-display text-2xl font-bold text-[#112218]">
            Sign in to Admin Portal
          </h1>
          <p className="mt-1 text-xs text-[#52665A]">
            Every stock update records your name for full accountability.
          </p>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#E8322E]/30 bg-[#E8322E]/5 p-3 text-xs font-medium text-[#B81D1A]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#52665A]">
              Staff Name or Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#52665A]" />
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. Lara or lara@madigfoods.com"
                className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] pr-3.5 pl-10 text-sm outline-none focus:border-[#006B38] focus:bg-white focus:ring-2 focus:ring-[#006B38]/15"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#52665A]">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#52665A]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] pr-3.5 pl-10 text-sm outline-none focus:border-[#006B38] focus:bg-white focus:ring-2 focus:ring-[#006B38]/15"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#006B38] text-sm font-bold text-white shadow-sm transition hover:bg-[#00522A] active:scale-[0.98] disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign In
          </button>
        </form>

        <p className="mt-5 text-center text-[11px] text-[#52665A]">
          Need a staff account? Ask an administrator to add you inside the Admin Portal.
        </p>
      </div>
    </div>
  );
}
