"use client";

import React, { useState } from "react";
import { X, UserPlus, User, Mail, Lock, Loader2, AlertCircle } from "lucide-react";
import { api } from "@/lib/api";
import type { AdminUser } from "@/types";

interface AddStaffModalProps {
  token: string;
  onClose: () => void;
  onCreated: (staff: AdminUser & { createdAt: string }) => void;
}

export function AddStaffModal({ token, onClose, onCreated }: AddStaffModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"admin" | "staff">("staff");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.createStaff(token, {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });
      onCreated(res.staff);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add staff member");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#112218]/50 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl pb-safe">
        <div className="flex items-center justify-between border-b border-[#E4ECE5] pb-3.5">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#006B38]/10 text-[#006B38]">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#112218]">Add New Staff Member</h2>
              <p className="text-[11px] text-[#52665A]">
                Their name will appear whenever they update stock quantities.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F1F5F2] text-[#112218]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-[#E8322E]/30 bg-[#E8322E]/5 p-3 text-xs font-medium text-[#B81D1A]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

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
                placeholder="e.g. Sarah Adeyemi"
                className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] pr-3.5 pl-10 text-sm outline-none focus:border-[#006B38] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#52665A]">
              Staff Email *
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#52665A]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sarah@madigfoods.com"
                className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] pr-3.5 pl-10 text-sm outline-none focus:border-[#006B38] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#52665A]">
              Temporary Password *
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

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#52665A]">
              Role
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {(["staff", "admin"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`h-11 rounded-xl border text-xs font-bold capitalize transition ${
                    role === r
                      ? "border-[#006B38] bg-[#006B38]/10 text-[#006B38]"
                      : "border-[#DCE8DD] bg-[#F8FAF7] text-[#52665A]"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-12 flex-1 rounded-xl border border-[#DCE8DD] text-sm font-bold text-[#52665A]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#006B38] text-sm font-bold text-white shadow-sm hover:bg-[#00522A] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Staff
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
