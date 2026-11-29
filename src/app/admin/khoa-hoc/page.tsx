"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { RemoteImage } from "@/components/ui/RemoteImage";
import { fetchCoursesFromSupabase, deleteCourseFromSupabase } from "@/lib/supabase/db";
import type { Database } from "@/types/database.types";
import {
  BookOpen,
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  Search,
  CheckCircle2,
  Clock,
  User,
  LayoutGrid,
  List,
  GraduationCap,
  Sparkles,
} from "lucide-react";

import { ConfirmDeleteModal } from "@/components/admin/ConfirmDeleteModal";

type Course = Database["public"]["Tables"]["courses"]["Row"] & {
  instructors: { full_name: string } | null;
};

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);

  // Search & Filter & View mode
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  useEffect(() => {
    let active = true;
    fetchCoursesFromSupabase()
      .then((data) => {
        if (active) setCourses((data || []) as Course[]);
      })
      .catch(() => {
        if (active) setError("Không tải được danh sách khóa học.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function remove(c: Course) {
    setCourseToDelete(c);
  }

  async function confirmRemoveCourse() {
    if (!courseToDelete) return;
    setDeleting(courseToDelete.id);
    try {
      await deleteCourseFromSupabase(courseToDelete.id);
      setCourses((prev) => prev.filter((i) => i.id !== courseToDelete.id));
      setCourseToDelete(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không xóa được khóa học.");
    } finally {
      setDeleting(null);
    }
  }

  // Filtered courses
  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      const matchSearch =
        c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.instructors?.full_name &&
          c.instructors.full_name.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "published"
          ? c.is_published
          : !c.is_published;

      return matchSearch && matchStatus;
    });
  }, [courses, searchTerm, statusFilter]);

  // Quick stats
  const publishedCount = courses.filter((c) => c.is_published).length;
  const draftCount = courses.length - publishedCount;

  return (
    <div className="min-h-screen bg-[#FFF8F6] text-[#0A0317] font-sans p-4 sm:p-6 lg:p-10">
      <div className="max-w-7xl mx-auto space-y-6 w-full">
        {/* 1. HEADER BANNER */}
        <div className="bg-white p-5 sm:p-7 rounded-3xl border border-[#F2D9D3] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 bg-orange-50 text-[#FF914D] px-3 py-1 rounded-full text-xs font-bold border border-orange-200">
              <BookOpen className="w-3.5 h-3.5" />
              <span>ĐÀO TẠO &amp; KHÓA HỌC</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A0317] tracking-tight">
              Quản Lý Khóa Học ({courses.length})
            </h1>
            <p className="text-xs text-slate-500">
              Danh sách video bài giảng, tài liệu khóa học và cấu hình phát hành cho học viên.
            </p>
          </div>

          <Link
            href="/admin/khoa-hoc/tao-moi"
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:brightness-105 text-white font-extrabold rounded-2xl px-5 py-2.5 text-xs shadow-md shadow-orange-500/20 transition-all shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo Khóa Học Mới</span>
          </Link>
        </div>

        {/* 2. QUICK METRICS ROW */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#F2D9D3] shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[11px] font-bold uppercase tracking-wider">Tổng khóa học</span>
              <BookOpen className="w-4 h-4 text-[#FF914D]" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-[#0A0317]">{courses.length}</p>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#F2D9D3] shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[11px] font-bold uppercase tracking-wider">Đã xuất bản</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-emerald-600">{publishedCount}</p>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#F2D9D3] shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[11px] font-bold uppercase tracking-wider">Bản nháp</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-amber-600">{draftCount}</p>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#F2D9D3] shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[11px] font-bold uppercase tracking-wider">Chế độ đào tạo</span>
              <GraduationCap className="w-4 h-4 text-[#FF914D]" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-[#FF914D]">Video + Trắc nghiệm</p>
          </div>
        </div>

        {/* 3. CONTROLS BAR: SEARCH + STATUS FILTERS + VIEW TOGGLE */}
        <div className="bg-white p-4 rounded-2xl border border-[#F2D9D3] shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo tên khóa học hoặc giảng viên..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs font-medium pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:border-[#FF914D] focus:ring-2 focus:ring-[#FF914D]/20 transition-all"
            />
          </div>

          {/* Filters and View Switcher */}
          <div className="flex items-center justify-between sm:justify-end gap-2 overflow-x-auto">
            {/* Status Tabs */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0">
              <button
                onClick={() => setStatusFilter("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  statusFilter === "all"
                    ? "bg-white text-[#0A0317] shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Tất cả ({courses.length})
              </button>
              <button
                onClick={() => setStatusFilter("published")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  statusFilter === "published"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Đã xuất bản ({publishedCount})
              </button>
              <button
                onClick={() => setStatusFilter("draft")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  statusFilter === "draft"
                    ? "bg-amber-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Bản nháp ({draftCount})
              </button>
            </div>

            {/* View Mode Toggle Buttons */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === "grid"
                    ? "bg-white text-[#FF914D] shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
                title="Dạng lưới thẻ"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === "list"
                    ? "bg-white text-[#FF914D] shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
                title="Dạng danh sách bảng"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div role="alert" className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
            {error}
          </div>
        )}

        {loading ? (
          <div role="status" className="bg-white p-12 rounded-3xl border border-[#F2D9D3] text-center text-xs text-slate-500 font-medium space-y-2">
            <div className="w-6 h-6 border-2 border-[#FF914D] border-t-transparent rounded-full animate-spin mx-auto" />
            <p>Đang tải danh sách khóa học...</p>
          </div>
        ) : !filteredCourses.length ? (
          <div className="bg-white p-12 rounded-3xl border border-[#F2D9D3] text-center space-y-3">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="text-slate-700 font-bold text-sm">
              {courses.length === 0
                ? "Chưa có khóa học nào trong cơ sở dữ liệu."
                : "Không tìm thấy khóa học nào phù hợp với bộ lọc."}
            </p>
            <Link
              href="/admin/khoa-hoc/tao-moi"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF914D] hover:underline"
            >
              <span>Bấm vào đây để tạo khóa học mới →</span>
            </Link>
          </div>
        ) : viewMode === "grid" ? (
          /* 4A. RESPONSIVE GRID VIEW (1 col Mobile, 2 cols Tablet/iPad, 3-4 cols Laptop & Desktop) */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5 sm:gap-6">
            {filteredCourses.map((c) => {
              const priceNum = Number(c.price || 0);
              return (
                <article
                  key={c.id}
                  className="bg-white rounded-3xl border border-[#F2D9D3] hover:border-[#FF914D] shadow-2xs hover:shadow-md transition-all flex flex-col overflow-hidden group"
                >
                  {/* Thumbnail Container */}
                  <div className="relative aspect-video w-full bg-slate-100 overflow-hidden border-b border-slate-100">
                    <RemoteImage
                      src={c.thumbnail_url}
                      alt={"Poster " + c.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

                    {/* Badges */}
                    <div className="absolute top-3 left-3">
                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-xs ${
                          c.is_published
                            ? "bg-emerald-500 text-white"
                            : "bg-amber-500 text-white"
                        }`}
                      >
                        {c.is_published ? "Đã xuất bản" : "Bản nháp"}
                      </span>
                    </div>

                    <div className="absolute bottom-2.5 right-2.5">
                      <span className="text-xs font-black px-2.5 py-1 rounded-xl bg-white/95 text-[#C45050] shadow-sm">
                        {priceNum > 0 ? `${priceNum.toLocaleString("vi-VN")} đ` : "Miễn phí"}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h2 className="font-extrabold text-sm sm:text-base text-[#0A0317] leading-snug line-clamp-2 group-hover:text-[#FF914D] transition-colors">
                        {c.title}
                      </h2>
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {c.description || "Chưa có mô tả chi tiết."}
                      </p>
                    </div>

                    {/* Metadata Chips */}
                    <div className="pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <User className="w-3.5 h-3.5 text-[#FF914D] shrink-0" />
                          <span className="truncate text-slate-700 font-medium">
                            {c.instructors?.full_name || "Chưa phân công"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-500 shrink-0">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{c.total_duration || "Chưa tính"}</span>
                        </div>
                      </div>
                    </div>

                    {/* Card Actions */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <Link
                        href={"/admin/khoa-hoc/tao-moi?id=" + encodeURIComponent(c.id)}
                        className="flex-1 text-center py-2 px-3 rounded-xl bg-orange-50 hover:bg-orange-100 text-[#FF914D] border border-orange-200 text-xs font-bold transition-all flex items-center justify-center gap-1"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Chỉnh sửa</span>
                      </Link>

                      <Link
                        href={"/khoa-hoc/" + c.slug}
                        target="_blank"
                        className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-all"
                        title="Xem trước trên website"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>

                      <button
                        disabled={!!deleting}
                        onClick={() => remove(c)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                        title="Xóa khóa học"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* 4B. RESPONSIVE TABLE VIEW - TRÀN VIỀN KÍN MÀN HÌNH */
          <div className="bg-white rounded-3xl border border-[#F2D9D3] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FFF8F6] border-b border-[#F2D9D3] text-slate-600 uppercase font-extrabold tracking-wider text-[11px]">
                  <tr>
                    <th className="py-4 px-5">Khóa học</th>
                    <th className="py-4 px-4">Giảng viên</th>
                    <th className="py-4 px-4">Thời lượng</th>
                    <th className="py-4 px-4">Học phí</th>
                    <th className="py-4 px-4 text-center">Trạng thái</th>
                    <th className="py-4 px-5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCourses.map((c) => {
                    const priceNum = Number(c.price || 0);
                    return (
                      <tr key={c.id} className="hover:bg-orange-50/30 transition-colors">
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            <RemoteImage
                              src={c.thumbnail_url}
                              alt={c.title}
                              className="w-16 h-10 object-cover rounded-xl border border-slate-200 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-sm text-[#0A0317] truncate max-w-md">
                                {c.title}
                              </p>
                              <p className="text-[11px] text-slate-400 font-mono truncate">
                                /khoa-hoc/{c.slug}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-4 text-slate-700 font-medium">
                          {c.instructors?.full_name || "—"}
                        </td>

                        <td className="py-4 px-4 text-slate-600">
                          {c.total_duration || "Chưa cập nhật"}
                        </td>

                        <td className="py-4 px-4 font-bold text-[#C45050]">
                          {priceNum > 0 ? `${priceNum.toLocaleString("vi-VN")} đ` : "Miễn phí"}
                        </td>

                        <td className="py-4 px-4 text-center">
                          <span
                            className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                              c.is_published
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {c.is_published ? "Đã xuất bản" : "Bản nháp"}
                          </span>
                        </td>

                        <td className="py-4 px-5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              href={"/admin/khoa-hoc/tao-moi?id=" + encodeURIComponent(c.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-orange-50 text-[#FF914D] border border-orange-200 hover:bg-orange-100 font-bold transition-all"
                              title="Sửa khóa học"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </Link>
                            <Link
                              href={"/khoa-hoc/" + c.slug}
                              target="_blank"
                              className="px-2.5 py-1.5 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 font-bold transition-all"
                              title="Xem trên web"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                            <button
                              disabled={!!deleting}
                              onClick={() => remove(c)}
                              className="px-2.5 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 font-bold transition-all cursor-pointer"
                              title="Xóa khóa học"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CONFIRM DELETE MODAL */}
        <ConfirmDeleteModal
          isOpen={!!courseToDelete}
          onClose={() => setCourseToDelete(null)}
          onConfirm={confirmRemoveCourse}
          isDeleting={!!deleting}
          title="Xác Nhận Xóa Khóa Học Vĩnh Viễn"
          itemName={courseToDelete?.title || ""}
          itemType="khóa học"
          cascadeItems={[
            "Toàn bộ các bài học (course_lessons) thuộc khóa học này.",
            "Toàn bộ các chương mục (course_sections) thuộc khóa học.",
            "Toàn bộ dữ liệu tiến độ học tập (course_progress) của học viên trên khóa học.",
            "Dữ liệu ghi danh khóa học (course_enrollments).",
            "Xóa hoàn toàn khỏi CSDL, đảm bảo không để lại dữ liệu bài học rác.",
          ]}
        />
      </div>
    </div>
  );
}
