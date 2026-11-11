"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/layout/Container";
import { useAuth } from "@/context/AuthContext";
import { UserPlus, Mail, Lock, User, ArrowRight, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function DangKyPage() {
  const router = useRouter();
  const { signup } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successConfirmation, setSuccessConfirmation] = useState<boolean>(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setErrorMsg("Mật khẩu nhập lại không trùng khớp!");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Mật khẩu phải chứa ít nhất 6 ký tự!");
      return;
    }
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const res = await signup(fullName, email, password);
      setIsLoading(false);

      if (res.needsEmailConfirmation) {
        setRegisteredEmail(email);
        setSuccessConfirmation(true);
      } else {
        router.push("/tai-khoan");
      }
    } catch (err: unknown) {
      const e = err as Error;
      setIsLoading(false);
      setErrorMsg(e?.message || "Đăng ký thất bại. Thầy/Cô vui lòng kiểm tra lại thông tin.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />

      <main id="main-content" className="flex-1 py-12 flex items-center justify-center">
        <Container>
          <div className="max-w-md mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <UserPlus className="w-7 h-7" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Đăng Ký Tài Khoản Member
              </h1>
              <p className="text-xs text-slate-500">
                Tạo tài khoản giáo viên thành viên để lưu trữ khóa học và học liệu đã mua.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span className="font-semibold leading-relaxed">{errorMsg}</span>
              </div>
            )}

            {successConfirmation ? (
              <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 space-y-3">
                <div className="font-bold text-sm text-emerald-900">
                  Đăng Ký Tài Khoản Thành Công!
                </div>
                <p className="leading-relaxed font-medium">
                  Hệ thống đã gửi một liên kết xác nhận tới địa chỉ email <strong>{registeredEmail}</strong>.
                </p>
                <p className="leading-relaxed text-emerald-700">
                  Thầy/Cô vui lòng mở hộp thư (kiểm tra cả mục <strong>Thư rác / Spam</strong>) và bấm nút xác thực tài khoản trước khi đăng nhập.
                </p>
                <div className="pt-3 border-t border-emerald-200 flex items-center justify-between">
                  <Link
                    href="/dang-nhap"
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-center text-xs uppercase"
                  >
                    Tới trang Đăng nhập
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <form onSubmit={handleSignupSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Họ và tên Giáo viên
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Nguyễn Văn An"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-900"
                      />
                    </div>
                  </div>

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
                        placeholder="thayco@gmail.com"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Mật khẩu
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nhập lại mật khẩu
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-900"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm justify-center gap-2 shadow-md shadow-emerald-500/20 cursor-pointer disabled:opacity-50"
                  >
                    <span>{isLoading ? "Đang tạo tài khoản..." : "Tạo Tài Khoản Member"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </form>

                <div className="text-center pt-2">
                  <p className="text-xs text-slate-600">
                    Đã có tài khoản?{" "}
                    <Link href="/dang-nhap" className="text-emerald-600 font-bold hover:underline">
                      Đăng nhập ngay
                    </Link>
                  </p>
                </div>
              </>
            )}
          </div>
        </Container>
      </main>

      <Footer />
    </div>
  );
}
