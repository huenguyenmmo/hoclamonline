"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Bell,
  Sparkles,
  Menu,
  BookOpen,
  ShoppingBag,
  FileText,
  Users,
  Settings,
  X,
  ExternalLink,
  GraduationCap,
  Newspaper,
  CheckCircle2,
} from "lucide-react";

interface AdminHeaderProps {
  onToggleSidebar?: () => void;
}

const ADMIN_SEARCH_INDEX = [
  { title: "Bảng điều khiển Admin", href: "/admin", category: "Tổng quan", icon: BookOpen },
  { title: "Kho học liệu số", href: "/admin/hoc-lieu", category: "Học liệu", icon: FileText },
  { title: "Bóc tách SGK AI (Nhập sách)", href: "/admin/hoc-lieu/nhap-lieu", category: "Học liệu AI", icon: Sparkles },
  { title: "Kiểm duyệt kiến thức SGK", href: "/admin/hoc-lieu/kiem-duyet", category: "Học liệu AI", icon: Sparkles },
  { title: "Ma trận đề (4 kỹ năng)", href: "/admin/hoc-lieu/ma-tran-de", category: "Khảo thí", icon: Sparkles },
  { title: "Kho đề ôn tập & duyệt", href: "/admin/hoc-lieu/kho-de", category: "Khảo thí", icon: Sparkles },
  { title: "Chấm thi & Đánh giá", href: "/admin/hoc-lieu/cham-bai", category: "Khảo thí", icon: Sparkles },
  { title: "Báo cáo & Phân tích khảo thí", href: "/admin/hoc-lieu/bao-cao", category: "Khảo thí", icon: Sparkles },
  { title: "Ngân hàng câu hỏi", href: "/admin/ngan-hang-cau-hoi", category: "Khảo thí", icon: Sparkles },
  { title: "Luyện tập thông minh", href: "/hoc-lieu/luyen-tap", category: "Luyện tập", icon: Sparkles },
  { title: "Quản lý Khóa học", href: "/admin/khoa-hoc", category: "Khóa học", icon: BookOpen },
  { title: "Đội ngũ Giảng viên", href: "/admin/giang-vien", category: "Khóa học", icon: GraduationCap },
  { title: "Trợ lý AI giảng dạy", href: "/admin/tro-ly-ai", category: "AI Tools", icon: Sparkles },
  { title: "Quản lý Đơn hàng & Doanh thu", href: "/admin/don-hang", category: "Tài chính", icon: ShoppingBag },
  { title: "Mã giảm giá (Coupon)", href: "/admin/coupons", category: "Tài chính", icon: ShoppingBag },
  { title: "Quản lý Bài đăng & Blog", href: "/admin/blog", category: "Tin tức", icon: Newspaper },
  { title: "Role Studio & Phân quyền hệ thống", href: "/admin/phan-quyen", category: "Hệ thống", icon: Users },
  { title: "Danh sách thành viên", href: "/admin/users", category: "Hệ thống", icon: Users },
  { title: "Cài đặt Banner, Header & Footer", href: "/admin/cai-dat", category: "Hệ thống", icon: Settings },
  { title: "Bật / Tắt tính năng website", href: "/admin/cai-dat", category: "Hệ thống", icon: Settings },
];

export function AdminHeader({ onToggleSidebar }: AdminHeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const notifContainerRef = useRef<HTMLDivElement>(null);

  // Close popup when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
      if (notifContainerRef.current && !notifContainerRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchResults = searchQuery.trim()
    ? ADMIN_SEARCH_INDEX.filter((item) =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <header className="h-16 bg-white border-b border-[#D9E8F8] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20 shadow-2xs">
      {/* Left: Mobile Toggle & Global Search Bar */}
      <div className="flex items-center gap-3 flex-1 max-w-2xl">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
            title="Mở menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div ref={searchContainerRef} className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm kiếm nhanh trang quản trị, tính năng, đơn hàng..."
            value={searchQuery}
            onFocus={() => setIsSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsSearchOpen(true);
            }}
            className="w-full text-xs font-medium pl-10 pr-8 py-2 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:border-[#1261FF] transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Quick Search Dropdown */}
          {isSearchOpen && searchQuery.trim() && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-50 animate-in fade-in max-h-80 overflow-y-auto">
              <div className="p-2 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3">
                Kết quả tìm kiếm ({searchResults.length})
              </div>
              {searchResults.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500">
                  Không tìm thấy tính năng nào phù hợp với &quot;{searchQuery}&quot;
                </div>
              ) : (
                <div className="divide-y divide-slate-50 p-1">
                  {searchResults.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href + item.title}
                        href={item.href}
                        onClick={() => {
                          setIsSearchOpen(false);
                          setSearchQuery("");
                        }}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition-colors group"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600 group-hover:scale-105 transition-transform">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-800">{item.title}</p>
                            <p className="text-[10px] text-slate-400">{item.category}</p>
                          </div>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600 transition-colors" />
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Notifications */}
      <div ref={notifContainerRef} className="relative flex items-center gap-2.5">
        <button
          onClick={() => setIsNotifOpen((prev) => !prev)}
          className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors relative cursor-pointer"
          title="Thông báo hệ thống"
        >
          <Bell className="w-4 h-4" />
          <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-1.5 right-1.5" />
        </button>

        {/* Notifications Popup */}
        {isNotifOpen && (
          <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-50 animate-in fade-in">
            <div className="p-3 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Thông báo hệ thống</span>
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                Mới
              </span>
            </div>
            <div className="p-2 divide-y divide-slate-50 max-h-64 overflow-y-auto text-xs">
              <div className="p-2.5 hover:bg-slate-50 rounded-xl transition-colors space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-600 font-bold text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Hệ thống thanh toán QR Auto</span>
                </div>
                <p className="text-slate-600 text-[11px] leading-snug">
                  Cổng thanh toán SePay / PayOS hoạt động ổn định 24/7.
                </p>
                <p className="text-[10px] text-slate-400">Vừa xong</p>
              </div>

              <div className="p-2.5 hover:bg-slate-50 rounded-xl transition-colors space-y-1">
                <div className="flex items-center gap-1.5 text-blue-600 font-bold text-[11px]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Bóc Tách SGK</span>
                </div>
                <p className="text-slate-600 text-[11px] leading-snug">
                  Bộ giải mã giáo án 5512 và trích xuất ma trận câu hỏi đã sẵn sàng.
                </p>
                <p className="text-[10px] text-slate-400">10 phút trước</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
