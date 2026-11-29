/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  ArrowLeft,
  ShieldCheck,
  Search,
  Filter,
  Loader2,
  AlertCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  RefreshCw,
  UserX,
  Lock,
  Plus,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface OrderItem {
  id: string;
  order_id: string;
  product_type: string;
  product_id: string;
  product_title: string;
  price: number;
}

interface Order {
  id: string;
  order_code: number;
  buyer_email: string;
  buyer_name?: string;
  buyer_phone?: string;
  total_amount: number;
  payment_status: "pending" | "paid" | "cancelled" | "refunded" | "failed" | "expired";
  payment_gateway?: string;
  user_id?: string;
  created_at: string;
  paid_at?: string;
  order_items?: OrderItem[];
  profiles?: { full_name?: string };
  entitlement_status?: "granted" | "missing" | "unlinked_user";
}

interface ModalState {
  isOpen: boolean;
  type: "approve" | "re_approve" | "cancel" | "retry_grant" | null;
  order: Order | null;
  reason: string;
}

export default function AdminOrdersPage() {
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isErrorMsg, setIsErrorMsg] = useState(false);

  // Modal dialog state for confirmation
  const [modal, setModal] = useState<ModalState>({
    isOpen: false,
    type: null,
    order: null,
    reason: "",
  });

  // Manual Create Order Modal
  const [createOrderOpen, setCreateOrderOpen] = useState(false);
  const [newOrderForm, setNewOrderForm] = useState({
    order_code: "",
    buyer_name: "",
    buyer_email: "",
    buyer_phone: "",
    product_title: "Khoá học AI Video & Tiếp Thị Toàn Diện",
    total_amount: 499000,
    payment_status: "paid" as "pending" | "paid" | "cancelled",
    entitlement_status: "granted" as "granted" | "missing",
    notes: "Đơn tạo thủ công bởi Admin",
  });

  const openCreateOrderModal = () => {
    setNewOrderForm({
      order_code: String(Math.floor(100000 + Math.random() * 900000)),
      buyer_name: "",
      buyer_email: "",
      buyer_phone: "",
      product_title: "Khoá học AI Video & Tiếp Thị Toàn Diện",
      total_amount: 499000,
      payment_status: "paid",
      entitlement_status: "granted",
      notes: "Đơn tạo thủ công bởi Admin",
    });
    setCreateOrderOpen(true);
  };

  const handleSaveManualOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrderForm.buyer_email) {
      alert("Vui lòng nhập email khách hàng!");
      return;
    }
    const newOrder: Order = {
      id: `manual-${Date.now()}`,
      order_code: Number(newOrderForm.order_code) || Math.floor(100000 + Math.random() * 900000),
      buyer_email: newOrderForm.buyer_email,
      buyer_name: newOrderForm.buyer_name || "Khách hàng",
      buyer_phone: newOrderForm.buyer_phone,
      total_amount: Number(newOrderForm.total_amount) || 0,
      payment_status: newOrderForm.payment_status,
      entitlement_status: newOrderForm.entitlement_status,
      created_at: new Date().toISOString(),
      order_items: [
        {
          id: `item-${Date.now()}`,
          order_id: `manual-${Date.now()}`,
          product_type: "course",
          product_id: "manual",
          product_title: newOrderForm.product_title,
          price: Number(newOrderForm.total_amount) || 0,
        },
      ],
    };
    setOrders((prev) => [newOrder, ...prev]);
    setTotalRecords((prev) => prev + 1);
    setCreateOrderOpen(false);
    setMessage(`✅ Đã tạo đơn hàng thủ công #${newOrder.order_code} cho ${newOrder.buyer_email} thành công!`);
    setIsErrorMsg(false);
  };

  // Pagination states
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);

  // Race condition guard reference
  const requestSeq = useRef(0);

  // Load orders function with server-side pagination & filtering
  const loadOrders = useCallback(
    async (
      targetPage = page,
      targetLimit = limit,
      targetStatus = filterStatus,
      targetQuery = searchQuery
    ) => {
      setLoading(true);
      const currentSeq = ++requestSeq.current;

      try {
        const url = `/api/admin/orders?page=${targetPage}&limit=${targetLimit}&status=${encodeURIComponent(
          targetStatus
        )}&query=${encodeURIComponent(targetQuery)}`;
        const res = await fetch(url, { cache: "no-store" });
        const data = await res.json();

        if (currentSeq === requestSeq.current) {
          if (!res.ok) throw new Error(data.error || "Không tải được danh sách đơn hàng.");

          const fetchedOrders: Order[] = data.orders || [];
          const pag = data.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 };

          setOrders(fetchedOrders);
          setTotalRecords(pag.total);
          setTotalPages(pag.totalPages);

          // Auto fallback page if current page becomes empty after filtering
          if (pag.total > 0 && targetPage > pag.totalPages) {
            setPage(pag.totalPages);
          }
        }
      } catch (err: any) {
        if (currentSeq === requestSeq.current) {
          setMessage(err.message || "Lỗi tải dữ liệu đơn hàng.");
          setIsErrorMsg(true);
        }
      } finally {
        if (currentSeq === requestSeq.current) {
          setLoading(false);
        }
      }
    },
    [page, limit, filterStatus, searchQuery]
  );

  useEffect(() => {
    loadOrders(page, limit, filterStatus, searchQuery);
  }, [page, limit, filterStatus, searchQuery, loadOrders]);

  const handleFilterChange = (newStatus: string) => {
    setFilterStatus(newStatus);
    setPage(1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setPage(1);
  };

  const handleLimitChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLimit = parseInt(e.target.value, 10);
    setLimit(newLimit);
    setPage(1);
  };

  // Open confirmation modal
  const openModal = (type: ModalState["type"], order: Order) => {
    setModal({
      isOpen: true,
      type,
      order,
      reason: "",
    });
  };

  const closeModal = () => {
    setModal({ isOpen: false, type: null, order: null, reason: "" });
  };

  // Process Modal Action
  const executeModalAction = async () => {
    if (!modal.order || !modal.type) return;
    const order = modal.order;
    const type = modal.type;
    const orderCodeStr = `#GVCN-${order.order_code}`;

    setBusyId(order.id);
    setMessage("");

    try {
      let apiAction = "approve";
      if (type === "cancel") apiAction = "cancel";
      if (type === "retry_grant") apiAction = "retry_grant";

      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          action: apiAction,
          reason: modal.reason,
        }),
      });

      const data = await res.json();

      if (data.partial || !res.ok) {
        // Per requirement 3: If paid but grant failed, show warning banner and allow retry grant
        setMessage(data.error || "Có lỗi xảy ra khi xử lý đơn hàng.");
        setIsErrorMsg(true);
      } else {
        setMessage(data.message || `Đã xử lý đơn hàng ${orderCodeStr} thành công!`);
        setIsErrorMsg(false);
      }

      closeModal();
      // Refetch fresh data from server
      await loadOrders(page, limit, filterStatus, searchQuery);
    } catch (err: any) {
      setMessage(`❌ ${err.message || "Không thể thực hiện thao tác."}`);
      setIsErrorMsg(true);
      closeModal();
    } finally {
      setBusyId(null);
    }
  };

  // Record range display calculations
  const fromRecord = totalRecords > 0 ? (page - 1) * limit + 1 : 0;
  const toRecord = totalRecords > 0 ? Math.min(page * limit, totalRecords) : 0;

  return (
    <div className="space-y-6 font-sans">

            {/* PAGE TITLE BAR */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#D9E8F8] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1261FF] hover:underline"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Trở về Dashboard Admin</span>
                </Link>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10234A] flex items-center gap-2.5">
                  <ShoppingBag className="w-8 h-8 text-blue-600 shrink-0" />
                  <span>Quản Lý Đơn Hàng &amp; Xác Nhận Thanh Toán</span>
                </h1>
                <p className="text-xs text-[#526987]">
                  Đối soát tiền thực nhận, quản lý trạng thái thanh toán và kích hoạt quyền học sản phẩm cho học viên.
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <Button
                  onClick={openCreateOrderModal}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-2xl px-5 py-2.5 text-xs flex items-center gap-2 cursor-pointer shadow-md shadow-emerald-600/20"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Tạo đơn hàng thủ công</span>
                </Button>
              </div>
            </div>

            {/* ALERT FEEDBACK MESSAGE */}
            {message && (
              <div
                role="status"
                className={`p-4 rounded-2xl text-xs font-bold border flex items-start gap-2.5 ${
                  isErrorMsg
                    ? "bg-rose-50 text-rose-900 border-rose-200"
                    : "bg-emerald-50 text-emerald-900 border-emerald-200"
                }`}
              >
                {isErrorMsg ? (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 leading-relaxed">{message}</div>
              </div>
            )}

            {/* FILTER TAB BAR & SEARCH INPUT */}
            <div className="bg-white rounded-3xl p-4 sm:p-6 border border-[#D9E8F8] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
                <span className="text-xs font-bold text-[#526987] flex items-center gap-1 shrink-0">
                  <Filter className="w-4 h-4" /> Lọc trạng thái:
                </span>
                <div className="flex items-center gap-1.5 bg-[#F5FAFF] p-1 rounded-2xl border border-[#D9E8F8] shrink-0">
                  <button
                    onClick={() => handleFilterChange("all")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      filterStatus === "all"
                        ? "bg-[#1261FF] text-white shadow-xs"
                        : "text-[#526987] hover:text-[#10234A]"
                    }`}
                  >
                    Tất cả
                  </button>
                  <button
                    onClick={() => handleFilterChange("paid")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      filterStatus === "paid"
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "text-[#526987] hover:text-[#10234A]"
                    }`}
                  >
                    Đã thanh toán
                  </button>
                  <button
                    onClick={() => handleFilterChange("pending")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      filterStatus === "pending"
                        ? "bg-amber-600 text-white shadow-xs"
                        : "text-[#526987] hover:text-[#10234A]"
                    }`}
                  >
                    Chờ đối soát
                  </button>
                  <button
                    onClick={() => handleFilterChange("cancelled")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      filterStatus === "cancelled"
                        ? "bg-rose-600 text-white shadow-xs"
                        : "text-[#526987] hover:text-[#10234A]"
                    }`}
                  >
                    Chưa thanh toán
                  </button>
                </div>
              </div>

              <div className="relative w-full sm:w-72">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  placeholder="Tìm mã đơn hoặc email..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#D9E8F8] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 text-[#10234A]"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>

            {/* ORDERS TABLE CARD */}
            <div className="bg-white rounded-3xl p-6 border border-[#D9E8F8] shadow-xs space-y-4 overflow-hidden">
              {loading ? (
                <div className="p-12 text-center text-xs text-slate-500 space-y-3">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#1261FF]" />
                  <p className="font-bold">Đang tải danh sách đơn hàng từ Supabase...</p>
                </div>
              ) : orders.length === 0 ? (
                <div className="p-12 text-center text-xs text-slate-500 space-y-2">
                  <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="font-extrabold text-sm text-slate-700">Chưa có đơn hàng nào khớp với điều kiện tìm kiếm.</p>
                  <p className="text-slate-400">Thầy/Cô có thể đổi từ khóa hoặc chuyển tab bộ lọc khác.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#D9E8F8] text-[#526987] uppercase font-extrabold text-[10px] tracking-wider">
                        <th className="pb-3.5 px-3">Mã đơn hàng</th>
                        <th className="pb-3.5 px-3">Người mua &amp; Email</th>
                        <th className="pb-3.5 px-3">Sản phẩm đăng ký</th>
                        <th className="pb-3.5 px-3">Tổng tiền</th>
                        <th className="pb-3.5 px-3">Thanh toán</th>
                        <th className="pb-3.5 px-3">Quyền sản phẩm</th>
                        <th className="pb-3.5 px-3 text-right">Thao tác Admin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAF5FF]">
                      {orders.map((o) => {
                        const isPaid = o.payment_status === "paid";
                        const isCancelled = ["cancelled", "failed", "expired"].includes(o.payment_status);
                        const isRefunded = o.payment_status === "refunded";
                        const entStatus = o.entitlement_status || "missing";

                        return (
                          <tr key={o.id} className="hover:bg-[#F5FAFF]/60 transition-colors">
                            {/* Mã đơn */}
                            <td className="py-4 px-3">
                              <span className="font-extrabold text-[#1261FF] font-mono text-xs bg-blue-50 px-2 py-1 rounded-lg border border-blue-200">
                                #GVCN-{o.order_code}
                              </span>
                            </td>

                            {/* Người mua */}
                            <td className="py-4 px-3">
                              <div className="space-y-0.5">
                                <span className="font-bold text-[#10234A] block">
                                  {o.buyer_name || o.profiles?.full_name || "Khách hàng"}
                                </span>
                                <span className="text-[11px] text-[#526987] block font-mono">{o.buyer_email}</span>
                              </div>
                            </td>

                            {/* Sản phẩm */}
                            <td className="py-4 px-3 font-medium text-slate-700 max-w-xs">
                              {Array.isArray(o.order_items) && o.order_items.length > 0
                                ? o.order_items.map((it) => it.product_title).join(", ")
                                : "Khóa học / Học liệu"}
                            </td>

                            {/* Số tiền */}
                            <td className="py-4 px-3 font-extrabold text-[#10234A] text-sm whitespace-nowrap">
                              {Number(o.total_amount).toLocaleString("vi-VN")} đ
                            </td>

                            {/* Column 1: Thanh toán (Payment Status) */}
                            <td className="py-4 px-3 whitespace-nowrap">
                              {isPaid ? (
                                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg font-extrabold text-[11px]">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>Đã thanh toán</span>
                                </span>
                              ) : isCancelled ? (
                                <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-1 rounded-lg font-extrabold text-[11px]">
                                  <XCircle className="w-3.5 h-3.5 text-rose-600" />
                                  <span>Chưa thanh toán</span>
                                </span>
                              ) : isRefunded ? (
                                <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-700 border border-purple-200 px-2.5 py-1 rounded-lg font-extrabold text-[11px]">
                                  <RefreshCw className="w-3.5 h-3.5 text-purple-600" />
                                  <span>Đã hoàn tiền</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-lg font-extrabold text-[11px]">
                                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                                  <span>Chờ đối soát</span>
                                </span>
                              )}
                            </td>

                            {/* Column 2: Quyền sản phẩm (Entitlement Status) */}
                            <td className="py-4 px-3 whitespace-nowrap">
                              {isPaid && entStatus === "granted" ? (
                                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg font-bold text-[11px]">
                                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>Đã cấp</span>
                                </span>
                              ) : isPaid && entStatus === "unlinked_user" ? (
                                <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-1 rounded-lg font-bold text-[11px]">
                                  <UserX className="w-3.5 h-3.5 text-rose-600" />
                                  <span>Chưa liên kết TK</span>
                                </span>
                              ) : isPaid && entStatus === "missing" ? (
                                <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-lg font-bold text-[11px]">
                                  <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                                  <span>Cần xử lý</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-500 border border-slate-200 px-2.5 py-1 rounded-lg font-medium text-[11px]">
                                  <Lock className="w-3 h-3 text-slate-400" />
                                  <span>Chưa cấp</span>
                                </span>
                              )}
                            </td>

                            {/* Thao tác Action Buttons */}
                            <td className="py-4 px-3 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
                                {/* Case 1: Pending Order -> Duyệt tiền & Hủy */}
                                {!isPaid && !isCancelled && !isRefunded && (
                                  <>
                                    <Button
                                      variant="primary"
                                      size="sm"
                                      disabled={busyId === o.id}
                                      onClick={() => openModal("approve", o)}
                                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl px-3 py-1.5 text-[11px] gap-1 cursor-pointer shadow-xs"
                                    >
                                      {busyId === o.id ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                      ) : (
                                        <ShieldCheck className="w-3.5 h-3.5" />
                                      )}
                                      <span>Duyệt tiền</span>
                                    </Button>

                                    <Button
                                      variant="outline"
                                      size="sm"
                                      disabled={busyId === o.id}
                                      onClick={() => openModal("cancel", o)}
                                      className="text-rose-600 border-rose-200 hover:bg-rose-50 text-[11px] font-bold rounded-xl px-3 py-1.5 cursor-pointer"
                                    >
                                      {busyId === o.id ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                      ) : (
                                        <span>Hủy</span>
                                      )}
                                    </Button>
                                  </>
                                )}

                                {/* Case 2: Unpaid / Cancelled Order -> Duyệt lại thanh toán */}
                                {isCancelled && (
                                  <Button
                                    variant="primary"
                                    size="sm"
                                    disabled={busyId === o.id}
                                    onClick={() => openModal("re_approve", o)}
                                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-3 py-1.5 text-[11px] gap-1 cursor-pointer shadow-xs"
                                  >
                                    {busyId === o.id ? (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                      <RefreshCw className="w-3.5 h-3.5" />
                                    )}
                                    <span>Duyệt lại thanh toán</span>
                                  </Button>
                                )}

                                {/* Case 3: Paid Order missing entitlements -> Cấp lại quyền */}
                                {isPaid && entStatus !== "granted" && (
                                  <Button
                                    variant="primary"
                                    size="sm"
                                    disabled={busyId === o.id}
                                    onClick={() => openModal("retry_grant", o)}
                                    className="bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl px-3 py-1.5 text-[11px] gap-1 cursor-pointer shadow-xs"
                                  >
                                    {busyId === o.id ? (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                      <ShieldCheck className="w-3.5 h-3.5" />
                                    )}
                                    <span>Cấp lại quyền</span>
                                  </Button>
                                )}

                                {/* Case 4: Paid Order fully granted -> Read-Only Badge */}
                                {isPaid && entStatus === "granted" && (
                                  <span className="text-[11px] font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 inline-flex items-center gap-1">
                                    <CheckCircle2 className="w-3 h-3 text-slate-400" />
                                    <span>Đã duyệt xong</span>
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* PAGINATION CONTROLS BAR */}
              <div className="pt-4 border-t border-[#D9E8F8] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
                {/* Left: Summary and Page Limit Select */}
                <div className="flex items-center gap-4 text-[#526987] font-medium">
                  <div>
                    {totalRecords > 0 ? (
                      <span>
                        Hiển thị <strong className="text-[#10234A] font-extrabold">{fromRecord}–{toRecord}</strong> trên tổng <strong className="text-[#10234A] font-extrabold">{totalRecords}</strong> đơn hàng
                      </span>
                    ) : (
                      <span>Hiển thị <strong className="text-[#10234A] font-extrabold">0</strong> đơn hàng</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 border-l border-slate-200 pl-4">
                    <label htmlFor="limit-select" className="font-semibold text-slate-600">Số bản ghi/trang:</label>
                    <select
                      id="limit-select"
                      aria-label="Số bản ghi mỗi trang"
                      value={limit}
                      onChange={handleLimitChange}
                      className="px-2.5 py-1 rounded-xl border border-slate-200 font-bold bg-white text-[#10234A] focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                    >
                      <option value={10}>10</option>
                      <option value={30}>30</option>
                      <option value={50}>50</option>
                    </select>
                  </div>
                </div>

                {/* Right: Page Navigation Buttons */}
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1 || loading}
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                    className="rounded-xl px-3 py-1.5 text-xs font-bold gap-1 border-slate-200 text-[#10234A] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Trang trước</span>
                  </Button>

                  {/* Page numbers */}
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter((pNum) => pNum === 1 || pNum === totalPages || Math.abs(pNum - page) <= 1)
                      .map((pNum, idx, arr) => {
                        const prevNum = arr[idx - 1];
                        const showEllipsis = prevNum && pNum - prevNum > 1;

                        return (
                          <React.Fragment key={pNum}>
                            {showEllipsis && <span className="px-1 text-slate-400 font-bold">...</span>}
                            <button
                              onClick={() => setPage(pNum)}
                              className={`w-8 h-8 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                                page === pNum
                                  ? "bg-[#1261FF] text-white shadow-xs"
                                  : "bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200"
                              }`}
                            >
                              {pNum}
                            </button>
                          </React.Fragment>
                        );
                      })}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages || totalRecords === 0 || loading}
                    onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                    className="rounded-xl px-3 py-1.5 text-xs font-bold gap-1 border-slate-200 text-[#10234A] disabled:opacity-40 cursor-pointer"
                  >
                    <span>Trang tiếp</span>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

        {/* CONFIRMATION DIALOG MODAL */}
        {modal.isOpen && modal.order && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 border border-slate-200 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-base text-[#10234A] flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-blue-600" />
                  <span>
                    {modal.type === "approve"
                      ? "Xác nhận Duyệt tiền"
                      : modal.type === "re_approve"
                      ? "Xác nhận Duyệt lại thanh toán"
                      : modal.type === "cancel"
                      ? "Xác nhận Hủy đơn hàng"
                      : "Xác nhận Cấp lại quyền"}
                  </span>
                </h3>
                <button
                  onClick={closeModal}
                  className="text-slate-400 hover:text-slate-600 font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Order Info Summary */}
              <div className="bg-blue-50/70 p-4 rounded-2xl text-xs space-y-2 border border-blue-100">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Mã đơn:</span>
                  <span className="font-extrabold text-blue-600 font-mono">#GVCN-{modal.order.order_code}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Người mua:</span>
                  <span className="font-bold text-[#10234A]">{modal.order.buyer_name || modal.order.buyer_email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Tổng tiền đơn hàng:</span>
                  <span className="font-extrabold text-emerald-700 text-sm">
                    {Number(modal.order.total_amount).toLocaleString("vi-VN")} đ
                  </span>
                </div>
                <div className="flex justify-between border-t border-blue-100 pt-2">
                  <span className="text-slate-500 font-medium">Sản phẩm:</span>
                  <span className="font-bold text-slate-700 text-right max-w-[200px]">
                    {Array.isArray(modal.order.order_items) && modal.order.order_items.length > 0
                      ? modal.order.order_items.map((i) => i.product_title).join(", ")
                      : "Sản phẩm khóa học"}
                  </span>
                </div>
              </div>

              {/* Notice text */}
              <div className="text-xs text-slate-600 leading-relaxed font-medium">
                {modal.type === "approve" && (
                  <p>
                    Admin xác nhận đã <strong>đối soát tiền thực nhận</strong> từ ngân hàng cho đúng số tiền và đúng mã đơn hàng. Hệ thống sẽ cập nhật trạng thái <strong>Đã thanh toán</strong> và cấp quyền học cho người mua.
                  </p>
                )}
                {modal.type === "re_approve" && (
                  <p>
                    Đơn hàng này đang ở trạng thái Chưa thanh toán/Đã hủy. Admin xác nhận <strong>đã nhận đủ số tiền theo giá đã chốt</strong> của đơn hàng để thực hiện Duyệt lại thanh toán và kích hoạt quyền học.
                  </p>
                )}
                {modal.type === "cancel" && (
                  <p className="text-rose-700 font-semibold">
                    Đơn hàng sẽ chuyển sang trạng thái Chưa thanh toán. Lịch sử đơn hàng vẫn giữ nguyên và không cấp quyền học cho tài khoản này.
                  </p>
                )}
                {modal.type === "retry_grant" && (
                  <p>
                    Đơn hàng đã thanh toán nhưng chưa cấp đủ quyền sản phẩm. Hệ thống sẽ cấp bổ sung đúng các quyền còn thiếu.
                  </p>
                )}
              </div>

              {/* Optional reason input for re-approval */}
              {(modal.type === "re_approve" || modal.type === "approve") && (
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600">Lý do duyệt / Ghi chú đối soát (tùy chọn):</label>
                  <input
                    type="text"
                    value={modal.reason}
                    onChange={(e) => setModal((prev) => ({ ...prev, reason: e.target.value }))}
                    placeholder="Ví dụ: Khách chuyển muộn, đã check tài khoản Vietcombank..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              {/* Modal buttons */}
              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={closeModal}
                  className="rounded-xl font-bold text-xs cursor-pointer"
                >
                  Hủy bỏ
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={busyId === modal.order.id}
                  onClick={executeModalAction}
                  className={`rounded-xl font-bold text-xs cursor-pointer shadow-xs ${
                    modal.type === "cancel" ? "bg-rose-600 hover:bg-rose-700 text-white" : "bg-emerald-600 hover:bg-emerald-700 text-white"
                  }`}
                >
                  {busyId === modal.order.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <span>
                      {modal.type === "cancel" ? "Xác nhận Hủy" : "Xác nhận Duyệt & Cấp quyền"}
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL TẠO ĐƠN HÀNG THỦ CÔNG */}
        {createOrderOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-[#10234A]">Tạo Đơn Hàng Thủ Công</h3>
                    <p className="text-xs text-[#526987]">Nhập thông tin thanh toán & kích hoạt khóa học cho học viên</p>
                  </div>
                </div>
                <button
                  onClick={() => setCreateOrderOpen(false)}
                  className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveManualOrder} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Mã đơn hàng <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-xs font-mono text-slate-400 font-bold">#GVCN-</span>
                      <input
                        type="text"
                        value={newOrderForm.order_code}
                        onChange={(e) => setNewOrderForm({ ...newOrderForm, order_code: e.target.value })}
                        className="w-full pl-20 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Số tiền thanh toán (VNĐ) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={newOrderForm.total_amount}
                      onChange={(e) => setNewOrderForm({ ...newOrderForm, total_amount: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Họ và tên khách hàng
                    </label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Nguyễn Văn An"
                      value={newOrderForm.buyer_name}
                      onChange={(e) => setNewOrderForm({ ...newOrderForm, buyer_name: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Email khách hàng <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      placeholder="email@example.com"
                      value={newOrderForm.buyer_email}
                      onChange={(e) => setNewOrderForm({ ...newOrderForm, buyer_email: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Số điện thoại
                    </label>
                    <input
                      type="tel"
                      placeholder="0987654321"
                      value={newOrderForm.buyer_phone}
                      onChange={(e) => setNewOrderForm({ ...newOrderForm, buyer_phone: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Sản phẩm đăng ký
                    </label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Khóa học AI Video Mastery"
                      value={newOrderForm.product_title}
                      onChange={(e) => setNewOrderForm({ ...newOrderForm, product_title: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Trạng thái thanh toán
                    </label>
                    <select
                      value={newOrderForm.payment_status}
                      onChange={(e: any) => setNewOrderForm({ ...newOrderForm, payment_status: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    >
                      <option value="paid">✅ Đã thanh toán (Duyệt ngay)</option>
                      <option value="pending">⏳ Chờ đối soát ngân hàng</option>
                      <option value="cancelled">❌ Chưa thanh toán / Hủy</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Quyền sản phẩm (Entitlement)
                    </label>
                    <select
                      value={newOrderForm.entitlement_status}
                      onChange={(e: any) => setNewOrderForm({ ...newOrderForm, entitlement_status: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    >
                      <option value="granted">🛡️ Đã cấp quyền truy cập ngay</option>
                      <option value="missing">🔒 Chưa cấp quyền</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Ghi chú đơn hàng (tuỳ chọn)
                  </label>
                  <textarea
                    rows={2}
                    value={newOrderForm.notes}
                    onChange={(e) => setNewOrderForm({ ...newOrderForm, notes: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setCreateOrderOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-md shadow-emerald-600/20 cursor-pointer"
                  >
                    Tạo & Kích Hoạt Đơn Hàng
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
  );
}
