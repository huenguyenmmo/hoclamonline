/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/layout/Container";
import { useCart, CartItem } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { BANK_INFO, getVietQRUrl } from "@/lib/paymentConfig";
import {
  ShoppingCart,
  Trash2,
  CheckCircle2,
  ArrowLeft,
  Tag,
  Loader2,
  Copy,
  Check,
  AlertCircle,
  Download,
  Mail,
  Phone,
  User,
  UserCheck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";

export default function CartPage() {
  const { items, removeFromCart, clearCart, cartTotal } = useCart();
  const { user, isLoggedIn, refreshEntitlements } = useAuth();

  const [email, setEmail] = useState(() => user?.email || "");
  const [fullName, setFullName] = useState(() => user?.full_name || "");
  const [phone, setPhone] = useState(() => user?.phone_number || user?.phone || "");

  // Sync Auth profile details without overwriting active typing
  useEffect(() => {
    const userPhone = user?.phone_number || user?.phone || "";
    if (user?.email) setTimeout(() => setEmail(user.email), 0);
    if (user?.full_name) setTimeout(() => setFullName(user.full_name), 0);
    if (userPhone) setTimeout(() => setPhone(userPhone), 0);

    // Fail-safe: Fetch directly from Supabase profiles if logged in but phone is empty
    if (user?.id && !userPhone && !phone) {
      const activeUserId = user.id;
      let isSubscribed = true;
      async function fetchProfilePhone() {
        try {
          const supabase = createClient();
          const { data } = await (supabase.from("profiles" as any) as any)
            .select("phone_number, full_name")
            .eq("id", activeUserId)
            .maybeSingle();

          if (isSubscribed && data) {
            if (data.phone_number) setPhone(data.phone_number);
            if (data.full_name && !fullName) setFullName(data.full_name);
          }
        } catch {
          // Ignore fail-safe error
        }
      }
      fetchProfilePhone();

      return () => {
        isSubscribed = false;
      };
    }
  }, [user, email, fullName, phone]);

  // Coupon state
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponMessage, setCouponMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  // Delete Modal state
  const [itemToDelete, setItemToDelete] = useState<CartItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isCheckoutStep, setIsCheckoutStep] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [orderCode, setOrderCode] = useState<number | null>(null);
  const [serverTotal, setServerTotal] = useState<number>(0);
  const [qrUrl, setQrUrl] = useState<string>("");

  // Copy state trackers
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [copiedContent, setCopiedContent] = useState(false);

  // Status check & Polling state
  const [paymentStatus, setPaymentStatus] = useState<"pending" | "paid" | "mismatch">("pending");
  const [pollingStatusMsg, setPollingStatusMsg] = useState<string>("");
  const [isManualChecking, setIsManualChecking] = useState<boolean>(false);
  const isPollingRef = useRef<boolean>(false);
  const pollingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Calculate prices
  const finalTotal = Math.max(0, cartTotal - discountAmount);

  const formattedSubtotal = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(cartTotal);
  const formattedDiscount = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(discountAmount);
  const formattedFinalTotal = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(serverTotal || finalTotal);

  // Robust Polling Handler
  const checkPaymentStatus = useCallback(async (isManual: boolean = false) => {
    if (!isCheckoutStep || !orderCode || paymentStatus === "paid") return;
    if (isPollingRef.current && !isManual) return;

    if (isManual) setIsManualChecking(true);
    isPollingRef.current = true;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortCtrl = new AbortController();
    abortControllerRef.current = abortCtrl;

    try {
      const res = await fetch(`/api/checkout/check-status?orderCode=${orderCode}`, {
        cache: "no-store",
        signal: abortCtrl.signal,
      });

      if (res.status === 401) {
        setPollingStatusMsg("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.");
        return;
      }
      if (res.status === 404) {
        setPollingStatusMsg("Không tìm thấy đơn hàng thuộc tài khoản này.");
        return;
      }

      if (res.ok) {
        const data = await res.json();
        if (data.isPaid || data.status === "paid") {
          // 1. Dừng polling & clear timeout
          if (pollingTimeoutRef.current) clearTimeout(pollingTimeoutRef.current);
          isPollingRef.current = false;
          // 2. setPaymentStatus("paid")
          setPaymentStatus("paid");
          // 3. await refreshEntitlements()
          await refreshEntitlements();
          // 4. clearCart()
          clearCart();
          // 5. Chuyển sang màn hình success
          setIsSuccess(true);
          return;
        } else {
          setPollingStatusMsg(
            isManual
              ? "Hệ thống đang xử lý, vui lòng liên hệ số hotline: 0975949538 (Zalo) để được hỗ trợ."
              : "Đang chờ xác nhận chuyển khoản từ ngân hàng..."
          );
        }
      } else {
        setPollingStatusMsg(
          isManual
            ? "Hệ thống đang xử lý, vui lòng liên hệ số hotline: 0975949538 (Zalo) để được hỗ trợ."
            : "Đang chờ hệ thống đối soát..."
        );
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        setPollingStatusMsg(
          isManual
            ? "Hệ thống đang xử lý, vui lòng liên hệ số hotline: 0975949538 (Zalo) để được hỗ trợ."
            : "Đang chờ hệ thống đối soát..."
        );
      }
    } finally {
      isPollingRef.current = false;
      if (isManual) setIsManualChecking(false);
    }
  }, [isCheckoutStep, orderCode, paymentStatus, refreshEntitlements, clearCart]);

  // Polling loop effect: Immediate check upon QR appearance + interval check every 3.5s + visibilitychange
  useEffect(() => {
    if (!isCheckoutStep || !orderCode || paymentStatus === "paid") {
      if (pollingTimeoutRef.current) clearTimeout(pollingTimeoutRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
      return;
    }

    let isMounted = true;

    const scheduleNextPoll = () => {
      if (!isMounted) return;
      pollingTimeoutRef.current = setTimeout(async () => {
        if (!isMounted) return;
        await checkPaymentStatus(false);
        if (isMounted) {
          scheduleNextPoll();
        }
      }, 3500);
    };

    // A. Gọi check-status ngay lập tức khi QR vừa xuất hiện (sau microtask render)
    const initialTimer = setTimeout(() => {
      if (!isMounted) return;
      checkPaymentStatus(false).then(() => {
        if (isMounted) {
          scheduleNextPoll();
        }
      });
    }, 0);

    // F. Lắng nghe visibilitychange: Khi tab quay lại foreground, kiểm tra ngay
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && isMounted) {
        checkPaymentStatus(false);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // C. Cleanup: Clear timeout, abort request
    return () => {
      isMounted = false;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      clearTimeout(initialTimer);
      if (pollingTimeoutRef.current) clearTimeout(pollingTimeoutRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, [isCheckoutStep, orderCode, paymentStatus, checkPaymentStatus]);

  // Validate Coupon via Server API
  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponMessage(null);

    if (!couponInput.trim()) {
      setCouponMessage({ text: "Vui lòng nhập mã ưu đãi.", isError: true });
      return;
    }

    setIsValidatingCoupon(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponInput.trim(),
          items: items.map((it) => ({ product_type: it.type, product_id: it.id, price: it.price })),
          userId: user?.id || null,
        }),
      });

      const data = await res.json();
      if (data.valid) {
        setAppliedCoupon(data.coupon);
        setDiscountAmount(data.discountAmount || 0);
        setCouponMessage({ text: data.message, isError: false });
      } else {
        setCouponMessage({ text: data.message || "Mã ưu đãi không hợp lệ.", isError: true });
      }
    } catch {
      setCouponMessage({ text: "Không thể kết nối máy chủ kiểm tra mã.", isError: true });
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setDiscountAmount(0);
    setCouponInput("");
    setCouponMessage(null);
  };

  const handleConfirmDeleteItem = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      await removeFromCart(itemToDelete.id);
      setItemToDelete(null);
    } catch (e) {
      console.warn("Lỗi xóa khóa học khỏi giỏ:", e);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleProceedToQR = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setErrorMsg("");
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();

    if (!cleanEmail) {
      setErrorMsg("Vui lòng nhập địa chỉ email nhận tài khoản.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg("Định dạng email không hợp lệ (ví dụ: thayco@truonghoc.edu.vn).");
      return;
    }
    if (!cleanPhone) {
      setErrorMsg("Vui lòng nhập số điện thoại liên hệ.");
      return;
    }
    if (!/^(0[3|5|7|8|9])[0-9]{8}$/.test(cleanPhone)) {
      setErrorMsg("Số điện thoại không hợp lệ (cần 10 chữ số bắt đầu bằng 03, 05, 07, 08, 09).");
      return;
    }

    setIsProcessing(true);

    try {
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerEmail: cleanEmail,
          buyerName: fullName.trim() || user?.full_name || "Giáo viên",
          buyerPhone: cleanPhone,
          couponCode: appliedCoupon?.code || null,
          items: items.map((it) => ({
            product_type: it.type,
            product_id: it.id,
            product_title: it.title,
          })),
          paymentGateway: "bank_transfer",
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Không thể tạo đơn hàng.");
      }

      setOrderCode(data.orderCode);
      setServerTotal(data.totalAmount || 0);

      // 0đ Free Order
      if (data.isFree || data.totalAmount === 0) {
        await refreshEntitlements();
        clearCart();
        setPaymentStatus("paid");
        setIsSuccess(true);
        return;
      }

      setQrUrl(data.qrUrl || getVietQRUrl(data.totalAmount, `GVCN ${data.orderCode}`));
      setPaymentStatus("pending");
      setIsCheckoutStep(true);
      window.scrollTo({ top: 100, behavior: "smooth" });
    } catch (err: any) {
      setErrorMsg(err.message || "Lỗi khởi tạo đơn hàng.");
    } finally {
      setIsProcessing(false);
    }
  };

  const copyToClipboard = (text: string, type: "account" | "amount" | "content") => {
    navigator.clipboard.writeText(text);
    if (type === "account") { setCopiedAccount(true); setTimeout(() => setCopiedAccount(false), 2000); }
    if (type === "amount") { setCopiedAmount(true); setTimeout(() => setCopiedAmount(false), 2000); }
    if (type === "content") { setCopiedContent(true); setTimeout(() => setCopiedContent(false), 2000); }
  };

  const handleDownloadQR = async () => {
    if (!qrUrl) return;
    try {
      const response = await fetch(qrUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `VietQR_GVCN_${orderCode || "DonHang"}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      window.open(qrUrl, "_blank");
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case "course":
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-[#1261FF] border border-blue-200">Khóa học</span>;
      case "resource":
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Học liệu</span>;
      case "ai_tool":
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200">Công cụ AI</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">Sản phẩm</span>;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />

      {/* BREADCRUMB BANNER */}
      <div className="bg-gradient-to-r from-[#0B3C91] via-[#1261FF] to-[#0747C9] text-white py-8 border-b">
        <Container>
          <h1 className="text-2xl md:text-3xl font-extrabold flex items-center gap-3">
            <ShoppingCart className="w-8 h-8 text-blue-300" />
            Giỏ Hàng &amp; Thanh Toán Tự Động
          </h1>
        </Container>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="py-10 flex-1">
        <Container>
          {!isLoggedIn || !user ? (
            /* REQUIREMENT 1: UNAUTHENTICATED USER LOCK */
            <div className="max-w-md mx-auto bg-white rounded-3xl border border-slate-200 p-8 md:p-10 text-center space-y-5 shadow-sm my-8">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-50 flex items-center justify-center text-[#1261FF]">
                <UserCheck className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-extrabold text-[#10234A]">Yêu cầu đăng nhập</h2>
                <p className="text-slate-600 text-xs font-medium leading-relaxed max-w-sm mx-auto">
                  Thầy/Cô vui lòng đăng nhập để xem giỏ hàng và tiếp tục thanh toán.
                </p>
              </div>
              <div className="pt-2">
                <Link href="/dang-nhap?redirect=/gio-hang">
                  <Button className="w-full sm:w-auto bg-[#1261FF] hover:bg-[#0747C9] text-white font-extrabold rounded-xl px-8 py-3 text-xs uppercase cursor-pointer shadow-md">
                    Đăng nhập ngay
                  </Button>
                </Link>
              </div>
            </div>
          ) : isSuccess ? (
            /* SUCCESS STATE */
            <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-emerald-200 p-8 md:p-12 shadow-xl text-center space-y-6">
              <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 animate-bounce">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl md:text-3xl font-extrabold text-[#10234A]">
                  Thanh toán thành công!
                </h2>
                <p className="text-emerald-700 text-sm font-bold bg-emerald-50 py-2.5 px-4 rounded-xl border border-emerald-200 max-w-md mx-auto">
                  Khóa học đã được thêm vào Sản phẩm của tôi. Thầy/Cô có thể vào xem ngay.
                </p>
              </div>

              <div className="bg-[#F5FAFF] p-5 rounded-2xl border border-[#D9E8F8] text-xs text-left space-y-2">
                <p className="font-bold text-[#10234A] border-b border-[#D9E8F8] pb-1.5">Thông tin đơn hàng đã xác nhận:</p>
                <ul className="space-y-1.5 text-[#526987]">
                  <li>• <strong>Mã đơn hàng</strong>: #GVCN {orderCode || "000000"}</li>
                  <li>• <strong>Email tài khoản</strong>: {email}</li>
                  <li>• <strong>Số tiền thanh toán</strong>: {serverTotal > 0 ? formattedFinalTotal : "Miễn phí (0đ)"}</li>
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/khoa-hoc">
                  <Button className="bg-[#1261FF] hover:bg-[#0747C9] text-white font-extrabold rounded-xl px-7 py-3 text-sm cursor-pointer shadow-md uppercase">
                    VÀO XEM
                  </Button>
                </Link>
                <Link href="/tai-khoan">
                  <Button variant="outline" className="border-slate-300 text-slate-700 font-bold rounded-xl px-7 py-3 text-sm cursor-pointer">
                    SẢN PHẨM CỦA TÔI
                  </Button>
                </Link>
              </div>
            </div>
          ) : isCheckoutStep ? (
            /* STEP 2: CONSOLIDATED QR PAYMENT VIEW (2-COLUMN SEPAY REDESIGN) */
            <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-[#D9E8F8] shadow-xl overflow-hidden space-y-6 my-4">
              {/* Top Banner */}
              <div className="bg-[#1261FF] text-white p-6 flex items-center justify-between">
                <div>
                  <span className="text-xs text-blue-200 font-semibold uppercase tracking-wider">
                    Mã đơn hàng: #GVCN {orderCode}
                  </span>
                  <h2 className="text-xl md:text-2xl font-bold">Thanh Toán Chuyển Khoản Ngân Hàng</h2>
                </div>
                <button
                  onClick={() => setIsCheckoutStep(false)}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Sửa giỏ hàng</span>
                </button>
              </div>

              <div className="p-6 md:p-8 space-y-6">
                {/* SECTION B: CHI TIẾT ĐƠN HÀNG */}
                <div className="bg-[#F5FAFF] rounded-2xl p-4.5 border border-[#D9E8F8] space-y-3">
                  <div className="flex items-center justify-between border-b border-[#D9E8F8] pb-2.5">
                    <h3 className="font-extrabold text-[#10234A] text-sm">
                      Chi tiết đơn hàng ({items.length} sản phẩm)
                    </h3>
                    <span className="text-xs font-bold text-[#1261FF] bg-[#EAF5FF] px-3 py-1 rounded-full border border-[#D9E8F8]">
                      #GVCN {orderCode}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    {items.map((it) => (
                      <div key={it.id} className="flex items-center justify-between text-slate-700 font-medium">
                        <span className="truncate pr-2">• 1x {it.title}</span>
                        <span className="font-bold shrink-0">{new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(it.price || 0)}</span>
                      </div>
                    ))}
                    {discountAmount > 0 && (
                      <div className="flex items-center justify-between text-emerald-700 font-semibold pt-1 border-t border-slate-200/60">
                        <span>Giảm giá (Ưu đãi):</span>
                        <span>- {formattedDiscount}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-slate-500 pt-1 border-t border-slate-200/60">
                      <span>Phương thức thanh toán:</span>
                      <span className="font-bold text-slate-800">Chuyển khoản ngân hàng qua QR</span>
                    </div>
                    <div className="flex items-center justify-between text-[#10234A] pt-1 font-bold">
                      <span>Tổng thanh toán:</span>
                      <span className="text-base font-extrabold text-[#1261FF]">
                        {formattedFinalTotal}
                      </span>
                    </div>
                  </div>
                </div>

                {/* SECTION C: 2-COLUMN SEPAY BANK TRANSFER VIEW */}
                <div className="border border-[#D9E8F8] rounded-2xl p-5 space-y-4 bg-white shadow-xs">
                  <h3 className="font-extrabold text-[#10234A] text-sm text-center border-b border-[#D9E8F8] pb-3">
                    Thanh toán qua chuyển khoản ngân hàng
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    {/* CỘT TRÁI: CÁCH 1 - QUÉT MÃ QR */}
                    <div className="space-y-3 text-center">
                      <span className="text-xs font-bold text-[#10234A] block">
                        Cách 1: Mở ứng dụng ngân hàng và <strong className="text-[#1261FF]">quét mã QR</strong>
                      </span>

                      <div className="relative w-56 h-56 mx-auto rounded-2xl border-2 border-[#1261FF] p-2 bg-white shadow-sm flex items-center justify-center">
                        {qrUrl ? (
                          <Image
                            src={qrUrl}
                            alt="Mã QR Thanh Toán Ngân Hàng SePay"
                            fill
                            unoptimized
                            className="object-contain p-1"
                          />
                        ) : (
                          <Loader2 className="w-8 h-8 text-[#1261FF] animate-spin" />
                        )}
                      </div>

                      <button
                        onClick={handleDownloadQR}
                        className="px-4 py-2 bg-[#1261FF] hover:bg-[#0747C9] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 mx-auto shadow-xs transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Tải ảnh QR</span>
                      </button>
                    </div>

                    {/* CỘT PHẢI: CÁCH 2 - CHUYỂN KHOẢN THEO THÔNG TIN */}
                    <div className="space-y-3">
                      <span className="text-xs font-bold text-[#10234A] block text-center md:text-left">
                        Cách 2: Chuyển khoản <strong className="text-[#1261FF]">theo thông tin</strong>
                      </span>

                      <div className="bg-[#F5FAFF] p-3.5 rounded-xl border border-[#D9E8F8] text-xs space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[#526987]">Ngân hàng:</span>
                          <span className="font-extrabold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                            {BANK_INFO.bankShortName} ({BANK_INFO.bankName})
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-[#526987]">Chủ tài khoản:</span>
                          <span className="font-bold text-slate-900">{BANK_INFO.accountHolder}</span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#526987]">Số tài khoản:</span>
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-[#1261FF] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                              {BANK_INFO.accountNumber}
                            </span>
                            <button
                              onClick={() => copyToClipboard(BANK_INFO.accountNumber, "account")}
                              className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-[11px] font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                              title="Sao chép số tài khoản"
                            >
                              {copiedAccount ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedAccount ? "Đã chép" : "Sao chép"}</span>
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#526987]">Số tiền:</span>
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-orange-600 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
                              {formattedFinalTotal}
                            </span>
                            <button
                              onClick={() => copyToClipboard(String(serverTotal || finalTotal), "amount")}
                              className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-[11px] font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                              title="Sao chép số tiền"
                            >
                              {copiedAmount ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedAmount ? "Đã chép" : "Sao chép"}</span>
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#526987]">Nội dung CK:</span>
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-slate-900 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                              GVCN {orderCode}
                            </span>
                            <button
                              onClick={() => copyToClipboard(`GVCN ${orderCode}`, "content")}
                              className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-[11px] font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                              title="Sao chép nội dung chuyển khoản"
                            >
                              {copiedContent ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedContent ? "Đã chép" : "Sao chép"}</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 leading-relaxed font-medium">
                        ⚠️ <span className="font-bold">Lưu ý:</span> Vui lòng chuyển đúng số tiền và giữ nguyên nội dung chuyển khoản <strong className="underline">GVCN {orderCode}</strong> để hệ thống đối soát tự động.
                      </div>
                    </div>
                  </div>
                </div>

                {/* BOTTOM CONTROLS & RECAP */}
                <div className="space-y-3 pt-1">
                  {paymentStatus === "mismatch" && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-bold text-center">
                      Trạng thái: Số tiền chuyển khoản chưa khớp. Hệ thống đã chuyển đối soát cho Admin.
                    </div>
                  )}

                  {/* Status and manual check button */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                    <div className="flex items-center gap-2 text-slate-700">
                      <Loader2 className="w-4 h-4 text-[#1261FF] animate-spin shrink-0" />
                      <span className="font-medium">
                        {pollingStatusMsg || "Đang chờ hệ thống ghi nhận chuyển khoản..."}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => checkPaymentStatus(true)}
                      disabled={isManualChecking}
                      className="px-3.5 py-1.5 bg-[#1261FF] hover:bg-[#0747C9] disabled:bg-slate-300 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer shrink-0"
                    >
                      {isManualChecking ? "Đang kiểm tra..." : "Kiểm tra thanh toán"}
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setIsCheckoutStep(false)}
                      className="text-xs text-[#526987] hover:underline cursor-pointer font-medium"
                    >
                      &larr; Quay lại sửa giỏ hàng
                    </button>
                  </div>

                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1">
                    <span className="font-bold text-[#10234A] block">Thông tin liên hệ đã nhận đơn:</span>
                    <div className="flex flex-wrap gap-4 text-[11px]">
                      <span>• Email: <strong>{email}</strong></span>
                      <span>• SĐT: <strong>{phone}</strong></span>
                      {fullName && <span>• Tên: <strong>{fullName}</strong></span>}
                    </div>
                  </div>
                </div>

              </div>
            </div>
          ) : (
            /* STEP 1: CART ITEMS & BUYER DETAILS FORM */
            <div>
              {items.length === 0 ? (
                /* REQUIREMENT 8: EMPTY CART STATE */
                <div className="max-w-md mx-auto bg-white rounded-3xl border border-slate-200 p-8 md:p-10 text-center space-y-4 shadow-xs my-6">
                  <div className="w-16 h-16 mx-auto rounded-full bg-blue-50 flex items-center justify-center text-[#1261FF]">
                    <ShoppingCart className="w-8 h-8" />
                  </div>
                  <h2 className="text-xl font-extrabold text-[#10234A]">Giỏ hàng của Thầy/Cô đang trống</h2>
                  <p className="text-slate-500 text-xs font-medium max-w-sm mx-auto leading-relaxed">
                    Khám phá các khóa học và thêm khóa học phù hợp vào giỏ hàng để tiếp tục.
                  </p>
                  <div className="pt-2">
                    <Link href="/khoa-hoc">
                      <Button className="bg-[#1261FF] hover:bg-[#0747C9] text-white font-extrabold rounded-xl px-7 py-3 text-xs uppercase cursor-pointer shadow-md">
                        Khám phá khóa học
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                  {/* LEFT COLUMN: ITEM LIST WITH FULL COURSE DETAILS (REQ 2, 3, 4) */}
                  <div className="lg:col-span-7 bg-white rounded-3xl border border-[#D9E8F8] p-6 space-y-4 shadow-xs">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <h2 className="font-extrabold text-[#10234A] text-lg">
                        Danh sách sản phẩm ({items.length})
                      </h2>
                      {/* REQUIREMENT 4: "Xóa tất cả" BUTTON REMOVED COMPLETELY */}
                    </div>

                    <div className="space-y-3">
                      {items.map((item) => (
                        <div
                          key={item.id}
                          className="p-4 rounded-2xl border border-slate-100 bg-white hover:border-blue-200 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs"
                        >
                          {/* Left: Thumbnail & Details */}
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="relative w-24 h-18 sm:w-28 sm:h-20 rounded-xl border border-slate-200 overflow-hidden shrink-0 bg-slate-100 flex items-center justify-center">
                              <Image
                                src={item.thumbnailUrl || item.thumbnail_url || "/teacher-classroom.png"}
                                alt={item.title}
                                fill
                                className="object-cover"
                              />
                            </div>

                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2">
                                {getTypeBadge(item.type)}
                              </div>
                              <h3 className="font-extrabold text-slate-900 text-sm truncate leading-snug">
                                {item.title}
                              </h3>
                              <p className="text-[11px] text-slate-500 font-medium">
                                Giảng viên: <strong className="text-slate-700">{item.instructorName || "Giáo Viên Công Nghệ"}</strong>
                              </p>
                              <p className="text-xs text-[#1261FF] font-extrabold pt-0.5">
                                {item.price === 0
                                  ? "Miễn phí (0đ)"
                                  : new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(item.price)}
                              </p>
                            </div>
                          </div>

                          {/* Right: Single Item Delete Button */}
                          <button
                            type="button"
                            onClick={() => setItemToDelete(item)}
                            className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer shrink-0 self-end sm:self-center"
                            title="Xóa sản phẩm khỏi giỏ hàng"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* RIGHT COLUMN: BUYER INFO & CHECKOUT FORM */}
                  <div className="lg:col-span-5 bg-white rounded-3xl border border-[#D9E8F8] p-6 space-y-5 shadow-xs">
                    <h2 className="font-extrabold text-[#10234A] text-lg border-b border-slate-100 pb-3">
                      Thông tin nhận sản phẩm
                    </h2>

                    <form onSubmit={handleProceedToQR} className="space-y-4">

                      {/* REQUIREMENT 6: UPDATED CONTACT RECAP BANNER */}
                      <div className="p-3.5 bg-blue-50/80 border border-blue-200 rounded-2xl text-xs text-blue-900 font-medium leading-relaxed">
                        Khóa học sau khi thanh toán thành công sẽ được tự động kích hoạt trong tài khoản của Thầy/Cô.
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Địa chỉ Email nhận tài khoản <span className="text-rose-500">*</span>
                          </label>
                          <div className="relative">
                            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                            <input
                              type="email"
                              required
                              placeholder="thayco@truonghoc.edu.vn"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-800"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              Số điện thoại liên hệ <span className="text-rose-500">*</span>
                            </label>
                            <div className="relative">
                              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                              <input
                                type="tel"
                                required
                                placeholder="0912345678"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Họ tên Thầy/Cô</label>
                            <div className="relative">
                              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                              <input
                                type="text"
                                placeholder="Nguyễn Văn An"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* COUPON CODE REDEMPTION SECTION */}
                      <div className="pt-2 border-t border-slate-100 space-y-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                          <Tag className="w-3.5 h-3.5 text-blue-600" />
                          <span>Mã ưu đãi / Mã giảm giá</span>
                        </label>

                        {!appliedCoupon ? (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Nhập mã ưu đãi"
                              value={couponInput}
                              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-slate-800 uppercase"
                            />
                            <button
                              type="button"
                              onClick={handleApplyCoupon}
                              disabled={isValidatingCoupon || !couponInput.trim()}
                              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors disabled:opacity-50 cursor-pointer shrink-0"
                            >
                              {isValidatingCoupon ? "Kiểm tra..." : "Áp dụng"}
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl text-xs text-emerald-800 font-bold">
                            <div className="flex items-center gap-1.5">
                              <Tag className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Đã áp dụng: <strong>{appliedCoupon.code}</strong> (-{formattedDiscount})</span>
                            </div>
                            <button
                              type="button"
                              onClick={handleRemoveCoupon}
                              className="text-rose-600 hover:underline cursor-pointer"
                            >
                              Bỏ mã
                            </button>
                          </div>
                        )}

                        {couponMessage && (
                          <p className={`text-xs font-medium pt-0.5 ${couponMessage.isError ? "text-rose-600" : "text-emerald-600"}`}>
                            {couponMessage.text}
                          </p>
                        )}
                      </div>

                      {/* SUMMARY ORDER DETAILS */}
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-2 text-xs">
                        <div className="flex justify-between text-slate-600">
                          <span>Tạm tính ({items.length} sản phẩm):</span>
                          <span className="font-semibold text-slate-800">{formattedSubtotal}</span>
                        </div>
                        {discountAmount > 0 && (
                          <div className="flex justify-between text-emerald-600 font-semibold">
                            <span>Giảm giá (Ưu đãi):</span>
                            <span>-{formattedDiscount}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-slate-900 pt-2 border-t border-slate-200 text-sm">
                          <span className="font-bold">Tổng thanh toán:</span>
                          <span className="font-extrabold text-blue-600 text-base">
                            {finalTotal === 0 ? "Miễn phí (0đ)" : formattedFinalTotal}
                          </span>
                        </div>
                      </div>

                      {errorMsg && (
                        <div role="alert" className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-bold flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                          <span>{errorMsg}</span>
                        </div>
                      )}

                      {/* REQUIREMENT 5: FIXED HTML ENTITY IN BUTTON LABEL */}
                      <Button
                        type="submit"
                        disabled={isProcessing}
                        className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 cursor-pointer uppercase tracking-wide"
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Đang tạo đơn hàng...</span>
                          </>
                        ) : (
                          <>
                            <span>{finalTotal === 0 ? "NHẬN SẢN PHẨM MIỄN PHÍ →" : "TẠO ĐƠN & QUÉT MÃ QR →"}</span>
                          </>
                        )}
                      </Button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}
        </Container>
      </div>

      {/* REQUIREMENT 3: DELETE CONFIRMATION MODAL */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200 shadow-2xl space-y-5 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-[#10234A] text-base flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-rose-600" />
                <span>Xóa khóa học khỏi giỏ hàng?</span>
              </h3>
              <button
                onClick={() => setItemToDelete(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Thầy/Cô có chắc muốn xóa khóa học <strong>&ldquo;{itemToDelete.title}&rdquo;</strong> khỏi giỏ hàng không?
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setItemToDelete(null)}
                className="border-slate-300 text-slate-700 text-xs font-bold rounded-xl px-5 py-2.5"
              >
                Hủy
              </Button>
              <Button
                type="button"
                onClick={handleConfirmDeleteItem}
                disabled={isDeleting}
                className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl px-5 py-2.5 cursor-pointer shadow-sm"
              >
                {isDeleting ? "Đang xóa..." : "Đồng ý xóa"}
              </Button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
