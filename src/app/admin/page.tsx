"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { useAuth } from "@/context/AuthContext";
import {
  BookOpen,
  ShoppingBag,
  DollarSign,
  Users,
  Plus,
  ArrowRight,
  CheckCircle2,
  Clock,
  ListFilter,
  Sparkles,
  ShieldCheck,
  Settings,
  RefreshCw,
  Loader2,
  Layers,
  FileCheck2,
  GraduationCap,
} from "lucide-react";

interface OrderItem {
  code: string;
  email: string;
  product: string;
  amount: string;
  status: "paid" | "pending" | "cancelled";
  date: string;
}

export default function AdminDashboardPage() {
  const { isSuperAdmin, isRootSuperAdmin, isTeacher, userRoles, hasPerm, roleDisplayName, user } = useAuth();

  // Xác định đặc quyền quản trị tổng thể (Root Super Admin hoặc RBAC super_admin)
  const isFullAdmin = isRootSuperAdmin || isSuperAdmin || userRoles.includes("super_admin");

  const [coursesCount, setCoursesCount] = useState<number>(4);
  const [ordersCount, setOrdersCount] = useState<number>(0);
  const [revenue, setRevenue] = useState<number>(0);
  const [usersCount, setUsersCount] = useState<number>(0);
  const [recentOrders, setRecentOrders] = useState<OrderItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);

      // 1. Fetch courses
      try {
        const { fetchCoursesFromSupabase } = await import("@/lib/supabase/db");
        const courses = await fetchCoursesFromSupabase();
        if (courses && courses.length > 0) {
          setCoursesCount(courses.length);
        }
      } catch {
        // Fallback default
      }

      // 2. Fetch users (khi là admin hoặc có quyền users.view)
      if (isFullAdmin || hasPerm("users.view")) {
        try {
          const userRes = await fetch("/api/admin/users");
          if (userRes.ok) {
            const userData = await userRes.json();
            if (userData.users && Array.isArray(userData.users)) {
              setUsersCount(userData.users.length);
            }
          }
        } catch {
          // Fallback default
        }
      }

      // 3. Fetch orders (khi là admin hoặc có quyền orders.view)
      if (isFullAdmin || hasPerm("orders.view")) {
        try {
          const orderRes = await fetch("/api/admin/orders?limit=10");
          if (orderRes.ok) {
            const orderData = await orderRes.json();
            if (orderData.orders && Array.isArray(orderData.orders)) {
              setOrdersCount(orderData.total || orderData.orders.length);

              // Compute total revenue from paid orders
              const totalRev = orderData.orders
                .filter((o: any) => o.payment_status === "paid")
                .reduce((sum: number, o: any) => sum + (Number(o.final_amount) || 0), 0);
              setRevenue(totalRev);

              // Format recent 5 orders
              const mappedOrders: OrderItem[] = orderData.orders.slice(0, 5).map((o: any) => {
                const productName =
                  o.order_items?.[0]?.product_title ||
                  o.product_title ||
                  "Khóa học / Học liệu số";
                const formattedDate = o.created_at
                  ? new Date(o.created_at).toLocaleDateString("vi-VN", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "Hôm nay";

                return {
                  code: `GVCN-${o.order_code || o.id.slice(0, 6)}`,
                  email: o.buyer_email || "khachhang@giaoviencongnghe.com",
                  product: productName,
                  amount: `${Number(o.final_amount || 0).toLocaleString("vi-VN")} đ`,
                  status: o.payment_status || "pending",
                  date: formattedDate,
                };
              });

              setRecentOrders(mappedOrders);
            }
          }
        } catch {
          // Fallback default
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [isSuperAdmin, isFullAdmin]);

  // Cấu hình các khối thống kê phù hợp theo vai trò (Role-based Dashboard Stats)
  const stats = isFullAdmin
    ? [
        {
          label: "Khóa học trực tuyến",
          value: coursesCount.toString(),
          icon: BookOpen,
          tone: "text-blue-600 bg-blue-50",
        },
        {
          label: "Đơn hàng phát sinh",
          value: ordersCount > 0 ? ordersCount.toString() : "0",
          icon: ShoppingBag,
          tone: "text-purple-600 bg-purple-50",
        },
        {
          label: "Doanh thu tạm tính",
          value: `${revenue.toLocaleString("vi-VN")} đ`,
          icon: DollarSign,
          tone: "text-emerald-600 bg-emerald-50",
        },
        {
          label: "Tổng số Người dùng",
          value: usersCount > 0 ? usersCount.toLocaleString("vi-VN") : "0",
          icon: Users,
          tone: "text-amber-600 bg-amber-50",
        },
      ]
    : [
        {
          label: "Học liệu & Khóa học",
          value: coursesCount.toString(),
          icon: BookOpen,
          tone: "text-blue-600 bg-blue-50",
        },
        {
          label: "Vai trò chuyên môn",
          value: roleDisplayName || "Giáo Viên",
          icon: GraduationCap,
          tone: "text-indigo-600 bg-indigo-50",
        },
        {
          label: "Khảo thí & Nhập liệu",
          value: "Sẵn sàng",
          icon: Sparkles,
          tone: "text-amber-600 bg-amber-50",
        },
        {
          label: "Hệ thống nghiệp vụ",
          value: "Bình thường",
          icon: CheckCircle2,
          tone: "text-emerald-600 bg-emerald-50",
        },
      ];

  return (
    <AdminLayout>
      {/* Header Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-[#D9E8F8] shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#1261FF] uppercase tracking-wider bg-[#EAF5FF] px-3 py-1 rounded-full border border-[#D9E8F8]">
              {isFullAdmin ? "Bảng Điều Khiển Admin" : "Bàn Làm Việc Giáo Viên"}
            </span>
            <span className="text-xs font-semibold text-slate-500">
              {roleDisplayName} ({user?.full_name || user?.email})
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10234A]">
            {isFullAdmin
              ? "Trung Tâm Quản Trị Website Giáo Viên Công Nghệ"
              : "Không Gian Làm Việc & Nghiệp Vụ Giáo Viên"}
          </h1>
          <p className="text-xs text-[#526987]">
            {isFullAdmin
              ? "Quản lý bài giảng, đơn hàng thanh toán QR auto, tin tức giáo dục, phân quyền và cài đặt website."
              : "Truy cập các công cụ bóc tách SGK AI, kiểm duyệt kiến thức, ngân hàng ma trận đề thi và chấm bài học sinh."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchDashboardData}
            className="p-2.5 rounded-2xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Làm mới dữ liệu"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>
          {(isSuperAdmin || hasPerm("content.create") || hasPerm("content.import_excel")) && (
            <Link
              href="/admin/hoc-lieu/nhap-lieu"
              className="bg-[#1261FF] hover:bg-blue-600 text-white font-extrabold rounded-2xl px-4 py-2.5 text-xs flex items-center gap-1.5 shadow-md shadow-blue-500/20 transition-all"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Bóc Tách SGK AI</span>
            </Link>
          )}
          {isSuperAdmin && (
            <Link
              href="/admin/khoa-hoc"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl px-4 py-2.5 text-xs flex items-center gap-1.5 shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Khóa Học</span>
            </Link>
          )}
        </div>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div key={idx} className="bg-white p-5 rounded-3xl border border-[#D9E8F8] shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#526987]">{s.label}</span>
                <div className={`p-2.5 rounded-2xl ${s.tone}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-[#10234A] tracking-tight truncate">{s.value}</p>
            </div>
          );
        })}
      </div>

      {/* QUICK SHORTCUTS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(isSuperAdmin || userRoles.includes("teacher_curriculum") || userRoles.includes("content_admin")) && (
          <Link
            href="/admin/hoc-lieu/nhap-lieu"
            className="p-5 rounded-3xl bg-white border border-[#D9E8F8] hover:border-blue-300 shadow-2xs transition-all flex items-center gap-3.5 group"
          >
            <div className="p-3 rounded-2xl bg-amber-50 text-amber-600 group-hover:scale-105 transition-transform">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-[#10234A]">Bóc Tách Sách Giáo Khoa AI</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Nhập SGK, SBT, Sách tham khảo để sinh đề</p>
            </div>
          </Link>
        )}

        {(isSuperAdmin || userRoles.includes("teacher_curriculum") || userRoles.includes("content_admin")) && (
          <Link
            href="/admin/hoc-lieu/kho-de"
            className="p-5 rounded-3xl bg-white border border-[#D9E8F8] hover:border-blue-300 shadow-2xs transition-all flex items-center gap-3.5 group"
          >
            <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600 group-hover:scale-105 transition-transform">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-[#10234A]">Kho Đề Ôn Tập &amp; Duyệt</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Quản lý ma trận đề và xuất bản đề thi</p>
            </div>
          </Link>
        )}

        {(isSuperAdmin || userRoles.includes("teacher_classroom")) && (
          <Link
            href="/admin/hoc-lieu/cham-bai"
            className="p-5 rounded-3xl bg-white border border-[#D9E8F8] hover:border-blue-300 shadow-2xs transition-all flex items-center gap-3.5 group"
          >
            <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600 group-hover:scale-105 transition-transform">
              <FileCheck2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-[#10234A]">Chấm Thi &amp; Đánh Giá</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Chấm tự luận và theo dõi bài làm học sinh</p>
            </div>
          </Link>
        )}

        {(isFullAdmin || hasPerm("roles.manage")) && (
          <Link
            href="/admin/phan-quyen"
            className="p-5 rounded-3xl bg-white border border-[#D9E8F8] hover:border-blue-300 shadow-2xs transition-all flex items-center gap-3.5 group"
          >
            <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600 group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-[#10234A]">Phân Quyền Hệ Thống</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Role Studio &amp; gán 7 vai trò chuẩn hóa</p>
            </div>
          </Link>
        )}

        {(isFullAdmin || hasPerm("system.settings")) && (
          <Link
            href="/admin/cai-dat"
            className="p-5 rounded-3xl bg-white border border-[#D9E8F8] hover:border-blue-300 shadow-2xs transition-all flex items-center gap-3.5 group"
          >
            <div className="p-3 rounded-2xl bg-blue-50 text-blue-600 group-hover:scale-105 transition-transform">
              <Settings className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-[#10234A]">Cài Đặt &amp; Bật/Tắt Tính Năng</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Quản lý banner, header/footer và tính năng</p>
            </div>
          </Link>
        )}
      </div>

      {/* RECENT ORDERS TABLE (Hiển thị cho Quản trị viên) */}
      {isFullAdmin && (
        <div className="bg-white rounded-3xl border border-[#D9E8F8] shadow-xs overflow-hidden">
          <div className="p-6 border-b border-[#D9E8F8] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ListFilter className="w-5 h-5 text-[#1261FF]" />
              <h2 className="font-extrabold text-[#10234A] text-lg">Đơn hàng mới nhất</h2>
            </div>
            <Link
              href="/admin/don-hang"
              className="text-xs font-bold text-[#1261FF] hover:underline flex items-center gap-1"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto p-4">
            {isLoading ? (
              <div className="py-12 text-center space-y-2">
                <Loader2 className="w-6 h-6 text-[#1261FF] animate-spin mx-auto" />
                <p className="text-xs font-bold text-slate-500">Đang tải đơn hàng mới nhất...</p>
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="py-12 text-center text-xs font-bold text-slate-400">
                Chưa có đơn hàng nào phát sinh trên hệ thống.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] text-[#526987] uppercase font-extrabold">
                  <tr>
                    <th className="py-3 px-3">Mã đơn</th>
                    <th className="py-3 px-3">Email học viên</th>
                    <th className="py-3 px-3">Sản phẩm</th>
                    <th className="py-3 px-3">Số tiền</th>
                    <th className="py-3 px-3">Trạng thái</th>
                    <th className="py-3 px-3">Thời gian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAF2FA]">
                  {recentOrders.map((o) => (
                    <tr key={o.code} className="hover:bg-[#F5FAFF]">
                      <td className="py-3.5 px-3 font-bold text-[#1261FF]">{o.code}</td>
                      <td className="py-3.5 px-3 font-medium text-[#10234A]">{o.email}</td>
                      <td className="py-3.5 px-3 font-semibold text-slate-700">{o.product}</td>
                      <td className="py-3.5 px-3 font-extrabold text-[#10234A]">{o.amount}</td>
                      <td className="py-3.5 px-3">
                        {o.status === "paid" ? (
                          <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full font-bold text-[10px]">
                            <CheckCircle2 className="w-3 h-3" /> Đã thanh toán
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full font-bold text-[10px]">
                            <Clock className="w-3 h-3" /> Chờ quét QR
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-[#526987] text-[11px] font-medium">{o.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
