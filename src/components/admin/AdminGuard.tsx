"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { ShieldCheck, ArrowRight, Home, KeyRound, AlertTriangle, BookOpen } from "lucide-react";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoggedIn, isAdmin, canAccessAdmin, isLoading } = useAuth();

  // Kiểm tra tài khoản trong localStorage
  const [localUser, setLocalUser] = useState<any>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    try {
      const saved = localStorage.getItem("hoclamonline_user");
      if (saved) {
        setLocalUser(JSON.parse(saved));
      }
    } catch {}
  }, []);

  const activeUser = user || localUser;
  const userRole = (activeUser?.role || "").toLowerCase();

  // Kiểm tra quyền vào Admin CMS:
  // - admin (Quản trị hệ thống): Toàn quyền
  // - writer (Viết nội dung): Vào để viết bài blog
  // - approver (Phê duyệt nội dung): Vào để duyệt và publish bài
  // - member (Thành viên): BỊ CHẶN, không được vào trang quản trị
  const isAuthorizedRole = ["admin", "super_admin", "writer", "approver", "staff", "instructor"].includes(userRole);
  const isAdminEmail = Boolean(
    activeUser?.email &&
      ["huenguyenvideoai@gmail.com", "huenguyenmarketing9@gmail.com", "admin@hoclamonline.com"].includes(
        activeUser.email.trim().toLowerCase()
      )
  );

  const canEnter = isAdminEmail || isAuthorizedRole;

  // Đang tải phiên đăng nhập: hiển thị loading mượt mà
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0F172A] text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold text-slate-400">Đang xác thực quyền truy cập hệ thống...</p>
        </div>
      </div>
    );
  }

  // Nếu người dùng đã đăng nhập nhưng với vai trò Thành viên (member):
  if (isClient && activeUser && !canEnter && userRole === "member") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0A0317] p-4 text-center">
        <div className="bg-[#130E22] rounded-3xl p-8 max-w-lg w-full border border-rose-500/30 shadow-2xl space-y-6 text-white">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center shadow-lg">
            <AlertTriangle className="w-9 h-9" />
          </div>
          <div>
            <div className="inline-block px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-bold uppercase mb-2">
              Tài Khoản: Thành viên (member)
            </div>
            <h2 className="text-2xl font-black text-white">
              Không Đủ Quyền Truy Cập
            </h2>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              Tài khoản <strong>{activeUser.email}</strong> của bạn đang có vai trò là <strong>Thành viên (member)</strong>. Trang quản trị chỉ dành cho <strong>Quản trị hệ thống</strong>, <strong>Viết nội dung</strong> hoặc <strong>Phê duyệt nội dung</strong>.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <Link
              href="/#my-courses"
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:brightness-105 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
            >
              <BookOpen className="w-4 h-4" />
              <span>Vào Khóa Học &amp; Tài Nguyên Của Tôi</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/"
                className="py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 flex items-center justify-center gap-2 transition-colors"
              >
                <Home className="w-3.5 h-3.5 text-blue-400" />
                <span>Trang chủ</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.removeItem("hoclamonline_user");
                  } catch {}
                  window.location.href = "/";
                }}
                className="py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-rose-400 flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5 text-rose-400" />
                <span>Đổi tài khoản</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
