/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  FileText,
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  Search,
  LayoutGrid,
  List,
  Calendar,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { RemoteImage } from "@/components/ui/RemoteImage";
import { ConfirmDeleteModal } from "@/components/admin/ConfirmDeleteModal";

export default function AdminBlogListPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [postToDelete, setPostToDelete] = useState<{ id: string; title: string } | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const loadPosts = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/posts", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không tải được bài viết.");
      setPosts(data.data || []);
    } catch (err: any) {
      setError(err.message || "Lỗi tải bài viết.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const confirmDeletePost = async () => {
    if (!postToDelete) return;
    setDeletingId(postToDelete.id);
    setMessage("");

    try {
      const res = await fetch(`/api/admin/posts?id=${encodeURIComponent(postToDelete.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể xóa bài viết.");

      setMessage(`✅ Đã xóa bài viết "${postToDelete.title}" thành công.`);
      setPostToDelete(null);
      await loadPosts();
    } catch (err: any) {
      setError(err.message || "Lỗi khi xóa bài viết.");
    } finally {
      setDeletingId(null);
    }
  };

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [posts]);

  // Filtered posts
  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      const matchSearch =
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.summary && p.summary.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchCategory =
        categoryFilter === "all" ? true : p.category === categoryFilter;
      return matchSearch && matchCategory;
    });
  }, [posts, searchTerm, categoryFilter]);

  return (
    <div className="space-y-6 w-full">
      {/* 1. PAGE TITLE BAR */}
      <div className="bg-white p-5 sm:p-7 rounded-3xl border border-[#D9E8F8] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-bold text-[#1261FF] uppercase tracking-wider bg-[#EAF5FF] px-3 py-1 rounded-full border border-[#D9E8F8]">
            Quản lý Tin tức &amp; Bài viết
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10234A] flex items-center gap-2">
            <FileText className="w-8 h-8 text-emerald-600" />
            <span>Danh Sách Bài Viết Chia Sẻ ({posts.length})</span>
          </h1>
          <p className="text-xs text-[#526987]">
            Đăng bài chia sẻ kinh nghiệm giảng dạy, công nghệ giáo dục, tin tức và tài liệu môn học.
          </p>
        </div>

        <Link href="/admin/blog/tao-moi">
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl px-5 py-2.5 text-xs gap-1.5 shadow-md cursor-pointer shrink-0">
            <Plus className="w-4 h-4" />
            <span>Viết Bài Mới</span>
          </Button>
        </Link>
      </div>

      {/* 2. STATS OVERVIEW */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#D9E8F8] shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Tổng số bài</span>
          <p className="text-xl sm:text-2xl font-black text-[#10234A]">{posts.length}</p>
        </div>
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#D9E8F8] shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Chuyên mục</span>
          <p className="text-xl sm:text-2xl font-black text-blue-600">{categories.length || 1}</p>
        </div>
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#D9E8F8] shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Hiển thị website</span>
          <p className="text-xl sm:text-2xl font-black text-emerald-600">Công khai</p>
        </div>
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#D9E8F8] shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Chế độ xem</span>
          <p className="text-xl sm:text-2xl font-black text-purple-600">Đa nền tảng</p>
        </div>
      </div>

      {/* 3. CONTROLS BAR: SEARCH & FILTERS */}
      <div className="bg-white p-4 rounded-2xl border border-[#D9E8F8] shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo tiêu đề hoặc nội dung tóm tắt..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs font-medium pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:border-[#1261FF] transition-all"
          />
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 overflow-x-auto">
          {/* Category Filter */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0">
            <button
              onClick={() => setCategoryFilter("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                categoryFilter === "all" ? "bg-white text-[#10234A] shadow-xs" : "text-slate-600"
              }`}
            >
              Tất cả
            </button>
            {categories.slice(0, 3).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  categoryFilter === cat ? "bg-emerald-600 text-white shadow-xs" : "text-slate-600"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* View Mode */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === "grid" ? "bg-white text-[#1261FF] shadow-xs" : "text-slate-500"
              }`}
              title="Dạng lưới"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === "list" ? "bg-white text-[#1261FF] shadow-xs" : "text-slate-500"
              }`}
              title="Dạng danh sách"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {message && (
        <div role="status" className="p-4 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="p-4 rounded-2xl bg-rose-50 text-rose-800 border border-rose-200 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 4. POSTS DISPLAY (GRID OR TABLE) */}
      {loading ? (
        <div className="bg-white p-12 rounded-3xl border border-[#D9E8F8] text-center text-xs text-slate-500 space-y-2">
          <div className="w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p>Đang tải danh sách bài viết...</p>
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-[#D9E8F8] text-center space-y-2">
          <p className="font-bold text-slate-700">Chưa có bài viết nào phù hợp.</p>
          <Link href="/admin/blog/tao-moi" className="text-blue-600 underline font-bold text-xs">
            Bấm vào đây để tạo bài viết mới →
          </Link>
        </div>
      ) : viewMode === "grid" ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5 sm:gap-6">
          {filteredPosts.map((post) => (
            <article
              key={post.id}
              className="bg-white rounded-3xl border border-[#D9E8F8] hover:border-emerald-300 shadow-2xs hover:shadow-md transition-all flex flex-col overflow-hidden group"
            >
              <div className="relative aspect-video w-full bg-slate-100 overflow-hidden border-b border-slate-100">
                {post.thumbnail_url ? (
                  <RemoteImage
                    src={post.thumbnail_url}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                    Chưa có ảnh bìa
                  </div>
                )}
                <div className="absolute top-3 left-3">
                  <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-600 text-white shadow-xs">
                    {post.category || "Tin tức"}
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{post.created_at ? new Date(post.created_at).toLocaleDateString("vi-VN") : "Gần đây"}</span>
                  </div>
                  <h2 className="font-extrabold text-sm sm:text-base text-[#10234A] leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {post.summary || "Chưa có tóm tắt bài viết."}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <Link
                    href={`/admin/blog/tao-moi?id=${post.id}`}
                    className="flex-1 text-center py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition-all flex items-center justify-center gap-1"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Sửa bài</span>
                  </Link>

                  <Link
                    href={`/blog/${post.slug}`}
                    target="_blank"
                    className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-all"
                    title="Xem trên web"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>

                  <button
                    disabled={deletingId === post.id}
                    onClick={() => setPostToDelete({ id: post.id, title: post.title })}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                    title="Xóa bài viết"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="bg-white rounded-3xl border border-[#D9E8F8] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5FAFF] border-b border-[#D9E8F8] text-[#526987] uppercase font-extrabold tracking-wider text-[11px]">
                <tr>
                  <th className="py-4 px-5">Bài viết</th>
                  <th className="py-4 px-4">Chuyên mục</th>
                  <th className="py-4 px-4">Ngày đăng</th>
                  <th className="py-4 px-5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPosts.map((post) => (
                  <tr key={post.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        {post.thumbnail_url ? (
                          <RemoteImage
                            src={post.thumbnail_url}
                            alt={post.title}
                            className="w-16 h-10 object-cover rounded-xl border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="w-16 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-[10px] text-slate-400 shrink-0">
                            No img
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-[#10234A] truncate max-w-lg">
                            {post.title}
                          </p>
                          <p className="text-[11px] text-slate-400 font-mono truncate">
                            /blog/{post.slug}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full font-bold text-[10px]">
                        {post.category || "Tin tức"}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-slate-500 text-[11px]">
                      {post.created_at ? new Date(post.created_at).toLocaleDateString("vi-VN") : "Gần đây"}
                    </td>

                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/admin/blog/tao-moi?id=${post.id}`}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold transition-all"
                          title="Sửa bài viết"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Link>
                        <Link
                          href={`/blog/${post.slug}`}
                          target="_blank"
                          className="px-2.5 py-1.5 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 font-bold transition-all"
                          title="Xem trên web"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          disabled={deletingId === post.id}
                          onClick={() => setPostToDelete({ id: post.id, title: post.title })}
                          className="px-2.5 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 font-bold transition-all cursor-pointer"
                          title="Xóa bài viết"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      <ConfirmDeleteModal
        isOpen={!!postToDelete}
        onClose={() => setPostToDelete(null)}
        onConfirm={confirmDeletePost}
        isDeleting={!!deletingId}
        title="Xác Nhận Xóa Bài Viết Vĩnh Viễn"
        itemName={postToDelete?.title || ""}
        itemType="bài viết"
        cascadeItems={[
          "Nội dung chi tiết bài viết và hình ảnh đại diện liên quan.",
          "Toàn bộ bình luận của độc giả dưới bài viết.",
          "Dữ liệu liên kết bài viết và chỉ mục chuyên mục.",
          "Tự động làm mới cache trang blog để tránh lỗi đường dẫn 404.",
        ]}
      />
    </div>
  );
}
