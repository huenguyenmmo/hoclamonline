"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Save,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function AdminCreateBlogPostPage() {
  const [title, setTitle] = useState("5 Ứng dụng AI giúp giáo viên tiết kiệm 70% thời gian soạn bài");
  const [slug, setSlug] = useState("5-ung-dung-ai-tiet-kiem-thoi-gian-soan-bai");
  const [category, setCategory] = useState("kinh-nghiem-day-hoc");
  const [summary, setSummary] = useState("Tổng hợp 5 công cụ AI hàng đầu hỗ trợ giáo viên thiết kế giáo án và bài giảng nhanh chóng.");
  const [content, setContent] = useState("<p>Công nghệ AI đang mang lại bước ngoặt lớn trong giảng dạy...</p>");
  const [thumbnailUrl, setThumbnailUrl] = useState("https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80");

  const [status, setStatus] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus("Đang lưu bài viết vào Supabase...");

    try {
      const { insertPostToSupabase } = await import("@/lib/supabase/db");
      await insertPostToSupabase({
        title,
        slug,
        category: category as "kinh-nghiem-day-hoc" | "cong-nghe-giao-duc" | "tin-tuc-giao-duc" | "huong-dan-su-dung",
        summary,
        content,
        thumbnail_url: thumbnailUrl,
        is_published: true,
      });

      setIsSubmitting(false);
      setStatus("✅ Đã xuất bản bài viết vào Cơ sở dữ liệu Supabase thành công!");
    } catch (err: unknown) {
      console.error(err);
      setIsSubmitting(false);
      setStatus(`❌ Lỗi khi xuất bản bài viết: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  return (
    <div className="space-y-6">
          {/* Header Title */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-[#D9E8F8] shadow-sm">
            <div className="space-y-1">
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1261FF] hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Trở về Dashboard Admin</span>
              </Link>
              <h1 className="text-2xl font-extrabold text-[#10234A]">
                Tạo & Xuất Bản Bài Viết Chia Sẻ / Blog
              </h1>
              <p className="text-xs text-[#526987]">
                Đăng bài viết chia sẻ kinh nghiệm giảng dạy, công nghệ giáo dục và tin tức.
              </p>
            </div>
          </div>

          {status && (
            <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{status}</span>
            </div>
          )}

          {/* Form Create Post */}
          <form onSubmit={handleSubmitPost} className="bg-white rounded-3xl p-6 sm:p-8 border border-[#D9E8F8] shadow-xs space-y-6">
            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#10234A] mb-1">Tiêu đề bài viết *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#D9E8F8] text-sm text-[#10234A] font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-[#10234A] mb-1">Slug URL *</label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-[#D9E8F8] text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#10234A] mb-1">Chuyên mục bài viết</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-[#D9E8F8] text-xs font-bold"
                  >
                    <option value="kinh-nghiem-day-hoc">Kinh nghiệm dạy học</option>
                    <option value="cong-nghe-giao-duc">Công nghệ giáo dục</option>
                    <option value="tin-tuc-giao-duc">Tin tức giáo dục</option>
                    <option value="huong-dan-su-dung">Hướng dẫn sử dụng</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#10234A] mb-1">Tóm tắt bài viết (Summary)</label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-[#D9E8F8] text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-[#10234A] mb-1">URL Ảnh bìa đại diện</label>
                <input
                  type="text"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-[#D9E8F8] text-xs font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-[#10234A] mb-1">Nội dung bài viết (HTML / Markdown)</label>
                <textarea
                  rows={8}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#D9E8F8] text-xs font-mono leading-relaxed"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isSubmitting}
              className="bg-[#1261FF] hover:bg-[#0747C9] text-white font-bold rounded-2xl px-6 py-3 text-xs gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Xuất bản bài viết</span>
            </Button>
          </form>
    </div>
  );
}
