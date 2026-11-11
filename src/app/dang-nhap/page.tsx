"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Header } from "@/components/layout/Header";
import { useAuth } from "@/context/AuthContext";
import {
  Briefcase,
  Sparkles,
  Box,
  GraduationCap,
  Gift,
  Mail,
  Lock,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { sanitizeRedirectUrl } from "@/lib/safe-redirect";

function DangNhapForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = sanitizeRedirectUrl(searchParams.get("redirect"));
  const urlError = searchParams.get("error");

  const { user, login, loginWithGoogle, isLoading: authLoading, canAccessAdmin } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [authError, setAuthError] = useState<string | null>(
    urlError === "UnauthorizedAdmin" || urlError === "UnauthorizedAccess"
      ? "Tài khoản của Thầy/Cô chưa được phân quyền truy cập khu vực này."
      : null
  );

  const [showEmailLoginForm, setShowEmailLoginForm] = useState(true);

  // If user is already logged in with admin/teacher privileges, redirect to /admin or redirectTarget
  React.useEffect(() => {
    if (!authLoading && user) {
      if (redirectTarget && redirectTarget !== "/dang-nhap" && redirectTarget !== "/tai-khoan") {
        router.replace(redirectTarget);
      } else if (canAccessAdmin || user.role === "admin" || user.role === "teacher") {
        router.replace("/admin");
      }
    }
  }, [user, authLoading, canAccessAdmin, redirectTarget, router]);

  const handleGoogleLoginClick = async () => {
    if (!acceptedTerms) return;
    setAuthError(null);
    setIsLoading(true);
    try {
      await loginWithGoogle();
    } catch (err: unknown) {
      const e = err as Error;
      setAuthError(e?.message || "Đã xảy ra lỗi đăng nhập Google.");
      setIsLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms) {
      setAuthError("Thầy/Cô vui lòng đồng ý với Điều khoản sử dụng trước khi đăng nhập.");
      return;
    }
    setAuthError(null);
    setIsLoading(true);

    try {
      const loggedUser = await login(email.trim().toLowerCase(), password);
      setIsLoading(false);
      if (loggedUser) {
        const hasAdminAccess =
          loggedUser.role === "admin" ||
          loggedUser.role === "teacher" ||
          (loggedUser.roles &&
            loggedUser.roles.some((r: string) =>
              ["super_admin", "content_admin", "teacher_curriculum", "teacher_classroom", "editor"].includes(r)
            ));

        if (redirectTarget && redirectTarget !== "/dang-nhap") {
          router.push(redirectTarget);
        } else if (hasAdminAccess) {
          router.push("/admin");
        } else {
          router.push("/tai-khoan");
        }
      }
    } catch (err: unknown) {
      const e = err as Error;
      setIsLoading(false);
      setAuthError(e?.message || "Đăng nhập thất bại. Thầy/Cô vui lòng kiểm tra lại email và mật khẩu.");
    }
  };

  return (
    <div className="login-page min-h-screen flex flex-col">
      <Header />

      <main id="main-content" className="flex-1 flex items-center justify-center py-8 lg:py-14 px-4">
        <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          <div className="login-branding lg:col-span-6 space-y-6 text-left">
            <div className="login-brand-logo"><BrandLogo /></div>
            <h1 className="sr-only">Giáo Viên Công Nghệ</h1>
            <p className="login-brand-description">Kho học liệu, bài giảng điện tử, trợ lý AI giúp Thầy/Cô tối ưu hiệu suất làm việc</p>

            <div className="space-y-3 pt-2">
              <div className="login-feature border rounded-2xl p-3.5 sm:p-4 flex items-center gap-3.5 backdrop-blur-md transition-all shadow-sm">
                <div className="w-9 h-9 rounded-xl login-feature-icon border flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5 text-blue-600" />
                </div>
                <span className="text-xs sm:text-sm font-semibold">
                  Kho học liệu theo môn học và cấp học
                </span>
              </div>

              <div className="login-feature border rounded-2xl p-3.5 sm:p-4 flex items-center gap-3.5 backdrop-blur-md transition-all shadow-sm">
                <div className="w-9 h-9 rounded-xl login-feature-icon border flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 text-blue-600" />
                </div>
                <span className="text-xs sm:text-sm font-semibold">
                  Trợ lý AI hỗ trợ soạn bài và ra đề kiểm tra
                </span>
              </div>

              <div className="login-feature border rounded-2xl p-3.5 sm:p-4 flex items-center gap-3.5 backdrop-blur-md transition-all shadow-sm">
                <div className="w-9 h-9 rounded-xl login-feature-icon border flex items-center justify-center shrink-0">
                  <Box className="w-5 h-5 text-blue-600" />
                </div>
                <span className="text-xs sm:text-sm font-semibold">
                  Bài giảng điện tử và ý tưởng hoạt động lớp học
                </span>
              </div>

              <div className="login-feature border rounded-2xl p-3.5 sm:p-4 flex items-center gap-3.5 backdrop-blur-md transition-all shadow-sm">
                <div className="w-9 h-9 rounded-xl login-feature-icon border flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5 text-blue-600" />
                </div>
                <span className="text-xs sm:text-sm font-semibold">
                  Khóa học ứng dụng công nghệ và AI
                </span>
              </div>

              <div className="login-feature border rounded-2xl p-3.5 sm:p-4 flex items-center gap-3.5 backdrop-blur-md transition-all shadow-sm">
                <div className="w-9 h-9 rounded-xl login-feature-icon border flex items-center justify-center shrink-0">
                  <Gift className="w-5 h-5 text-blue-600" />
                </div>
                <span className="text-xs sm:text-sm font-semibold">
                  Tài nguyên miễn phí và chia sẻ kinh nghiệm giảng dạy
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-white text-slate-800 rounded-[2.5rem] p-6 sm:p-10 shadow-2xl space-y-6 border border-white/20">
              
              <div className="text-center space-y-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Đăng nhập
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-md mx-auto">
                  Đăng nhập để bắt đầu sử dụng hệ thống. Thầy/Cô vui lòng nhập email và mật khẩu tài khoản.
                </p>
              </div>

              {authError && (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs sm:text-sm text-rose-700 space-y-2 text-left">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                    <span className="font-semibold leading-relaxed">{authError}</span>
                  </div>
                  <div className="pt-1.5 border-t border-rose-200/60 flex flex-wrap items-center gap-3 text-xs font-bold text-rose-900">
                    <Link href="/quen-mat-khau" className="underline hover:text-blue-600">
                      &rarr; Bấm vào đây nếu Quên mật khẩu
                    </Link>
                  </div>
                </div>
              )}

              <div className="bg-[#F8FAFC] border-l-4 border-l-[#2F80ED] border border-slate-200/80 rounded-2xl p-4 sm:p-5 text-[12px] sm:text-[13px] text-slate-600 space-y-3 leading-relaxed max-h-[160px] overflow-y-auto text-left shadow-inner">
                <p>
                  Bằng việc tải lên (upload) bất kỳ hình ảnh, âm thanh, hoặc dữ liệu nào, bạn cam kết sở hữu hợp pháp hoặc được sự cho phép của chủ sở hữu bản quyền. Hệ thống có toàn quyền gỡ bỏ ngay lập tức và không cần thông báo trước đối với các nội dung bị khiếu nại.
                </p>
                <p className="font-semibold text-slate-700">
                  Khi bạn đăng nhập là bạn đồng ý với các điều khoản trên.
                </p>
              </div>

              <label className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 font-medium cursor-pointer leading-tight text-left">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <span>
                  Tôi đã đọc và đồng ý với Điều khoản sử dụng &amp;{" "}
                  <Link href="/chinh-sach-bao-mat" target="_blank" className="text-blue-600 font-bold underline hover:text-blue-800">
                    Chính sách bảo mật
                  </Link>{" "}
                  hệ thống.
                </span>
              </label>

              <div className="space-y-3 pt-1">
                <button
                  type="button"
                  onClick={handleGoogleLoginClick}
                  disabled={!acceptedTerms || isLoading}
                  className="w-full py-3.5 px-4 bg-white hover:bg-slate-50 border border-slate-300 rounded-2xl text-slate-800 font-bold text-sm sm:text-base flex items-center justify-center gap-3 shadow-sm hover:shadow-md transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  <span>Đăng nhập bằng Google</span>
                </button>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-3">
                <button
                  type="button"
                  onClick={() => setShowEmailLoginForm(!showEmailLoginForm)}
                  className="w-full flex items-center justify-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 transition-colors py-1 cursor-pointer"
                >
                  <span>
                    {showEmailLoginForm
                      ? "Đăng nhập bằng Email & Mật khẩu"
                      : "Mở form Đăng nhập bằng Email"}
                  </span>
                  {showEmailLoginForm ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {showEmailLoginForm && (
                  <div className="space-y-4 pt-2">
                    <form onSubmit={handleLoginSubmit} className="space-y-3 text-left">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Địa chỉ Email
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Nhập địa chỉ email của Thầy/Cô"
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-900"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-semibold text-slate-700">
                            Mật khẩu
                          </label>
                          <Link
                            href="/quen-mat-khau"
                            className="text-xs text-blue-600 hover:underline font-semibold"
                          >
                            Quên mật khẩu?
                          </Link>
                        </div>
                        <div className="relative">
                          <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-900"
                          />
                        </div>
                      </div>

                      <Button
                        type="submit"
                        disabled={isLoading || !acceptedTerms}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs justify-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
                      >
                        <span>{isLoading ? "Đang xử lý..." : "Đăng Nhập Bằng Email"}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </form>
                  </div>
                )}
              </div>

              <div className="text-center pt-2">
                <p className="text-xs text-slate-600">
                  Chưa có tài khoản?{" "}
                  <Link href="/dang-ky" className="text-blue-600 font-bold hover:underline">
                    Đăng ký tài khoản ngay
                  </Link>
                </p>
              </div>

            </div>
          </div>

        </div>
      </main>

      <footer className="py-6 text-center text-blue-700 text-xs sm:text-sm font-medium tracking-wide">
        Dành cho giáo viên và học sinh
      </footer>
    </div>
  );
}

export default function DangNhapPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-slate-500">Đang tải trang đăng nhập...</div>}>
      <DangNhapForm />
    </Suspense>
  );
}
