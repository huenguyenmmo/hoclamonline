/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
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
  Lock,
  Home,
  BookOpen,
  Sparkles,
} from "lucide-react";
import { Button } from "../ui/Button";
import { BANK_INFO, getVietQRUrl } from "@/lib/paymentConfig";
import { useAuth } from "@/context/AuthContext";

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
    driveLink?: string;
    category?: string;
  } | null;
  currentUser?: {
    name: string;
    email: string;
    avatar?: string;
    phone?: string;
    role?: string;
  } | null;
  onRequireLogin?: () => void;
  onGoToMyCourses?: () => void;
  onGoToHome?: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  product,
  currentUser,
  onRequireLogin,
  onGoToMyCourses,
  onGoToHome,
}) => {
  const { user: authContextUser, refreshEntitlements } = useAuth();

  // Active user priority: currentUser prop (from main page) > authContextUser
  const activeUser = currentUser || (authContextUser ? {
    name: authContextUser.full_name || authContextUser.email.split("@")[0],
    email: authContextUser.email,
    phone: authContextUser.phone_number || authContextUser.phone || "",
    avatar: "/images/hue-nguyen-portrait.jpg",
  } : null);

  const [email, setEmail] = useState(() => activeUser?.email || "");
  const [fullName, setFullName] = useState(() => activeUser?.name || "");
  const [phone, setPhone] = useState(() => activeUser?.phone || "");

  // Sync profile data and reset modal state when modal opens or product changes
  useEffect(() => {
    if (!isOpen) return;
    setStep("info");
    setPaymentStatus("pending");
    setStatusCheckError(null);
    setOrderCode(null);
    setQrUrl("");
    setCouponInput("");
    setAppliedCoupon(null);
    setDiscountAmount(0);
    setCouponMessage(null);
    setIsSubmitting(false);
    setErrorMsg("");
    setIsManualChecking(false);
    if (activeUser?.email) setEmail(activeUser.email);
    if (activeUser?.name) setFullName(activeUser.name);
    if (activeUser?.phone) setPhone(activeUser.phone);
  }, [isOpen, product?.id, activeUser]);

  // Coupon state: tuyệt đối không set sẵn mã nào!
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
  const [paymentStatus, setPaymentStatus] = useState<"pending" | "paid" | "failed">("pending");
  const [statusCheckError, setStatusCheckError] = useState<string | null>(null);
  const [isManualChecking, setIsManualChecking] = useState<boolean>(false);
  const isPollingRef = useRef<boolean>(false);
  const pollingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Helper: Lưu khóa học / tài nguyên vào đúng phân loại tài khoản học viên
  const addProductToUserAccount = useCallback((prod: typeof product) => {
    if (!prod) return;
    try {
      const titleLower = (prod.title || "").toLowerCase();
      const catLower = (prod.category || "").toLowerCase();
      const idLower = (prod.id || "").toLowerCase();

      // Phân loại chính xác: Khóa học vs Tài nguyên (công cụ, skill, ebook,...)
      const isResource =
        prod.type === "ai_tool" ||
        prod.type === "resource" ||
        titleLower.includes("skill") ||
        titleLower.includes("công cụ") ||
        titleLower.includes("ebook") ||
        titleLower.includes("tài liệu") ||
        catLower.includes("skill") ||
        catLower.includes("công cụ") ||
        catLower.includes("tài liệu") ||
        catLower.includes("ebook") ||
        idLower.startsWith("skill") ||
        idLower.startsWith("tool") ||
        idLower.startsWith("ebook");

      const storageKey = isResource
        ? "hoclamonline_purchased_resources"
        : "hoclamonline_purchased_courses";

      const existing = JSON.parse(localStorage.getItem(storageKey) || "[]");
      const newItem = {
        id: prod.id,
        title: prod.title,
        type: isResource ? "resource" : "course",
        thumbnail: prod.thumbnail_url || (isResource ? "/images/skill-char-main.jpg" : "/images/course-ai-video-k02.jpg"),
        category: prod.category || (isResource ? "Tài Nguyên AI Thực Chiến" : "Khóa học thực chiến"),
        duration: "Trọn đời (Video 4K & Tài liệu)",
        activatedDate: new Date().toLocaleDateString("vi-VN"),
        driveLink: prod.driveLink || "https://drive.google.com",
      };

      const merged = [...existing.filter((e: any) => e.id !== prod.id), newItem];
      localStorage.setItem(storageKey, JSON.stringify(merged));

      // Xóa sản phẩm vừa mua khỏi giỏ hàng
      try {
        const savedCart = JSON.parse(localStorage.getItem("hoclamonline_cart_items") || "[]");
        const updatedCart = savedCart.filter((ci: any) => ci.id !== prod.id);
        localStorage.setItem("hoclamonline_cart_items", JSON.stringify(updatedCart));
      } catch {}

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("hoclamonline_orders_updated", { detail: { purchasedId: prod.id } }));
      }
    } catch (e) {
      console.warn("Lỗi lưu tài khoản học viên:", e);
    }
  }, []);

  // Status check handler
  const checkPaymentStatus = useCallback(async (isManual: boolean = false) => {
    if (!isOpen || step !== "qr" || !orderCode || paymentStatus === "paid") return;
    if (isPollingRef.current && !isManual) return;

    if (isManual) {
      setIsManualChecking(true);
      setStatusCheckError(null);
    }
    isPollingRef.current = true;

    try {
      const url = isManual
        ? `/api/checkout/check-status?orderCode=${orderCode}&manualCheck=true`
        : `/api/checkout/check-status?orderCode=${orderCode}`;
      const res = await fetch(url, {
        cache: "no-store",
      });

      const data = await res.json();

      if (res.ok && (data.isPaid || data.status === "paid")) {
        if (pollingTimeoutRef.current) clearTimeout(pollingTimeoutRef.current);
        isPollingRef.current = false;
        setPaymentStatus("paid");
        setStatusCheckError(null);

        // THÀNH CÔNG: Tự động thêm khóa học vào tài khoản học viên
        addProductToUserAccount(product);
        if (refreshEntitlements) {
          try { await refreshEntitlements(); } catch {}
        }

        setStep("success");
      } else {
        if (isManual) {
          // Báo lỗi theo đúng yêu cầu khi bấm kiểm tra mà chưa thanh toán
          setStatusCheckError("Hệ thống đang xử lý, vui lòng liên hệ số hotline: 0975949538 (Zalo) để được hỗ trợ.");
        }
      }
    } catch {
      if (isManual) {
        setStatusCheckError("Hệ thống đang xử lý, vui lòng liên hệ số hotline: 0975949538 (Zalo) để được hỗ trợ.");
      }
    } finally {
      isPollingRef.current = false;
      if (isManual) setIsManualChecking(false);
    }
  }, [isOpen, step, orderCode, paymentStatus, product, addProductToUserAccount, refreshEntitlements]);

  // Trạng thái & Hàm xử lý nút: "⚡ Giả lập thanh toán thành công" (Chỉ dành cho môi trường Dev / Local)
  const [isSimulating, setIsSimulating] = useState(false);

  const handleSimulatePaymentSuccess = async () => {
    if (process.env.NODE_ENV !== "development") return;
    if (!orderCode || !product) return;
    setIsSimulating(true);
    setStatusCheckError(null);
    try {
      const res = await fetch("/api/dev/simulate-sepay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderCode,
          productTitle: product.title,
          amount: serverTotal || currentFinalTotal,
          buyerEmail: email.trim(),
          buyerName: fullName.trim() || activeUser?.name || "Học viên",
          buyerPhone: phone.trim(),
        }),
      });
      const data = await res.json();

      if (!res.ok || !data?.success) {
        setStatusCheckError("Hệ thống đang xử lý, vui lòng liên hệ số hotline: 0975949538 (Zalo) để được hỗ trợ.");
        return;
      }

      if (pollingTimeoutRef.current) clearTimeout(pollingTimeoutRef.current);
      isPollingRef.current = false;
      setPaymentStatus("paid");
      setStatusCheckError(null);

      addProductToUserAccount(product);
      if (refreshEntitlements) {
        try { await refreshEntitlements(); } catch {}
      }

      setStep("success");
    } catch {
      setStatusCheckError("Hệ thống đang xử lý, vui lòng liên hệ số hotline: 0975949538 (Zalo) để được hỗ trợ.");
    } finally {
      setIsSimulating(false);
    }
  };

  // Polling loop effect every 4s
  useEffect(() => {
    if (!isOpen || step !== "qr" || !orderCode || paymentStatus === "paid") {
      if (pollingTimeoutRef.current) clearTimeout(pollingTimeoutRef.current);
      return;
    }

    let isMounted = true;
    const scheduleNextPoll = () => {
      if (!isMounted) return;
      pollingTimeoutRef.current = setTimeout(async () => {
        if (!isMounted) return;
        await checkPaymentStatus(false);
        if (isMounted) scheduleNextPoll();
      }, 4000);
    };

    scheduleNextPoll();

    return () => {
      isMounted = false;
      if (pollingTimeoutRef.current) clearTimeout(pollingTimeoutRef.current);
    };
  }, [isOpen, step, orderCode, paymentStatus, checkPaymentStatus]);

  if (!isOpen || !product) return null;

  const originalPrice = product.price || 0;
  const currentFinalTotal = Math.max(0, originalPrice - discountAmount);

  const formattedOriginalPrice = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(originalPrice);
  const formattedDiscount = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(discountAmount);
  const formattedFinalTotal = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(currentFinalTotal);

  // Xử lý kiểm tra mã ưu đãi (hỗ trợ %, số tiền thực tế, mã 0đ)
  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponMessage(null);

    const cleanInput = couponInput.trim().toUpperCase();
    if (!cleanInput) {
      setCouponMessage({ text: "Vui lòng nhập mã ưu đãi.", isError: true });
      return;
    }

    setIsValidatingCoupon(true);
    try {
      // 1. Thử gọi API kiểm tra mã trên Database
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: cleanInput,
          items: [{ product_type: product.type, product_id: product.id, price: product.price }],
          userId: activeUser?.email || null,
        }),
      });

      const data = await res.json();
      if (res.ok && data.valid) {
        setAppliedCoupon(data.coupon);
        setDiscountAmount(data.discountAmount || 0);
        setCouponMessage({ text: data.message || `Áp dụng mã ${cleanInput} thành công!`, isError: false });
        return;
      }

      // 2. Fallback kiểm tra danh sách mã trong CMS Admin Local / Preset DB
      const presetCoupons: Record<string, { type: "percent" | "fixed" | "free"; value: number }> = {
        KHAITRUONG: { type: "percent", value: 50 },
        QUOCKHANH29: { type: "percent", value: 29 },
        GVCN20: { type: "percent", value: 20 },
        HOCLAMONLINE: { type: "percent", value: 30 },
        HLO5: { type: "percent", value: 5 },
        HLO10: { type: "percent", value: 10 },
        HLO15: { type: "percent", value: 15 },
        MIENPHI: { type: "free", value: originalPrice },
        FREE0D: { type: "free", value: originalPrice },
      };

      // Thử đọc thêm coupon từ CMS localStorage
      try {
        const savedAdmin = localStorage.getItem("hoclamonline_admin_data_v1");
        if (savedAdmin) {
          const parsedAdmin = JSON.parse(savedAdmin);
          if (parsedAdmin.couponsList && Array.isArray(parsedAdmin.couponsList)) {
            parsedAdmin.couponsList.forEach((c: any) => {
              if (c.code && c.isActive !== false) {
                const isPct = c.discountType === "percentage" || c.discountType === "percent" || c.type === "percent";
                presetCoupons[c.code.trim().toUpperCase()] = {
                  type: c.discountType === "free" ? "free" : isPct ? "percent" : "fixed",
                  value: Number(c.discountValue || c.discount || 0),
                };
              }
            });
          }
        }
      } catch {}

      const found = presetCoupons[cleanInput];
      if (found) {
        let calcDiscount = 0;
        if (found.type === "free") {
          calcDiscount = originalPrice;
        } else if (found.type === "fixed") {
          calcDiscount = Math.min(originalPrice, found.value);
        } else {
          calcDiscount = Math.round((originalPrice * found.value) / 100);
        }

        setAppliedCoupon({ code: cleanInput, discount_type: found.type, discount_value: found.value });
        setDiscountAmount(calcDiscount);
        setCouponMessage({
          text: found.type === "free"
            ? "Áp dụng mã miễn phí 100% thành công!"
            : `Áp dụng mã ${cleanInput} thành công: Giảm ${found.type === "percent" ? `${found.value}%` : `${found.value.toLocaleString("vi-VN")} đ`}!`,
          isError: false,
        });
      } else {
        setCouponMessage({ text: data.message || "Mã ưu đãi không hợp lệ hoặc đã hết hạn.", isError: true });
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

  // Tạo đơn hàng và chuyển sang xác thực thanh toán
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
      setErrorMsg("Định dạng email không hợp lệ (ví dụ: hocvien@gmail.com).");
      return;
    }
    if (!cleanPhone) {
      setErrorMsg("Vui lòng nhập số điện thoại liên hệ.");
      return;
    }

    setIsSubmitting(true);

    try {
      const generatedOrderCode = Math.floor(100000 + Math.random() * 900000);

      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerEmail: cleanEmail,
          buyerName: fullName.trim() || activeUser?.name || "Học viên",
          buyerPhone: cleanPhone,
          couponCode: appliedCoupon?.code || null,
          items: [
            {
              product_type: product.type,
              product_id: product.id,
              product_title: product.title,
              price: product.price,
            },
          ],
          paymentGateway: "bank_transfer",
        }),
      });

      const data = await res.json();
      const finalCode = data.orderCode || generatedOrderCode;
      const finalTotalAmount = typeof data.totalAmount === "number" ? data.totalAmount : currentFinalTotal;

      setOrderCode(finalCode);
      setServerTotal(finalTotalAmount);

      // NẾU LÀ ĐƠN HÀNG 0Đ (Mã giảm 100% hoặc sản phẩm miễn phí): Tự động cấp quyền và vào học ngay!
      if (data.isFree || finalTotalAmount === 0) {
        addProductToUserAccount(product);
        if (refreshEntitlements) {
          try { await refreshEntitlements(); } catch {}
        }
        setPaymentStatus("paid");
        setStep("success");
        return;
      }

      // ĐƠN CÓ PHÍ: Hiển thị màn hình QR chuyển khoản ngân hàng
      const dynamicQr = data.qrUrl || getVietQRUrl(finalTotalAmount, `HLO ${finalCode}`);
      setQrUrl(dynamicQr);
      setPaymentStatus("pending");
      setStatusCheckError(null);
      setStep("qr");
    } catch (err: any) {
      setErrorMsg(err.message || "Lỗi tạo đơn hàng. Vui lòng thử lại.");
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
      link.download = `VietQR_HLO_${orderCode || "DonHang"}.png`;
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
    setStatusCheckError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#D9E8F8] overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200">

        {/* MODAL HEADER */}
        <div className="flex items-center justify-between p-5 bg-[#F5FAFF] border-b border-[#D9E8F8]">
          <div className="flex items-center gap-2 text-[#1261FF] font-extrabold text-base">
            <QrCode className="w-5 h-5 text-[#1261FF]" />
            <span>Thanh toán &amp; Kích Hoạt</span>
          </div>
          <button
            onClick={handleReset}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
            title="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ========================================================================= */}
        {/* TRƯỜNG HỢP CHƯA ĐĂNG NHẬP: BẮT BUỘC ĐĂNG NHẬP TRƯỚC KHI THANH TOÁN       */}
        {/* ========================================================================= */}
        {!activeUser ? (
          <div className="p-8 sm:p-10 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
              <Lock className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-black text-slate-900">
                Bạn cần đăng nhập trước khi thanh toán
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                Vui lòng đăng nhập hoặc tạo tài khoản để hệ thống tự động liên kết đơn hàng, kích hoạt khóa học và lưu trữ trọn đời trong tài khoản của bạn.
              </p>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onRequireLogin) onRequireLogin();
                }}
                className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-[#1261FF] to-[#0747C9] text-white font-extrabold rounded-xl shadow-lg hover:shadow-xl transition-all cursor-pointer text-sm uppercase tracking-wide flex items-center justify-center gap-2"
              >
                <User className="w-4 h-4" />
                <span>ĐĂNG NHẬP NGAY</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="w-full sm:w-auto px-6 py-3.5 border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold rounded-xl text-sm transition-colors cursor-pointer"
              >
                Để sau
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* ========================================================================= */}
            {/* STEP 1: XÁC NHẬN SẢN PHẨM, NHẬP MÃ ƯU ĐÃI & THÔNG TIN LIÊN HỆ (ẢNH SỐ 2)  */}
            {/* ========================================================================= */}
            {step === "info" && (
              <form onSubmit={handleCreateOrder} className="p-6 space-y-5">

                {/* HỘP 1: SẢN PHẨM ĐĂNG KÝ & TÍNH TOÁN GIÁ */}
                <div className="bg-[#EAF5FF] rounded-2xl p-4.5 border border-[#D9E8F8] space-y-3">
                  <span className="text-[11px] font-extrabold text-[#1261FF] uppercase tracking-wider block">
                    Sản phẩm đăng ký
                  </span>
                  <h3 className="font-extrabold text-[#10234A] text-base leading-snug">
                    {product.title}
                  </h3>

                  {/* Tạm tính */}
                  <div className="flex items-center justify-between text-xs text-[#526987] pt-2 border-t border-[#D9E8F8]">
                    <span>Tạm tính:</span>
                    <span className="font-bold text-slate-800">{originalPrice === 0 ? "0 đ" : formattedOriginalPrice}</span>
                  </div>

                  {/* Ô NHẬP MÃ ƯU ĐÃI DẠNG TEXTBOX + NÚT ÁP DỤNG (TUYỆT ĐỐI KHÔNG HIỆN SẴN MÃ NÀO) */}
                  <div className="space-y-2">
                    {!appliedCoupon ? (
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                          <input
                            type="text"
                            value={couponInput}
                            onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                            placeholder="NHẬP MÃ ƯU ĐÃI (NẾU CÓ)"
                            className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#D9E8F8] text-xs font-semibold text-[#10234A] uppercase focus:outline-none focus:border-[#1261FF] bg-white placeholder:normal-case placeholder:text-slate-400"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          disabled={isValidatingCoupon || !couponInput.trim()}
                          className="px-4 py-2 bg-[#1261FF] hover:bg-[#0747C9] text-white font-bold text-xs rounded-xl transition-colors disabled:opacity-50 cursor-pointer shrink-0 shadow-xs"
                        >
                          {isValidatingCoupon ? "Đang kiểm tra..." : "Áp dụng"}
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

                  {/* HIỂN THỊ XUỐNG PHÍA DƯỚI: SỐ TIỀN ĐƯỢC ƯU ĐÃI VÀ TỔNG THANH TOÁN */}
                  <div className="space-y-1.5 text-xs pt-2 border-t border-blue-200/60">
                    {discountAmount > 0 && (
                      <div className="flex items-center justify-between text-emerald-700 font-semibold">
                        <span>Số tiền ưu đãi ({appliedCoupon?.code}):</span>
                        <span className="font-bold">- {formattedDiscount}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[#10234A] pt-1 border-t border-blue-200/60 font-bold">
                      <span>Tổng thanh toán:</span>
                      <span className="text-lg font-extrabold text-[#1261FF]">
                        {currentFinalTotal === 0 ? "0 đ (Miễn phí)" : formattedFinalTotal}
                      </span>
                    </div>
                  </div>
                </div>

                {/* HỘP 2: THÔNG TIN LIÊN HỆ */}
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
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D9E8F8] text-sm text-[#10234A] focus:outline-none focus:border-[#1261FF] bg-slate-50/50"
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
                      <span>{currentFinalTotal === 0 ? "NHẬN SẢN PHẨM MIỄN PHÍ (0đ)" : "TIẾP TỤC THANH TOÁN"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </form>
            )}

            {/* ========================================================================= */}
            {/* STEP 2: MÀN HÌNH XÁC THỰC THANH TOÁN (ẢNH SỐ 3)                           */}
            {/* ========================================================================= */}
            {step === "qr" && (
              <div className="p-6 space-y-5">

                {/* HỘP A: CHI TIẾT ĐƠN HÀNG */}
                <div className="bg-[#F5FAFF] rounded-2xl p-4.5 border border-[#D9E8F8] space-y-3">
                  <div className="flex items-center justify-between border-b border-[#D9E8F8] pb-2.5">
                    <h3 className="font-extrabold text-[#10234A] text-sm">Chi tiết đơn hàng</h3>
                    <span className="text-xs font-bold text-[#1261FF] bg-[#EAF5FF] px-3 py-1 rounded-full border border-[#D9E8F8]">
                      Mã đơn: #HLO {orderCode}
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

                {/* HỘP B: THANH TOÁN QUA CHUYỂN KHOẢN NGÂN HÀNG (2 CỘT CHUẨN ẢNH 3) */}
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
                            alt="Mã QR Thanh Toán Ngân Hàng"
                            fill
                            unoptimized
                            className="object-contain p-1"
                          />
                        ) : (
                          <Loader2 className="w-8 h-8 text-[#1261FF] animate-spin" />
                        )}
                      </div>

                      <button
                        type="button"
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
                              type="button"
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
                              type="button"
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
                              HLO {orderCode}
                            </span>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(`HLO ${orderCode}`, "content")}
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
                        ⚠️ <span className="font-bold">Lưu ý:</span> Vui lòng chuyển đúng số tiền và giữ nguyên nội dung chuyển khoản <strong className="underline">HLO {orderCode}</strong> để hệ thống đối soát tự động.
                      </div>
                    </div>

                  </div>
                </div>

                {/* THÔNG BÁO LỖI NẾU BẤM KIỂM TRA MÀ CHƯA THANH TOÁN (YÊU CẦU CỦA USER) */}
                {statusCheckError && (
                  <div className="p-4 bg-rose-50 border-2 border-rose-300 rounded-2xl text-rose-800 space-y-2.5 animate-in fade-in">
                    <div className="flex items-start gap-2 font-bold text-xs leading-relaxed">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>{statusCheckError}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                      <a
                        href="https://zalo.me/0975949538"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                      >
                        <span>Liên hệ Zalo: 0975949538</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          if (onGoToHome) onGoToHome();
                        }}
                        className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
                      >
                        <Home className="w-3.5 h-3.5" />
                        <span>Trở về trang chủ</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* NÚT KIỂM TRA THANH TOÁN VÀ ĐỔI THÔNG TIN */}
                <div className="space-y-3 pt-1">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                    <div className="flex items-center gap-2 text-slate-700">
                      <Loader2 className="w-4 h-4 text-[#1261FF] animate-spin shrink-0" />
                      <span className="font-medium">
                        Hệ thống đang tự động đối soát giao dịch ngân hàng 24/7...
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => checkPaymentStatus(true)}
                      disabled={isManualChecking}
                      className="px-4 py-2 bg-[#1261FF] hover:bg-[#0747C9] disabled:bg-slate-300 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer shrink-0 shadow-xs flex items-center gap-1.5"
                    >
                      {isManualChecking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                      <span>{isManualChecking ? "Đang kiểm tra..." : "Kiểm tra thanh toán"}</span>
                    </button>
                  </div>

                  {/* NÚT GIẢ LẬP THANH TOÁN THÀNH CÔNG (CHỈ HIỂN THỊ TRÊN MÔI TRƯỜNG DEV / LOCAL) */}
                  {process.env.NODE_ENV === "development" && (
                    <div className="p-3.5 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs shadow-xs">
                      <div className="flex items-center gap-2 text-amber-900 font-medium">
                        <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>
                          <strong>Môi trường Local / Test:</strong> Ngân hàng không gửi Webhook về localhost. Bấm nút để giả lập duyệt tiền và kiểm tra luồng cấp khóa học:
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleSimulatePaymentSuccess}
                        disabled={isSimulating}
                        className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer shrink-0 shadow-md flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        {isSimulating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                        <span>{isSimulating ? "Đang xử lý..." : "⚡ Giả lập thanh toán thành công"}</span>
                      </button>
                    </div>
                  )}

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

            {/* ========================================================================= */}
            {/* STEP 3: THANH TOÁN THÀNH CÔNG -> CHUYỂN TỚI KHÓA HỌC CỦA TÔI              */}
            {/* ========================================================================= */}
            {step === "success" && (
              <div className="p-8 text-center space-y-6 animate-in fade-in zoom-in-95">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle2 className="w-10 h-10" />
                </div>

                <div className="space-y-2.5">
                  <h3 className="text-xl md:text-2xl font-extrabold text-[#10234A]">
                    Thanh Toán thành công!
                  </h3>
                  <div className="inline-block max-w-xl mx-auto bg-emerald-50 py-2.5 px-5 rounded-xl border border-emerald-200 shadow-2xs">
                    <p className="text-xs sm:text-sm font-bold text-emerald-700 whitespace-nowrap">
                      Khóa học đã được kích hoạt và thêm vào tài khoản của bạn.
                    </p>
                  </div>
                </div>

                <div className="bg-[#F5FAFF] p-4.5 rounded-2xl border border-[#D9E8F8] text-xs text-left space-y-2">
                  <p className="font-bold text-[#10234A] border-b border-[#D9E8F8] pb-1.5">Thông tin đơn hàng đã kích hoạt:</p>
                  <ul className="space-y-1.5 text-[#526987]">
                    <li>• <strong>Mã đơn hàng</strong>: #HLO {orderCode || "000000"}</li>
                    <li>• <strong>Email nhận</strong>: {email}</li>
                    <li>• <strong>Sản phẩm</strong>: {product.title}</li>
                    <li>• <strong>Số tiền</strong>: {serverTotal > 0 ? `${serverTotal.toLocaleString("vi-VN")} đ` : "Miễn phí (0đ)"}</li>
                    <li>• <strong>Trạng thái</strong>: Đã kích hoạt</li>
                  </ul>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => {
                      onClose();
                      if (onGoToMyCourses) onGoToMyCourses();
                    }}
                    className="w-full sm:w-auto bg-[#1261FF] hover:bg-[#0747C9] text-white font-extrabold rounded-xl py-3.5 px-8 justify-center gap-2 cursor-pointer shadow-lg text-sm uppercase tracking-wide flex items-center"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>VÀO KHÓA HỌC CỦA TÔI</span>
                  </Button>
                </div>
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
};
