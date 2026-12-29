"use client";

import React, { useState } from "react";
import { X, Upload, Package, Loader2, AlertCircle } from "lucide-react";
import { api, formatQuantity } from "@/lib/api";
import type { Product, ProductType } from "@/types";

interface ProductFormModalProps {
  token: string;
  product?: Product | null;
  onClose: () => void;
  onSaved: (product: Product) => void;
}

const CATEGORIES = [
  "Pepper Mixes",
  "Pap & Flours",
  "Dried Fruits & Snacks",
  "Ready-to-Cook Soups",
  "Spices & Seasonings",
  "General",
];

export function ProductFormModal({
  token,
  product,
  onClose,
  onSaved,
}: ProductFormModalProps) {
  const isEditing = Boolean(product);
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [category, setCategory] = useState(product?.category ?? "Pepper Mixes");
  const [shipmentBatch, setShipmentBatch] = useState(
    product?.shipmentBatch ?? `SHP-${new Date().getFullYear()}-017`
  );
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [type, setType] = useState<ProductType>(product?.type ?? "wholesale");
  const [quantity, setQuantity] = useState(product ? String(product.quantity) : "");
  const [unitsPerPack, setUnitsPerPack] = useState(
    product?.unitsPerPack ? String(product.unitsPerPack) : ""
  );
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewQty = Number.isFinite(Number(quantity)) && quantity !== ""
    ? formatQuantity(Number(quantity), type)
    : type === "wholesale"
      ? "0 packs"
      : "0";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("description", description.trim());
      formData.append("category", category);
      formData.append("shipmentBatch", shipmentBatch.trim());
      formData.append("price", price);
      formData.append("type", type);
      formData.append("quantity", quantity);
      if (type === "wholesale" && unitsPerPack.trim()) {
        formData.append("unitsPerPack", unitsPerPack.trim());
      }
      if (note.trim()) {
        formData.append("note", note.trim());
      }
      if (imageFile) {
        formData.append("image", imageFile);
      } else if (imageUrl.trim()) {
        formData.append("imageUrl", imageUrl.trim());
      }

      const res = isEditing && product
        ? await api.updateProduct(token, product._id, formData)
        : await api.createProduct(token, formData);

      onSaved(res.product);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#112218]/50 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-[#E4ECE5] px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-[#112218]">
              {isEditing ? "Edit Product" : "Record Shipped Product"}
            </h2>
            <p className="text-xs text-[#52665A]">
              Wholesale quantities automatically display with &ldquo;pack(s)&rdquo;.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F1F5F2] text-[#112218]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto p-5">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-[#E8322E]/30 bg-[#E8322E]/5 p-3 text-xs font-medium text-[#B81D1A]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Type Selector */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#112218]">
              Product Type *
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {(["wholesale", "retail"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`flex h-12 items-center justify-center gap-2 rounded-2xl border text-xs font-bold transition ${
                    type === t
                      ? "border-[#006B38] bg-[#006B38]/10 text-[#006B38]"
                      : "border-[#DCE8DD] bg-[#F8FAF7] text-[#52665A]"
                  }`}
                >
                  {t === "wholesale" && <Package className="h-4 w-4" />}
                  {t === "wholesale" ? "Wholesale (in Packs)" : "Retail (Normal Units)"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#52665A]">
              Product Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Jollof Pepper Mix Hot"
              className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                Price ({type === "wholesale" ? "per pack" : "per unit"}) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="45.00"
                className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                Quantity {type === "wholesale" ? "(Packs)" : "(Units)"} *
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="50"
                  className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] pr-16 pl-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
                />
                {type === "wholesale" && (
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded-md bg-[#006B38]/10 px-2 py-0.5 text-[11px] font-bold text-[#006B38]">
                    packs
                  </span>
                )}
              </div>
              <p className="mt-1 text-[11px] font-semibold text-[#006B38]">
                Display: {previewQty}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3 text-sm outline-none focus:border-[#006B38] focus:bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                Shipment Batch
              </label>
              <input
                type="text"
                value={shipmentBatch}
                onChange={(e) => setShipmentBatch(e.target.value)}
                placeholder="SHP-2026-017"
                className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
              />
            </div>
          </div>

          {type === "wholesale" && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#52665A]">
                Units per Pack (optional info)
              </label>
              <input
                type="number"
                min="1"
                value={unitsPerPack}
                onChange={(e) => setUnitsPerPack(e.target.value)}
                placeholder="e.g. 12"
                className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
              />
            </div>
          )}

          {/* Image Upload or URL */}
          <div className="space-y-2 rounded-2xl border border-[#E4ECE5] bg-[#F8FAF7] p-3.5">
            <label className="block text-xs font-bold text-[#112218]">
              Product Image (Upload or URL)
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#006B38]/40 bg-white px-3 py-3 text-xs font-semibold text-[#006B38] transition hover:bg-[#006B38]/5">
              <Upload className="h-4 w-4" />
              {imageFile ? imageFile.name : "Upload image from phone or computer"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
              />
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Or paste image URL (https://...)"
              className="h-10 w-full rounded-xl border border-[#D8E5DA] bg-white px-3 text-xs outline-none focus:border-[#006B38]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#52665A]">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Quality notes, origin, weight..."
              className="w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] p-3 text-sm outline-none focus:border-[#006B38] focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#52665A]">
              Audit Note (optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Unloaded from Port Container #4"
              className="h-11 w-full rounded-xl border border-[#D8E5DA] bg-[#F8FAF7] px-3.5 text-sm outline-none focus:border-[#006B38] focus:bg-white"
            />
          </div>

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
              {isEditing ? "Save Changes" : "Record Shipment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
