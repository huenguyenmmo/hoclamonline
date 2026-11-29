/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Tag,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Edit2,
  Trash2,
  X,
  Loader2,
  AlertCircle,
  Percent,
  Gift,
  CreditCard,
  QrCode,
  Upload,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDeleteModal } from "@/components/admin/ConfirmDeleteModal";

interface Coupon {
  id: string;
  code: string;
  name?: string;
  discount_type: "percentage" | "free";
  discount_percent: number;
  scope_type: "all" | "specific_courses";
  applicable_course_ids?: string[];
  start_date?: string;
  end_date?: string;
  max_uses?: number | null;
  max_uses_per_user?: number;
  is_active: boolean;
  used_count: number;
  created_at: string;
}

interface CourseOption {
  id: string;
  title: string;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive" | "expired">("all");

  // Subtabs State
  const [activeMainTab, setActiveMainTab] = useState<"coupons" | "payment">("coupons");
  const [paymentInfo, setPaymentInfo] = useState({
    bankName: "MBBank (Ngân Hàng Quân Đội)",
    accountNumber: "0987654321",
    accountHolder: "NGUYEN VAN AN",
    qrImageUrl: "https://api.vietqr.io/image/970422-0987654321-compact.jpg?amount=0&addInfo=HOCLAMONLINE",
    transferSyntax: "HVCH [MaDonHang] [SoDienThoai]",
    instructions: "Quý học viên chuyển khoản theo đúng mã đơn hàng để hệ thống tự động kích hoạt khóa học trong vòng 1-3 phút.",
  });
  const [paymentSavedAlert, setPaymentSavedAlert] = useState(false);
  const qrInputRef = useRef<HTMLInputElement>(null);

