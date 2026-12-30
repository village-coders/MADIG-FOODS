"use client";

import React, { useState } from "react";
import {
  Mail,
  Lock,
  User,
  KeyRound,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Package,
} from "lucide-react";
import { api } from "@/lib/api";
import { useCustomerAuth } from "@/context/CustomerAuthContext";

interface CustomerAuthGateProps {
  initialEmail?: string;
}

export function CustomerAuthGate({ initialEmail = "" }: CustomerAuthGateProps) {
  const { login, register } = useCustomerAuth();
  const [mode, setMode] = useState<"login" | "register">(
    initialEmail ? "register" : "login"
  );
  const [registerStep, setRegisterStep] = useState<"email" | "verify">("email");

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  const [linkedOrdersCount, setLinkedOrdersCount] = useState(0);
  const [previewCode, setPreviewCode] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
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

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setPreviewCode(null);
    setSubmitting(true);
    try {
      const res = await api.customerSendCode(email.trim());
      setLinkedOrdersCount(res.linkedOrdersCount);
      setPreviewCode(res.previewCode ?? null);
      setInfoMessage(
        res.delivered
          ? `We sent a 6-digit verification code to ${email.trim()}.`
          : `Enter the 6-digit verification code below to continue.`
      );
      setRegisterStep("verify");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send verification code");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register({
        email: email.trim(),
        code: code.trim(),
        name: name.trim(),
        password,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-10">
      <div className="rounded-[2rem] border border-[#DCE8DD] bg-white p-6 shadow-xl shadow-[#006B38]/6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <img
            src="/images/madig-logo.jpg"
            alt="MADIG FOODS"
            className="h-10 w-auto object-contain"
          />
          <h1 className="mt-4 font-display text-2xl font-bold text-[#112218]">
            {mode === "login"
              ? "Welcome Back"
              : registerStep === "email"
                ? "Create Customer Account"
                : "Verify Your Email"}
          </h1>
          <p className="mt-1 text-xs text-[#52665A]">
            Track your orders, view billing &amp; receipts — including past direct sales
            link purchases made with your email.
          </p>
        </div>

        {/* Mode Switch */}
        <div className="mt-5 grid grid-cols-2 rounded-2xl bg-[#F1F5F2] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
              setInfoMessage(null);
            }}
            className={`h-9 rounded-xl text-xs font-bold transition ${
              mode === "login"
                ? "bg-white text-[#006B38] shadow-2xs"
                : "text-[#52665A]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`h-9 rounded-xl text-xs font-bold transition ${
              mode === "register"
                ? "bg-white text-[#006B38] shadow-2xs"
                : "text-[#52665A]"
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#E8322E]/30 bg-[#E8322E]/5 p-3 text-xs font-medium text-[#B81D1A]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {mode === "login" ? (
          <form onSubmit={handleLogin} className="mt-5 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#52665A]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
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
              Sign In to Dashboard
            </button>
          </form>
        ) : registerStep === "email" ? (
          <form onSubmit={handleSendCode} className="mt-5 space-y-4">
            <div className="rounded-2xl border border-[#E4ECE5] bg-[#F8FAF7] p-3.5 text-xs text-[#52665A]">
              <strong className="text-[#112218]">Step 1 of 2:</strong> Enter the email you
              used (or want to use) for MADIG FOODS orders. We&apos;ll send a 6-digit
              verification code before you set your password.
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#52665A]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-12 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] pr-3.5 pl-10 text-sm outline-none focus:border-[#006B38] focus:bg-white focus:ring-2 focus:ring-[#006B38]/15"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#006B38] text-sm font-bold text-white shadow-sm transition hover:bg-[#00522A] active:scale-[0.98] disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Send Verification Code
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleCompleteRegister} className="mt-5 space-y-3.5">
            {infoMessage && (
              <div className="flex items-start gap-2 rounded-xl border border-[#006B38]/25 bg-[#006B38]/5 p-3 text-xs font-medium text-[#006B38]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{infoMessage}</span>
              </div>
            )}

            {linkedOrdersCount > 0 && (
              <div className="flex items-start gap-2 rounded-xl border border-[#659B34]/30 bg-[#659B34]/10 p-3 text-xs font-semibold text-[#3D631B]">
                <Package className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  We found {linkedOrdersCount} past{" "}
                  {linkedOrdersCount === 1 ? "order" : "orders"} linked to{" "}
                  <strong>{email}</strong>! Complete registration to view and track them.
                </span>
              </div>
            )}

            {previewCode && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-center text-xs text-amber-900">
                <p className="font-semibold">Your 6-digit verification code:</p>
                <p className="mt-1 font-mono text-xl font-extrabold tracking-[0.25em] text-[#006B38]">
                  {previewCode}
                </p>
              </div>
            )}

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-semibold text-[#52665A]">
                  6-Digit Verification Code *
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setRegisterStep("email");
                    setCode("");
                    setError(null);
                  }}
                  className="text-[11px] font-bold text-[#006B38] hover:underline"
                >
                  Change email
                </button>
              </div>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#52665A]" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="123456"
                  className="h-12 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] pr-3.5 pl-10 font-mono text-base font-bold tracking-[0.2em] outline-none focus:border-[#006B38] focus:bg-white focus:ring-2 focus:ring-[#006B38]/15"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                Full Name *
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#52665A]" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] pr-3.5 pl-10 text-sm outline-none focus:border-[#006B38] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                Create Password *
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#52665A]" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] pr-3.5 pl-10 text-sm outline-none focus:border-[#006B38] focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || code.length !== 6}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#006B38] text-sm font-bold text-white shadow-sm transition hover:bg-[#00522A] active:scale-[0.98] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Verify &amp; Create Account
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
