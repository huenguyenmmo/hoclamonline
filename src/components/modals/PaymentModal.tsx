/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  CheckCircle2,
  QrCode,
  Mail,
  Phone,
  User,
  ArrowRight,
  Loader2,
  AlertCircle,
  Copy,
  Check,
  Download,
  Tag,
} from "lucide-react";
import { Button } from "../ui/Button";
import { BANK_INFO, getVietQRUrl } from "@/lib/paymentConfig";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase/client";

export interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    id: string;
    title: string;
    price: number;
    type: "course" | "resource" | "ai_tool";
    slug?: string;
    thumbnail_url?: string;
  } | null;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  product,
}) => {
  const { user, refreshEntitlements } = useAuth();

  const [email, setEmail] = useState(() => user?.email || "");
  const [fullName, setFullName] = useState(() => user?.full_name || "");
  const [phone, setPhone] = useState(() => user?.phone_number || user?.phone || "");

  // Sync profile data on modal open or user change
  useEffect(() => {
    if (!isOpen) return;

    const userPhone = user?.phone_number || user?.phone || "";

    if (user?.email) setTimeout(() => setEmail(user.email), 0);
    if (user?.full_name) setTimeout(() => setFullName(user.full_name), 0);
    if (userPhone) setTimeout(() => setPhone(userPhone), 0);

    // Fail-safe: Fetch directly from Supabase profiles if logged in but phone is empty
    if (user?.id && !userPhone) {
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
            if (data.full_name) setFullName(data.full_name);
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
  }, [isOpen, user]);

  // Coupon state
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponMessage, setCouponMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  const [step, setStep] = useState<"info" | "qr" | "success">("info");
  const [isSubmitting, setIsSubmitting] = useState(false);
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

  // Robust Polling Handler
  const checkPaymentStatus = useCallback(async (isManual: boolean = false) => {
    if (!isOpen || step !== "qr" || !orderCode || paymentStatus === "paid") return;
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
          // 5. Chuyển sang màn hình success
          setStep("success");
          return;
        } else {
          setPollingStatusMsg("Đang chờ xác nhận chuyển khoản từ ngân hàng...");
        }
      } else {
        setPollingStatusMsg("Đang chờ hệ thống đối soát...");
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        setPollingStatusMsg("Đang chờ hệ thống đối soát...");
      }
    } finally {
      isPollingRef.current = false;
      if (isManual) setIsManualChecking(false);
    }
  }, [isOpen, step, orderCode, paymentStatus, refreshEntitlements]);

  // Polling loop effect: Immediate check upon QR appearance + interval check every 3.5s + visibilitychange
  useEffect(() => {
    if (!isOpen || step !== "qr" || !orderCode || paymentStatus === "paid") {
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
  }, [isOpen, step, orderCode, paymentStatus, checkPaymentStatus]);

  if (!isOpen || !product) return null;

  const originalPrice = product.price || 0;
  const currentFinalTotal = Math.max(0, originalPrice - discountAmount);

  const formattedOriginalPrice = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(originalPrice);
  const formattedDiscount = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(discountAmount);
  const formattedFinalTotal = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(currentFinalTotal);

  // Coupon validation handler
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
          items: [{ product_type: product.type, product_id: product.id, price: product.price }],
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

  // Form Validation & Order Creation
  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();

    if (!cleanEmail) {
      setErrorMsg("Vui lòng nhập địa chỉ email nhận bài học.");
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

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerEmail: cleanEmail,
          buyerName: fullName.trim() || user?.full_name || "Giáo viên",
          buyerPhone: cleanPhone,
          couponCode: appliedCoupon?.code || null,
          items: [
            {
              product_type: product.type,
              product_id: product.id,
              product_title: product.title,
            },
          ],
          paymentGateway: "bank_transfer",
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Không thể khởi tạo đơn hàng.");
      }

      setOrderCode(data.orderCode);
      setServerTotal(data.totalAmount || 0);

      // If order is 0đ (Free or 100% coupon discount) -> auto complete
      if (data.isFree || data.totalAmount === 0) {
        await refreshEntitlements();
        setPaymentStatus("paid");
        setStep("success");
        return;
      }

      setQrUrl(data.qrUrl || getVietQRUrl(data.totalAmount, `GVCN ${data.orderCode}`));
      setPaymentStatus("pending");
      setStep("qr");
    } catch (err: any) {
      setErrorMsg(err.message || "Lỗi tạo đơn hàng.");
    } finally {
      setIsSubmitting(false);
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

  const handleReset = () => {
    setStep("info");
    setErrorMsg("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#D9E8F8] overflow-hidden my-6">

        {/* MODAL HEADER */}
        <div className="flex items-center justify-between p-5 bg-[#F5FAFF] border-b border-[#D9E8F8]">
          <div className="flex items-center gap-2 text-[#1261FF] font-extrabold text-base">
            <QrCode className="w-5 h-5 text-[#1261FF]" />
            <span>Thanh Toán &amp; Cấp Quyền Sở Hữu Tự Động</span>
          </div>
          <button
            onClick={handleReset}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
            title="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 1: CONTACT DETAILS & ORDER REVIEW */}
        {step === "info" && (
          <form onSubmit={handleCreateOrder} className="p-6 space-y-5">

            {!user && (
              <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-2xl text-xs text-blue-900 flex items-center justify-between gap-2">
                <span>Thầy/Cô nên đăng nhập trước khi mua để tự động liên kết đơn hàng vào tài khoản.</span>
                <Link href="/dang-nhap" className="font-bold underline text-[#1261FF] shrink-0">
                  Đăng nhập
                </Link>
              </div>
            )}

            {/* ORDER ITEM REVIEW & COUPON SECTION */}
            <div className="bg-[#EAF5FF] rounded-2xl p-4.5 border border-[#D9E8F8] space-y-3">
              <span className="text-[11px] font-extrabold text-[#1261FF] uppercase tracking-wider block">
                Sản phẩm đăng ký
              </span>
              <h3 className="font-extrabold text-[#10234A] text-base leading-snug">
                {product.title}
              </h3>

              {/* Price Breakdown */}
              <div className="space-y-1.5 text-xs pt-2 border-t border-[#D9E8F8]">
                <div className="flex items-center justify-between text-[#526987]">
                  <span>Tạm tính:</span>
                  <span className="font-bold text-slate-800">{originalPrice === 0 ? "0 đ" : formattedOriginalPrice}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex items-center justify-between text-emerald-700 font-semibold">
                    <span>Giảm giá (Ưu đãi):</span>
                    <span>- {formattedDiscount}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-[#10234A] pt-1 border-t border-blue-200/60 font-bold">
                  <span>Tổng thanh toán:</span>
                  <span className="text-lg font-extrabold text-[#1261FF]">
                    {currentFinalTotal === 0 ? "Miễn phí (0đ)" : formattedFinalTotal}
                  </span>
                </div>
              </div>

              {/* COUPON INPUT FIELD */}
              <div className="pt-2 border-t border-[#D9E8F8] space-y-2">
                {!appliedCoupon ? (
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Nhập mã ưu đãi (nếu có)"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#D9E8F8] text-xs font-semibold text-[#10234A] uppercase focus:outline-none focus:border-[#1261FF] bg-white"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={isValidatingCoupon || !couponInput.trim()}
                      className="px-4 py-2 bg-[#1261FF] hover:bg-[#0747C9] text-white font-bold text-xs rounded-xl transition-colors disabled:opacity-50 cursor-pointer shrink-0"
                    >
                      {isValidatingCoupon ? "Đang áp dụng..." : "Áp dụng"}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl text-xs text-emerald-800 font-bold">
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-emerald-600" />
                      <span>Mã: <strong>{appliedCoupon.code}</strong> (-{formattedDiscount})</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="text-rose-600 hover:underline font-semibold cursor-pointer"
                    >
                      Bỏ mã
                    </button>
                  </div>
                )}

                {couponMessage && (
                  <p className={`text-[11px] font-bold ${couponMessage.isError ? "text-rose-600" : "text-emerald-600"}`}>
                    {couponMessage.text}
                  </p>
                )}
              </div>
            </div>

            {/* SECTION A: CONTACT DETAILS */}
            <div className="space-y-3.5 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#10234A] uppercase tracking-wide">
                  Thông tin liên hệ
                </span>
                <span className="text-[11px] text-slate-400">(*) Bắt buộc</span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#10234A] mb-1">
                    Email nhận thông tin sản phẩm <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="thayco@truonghoc.edu.vn"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D9E8F8] text-sm text-[#10234A] focus:outline-none focus:border-[#1261FF]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#10234A] mb-1">
                      Số điện thoại liên hệ <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0912345678"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#D9E8F8] text-xs text-[#10234A] focus:outline-none focus:border-[#1261FF]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#10234A] mb-1">Họ tên Thầy/Cô</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Nguyễn Văn An"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#D9E8F8] text-xs text-[#10234A] focus:outline-none focus:border-[#1261FF]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {errorMsg && (
              <div role="alert" className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isSubmitting}
              className="w-full bg-[#1261FF] hover:bg-[#0747C9] text-white font-extrabold rounded-xl py-3.5 justify-center gap-2 cursor-pointer shadow-md text-sm uppercase tracking-wide"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Đang xử lý đơn hàng...</span>
                </>
              ) : (
                <>
                  <span>{currentFinalTotal === 0 ? "Nhận sản phẩm miễn phí" : "Tiếp tục thanh toán"}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>
        )}

        {/* STEP 2: ORDER DETAILS & SEPAY BANK TRANSFER PAYMENT */}
        {step === "qr" && (
          <div className="p-6 space-y-6">

            {/* SECTION B: CHI TIẾT ĐƠN HÀNG */}
            <div className="bg-[#F5FAFF] rounded-2xl p-4.5 border border-[#D9E8F8] space-y-3">
              <div className="flex items-center justify-between border-b border-[#D9E8F8] pb-2.5">
                <h3 className="font-extrabold text-[#10234A] text-sm">Chi tiết đơn hàng</h3>
                <span className="text-xs font-bold text-[#1261FF] bg-[#EAF5FF] px-3 py-1 rounded-full border border-[#D9E8F8]">
                  Mã đơn: #GVCN {orderCode}
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-700 font-medium">
                  <span className="truncate pr-2">• 1x {product.title}</span>
                  <span className="font-bold shrink-0">{serverTotal.toLocaleString("vi-VN")} đ</span>
                </div>
                <div className="flex items-center justify-between text-slate-500 pt-1 border-t border-slate-200/60">
                  <span>Phương thức thanh toán:</span>
                  <span className="font-bold text-slate-800">Chuyển khoản ngân hàng qua QR</span>
                </div>
                <div className="flex items-center justify-between text-[#10234A] pt-1">
                  <span className="font-bold">Tổng thanh toán:</span>
                  <span className="text-base font-extrabold text-[#1261FF]">
                    {serverTotal.toLocaleString("vi-VN")} đ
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

                  <div className="relative w-52 h-52 mx-auto rounded-2xl border-2 border-[#1261FF] p-2 bg-white shadow-sm flex items-center justify-center">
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
                          {serverTotal.toLocaleString("vi-VN")} đ
                        </span>
                        <button
                          onClick={() => copyToClipboard(String(serverTotal), "amount")}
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

            {/* BOTTOM CONTROLS & RECAP (Cleaned per Req 2) */}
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
                  onClick={() => setStep("info")}
                  className="text-xs text-[#526987] hover:underline cursor-pointer font-medium"
                >
                  &larr; Quay lại đổi thông tin
                </button>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1">
                <span className="font-bold text-[#10234A] block">Thông tin liên hệ đã đăng ký:</span>
                <div className="flex flex-wrap gap-4 text-[11px]">
                  <span>• Email: <strong>{email}</strong></span>
                  <span>• SĐT: <strong>{phone}</strong></span>
                  {fullName && <span>• Tên: <strong>{fullName}</strong></span>}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* STEP 3: SUCCESS STATE (Enhanced per Req 3 & 4) */}
        {step === "success" && (
          <div className="p-8 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl md:text-2xl font-extrabold text-[#10234A]">
                Thanh toán thành công!
              </h3>
              <p className="text-sm font-bold text-emerald-700 max-w-md mx-auto leading-relaxed bg-emerald-50 py-2 px-4 rounded-xl border border-emerald-200">
                Khóa học đã được thêm vào Sản phẩm của tôi. Thầy/Cô có thể vào xem ngay.
              </p>
            </div>

            <div className="bg-[#F5FAFF] p-4.5 rounded-2xl border border-[#D9E8F8] text-xs text-left space-y-2">
              <p className="font-bold text-[#10234A] border-b border-[#D9E8F8] pb-1.5">Thông tin đơn hàng đã xác nhận:</p>
              <ul className="space-y-1.5 text-[#526987]">
                <li>• <strong>Mã đơn hàng</strong>: #GVCN {orderCode || "000000"}</li>
                <li>• <strong>Email tài khoản</strong>: {email}</li>
                <li>• <strong>Sản phẩm</strong>: {product.title}</li>
                <li>• <strong>Số tiền thanh toán</strong>: {serverTotal > 0 ? `${serverTotal.toLocaleString("vi-VN")} đ` : "Miễn phí (0đ)"}</li>
              </ul>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              {product.type === "course" && (
                <Link href={`/khoa-hoc/${product.slug || product.id}/hoc`} className="w-full sm:w-auto">
                  <Button
                    type="button"
                    variant="primary"
                    onClick={handleReset}
                    className="w-full bg-[#1261FF] hover:bg-[#0747C9] text-white font-extrabold rounded-xl py-3 px-6 justify-center gap-2 cursor-pointer shadow-md text-sm uppercase"
                  >
                    <span>VÀO XEM</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              )}
              <Link href="/tai-khoan" className="w-full sm:w-auto">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleReset}
                  className="w-full border-slate-300 text-slate-700 hover:bg-slate-50 font-bold rounded-xl py-3 px-6 justify-center gap-2 cursor-pointer text-sm"
                >
                  <span>SẢN PHẨM CỦA TÔI</span>
                </Button>
              </Link>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
