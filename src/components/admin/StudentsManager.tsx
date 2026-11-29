/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  GraduationCap,
  Search,
  Filter,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  Clock,
  CheckSquare,
  Square,
  RefreshCw,
  Phone,
  Mail,
  MapPin,
  UserCheck,
  X,
  AlertCircle,
  HelpCircle,
  ChevronDown,
} from "lucide-react";
import { StudentRecord } from "@/lib/students";

export function StudentsManager() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Modal thêm/sửa
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
  const [modalForm, setModalForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    courseName: "",
    referrerName: "",
    referrerPhone: "",
    reason: "",
    status: "New" as "New" | "Studying" | "Finish" | "Cancelled",
    notes: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Danh sách khóa học để chọn trong modal
  const [availableCourses, setAvailableCourses] = useState<string[]>([
    "Dựng Video Ngắn AI & Edit CapCut Chuyên nghiệp",
    "Thiết Lập Phễu Bán Hàng Tự Động 24/7 & VietQR",
    "Quy Trình Xây Kênh Chuẩn SEO & Viral",
    "Tiếp Thị Liên Kết (Affiliate Marketing) Từ A - Z",
    "Set & Forget - Kinh Doanh Sản Phẩm Số",
    "Xây Dựng Đội Ngũ Trợ Lý AI Agent",
    "Combo 12 SKILL AI Thực Chiến & Hệ Thống Tự Động",
    "Coaching 1-1 Cùng Huệ Nguyễn: Hệ Thống 1 Người Vận Hành Pro",
  ]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Nạp danh sách học viên
  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/students");
      if (res.ok) {
        const data = await res.json();
        if (data.students) {
          setStudents(data.students);
        }
      }
    } catch (err) {
      console.error("Lỗi tải danh sách học viên:", err);
    } finally {
      setLoading(false);
    }
  };

  // Nạp danh sách khóa học từ DB
  useEffect(() => {
    fetchStudents();
    fetch("/api/courses")
      .then((r) => r.json())
      .then((d) => {
        if (d.courses && Array.isArray(d.courses) && d.courses.length > 0) {
          const titles = d.courses.map((c: any) => c.title).filter(Boolean);
          if (titles.length > 0) {
            setAvailableCourses((prev) => Array.from(new Set([...titles, ...prev])));
          }
        }
      })
      .catch(() => {});
  }, []);

  // Lọc học viên
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchStatus =
        statusFilter === "all" || s.status.toLowerCase() === statusFilter.toLowerCase();
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        s.fullName.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.phone.includes(q) ||
        s.courseName.toLowerCase().includes(q) ||
        (s.referrerName && s.referrerName.toLowerCase().includes(q)) ||
        (s.address && s.address.toLowerCase().includes(q));

      return matchStatus && matchQuery;
    });
  }, [students, statusFilter, searchQuery]);

  // Thống kê số lượng
  const stats = useMemo(() => {
    return {
      total: students.length,
      newCount: students.filter((s) => s.status === "New").length,
      studyingCount: students.filter((s) => s.status === "Studying").length,
      finishCount: students.filter((s) => s.status === "Finish").length,
      cancelledCount: students.filter((s) => s.status === "Cancelled").length,
    };
  }, [students]);

  // Checkbox Selection
  const isAllSelected =
    filteredStudents.length > 0 &&
    filteredStudents.every((s) => selectedIds.has(s.id));

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredStudents.map((s) => s.id)));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Đổi trạng thái 1 học viên
  const handleQuickStatusChange = async (
    studentId: string,
    newStatus: "New" | "Studying" | "Finish" | "Cancelled"
  ) => {
    try {
      const res = await fetch("/api/admin/students", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: studentId, status: newStatus }),
      });
      if (res.ok) {
        setStudents((prev) =>
          prev.map((s) => (s.id === studentId ? { ...s, status: newStatus } : s))
        );
        showToast(`Đã chuyển trạng thái sang "${newStatus}"!`);
      }
    } catch {
      showToast("Lỗi khi cập nhật trạng thái.");
    }
  };

  // Đổi trạng thái hàng loạt (Bulk Status Update)
  const handleBulkStatusChange = async (
    newStatus: "New" | "Studying" | "Finish" | "Cancelled"
  ) => {
    if (selectedIds.size === 0) return;
    try {
      const res = await fetch("/api/admin/students", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentIds: Array.from(selectedIds),
          status: newStatus,
        }),
      });
      if (res.ok) {
        setStudents((prev) =>
          prev.map((s) =>
            selectedIds.has(s.id) ? { ...s, status: newStatus } : s
          )
        );
        showToast(`Đã cập nhật trạng thái "${newStatus}" cho ${selectedIds.size} học viên!`);
        setSelectedIds(new Set());
      }
    } catch {
      showToast("Lỗi cập nhật hàng loạt.");
    }
  };

  // Xóa hàng loạt
  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    if (
      !confirm(
        `Bạn có chắc chắn muốn xóa ${selectedIds.size} học viên đã chọn không?`
      )
    ) {
      return;
    }
    try {
      const res = await fetch("/api/admin/students", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentIds: Array.from(selectedIds) }),
      });
      if (res.ok) {
        setStudents((prev) => prev.filter((s) => !selectedIds.has(s.id)));
        showToast(`Đã xóa ${selectedIds.size} học viên thành công!`);
        setSelectedIds(new Set());
      }
    } catch {
      showToast("Lỗi khi xóa học viên.");
    }
  };

  // Xóa 1 học viên
  const handleDeleteOne = async (id: string, name: string) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa học viên "${name}" không?`)) return;
    try {
      const res = await fetch("/api/admin/students", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setStudents((prev) => prev.filter((s) => s.id !== id));
        selectedIds.delete(id);
        setSelectedIds(new Set(selectedIds));
        showToast(`Đã xóa học viên "${name}" thành công!`);
      }
    } catch {
      showToast("Lỗi khi xóa học viên.");
    }
  };

  // Mở modal thêm mới
  const handleOpenAddModal = () => {
    setEditingStudent(null);
    setModalForm({
      fullName: "",
      phone: "",
      email: "",
      address: "",
      courseName: availableCourses[0] || "Khóa học AI Thực Chiến",
      referrerName: "",
      referrerPhone: "",
      reason: "",
      status: "New",
      notes: "",
    });
    setIsModalOpen(true);
  };

  // Mở modal sửa
  const handleOpenEditModal = (student: StudentRecord) => {
    setEditingStudent(student);
    setModalForm({
      fullName: student.fullName,
      phone: student.phone,
      email: student.email,
      address: student.address || "",
      courseName: student.courseName || availableCourses[0] || "",
      referrerName: student.referrerName || "",
      referrerPhone: student.referrerPhone || "",
      reason: student.reason || "",
      status: student.status,
      notes: student.notes || "",
    });
    setIsModalOpen(true);
  };

  // Lưu form thêm/sửa
  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalForm.fullName.trim() || !modalForm.phone.trim() || !modalForm.email.trim()) {
      alert("Vui lòng điền đầy đủ Họ tên, Số điện thoại và Email.");
      return;
    }
    setIsSubmitting(true);
    try {
      if (editingStudent) {
        // Cập nhật
        const res = await fetch("/api/admin/students", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingStudent.id, ...modalForm }),
        });
        if (res.ok) {
          const data = await res.json();
          setStudents((prev) =>
            prev.map((s) => (s.id === editingStudent.id ? data.student : s))
          );
          showToast("Cập nhật thông tin học viên thành công!");
          setIsModalOpen(false);
        }
      } else {
        // Thêm mới
        const res = await fetch("/api/admin/students", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(modalForm),
        });
        if (res.ok) {
          const data = await res.json();
          setStudents((prev) => [data.student, ...prev]);
          showToast("Thêm học viên mới thành công!");
          setIsModalOpen(false);
        }
      }
    } catch {
      showToast("Lỗi lưu thông tin học viên.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "New":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-black bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            Mới (New)
          </span>
        );
      case "Studying":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-black bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-400" />
            Đang Học
          </span>
        );
      case "Finish":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            Hoàn Thành (Finish)
          </span>
        );
      case "Cancelled":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-black bg-red-500/20 text-red-400 border border-red-500/30">
            Đã Hủy
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-700 text-slate-300">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 rounded-2xl bg-slate-900 border border-emerald-500/50 text-emerald-300 shadow-2xl flex items-center gap-2.5 text-sm font-bold animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Header & Thống Kê */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/20">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight">
                Quản Lý Học Viên &amp; Đăng Ký Khóa Học
              </h2>
              <p className="text-xs text-slate-400 font-medium">
                Theo dõi học viên đăng ký từ website, quản lý lớp học và cập nhật tiến độ học tập.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchStudents}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer border border-slate-700"
            title="Làm mới danh sách"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-black text-xs shadow-lg shadow-blue-500/25 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Học Viên Mới</span>
          </button>
        </div>
      </div>

      {/* 4 Thẻ Thống Kê Nhanh */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div
          onClick={() => setStatusFilter("all")}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            statusFilter === "all"
              ? "bg-blue-600/10 border-blue-500/60 shadow-lg shadow-blue-500/10"
              : "bg-slate-800/80 border-slate-700 hover:border-slate-600"
          }`}
        >
          <div className="text-xs font-bold text-slate-400">Tổng Học Viên</div>
          <div className="text-2xl font-black text-white mt-1">{stats.total}</div>
        </div>

        <div
          onClick={() => setStatusFilter("New")}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            statusFilter.toLowerCase() === "new"
              ? "bg-blue-500/20 border-blue-400 shadow-lg shadow-blue-500/10"
              : "bg-slate-800/80 border-slate-700 hover:border-blue-500/40"
          }`}
        >
          <div className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
            Mới Đăng Ký (New)
          </div>
          <div className="text-2xl font-black text-blue-300 mt-1">{stats.newCount}</div>
        </div>

        <div
          onClick={() => setStatusFilter("Studying")}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            statusFilter.toLowerCase() === "studying"
              ? "bg-amber-500/20 border-amber-400 shadow-lg shadow-amber-500/10"
              : "bg-slate-800/80 border-slate-700 hover:border-amber-500/40"
          }`}
        >
          <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            Đang Học Tập
          </div>
          <div className="text-2xl font-black text-amber-300 mt-1">{stats.studyingCount}</div>
        </div>

        <div
          onClick={() => setStatusFilter("Finish")}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            statusFilter.toLowerCase() === "finish"
              ? "bg-emerald-500/20 border-emerald-400 shadow-lg shadow-emerald-500/10"
              : "bg-slate-800/80 border-slate-700 hover:border-emerald-500/40"
          }`}
        >
          <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Đã Hoàn Thành (Finish)
          </div>
          <div className="text-2xl font-black text-emerald-300 mt-1">{stats.finishCount}</div>
        </div>
      </div>

      {/* 2. Bộ Lọc & Tìm Kiếm */}
      <div className="bg-slate-800/90 rounded-2xl p-4 border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo tên, email, SĐT, lớp học, người giới thiệu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs text-slate-400 font-bold flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5" />
            Trạng thái:
          </span>
          {[
            { id: "all", label: "Tất cả" },
            { id: "New", label: "Mới (New)" },
            { id: "Studying", label: "Đang học" },
            { id: "Finish", label: "Hoàn thành (Finish)" },
            { id: "Cancelled", label: "Đã hủy" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-blue-600 text-white"
                  : "bg-slate-900 text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Thanh Thao Tác Hàng Loạt (Bulk Action Toolbar) */}
      {selectedIds.size > 0 && (
        <div className="p-3.5 bg-blue-950/80 border border-blue-500/50 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-xl animate-in fade-in">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-blue-500 text-white font-black text-xs">
              Đã chọn: {selectedIds.size} học viên
            </span>
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="text-xs text-slate-400 hover:text-white underline cursor-pointer ml-2"
            >
              Bỏ chọn tất cả
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-300 font-bold">Chuyển sang:</span>
            <button
              type="button"
              onClick={() => handleBulkStatusChange("New")}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              Mới (New)
            </button>
            <button
              type="button"
              onClick={() => handleBulkStatusChange("Studying")}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              Đang Học
            </button>
            <button
              type="button"
              onClick={() => handleBulkStatusChange("Finish")}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black transition-all cursor-pointer shadow-xs flex items-center gap-1"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Finish (Hoàn Thành)
            </button>
            <button
              type="button"
              onClick={handleBulkDelete}
              className="px-3 py-1.5 rounded-lg bg-red-600/80 hover:bg-red-600 text-white text-xs font-bold transition-all cursor-pointer shadow-xs flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Xóa Đã Chọn
            </button>
          </div>
        </div>
      )}

      {/* 4. Bảng Danh Sách Học Viên */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 uppercase tracking-wider text-[11px] font-black">
                <th className="p-3.5 w-10 text-center">
                  <button
                    type="button"
                    onClick={toggleSelectAll}
                    className="cursor-pointer text-slate-400 hover:text-white"
                  >
                    {isAllSelected ? (
                      <CheckSquare className="w-4 h-4 text-blue-500" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>
                <th className="p-3.5">Học Viên &amp; Email</th>
                <th className="p-3.5">Số Điện Thoại / Địa Chỉ</th>
                <th className="p-3.5">Khóa Học / Lớp</th>
                <th className="p-3.5">Người Giới Thiệu</th>
                <th className="p-3.5">Lý Do Tham Gia</th>
                <th className="p-3.5 text-center">Trạng Thái (Đổi Nhanh)</th>
                <th className="p-3.5">Ngày Đăng Ký</th>
                <th className="p-3.5 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400 font-bold">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-500" />
                    Đang nạp danh sách học viên từ cơ sở dữ liệu...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400 font-medium">
                    Không tìm thấy học viên nào phù hợp với bộ lọc.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  const isSelected = selectedIds.has(student.id);
                  return (
                    <tr
                      key={student.id}
                      className={`hover:bg-slate-800/50 transition-colors ${
                        isSelected ? "bg-blue-950/30" : ""
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="p-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => toggleSelectOne(student.id)}
                          className="cursor-pointer text-slate-400 hover:text-white"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-blue-500" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>

                      {/* Họ tên & Email */}
                      <td className="p-3.5 font-bold text-white">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-blue-600/30 text-blue-300 flex items-center justify-center text-xs font-black shrink-0">
                            {student.fullName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-sm font-black text-white hover:text-blue-400 cursor-pointer" onClick={() => handleOpenEditModal(student)}>
                              {student.fullName}
                            </div>
                            <div className="text-[11px] text-slate-400 font-normal flex items-center gap-1">
                              <Mail className="w-3 h-3 text-slate-500" />
                              <span>{student.email}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* SĐT & Địa chỉ */}
                      <td className="p-3.5">
                        <div className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          <span>{student.phone}</span>
                        </div>
                        {student.address && (
                          <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                            <span className="truncate max-w-[150px]">{student.address}</span>
                          </div>
                        )}
                      </td>

                      {/* Khóa học / Lớp */}
                      <td className="p-3.5 max-w-[200px]">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 font-bold text-xs inline-block line-clamp-2">
                          {student.courseName}
                        </span>
                      </td>

                      {/* Người giới thiệu */}
                      <td className="p-3.5 text-xs text-slate-300">
                        {student.referrerName ? (
                          <div>
                            <div className="font-bold text-slate-200">{student.referrerName}</div>
                            {student.referrerPhone && (
                              <div className="text-[11px] text-slate-400">{student.referrerPhone}</div>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-500 italic">Không có</span>
                        )}
                      </td>

                      {/* Lý do tham gia */}
                      <td className="p-3.5 max-w-[180px]">
                        {student.reason ? (
                          <p className="text-[11px] text-slate-300 line-clamp-2 font-normal" title={student.reason}>
                            {student.reason}
                          </p>
                        ) : (
                          <span className="text-slate-500 italic">Chưa nhập</span>
                        )}
                      </td>

                      {/* Trạng thái & Dropdown đổi nhanh */}
                      <td className="p-3.5 text-center">
                        <div className="inline-block relative">
                          <select
                            value={student.status}
                            onChange={(e) =>
                              handleQuickStatusChange(
                                student.id,
                                e.target.value as any
                              )
                            }
                            className={`px-3 py-1.5 rounded-full text-xs font-black cursor-pointer border appearance-none pr-7 focus:outline-none focus:ring-2 ${
                              student.status === "New"
                                ? "bg-blue-500/20 text-blue-300 border-blue-500/40"
                                : student.status === "Studying"
                                ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                                : student.status === "Finish"
                                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                                : "bg-red-500/20 text-red-300 border-red-500/40"
                            }`}
                          >
                            <option value="New" className="bg-slate-900 text-blue-400">
                              Mới (New)
                            </option>
                            <option value="Studying" className="bg-slate-900 text-amber-400">
                              Đang Học
                            </option>
                            <option value="Finish" className="bg-slate-900 text-emerald-400">
                              Finish (Hoàn Thành)
                            </option>
                            <option value="Cancelled" className="bg-slate-900 text-red-400">
                              Đã Hủy
                            </option>
                          </select>
                          <ChevronDown className="w-3 h-3 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
                        </div>
                      </td>

                      {/* Ngày đăng ký */}
                      <td className="p-3.5 text-slate-400 whitespace-nowrap text-[11px]">
                        {new Date(student.createdAt).toLocaleDateString("vi-VN", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                        })}
                      </td>

                      {/* Thao tác */}
                      <td className="p-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(student)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
                            title="Chỉnh sửa học viên"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteOne(student.id, student.fullName)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-900/40 text-slate-400 hover:text-red-400 transition-all cursor-pointer"
                            title="Xóa học viên"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Modal Thêm / Chỉnh Sửa Học Viên */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 border border-slate-700 shadow-2xl space-y-5 text-white">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600/30 text-blue-400 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">
                    {editingStudent ? "Chỉnh Sửa Thông Tin Học Viên" : "Thêm Học Viên Mới Thủ Công"}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Khai báo học viên và cập nhật tiến trình đào tạo trên hệ thống
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Họ và Tên Học Viên <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Nguyễn Văn A"
                    value={modalForm.fullName}
                    onChange={(e) => setModalForm({ ...modalForm, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Số Điện Thoại <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="0975949538"
                    value={modalForm.phone}
                    onChange={(e) => setModalForm({ ...modalForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Email <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="hocvien@gmail.com"
                    value={modalForm.email}
                    onChange={(e) => setModalForm({ ...modalForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Địa Chỉ</label>
                  <input
                    type="text"
                    placeholder="Hà Nội, TP.HCM..."
                    value={modalForm.address}
                    onChange={(e) => setModalForm({ ...modalForm, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Lớp / Khóa Học Đăng Ký
                </label>
                <select
                  value={modalForm.courseName}
                  onChange={(e) => setModalForm({ ...modalForm, courseName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                >
                  {availableCourses.map((cTitle, idx) => (
                    <option key={idx} value={cTitle}>
                      {cTitle}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Họ Tên Người Giới Thiệu</label>
                  <input
                    type="text"
                    placeholder="Nếu có..."
                    value={modalForm.referrerName}
                    onChange={(e) => setModalForm({ ...modalForm, referrerName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">SĐT Người Giới Thiệu</label>
                  <input
                    type="tel"
                    placeholder="Nếu có..."
                    value={modalForm.referrerPhone}
                    onChange={(e) => setModalForm({ ...modalForm, referrerPhone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Trạng Thái Đào Tạo</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: "New", label: "Mới (New)", color: "text-blue-400 border-blue-500/40 bg-blue-500/10" },
                    { id: "Studying", label: "Đang Học", color: "text-amber-400 border-amber-500/40 bg-amber-500/10" },
                    { id: "Finish", label: "Hoàn Thành", color: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10" },
                    { id: "Cancelled", label: "Đã Hủy", color: "text-red-400 border-red-500/40 bg-red-500/10" },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setModalForm({ ...modalForm, status: st.id as any })}
                      className={`py-2 px-2.5 rounded-xl border text-xs font-black transition-all cursor-pointer ${
                        modalForm.status === st.id
                          ? `${st.color} ring-2 ring-blue-500`
                          : "bg-slate-800 border-slate-700 text-slate-400 hover:text-white"
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Lý Do Tham Gia</label>
                <textarea
                  rows={2}
                  placeholder="Lý do học viên muốn tham gia khóa học..."
                  value={modalForm.reason}
                  onChange={(e) => setModalForm({ ...modalForm, reason: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium resize-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer transition-all"
                >
                  Hủy Bỏ
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs cursor-pointer transition-all shadow-lg shadow-blue-600/30 flex items-center gap-1.5"
                >
                  {isSubmitting ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  <span>{editingStudent ? "Lưu Thay Đổi" : "Tạo Học Viên"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
