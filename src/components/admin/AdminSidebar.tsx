"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CheckSquare,
  BookOpen,
  Sparkles,
  UserCheck,
  ShoppingBag,
  Tag,
  DollarSign,
  Newspaper,
  PlusCircle,
  ShieldCheck,
  Users,
  Settings,
  LogOut,
  Globe,
  ChevronDown,
  ChevronRight,
  Laptop,
  X,
  Plus,
  Volume2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface AdminSidebarProps {
  onClose?: () => void;
}

export function AdminSidebar({ onClose }: AdminSidebarProps = {}) {
  const pathname = usePathname();
  const { user, logout, isSuperAdmin, isRootSuperAdmin, userRoles, hasPerm, roleDisplayName } = useAuth();

  const isFullAdmin = isRootSuperAdmin || isSuperAdmin || userRoles.includes("super_admin");

  const canViewCoursesGroup =
    isFullAdmin ||
    userRoles.includes("content_admin") ||
    userRoles.includes("instructor") ||
    hasPerm("content.create");

  const canViewFinanceGroup =
    isFullAdmin ||
    hasPerm("orders.view") ||
    hasPerm("orders.manage");

  const canViewPostsGroup =
    isFullAdmin ||
    hasPerm("posts.create") ||
    hasPerm("posts.publish") ||
    userRoles.includes("editor");

  const canViewRbacGroup =
    isFullAdmin ||
    hasPerm("roles.manage") ||
    hasPerm("users.assign_roles") ||
    hasPerm("users.view");

  const canViewSettingsGroup =
    isFullAdmin ||
    hasPerm("system.settings");

  // Expandable sections state
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    tong_quan: true,
    khoa_hoc: true,
    tools: true,
    tai_chinh: true,
    bai_dang: true,
    phan_quyen: true,
    cai_dat: true,
  });

  const [isTodayTasksOpen, setIsTodayTasksOpen] = useState(false);
  const [tasks, setTasks] = useState([
    { id: "t1", title: "Duyệt đơn hàng chuyển khoản chờ xử lý", href: "/admin/don-hang?status=pending", done: false },
    { id: "t2", title: "Cập nhật link tải tool AI automation mới", href: "/admin/tro-ly-ai", done: false },
    { id: "t3", title: "Kiểm tra mã coupon giảm giá chiến dịch", href: "/admin/coupons", done: false },
  ]);

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isLinkActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  return (
    <aside className="w-72 bg-[#0F172A] text-slate-300 flex flex-col h-screen sticky top-0 shrink-0 border-r border-slate-800 select-none z-30">
      {/* 1. BRAND HEADER */}
      <div className="p-5 pb-4 border-b border-slate-800/80">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-amber-400 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 shrink-0">
              <Laptop className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-extrabold text-sm text-white tracking-tight leading-tight truncate">
                Học Làm Online
              </h1>
              <p className="text-[10px] font-bold text-blue-400 uppercase tracking-wider mt-0.5">
                Quản Trị E-Commerce & LMS
              </p>
            </div>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Đóng menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* PILL MODE SWITCH */}
        <div className="mt-4 p-1 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-1 text-[11px] font-bold">
          <Link
            href="/admin"
            onClick={onClose}
            className={`flex-1 py-1.5 rounded-lg transition-all text-center ${
              pathname.startsWith("/admin")
                ? "bg-[#1261FF] text-white shadow-xs"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Quản trị web
          </Link>
          <Link
            href="/"
            onClick={onClose}
            className={`flex-1 py-1.5 rounded-lg transition-all text-center ${
              !pathname.startsWith("/admin")
                ? "bg-[#1261FF] text-white shadow-xs"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Xem website
          </Link>
        </div>
      </div>

      {/* 2. SCROLLABLE NAVIGATION MENU */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6 text-xs scrollbar-thin scrollbar-thumb-slate-800">
        {/* GROUP 1: TỔNG QUAN */}
        <div className="space-y-1">
          <button
            onClick={() => toggleSection("tong_quan")}
            className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider hover:text-slate-200"
          >
            <span>Tổng Quan</span>
            {openSections.tong_quan ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>

          {openSections.tong_quan && (
            <div className="space-y-0.5 pt-1">
              <Link
                href="/admin"
                onClick={onClose}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold transition-all ${
                  isLinkActive("/admin")
                    ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20 font-bold"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                <span>Bảng điều khiển</span>
              </Link>

              <button
                type="button"
                onClick={() => setIsTodayTasksOpen(true)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-slate-400 hover:bg-slate-800/80 hover:text-slate-200 cursor-pointer font-medium text-left"
              >
                <div className="flex items-center gap-2.5">
                  <CheckSquare className="w-4 h-4 shrink-0" />
                  <span>Việc hôm nay</span>
                </div>
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-blue-500/20 text-blue-300">
                  {tasks.filter((t) => !t.done).length}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* GROUP 2: KHÓA HỌC ONLINE */}
        {canViewCoursesGroup && (
          <div className="space-y-1">
            <button
              onClick={() => toggleSection("khoa_hoc")}
              className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider hover:text-slate-200"
            >
              <span>Khóa Học Online</span>
              {openSections.khoa_hoc ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {openSections.khoa_hoc && (
              <div className="space-y-0.5 pt-1">
                <Link
                  href="/admin/khoa-hoc"
                  onClick={onClose}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold transition-all ${
                    pathname === "/admin/khoa-hoc"
                      ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20 font-bold"
                      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  }`}
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>Danh sách khóa học</span>
                </Link>

                <Link
                  href="/admin/khoa-hoc/tao-moi"
                  onClick={onClose}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold transition-all ${
                    pathname === "/admin/khoa-hoc/tao-moi"
                      ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20 font-bold"
                      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  }`}
                >
                  <PlusCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Tạo khóa học mới</span>
                </Link>

                <Link
                  href="/admin/giang-vien"
                  onClick={onClose}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold transition-all ${
                    isLinkActive("/admin/giang-vien")
                      ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20 font-bold"
                      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  }`}
                >
                  <UserCheck className="w-4 h-4 shrink-0" />
                  <span>Đội ngũ giảng viên</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* GROUP 3: TOOL & PHẦN MỀM */}
        <div className="space-y-1">
          <button
            onClick={() => toggleSection("tools")}
            className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider hover:text-slate-200"
          >
            <span>Tool & Phần Mềm</span>
            {openSections.tools ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>

          {openSections.tools && (
            <div className="space-y-0.5 pt-1">
              <Link
                href="/admin/tro-ly-ai"
                onClick={onClose}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold transition-all ${
                  isLinkActive("/admin/tro-ly-ai")
                    ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20 font-bold"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Kho Tool & Phần Mềm AI</span>
              </Link>

              <Link
                href="/admin/sound-effects"
                onClick={onClose}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold transition-all ${
                  isLinkActive("/admin/sound-effects")
                    ? "bg-[#F28A24] text-white shadow-md shadow-orange-500/20 font-bold"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                <Volume2 className="w-4 h-4 text-orange-400 shrink-0" />
                <span>Sound Effects Studio</span>
              </Link>

              <Link
                href="/admin/thiet-ke-web"
                onClick={onClose}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold transition-all ${
                  isLinkActive("/admin/thiet-ke-web")
                    ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20 font-bold"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                <Globe className="w-4 h-4 text-sky-400 shrink-0" />
                <span>Quản Lý Mẫu Thiết Kế Web</span>
              </Link>
            </div>
          )}
        </div>

        {/* GROUP 4: BÁN HÀNG & TÀI CHÍNH */}
        {canViewFinanceGroup && (
          <div className="space-y-1">
            <button
              onClick={() => toggleSection("tai_chinh")}
              className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider hover:text-slate-200"
            >
              <span>Bán Hàng & Đơn Hàng</span>
              {openSections.tai_chinh ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {openSections.tai_chinh && (
              <div className="space-y-0.5 pt-1">
                <Link
                  href="/admin/don-hang"
                  onClick={onClose}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl font-semibold transition-all ${
                    isLinkActive("/admin/don-hang")
                      ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20 font-bold"
                      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <ShoppingBag className="w-4 h-4 shrink-0" />
                    <span>Đơn hàng & Giao dịch</span>
                  </div>
                </Link>

                <Link
                  href="/admin/coupons"
                  onClick={onClose}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold transition-all ${
                    isLinkActive("/admin/coupons")
                      ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20 font-bold"
                      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  }`}
                >
                  <Tag className="w-4 h-4 shrink-0" />
                  <span>Mã giảm giá (Coupons)</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* GROUP 5: BÀI VIẾT & TIN TỨC */}
        {canViewPostsGroup && (
          <div className="space-y-1">
            <button
              onClick={() => toggleSection("bai_dang")}
              className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider hover:text-slate-200"
            >
              <span>Bài Viết & Blog</span>
              {openSections.bai_dang ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {openSections.bai_dang && (
              <div className="space-y-0.5 pt-1">
                <Link
                  href="/admin/blog"
                  onClick={onClose}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold transition-all ${
                    pathname === "/admin/blog"
                      ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20 font-bold"
                      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  }`}
                >
                  <Newspaper className="w-4 h-4 shrink-0" />
                  <span>Danh sách bài viết</span>
                </Link>

                <Link
                  href="/admin/blog/tao-moi"
                  onClick={onClose}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold transition-all ${
                    pathname === "/admin/blog/tao-moi"
                      ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20 font-bold"
                      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  }`}
                >
                  <PlusCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Tạo bài viết mới</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* GROUP 6: HỌC VIÊN & PHÂN QUYỀN */}
        {canViewRbacGroup && (
          <div className="space-y-1">
            <button
              onClick={() => toggleSection("phan_quyen")}
              className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider hover:text-slate-200"
            >
              <span>Học Viên & Phân Quyền</span>
              {openSections.phan_quyen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {openSections.phan_quyen && (
              <div className="space-y-0.5 pt-1">
                <Link
                  href="/admin/users"
                  onClick={onClose}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold transition-all ${
                    isLinkActive("/admin/users")
                      ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20 font-bold"
                      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  }`}
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span>Danh sách học viên</span>
                </Link>

                <Link
                  href="/admin/phan-quyen"
                  onClick={onClose}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold transition-all ${
                    isLinkActive("/admin/phan-quyen")
                      ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20 font-bold"
                      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Phân quyền vai trò (RBAC)</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* GROUP 7: CÀI ĐẶT HỆ THỐNG */}
        {canViewSettingsGroup && (
          <div className="space-y-1">
            <button
              onClick={() => toggleSection("cai_dat")}
              className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider hover:text-slate-200"
            >
              <span>Cài Đặt Hệ Thống</span>
              {openSections.cai_dat ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {openSections.cai_dat && (
              <div className="space-y-0.5 pt-1">
                <Link
                  href="/admin/cai-dat"
                  onClick={onClose}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold transition-all ${
                    isLinkActive("/admin/cai-dat")
                      ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20 font-bold"
                      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  }`}
                >
                  <Settings className="w-4 h-4 shrink-0" />
                  <span>Cấu hình & Cổng thanh toán</span>
                </Link>
              </div>
            )}
          </div>
        )}
      </nav>

      {/* 3. USER FOOTER */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-900/60 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-xs shrink-0">
            {user?.email?.charAt(0).toUpperCase() || "A"}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-xs text-white truncate">
              {(user as any)?.user_metadata?.full_name || (user as any)?.full_name || user?.email?.split("@")[0] || "Quản trị viên"}
            </p>
            <p className="text-[10px] text-slate-400 truncate">
              {roleDisplayName || "Super Admin"}
            </p>
          </div>
        </div>

        <button
          onClick={() => logout()}
          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
          title="Đăng xuất"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
