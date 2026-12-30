"use client";

import React, { useState } from "react";
import { X, Upload, Loader2, AlertCircle, Image as ImageIcon } from "lucide-react";
import { api } from "@/lib/api";
import type { HeroSlideItem } from "@/types";

interface SlideFormModalProps {
  token: string;
  slide?: HeroSlideItem | null;
  defaultOrder?: number;
  onClose: () => void;
  onSaved: (slide: HeroSlideItem) => void;
}

export function SlideFormModal({
  token,
  slide,
  defaultOrder = 0,
  onClose,
  onSaved,
}: SlideFormModalProps) {
  const isEditing = Boolean(slide);
  const [title, setTitle] = useState(slide?.title ?? "");
  const [badge, setBadge] = useState(slide?.badge ?? "Featured");
  const [order, setOrder] = useState(String(slide?.order ?? defaultOrder));
  const [imageUrl, setImageUrl] = useState(slide?.imageUrl ?? "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [hideOverlay, setHideOverlay] = useState(slide?.hideOverlay ?? false);
  const [isActive, setIsActive] = useState(slide?.isActive ?? true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("badge", badge.trim() || "Featured");
      formData.append("order", order || "0");
      formData.append("hideOverlay", String(hideOverlay));
      formData.append("isActive", String(isActive));
      if (imageFile) {
        formData.append("image", imageFile);
      } else if (imageUrl.trim()) {
        formData.append("imageUrl", imageUrl.trim());
      }

      const res =
        isEditing && slide
          ? await api.updateSlide(token, slide._id, formData)
          : await api.createSlide(token, formData);

      onSaved(res.slide);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save slide");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#112218]/50 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-md flex-col rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-[#E4ECE5] px-5 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#006B38]/10 text-[#006B38]">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#112218]">
                {isEditing ? "Edit Landing Slide" : "Add Landing Slide"}
              </h2>
              <p className="text-[11px] text-[#52665A]">
                Updates the hero slider on the homepage immediately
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

        <form onSubmit={handleSubmit} className="flex-1 space-y-3.5 overflow-y-auto p-5">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-[#E8322E]/30 bg-[#E8322E]/5 p-3 text-xs font-medium text-[#B81D1A]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#52665A]">
              Slide Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Jollof Pepper Mix Hot"
              className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                Badge Label
              </label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="Featured / New"
                className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                Display Order (0 = First)
              </label>
              <input
                type="number"
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
              />
            </div>
          </div>

          {/* Image Upload or URL */}
          <div className="space-y-2 rounded-2xl border border-[#E4ECE5] bg-[#F8FAF7] p-3.5">
            <label className="block text-xs font-bold text-[#112218]">
              Slide Image (Upload or URL) *
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#006B38]/40 bg-white px-3 py-3 text-xs font-semibold text-[#006B38] transition hover:bg-[#006B38]/5">
              <Upload className="h-4 w-4" />
              {imageFile ? imageFile.name : "Upload slide photo"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
              />
            </label>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Or paste image URL (/images/... or https://...)"
              className="h-10 w-full rounded-xl border border-[#D8E5DA] bg-white px-3 text-xs outline-none focus:border-[#006B38]"
            />
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E4ECE5] bg-[#F8FAF7] px-3.5 py-2.5 text-xs font-semibold text-[#112218]">
            <span>Hide bottom text overlay (best for flyers/banners)</span>
            <input
              type="checkbox"
              checked={hideOverlay}
              onChange={(e) => setHideOverlay(e.target.checked)}
              className="h-4 w-4 accent-[#006B38]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E4ECE5] bg-[#F8FAF7] px-3.5 py-2.5 text-xs font-semibold text-[#112218]">
            <span>Visible on landing page</span>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-[#006B38]"
            />
          </label>

          <div className="flex gap-2.5 pt-2 pb-safe">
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
              {isEditing ? "Save Slide" : "Add Slide"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
