"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/layout/Container";
import { createClient } from "@/lib/supabase/client";
import { KeyRound, Mail, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function QuenMatKhauPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.trim()) {
      setErrorMsg("Vui lòng nhập địa chỉ email.");
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);

    try {
      const supabase = createClient();
      const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${origin}/dat-lai-mat-khau`,
      });

      if (error) {
        throw error;
      }

      setIsSent(true);
    } catch (err: unknown) {
      const e = err as Error;
      // Friendly message (do not expose whether email exists or error detail)
      if (e?.message?.includes("rate limit")) {
        setErrorMsg("Hệ thống đang bận. Thầy/Cô vui lòng đợi ít phút trước khi thử lại.");
      } else {
        setIsSent(true); // Always display success info to prevent account enumeration
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      <Header />

      <main id="main-content" className="flex-1 py-12 flex items-center justify-center">
        <Container>
          <div className="max-w-md mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <KeyRound className="w-7 h-7" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Quên Mật Khẩu
              </h1>
              <p className="text-xs text-slate-500 leading-relaxed">
                Nhập email đã đăng ký tài khoản để nhận liên kết đặt lại mật khẩu mới.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span className="font-semibold leading-relaxed">{errorMsg}</span>
              </div>
            )}

            {isSent ? (
              <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 space-y-3">
                <div className="flex items-center gap-2 font-bold text-emerald-700 text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Đã gửi yêu cầu khôi phục</span>
                </div>
                <p className="leading-relaxed font-medium">
                  Nếu địa chỉ email <strong>{email}</strong> đã được đăng ký trên hệ thống, một liên kết đặt lại mật khẩu đã được gửi tới hộp thư của Thầy/Cô. Vui lòng kiểm tra hộp thư (bao gồm cả thư rác / Spam) để mở liên kết.
                </p>
                <div className="pt-2">
                  <Link
                    href="/dang-nhap"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline"
                  >
                    <span>Quay lại trang Đăng nhập</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Địa chỉ Email đăng ký
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="thayco@gmail.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-900"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm justify-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
                >
                  <span>{isLoading ? "Đang gửi yêu cầu..." : "Gửi Email Khôi Phục"}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </form>
            )}

            <div className="text-center pt-2">
              <p className="text-xs text-slate-600">
                Đã nhớ mật khẩu?{" "}
                <Link href="/dang-nhap" className="text-blue-600 font-bold hover:underline">
                  Đăng nhập ngay
                </Link>
              </p>
            </div>
          </div>
        </Container>
      </main>

      <Footer />
    </div>
  );
}