  const handleQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setPaymentInfo((prev) => ({ ...prev, qrImageUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSavePaymentInfo = (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentSavedAlert(true);
    setTimeout(() => setPaymentSavedAlert(false), 3000);
  };

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

  // Form Fields
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "free">("percentage");
  const [discountPercent, setDiscountPercent] = useState<number>(10);
  const [scopeType, setScopeType] = useState<"all" | "specific_courses">("all");
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [maxUses, setMaxUses] = useState<string>("");
  const [maxUsesPerUser, setMaxUsesPerUser] = useState<number>(1);
  const [isActive, setIsActive] = useState(true);

  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Load Data
  const loadCouponsAndCourses = async () => {
    setLoading(true);
    try {
      const [resCoupons, resCourses] = await Promise.all([
        fetch("/api/admin/coupons"),
        fetch("/api/admin/courses"),
      ]);

      if (resCoupons.ok) {
        const data = await resCoupons.json();
        setCoupons(data.coupons || []);
      }
      if (resCourses.ok) {
        const data = await resCourses.json();
        setCourses(
          (data.courses || []).map((c: any) => ({
            id: c.id,
            title: c.title,
          }))
        );
      }
    } catch {
      console.warn("Lỗi tải dữ liệu admin coupons.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCouponsAndCourses();
  }, []);

  const openCreateModal = () => {
    setEditingCoupon(null);
    setCode("");
    setName("");
    setDiscountType("percentage");
    setDiscountPercent(10);
    setScopeType("all");
    setSelectedCourseIds([]);
    setStartDate("");
    setEndDate("");
    setMaxUses("");
    setMaxUsesPerUser(1);
    setIsActive(true);
    setFormError("");
    setFormSuccess("");
    setIsModalOpen(true);
  };

  const openEditModal = (c: Coupon) => {
    setEditingCoupon(c);
    setCode(c.code);
    setName(c.name || "");
    setDiscountType(c.discount_type);
    setDiscountPercent(c.discount_percent || 0);
    setScopeType(c.scope_type);
    setSelectedCourseIds(c.applicable_course_ids || []);
    setStartDate(c.start_date ? new Date(c.start_date).toISOString().slice(0, 16) : "");
    setEndDate(c.end_date ? new Date(c.end_date).toISOString().slice(0, 16) : "");
    setMaxUses(c.max_uses ? String(c.max_uses) : "");
    setMaxUsesPerUser(c.max_uses_per_user || 1);
    setIsActive(c.is_active);
    setFormError("");
    setFormSuccess("");
    setIsModalOpen(true);
  };

  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!code.trim()) {
      setFormError("Vui lòng nhập mã ưu đãi.");
      return;
    }

    if (discountType === "percentage" && (discountPercent <= 0 || discountPercent > 100)) {
      setFormError("Phần trăm giảm giá phải nằm trong khoảng từ 1% đến 100%.");
      return;
    }

    if (scopeType === "specific_courses" && selectedCourseIds.length === 0) {
      setFormError("Vui lòng chọn ít nhất một khóa học áp dụng.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        id: editingCoupon?.id,
        code: code.trim().toUpperCase(),
        name: name.trim() || null,
        discount_type: discountType,
        discount_percent: discountType === "free" ? 100 : Number(discountPercent),
        scope_type: scopeType,
        applicable_course_ids: selectedCourseIds,
        start_date: startDate ? new Date(startDate).toISOString() : null,
        end_date: endDate ? new Date(endDate).toISOString() : null,
        max_uses: maxUses ? Number(maxUses) : null,
        max_uses_per_user: Number(maxUsesPerUser) || 1,
        is_active: isActive,
      };

      const method = editingCoupon ? "PUT" : "POST";
      const res = await fetch("/api/admin/coupons", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Không thể lưu mã ưu đãi.");
      }

      setFormSuccess(editingCoupon ? "Đã cập nhật mã ưu đãi thành công!" : "Đã tạo mã ưu đãi mới thành công!");
      await loadCouponsAndCourses();
      setTimeout(() => setIsModalOpen(false), 1200);
    } catch (err: any) {
      setFormError(err.message || "Lỗi lưu mã ưu đãi.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (c: Coupon) => {
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: c.id, is_active: !c.is_active }),
      });
      if (res.ok) {
        await loadCouponsAndCourses();
      }
    } catch {
      // Ignore error
    }
  };

  const [couponToDelete, setCouponToDelete] = useState<Coupon | null>(null);
  const [isDeletingCoupon, setIsDeletingCoupon] = useState(false);

  const handleDeleteCoupon = (c: Coupon) => {
    setCouponToDelete(c);
  };

  const confirmDeleteCoupon = async () => {
    if (!couponToDelete) return;
    setIsDeletingCoupon(true);
    try {
      const res = await fetch(`/api/admin/coupons?id=${couponToDelete.id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setCouponToDelete(null);
        await loadCouponsAndCourses();
      } else {
        alert(data.error || "Lỗi xóa mã ưu đãi.");
      }
    } catch {
      alert("Lỗi kết nối máy chủ xóa mã.");
    } finally {
      setIsDeletingCoupon(false);
    }
  };

  // Filtered List
  const filteredCoupons = coupons.filter((c) => {
    const matchesSearch =
      c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.name && c.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const now = new Date();
    const isExpired = c.end_date ? new Date(c.end_date) < now : false;

    if (!matchesSearch) return false;
    if (filterStatus === "active") return c.is_active && !isExpired;
    if (filterStatus === "inactive") return !c.is_active;
    if (filterStatus === "expired") return isExpired;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* HEADER BANNER */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#D9E8F8] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-[#1261FF] uppercase tracking-wider bg-[#EAF5FF] px-3 py-1 rounded-full border border-[#D9E8F8]">
            Tài Chính & Khuyến Mãi
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10234A] flex items-center gap-3 mt-1">
            <Tag className="w-8 h-8 text-[#1261FF]" />
            Quản Lý Mã Ưu Đãi / Coupon ({coupons.length})
          </h1>
          <p className="text-[#526987] text-xs mt-1">
            Tạo mã giảm giá theo phần trăm hoặc miễn phí 100%, giới hạn lượt dùng và phạm vi áp dụng.
          </p>
        </div>

        <Button
          onClick={openCreateModal}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-2xl px-5 py-2.5 text-xs flex items-center gap-2 cursor-pointer shadow-md shadow-emerald-600/20 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tạo mã ưu đãi mới</span>
        </Button>
      </div>

      {/* 2 SUBTABS SWITCH */}
      <div className="flex items-center gap-3 border-b border-[#D9E8F8] pb-1">
        <button
          onClick={() => setActiveMainTab("coupons")}
          className={`flex items-center gap-2 px-5 py-3 font-extrabold text-xs rounded-2xl transition-all cursor-pointer ${
            activeMainTab === "coupons"
              ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20"
              : "bg-white text-slate-600 hover:text-[#10234A] border border-slate-200"
          }`}
        >
          <Tag className="w-4 h-4" />
          <span>Quản Lý Mã Ưu Đãi ({coupons.length})</span>
        </button>
        <button
          onClick={() => setActiveMainTab("payment")}
          className={`flex items-center gap-2 px-5 py-3 font-extrabold text-xs rounded-2xl transition-all cursor-pointer ${
            activeMainTab === "payment"
              ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20"
              : "bg-white text-slate-600 hover:text-[#10234A] border border-slate-200"
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Thông Tin Thanh Toán &amp; VietQR</span>
        </button>
      </div>

      {activeMainTab === "coupons" ? (
        <>
          {/* CONTROLS BAR */}
              <div className="bg-white rounded-2xl border border-[#D9E8F8] p-4 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="Tìm theo mã hoặc tên..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
                  <button
                    onClick={() => setFilterStatus("all")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                      filterStatus === "all" ? "bg-[#1261FF] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    Tất cả ({coupons.length})
                  </button>
                  <button
                    onClick={() => setFilterStatus("active")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                      filterStatus === "active" ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    }`}
                  >
                    Đang chạy
                  </button>
                  <button
                    onClick={() => setFilterStatus("inactive")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                      filterStatus === "inactive" ? "bg-slate-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    Đã tắt
                  </button>
                  <button
                    onClick={() => setFilterStatus("expired")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                      filterStatus === "expired" ? "bg-amber-600 text-white" : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                    }`}
                  >
                    Hết hạn
                  </button>
                </div>
              </div>

              {/* TABLE */}
              <div className="bg-white rounded-3xl border border-[#D9E8F8] overflow-hidden shadow-xs">
                {loading ? (
                  <div className="p-12 text-center text-slate-400 space-y-3">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#1261FF]" />
                    <p className="text-xs">Đang tải danh sách mã ưu đãi...</p>
                  </div>
                ) : filteredCoupons.length === 0 ? (
                  <div className="p-12 text-center text-slate-500 space-y-2">
                    <Tag className="w-10 h-10 text-slate-300 mx-auto" />
                    <p className="font-bold text-sm">Chưa có mã ưu đãi nào phù hợp</p>
                    <p className="text-xs text-slate-400">Bấm nút "Tạo mã ưu đãi mới" để bắt đầu phát hành mã cho học viên.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left text-slate-700">
                      <thead className="bg-[#F5FAFF] text-[#10234A] font-extrabold border-b border-[#D9E8F8] uppercase tracking-wider text-[11px]">
                        <tr>
                          <th className="px-5 py-4">Mã ưu đãi</th>
                          <th className="px-4 py-4">Loại &amp; Mức giảm</th>
                          <th className="px-4 py-4">Phạm vi</th>
                          <th className="px-4 py-4">Thời gian áp dụng</th>
                          <th className="px-4 py-4 text-center">Lượt dùng</th>
                          <th className="px-4 py-4 text-center">Trạng thái</th>
                          <th className="px-5 py-4 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredCoupons.map((c) => {
                          const now = new Date();
                          const isExpired = c.end_date ? new Date(c.end_date) < now : false;

                          return (
                            <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                              <td className="px-5 py-4">
                                <div className="space-y-0.5">
                                  <span className="font-extrabold text-slate-900 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200 font-mono text-xs inline-block">
                                    {c.code}
                                  </span>
                                  {c.name && <p className="text-[11px] text-slate-500">{c.name}</p>}
                                </div>
                              </td>

                              <td className="px-4 py-4">
                                {c.discount_type === "free" ? (
                                  <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-flex items-center gap-1">
                                    <Gift className="w-3.5 h-3.5" />
                                    <span>Miễn phí 100%</span>
                                  </span>
                                ) : (
                                  <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 inline-flex items-center gap-1">
                                    <Percent className="w-3.5 h-3.5" />
                                    <span>Giảm {c.discount_percent}%</span>
                                  </span>
                                )}
                              </td>

                              <td className="px-4 py-4 font-medium text-slate-600">
                                {c.scope_type === "all" ? (
                                  <span className="text-slate-800 font-semibold">Tất cả khóa học</span>
                                ) : (
                                  <span>{c.applicable_course_ids?.length || 0} khóa học được chọn</span>
                                )}
                              </td>

                              <td className="px-4 py-4 text-slate-500 text-[11px]">
                                <div>
                                  {c.start_date ? new Date(c.start_date).toLocaleDateString("vi-VN") : "Từ trước"}
                                  {" - "}
                                  {c.end_date ? new Date(c.end_date).toLocaleDateString("vi-VN") : "Không thời hạn"}
                                </div>
                              </td>

                              <td className="px-4 py-4 text-center">
                                <span className="font-bold text-slate-900">
                                  {c.used_count} / {c.max_uses ?? "∞"}
                                </span>
                              </td>

                              <td className="px-4 py-4 text-center">
                                {isExpired ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold bg-amber-50 text-amber-700 border border-amber-200 text-[11px]">
                                    <Clock className="w-3 h-3" /> Hết hạn
                                  </span>
                                ) : c.is_active ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px]">
                                    <CheckCircle2 className="w-3 h-3" /> Đang chạy
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold bg-slate-100 text-slate-600 border border-slate-200 text-[11px]">
                                    <XCircle className="w-3 h-3" /> Đã tắt
                                  </span>
                                )}
                              </td>

                              <td className="px-5 py-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => handleToggleActive(c)}
                                    className={`px-2.5 py-1 rounded-lg font-bold text-[11px] cursor-pointer ${
                                      c.is_active
                                        ? "bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200"
                                        : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                                    }`}
                                  >
                                    {c.is_active ? "Tắt" : "Bật"}
                                  </button>

                                  <button
                                    onClick={() => openEditModal(c)}
                                    className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                                    title="Chỉnh sửa"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>

                                  <button
                                    onClick={() => handleDeleteCoupon(c)}
                                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                    title="Xóa mã"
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
                )}
              </div>
        </>
      ) : (
        /* TAB 2: THÔNG TIN THANH TOÁN VIETQR */
        <div className="bg-white rounded-3xl border border-[#D9E8F8] p-6 sm:p-8 shadow-xs">
          <div className="max-w-4xl space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-xl font-extrabold text-[#10234A] flex items-center gap-2">
                <QrCode className="w-6 h-6 text-[#1261FF]" />
                Cấu Hình Thanh Toán Chuyển Khoản &amp; VietQR
              </h2>
              <p className="text-xs text-[#526987] mt-1">
                Thông tin này sẽ hiển thị trực tiếp tại trang thanh toán (Checkout) và popup quét mã QR cho học viên.
              </p>
            </div>

            {paymentSavedAlert && (
              <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200 flex items-center gap-2 animate-in fade-in duration-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Đã lưu thông tin cấu hình thanh toán &amp; mã QR VietQR thành công!</span>
              </div>
            )}

            <form onSubmit={handleSavePaymentInfo} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Form Fields */}
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Tên ngân hàng thụ hưởng <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={paymentInfo.bankName}
                    onChange={(e) => setPaymentInfo({ ...paymentInfo, bankName: e.target.value })}
                    placeholder="Ví dụ: MBBank (Ngân Hàng Quân Đội)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#1261FF]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      Số tài khoản ngân hàng <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={paymentInfo.accountNumber}
                      onChange={(e) => setPaymentInfo({ ...paymentInfo, accountNumber: e.target.value })}
                      placeholder="0987654321"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#1261FF]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      Tên chủ tài khoản (In hoa) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={paymentInfo.accountHolder}
                      onChange={(e) => setPaymentInfo({ ...paymentInfo, accountHolder: e.target.value.toUpperCase() })}
                      placeholder="NGUYEN VAN AN"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#1261FF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Cú pháp chuyển khoản mẫu
                  </label>
                  <input
                    type="text"
                    value={paymentInfo.transferSyntax}
                    onChange={(e) => setPaymentInfo({ ...paymentInfo, transferSyntax: e.target.value })}
                    placeholder="HVCH [MaDonHang] [SoDienThoai]"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#1261FF]"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Hệ thống sẽ thay thế [MaDonHang] bằng mã thực tế khi học viên tạo đơn.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Hướng dẫn thanh toán cho học viên
                  </label>
                  <textarea
                    rows={3}
                    value={paymentInfo.instructions}
                    onChange={(e) => setPaymentInfo({ ...paymentInfo, instructions: e.target.value })}
                    placeholder="Nhập ghi chú hoặc thời gian chờ kích hoạt..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#1261FF]"
                  />
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    className="bg-[#1261FF] hover:bg-blue-700 text-white font-extrabold rounded-2xl px-6 py-2.5 text-xs flex items-center gap-2 cursor-pointer shadow-md shadow-blue-500/20"
                  >
                    <Save className="w-4 h-4" />
                    <span>Lưu Cấu Hình Thanh Toán</span>
                  </Button>
                </div>
              </div>

              {/* VietQR Preview & Upload */}
              <div className="lg:col-span-5 flex flex-col items-center justify-center p-6 bg-[#F5FAFF] rounded-3xl border border-[#D9E8F8] space-y-4 text-center">
                <span className="text-xs font-extrabold text-[#1261FF] uppercase tracking-wider">
                  Xem Trước Mã VietQR
                </span>

                <div className="w-56 h-56 bg-white p-3 rounded-2xl border-2 border-dashed border-blue-200 shadow-sm flex items-center justify-center overflow-hidden">
                  {paymentInfo.qrImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={paymentInfo.qrImageUrl}
                      alt="VietQR Preview"
                      className="w-full h-full object-contain rounded-xl"
                    />
                  ) : (
                    <div className="text-slate-400 space-y-1">
                      <QrCode className="w-12 h-12 mx-auto text-slate-300" />
                      <p className="text-xs">Chưa có mã QR</p>
                    </div>
                  )}
                </div>

                <div className="w-full space-y-2">
                  <input
                    type="file"
                    ref={qrInputRef}
                    accept="image/*"
                    onChange={handleQrUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => qrInputRef.current?.click()}
                    className="w-full py-2.5 px-4 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 text-blue-600 font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-2xs"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Tải ảnh mã QR từ máy tính</span>
                  </button>
                  <p className="text-[10px] text-[#526987]">Hỗ trợ ảnh PNG, JPG hoặc SVG. Khuyến nghị ảnh vuông 500x500px.</p>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

        {/* CREATE / EDIT MODAL */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 overflow-y-auto">
            <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-[#D9E8F8] overflow-hidden my-6">
              
              <div className="flex items-center justify-between p-5 bg-[#F5FAFF] border-b border-[#D9E8F8]">
                <div className="flex items-center gap-2 text-[#1261FF] font-extrabold text-base">
                  <Tag className="w-5 h-5" />
                  <span>{editingCoupon ? "Chỉnh sửa mã ưu đãi" : "Tạo mã ưu đãi mới"}</span>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveCoupon} className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Mã ưu đãi (viết hoa) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="GVCN20"
                      value={code}
                      onChange={(e) => setCode(e.target.value.toUpperCase())}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold focus:outline-none focus:border-[#1261FF]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Tên / Ghi chú nội bộ</label>
                    <input
                      type="text"
                      placeholder="Mã khai giảng tháng 9"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#1261FF]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Loại ưu đãi</label>
                    <select
                      value={discountType}
                      onChange={(e) => setDiscountType(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#1261FF] bg-white font-medium"
                    >
                      <option value="percentage">Giảm theo phần trăm (%)</option>
                      <option value="free">Miễn phí 100% (0đ)</option>
                    </select>
                  </div>

                  {discountType === "percentage" && (
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Phần trăm giảm (1% - 100%) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        value={discountPercent}
                        onChange={(e) => setDiscountPercent(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-blue-600 focus:outline-none focus:border-[#1261FF]"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">Phạm vi áp dụng</label>
                  <select
                    value={scopeType}
                    onChange={(e) => setScopeType(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#1261FF] bg-white font-medium"
                  >
                    <option value="all">Áp dụng cho tất cả khóa học</option>
                    <option value="specific_courses">Chỉ áp dụng cho các khóa học được chọn</option>
                  </select>
                </div>

                {scopeType === "specific_courses" && (
                  <div className="space-y-1.5 p-3 bg-slate-50 rounded-xl border border-slate-200 max-h-40 overflow-y-auto text-xs">
                    <span className="font-bold text-slate-700 block mb-1">Chọn khóa học áp dụng:</span>
                    {courses.map((course) => {
                      const isChecked = selectedCourseIds.includes(course.id);
                      return (
                        <label key={course.id} className="flex items-center gap-2 cursor-pointer hover:bg-white p-1 rounded">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedCourseIds([...selectedCourseIds, course.id]);
                              } else {
                                setSelectedCourseIds(selectedCourseIds.filter((id) => id !== course.id));
                              }
                            }}
                            className="rounded text-blue-600"
                          />
                          <span className="font-medium text-slate-800">{course.title}</span>
                        </label>
                      );
                    })}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Ngày bắt đầu (tuỳ chọn)</label>
                    <input
                      type="datetime-local"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#1261FF]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Ngày hết hạn (tuỳ chọn)</label>
                    <input
                      type="datetime-local"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#1261FF]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Tổng lượt dùng tối đa (để trống = không giới hạn)</label>
                    <input
                      type="number"
                      placeholder="100"
                      value={maxUses}
                      onChange={(e) => setMaxUses(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#1261FF]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Giới hạn lượt dùng/mỗi tài khoản</label>
                    <input
                      type="number"
                      min="1"
                      value={maxUsesPerUser}
                      onChange={(e) => setMaxUsesPerUser(Number(e.target.value))}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#1261FF]"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="isActiveToggle"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded cursor-pointer"
                  />
                  <label htmlFor="isActiveToggle" className="text-xs font-bold text-slate-800 cursor-pointer">
                    Kích hoạt mã ngay sau khi tạo
                  </label>
                </div>

                {formError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {formSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{formSuccess}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsModalOpen(false)}
                    className="text-xs font-bold rounded-xl px-4 py-2 text-slate-600 border-slate-300"
                  >
                    Hủy
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSaving}
                    className="bg-[#1261FF] hover:bg-[#0747C9] text-white font-bold rounded-xl px-6 py-2 text-xs flex items-center gap-2 shadow-md cursor-pointer"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang lưu...</span>
                      </>
                    ) : (
                      <span>{editingCoupon ? "Lưu thay đổi" : "Tạo mã mới"}</span>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

      {/* CONFIRM DELETE MODAL */}
      <ConfirmDeleteModal
        isOpen={!!couponToDelete}
        onClose={() => setCouponToDelete(null)}
        onConfirm={confirmDeleteCoupon}
        isDeleting={isDeletingCoupon}
        title="Xác nhận xóa mã ưu đãi"
        itemName={couponToDelete?.code || "Mã ưu đãi"}
        itemType="Mã giảm giá"
        description="Bạn có chắc chắn muốn xóa mã ưu đãi này? Nếu mã này đã có lượt sử dụng trong các đơn hàng trước, hệ thống sẽ tự động chuyển sang chế độ Vô hiệu hóa (ngừng áp dụng) để đảm bảo lịch sử đối soát và tính toàn vẹn dữ liệu kế toán."
        cascadeItems={[
          "Mã ưu đãi và các cấu hình giảm giá tương ứng",
          "Lịch sử mã đang chờ áp dụng trong giỏ hàng hiện tại",
          "Bảo toàn chứng từ đơn hàng cũ đã dùng mã (không gây lỗi mồ côi)",
        ]}
      />
    </div>
  );
}
