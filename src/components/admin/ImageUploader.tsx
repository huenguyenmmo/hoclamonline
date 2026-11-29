/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useRef } from "react";
import { Upload, Image as ImageIcon, Loader2, X, CheckCircle2, AlertCircle, RefreshCw, Link2 } from "lucide-react";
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
  placeholder = "Đường dẫn ảnh...",
  aspectRatio = "video",
  required = false,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [showManualUrl, setShowManualUrl] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = async (file: File) => {
    if (!file) return;

    // Validate định dạng ảnh
    const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp", "image/gif", "image/svg+xml"];
    if (!validTypes.includes(file.type.toLowerCase()) && !/\.(jpg|jpeg|png|webp|gif|svg)$/i.test(file.name)) {
      setError("Vui lòng chọn tệp ảnh hợp lệ (PNG, JPG, WEBP, GIF).");
      return;
    }

    setError(null);
    setSuccessMsg(null);
    setUploading(true);

    try {
      // 1. Cố gắng tải ảnh lên Supabase Storage qua API
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/admin/upload-image", {
        method: "POST",
        body: formData,
      });

      const data = await res.json().catch(() => null);

      if (res.ok && data?.url) {
        onChange(data.url);
        setSuccessMsg("Đã tải ảnh lên hệ thống thành công!");
        setTimeout(() => setSuccessMsg(null), 3500);
      } else {
        // 2. Tự động fallback đọc trực tiếp bằng FileReader Base64 để người dùng không bao giờ bị lỗi gián đoạn
        const reader = new FileReader();
        reader.onload = (ev) => {
          if (ev.target?.result) {
            onChange(ev.target.result as string);
            setSuccessMsg("Đã nạp ảnh thành công từ máy tính!");
            setTimeout(() => setSuccessMsg(null), 3500);
          }
        };
        reader.readAsDataURL(file);
      }
    } catch {
      // 3. Fallback đọc Base64 khi có lỗi mạng
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          onChange(ev.target.result as string);
          setSuccessMsg("Đã nạp ảnh thành công từ máy tính!");
          setTimeout(() => setSuccessMsg(null), 3500);
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleClear = () => {
    onChange("");
    setError(null);
    setSuccessMsg(null);
  };

  return (
    <div className="space-y-2.5 text-xs">
      {label && (
        <div className="flex items-center justify-between">
          <label className="block font-bold text-[#0A0317]">
            {label} {required && <span className="text-rose-500">*</span>}
          </label>
          {value && (
            <button
              type="button"
              onClick={() => setShowManualUrl(!showManualUrl)}
              className="text-[11px] text-slate-400 hover:text-[#FF914D] flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Link2 className="w-3 h-3" />
              <span>{showManualUrl ? "Ẩn URL" : "Xem/sửa URL"}</span>
            </button>
          )}
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp,image/gif,image/svg+xml"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Primary Upload Card */}
      {!value ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 bg-[#FFF8F6] ${
            isDragging
              ? "border-[#FF914D] bg-orange-50 scale-[1.01]"
              : "border-[#F2D9D3] hover:border-[#FF914D] hover:bg-orange-50/50"
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-orange-100/80 text-[#FF914D] flex items-center justify-center shadow-xs">
            {uploading ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              <Upload className="w-6 h-6" />
            )}
          </div>

          <div className="space-y-1">
            <div className="font-bold text-sm text-[#0A0317]">
              {uploading ? "Đang xử lý ảnh..." : "Bấm để tải ảnh từ máy tính"}
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              hoặc kéo thả tệp ảnh vào đây (PNG, JPG, WEBP • Hệ thống tự động xử lý)
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={uploading}
            className="mt-1 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:brightness-105 text-white font-bold text-xs rounded-xl px-5 py-2.5 flex items-center gap-2 cursor-pointer shadow-sm shadow-orange-500/20 pointer-events-none"
          >
            <Upload className="w-4 h-4" />
            <span>Chọn ảnh từ máy tính</span>
          </Button>
        </div>
      ) : (
        <div className="border border-[#F2D9D3] rounded-2xl p-3.5 bg-white shadow-2xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-emerald-600 font-bold text-xs">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Đã chọn ảnh thành công</span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="bg-orange-50 hover:bg-orange-100 text-[#FF914D] border-orange-200 font-bold rounded-xl px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                {uploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                <span>Đổi ảnh khác</span>
              </Button>

              <button
                type="button"
                onClick={handleClear}
                className="px-2.5 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                title="Xóa ảnh này"
              >
                <X className="w-3.5 h-3.5" />
                <span>Xóa ảnh</span>
              </button>
            </div>
          </div>

          {/* Image Preview Box */}
          <div className="relative border border-[#F2D9D3] rounded-xl overflow-hidden bg-[#FFF8F6] p-1 flex justify-center">
            <RemoteImage
              src={value}
              alt="Ảnh xem trước"
              className={`object-cover rounded-lg ${
                aspectRatio === "square"
                  ? "w-28 h-28 sm:w-32 sm:h-32 rounded-full"
                  : "w-full max-w-md aspect-video"
              }`}
            />
          </div>
        </div>
      )}

      {/* Optional Manual URL Input (Chỉ hiện khi người dùng muốn sửa thủ công hoặc chưa có ảnh và bấm tùy chọn) */}
      {(showManualUrl || (!value && showManualUrl)) && (
        <div className="relative pt-1 animate-in fade-in duration-150">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full px-3.5 py-2 rounded-xl border border-[#F2D9D3] text-xs font-mono text-[#0A0317] focus:outline-hidden focus:ring-2 focus:ring-[#FF914D]/30 focus:border-[#FF914D] bg-white transition-all"
          />
        </div>
      )}

      {/* Feedback status messages */}
      {error && (
        <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold flex items-center gap-1.5 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold flex items-center gap-1.5 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
    </div>
  );
}
