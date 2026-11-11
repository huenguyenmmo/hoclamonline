/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useRef } from "react";
import { Upload, Image as ImageIcon, Loader2, X, CheckCircle2, AlertCircle } from "lucide-react";
import { RemoteImage } from "@/components/ui/RemoteImage";
import { Button } from "@/components/ui/Button";

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  label?: string;
  placeholder?: string;
  aspectRatio?: "video" | "square";
  required?: boolean;
}

export function ImageUploader({
  value,
  onChange,
  folder = "uploads",
  label = "Hình ảnh",
  placeholder = "Tải ảnh từ máy tính hoặc dán đường dẫn...",
  aspectRatio = "video",
  required = false,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setSuccessMsg(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/admin/upload-image", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Không thể tải ảnh lên Supabase Storage.");
      }

      onChange(data.url);
      setSuccessMsg("Đã tải ảnh lên Supabase Storage thành công!");
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      setError(err.message || "Lỗi tải ảnh.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleClear = () => {
    onChange("");
    setError(null);
    setSuccessMsg(null);
  };

  return (
    <div className="space-y-2 text-xs">
      {label && (
        <label className="block font-bold text-[#10234A]">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp,image/gif,image/svg+xml"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Upload button & Text Input Group */}
      <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
        <Button
          type="button"
          variant="outline"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="bg-blue-50 hover:bg-blue-100 text-[#1261FF] border-blue-200 font-bold rounded-xl px-4 py-2.5 flex items-center gap-2 shrink-0 cursor-pointer shadow-2xs"
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-[#1261FF]" />
              <span>Đang tải lên Supabase...</span>
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 text-[#1261FF]" />
              <span>Tải ảnh từ máy tính</span>
            </>
          )}
        </Button>

        <div className="relative flex-1">
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9E8F8] text-xs font-mono text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
              title="Xóa ảnh"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Feedback status messages */}
      {error && (
        <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Image Preview Box */}
      {value && (
        <div className="mt-3 space-y-1">
          <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
            <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
            <span>Xem trước hình ảnh đã chọn:</span>
          </div>
          <div className="relative inline-block border border-slate-200 rounded-2xl overflow-hidden shadow-xs bg-slate-50 p-1">
            <RemoteImage
              src={value}
              alt="Ảnh xem trước"
              className={`object-cover rounded-xl ${
                aspectRatio === "square"
                  ? "w-24 h-24 sm:w-28 sm:h-28 rounded-full"
                  : "w-full max-w-sm aspect-video"
              }`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
