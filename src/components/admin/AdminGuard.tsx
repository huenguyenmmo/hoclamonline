"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ShieldAlert } from "lucide-react";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoggedIn, isAdmin, canAccessAdmin, isLoading } = useAuth();
  const router = useRouter();

  const hasAccess = isAdmin || canAccessAdmin;

  useEffect(() => {
    if (isLoading) return; // Đợi đồng bộ phiên Supabase hoàn tất trước khi quyết định điều hướng
    if (!isLoggedIn) {
      router.push("/dang-nhap?redirect=/admin");
    } else if (!hasAccess) {
      router.push("/");
    }
  }, [isLoading, isLoggedIn, hasAccess, router]);

  // Đang tải phiên đăng nhập: hiển thị loading mượt mà, áp dụng nguyên tắc fail-closed (không hiển thị giao diện đặc quyền tạm thời)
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

  // Không có quyền: ẩn nội dung hoàn toàn để useEffect điều hướng
  if (!isLoggedIn || !hasAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 text-center">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full border border-slate-200 shadow-xl space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Quyền Truy Cập Bị Hạn Chế
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Khu vực Quản trị &amp; Nghiệp vụ chỉ dành cho tài khoản đã được phân quyền quản lý ({user?.email || "Chưa đăng nhập"}).
            Đang chuyển hướng ra trang chủ website...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
