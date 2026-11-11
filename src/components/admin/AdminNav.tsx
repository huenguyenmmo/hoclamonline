"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  UserCheck,
  Sparkles,
  FileText,
  ShoppingBag,
  Tag,
  Newspaper,
  Globe,
} from "lucide-react";

export function AdminNav() {
  const pathname = usePathname();

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Khóa học", href: "/admin/khoa-hoc", icon: BookOpen },
    { label: "User & Học viên", href: "/admin/users", icon: Users },
    { label: "Giảng viên", href: "/admin/giang-vien", icon: UserCheck },
    { label: "Trợ lý AI", href: "/admin/tro-ly-ai", icon: Sparkles },
    { label: "Học liệu & Tài nguyên", href: "/admin/hoc-lieu", icon: FileText },
    { label: "Mã ưu đãi", href: "/admin/coupons", icon: Tag },
    { label: "Đơn hàng", href: "/admin/don-hang", icon: ShoppingBag },
    { label: "Bài viết / Blog", href: "/admin/blog", icon: Newspaper },
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#D9E8F8] p-2 shadow-2xs overflow-x-auto flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5 min-w-max">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20"
                  : "text-[#526987] hover:bg-[#F5FAFF] hover:text-[#10234A]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      <div className="shrink-0">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-all"
          title="Quay lại giao diện người dùng công khai"
        >
          <Globe className="w-4 h-4 text-emerald-600" />
          <span>Xem Website 🌐</span>
        </Link>
      </div>
    </div>
  );
}
