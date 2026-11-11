"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/layout/Container";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle,
  Clock,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function ContactPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !message) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
    }, 600);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-[#10234A] font-sans">
      <Header />

      {/* HERO BANNER */}
      <section className="bg-gradient-to-r from-[#0B3C91] via-[#1261FF] to-[#0747C9] text-white py-12 sm:py-16">
        <Container>
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-bold text-blue-200 uppercase tracking-wider bg-white/10 px-3 py-1 rounded-full border border-white/20 inline-block">
              Hỗ trợ 24/7
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-white">
              Liên Hệ &amp; Hỗ Trợ Giáo Viên
            </h1>
            <p className="text-blue-100 text-sm sm:text-base leading-relaxed">
              Chúng tôi luôn sẵn sàng lắng nghe, giải đáp thắc mắc và hỗ trợ Thầy/Cô trong quá trình trải nghiệm và ứng dụng công nghệ vào giảng dạy.
            </p>
          </div>
        </Container>
      </section>

      {/* MAIN CONTENT */}
      <main id="main-content" className="flex-1 py-12">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT 5 COLS: CONTACT INFO */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-md space-y-6">
                <h2 className="text-xl font-extrabold text-[#10234A]">
                  Thông tin liên hệ chính thức
                </h2>

                <div className="space-y-4 text-xs sm:text-sm text-slate-700">
                  <div className="flex items-start gap-3 p-3 rounded-2xl bg-blue-50/50 border border-blue-100">
                    <div className="p-2.5 rounded-xl bg-blue-600 text-white shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="font-bold text-slate-900 block">Email hỗ trợ</span>
                      <span className="text-slate-600">support@giaoviencongnghe.com</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-2xl bg-emerald-50/50 border border-emerald-100">
                    <div className="p-2.5 rounded-xl bg-emerald-600 text-white shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="font-bold text-slate-900 block">Hotline tư vấn</span>
                      <span className="text-slate-600">1900 6868 (Giờ hành chính)</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-2xl bg-purple-50/50 border border-purple-100">
                    <div className="p-2.5 rounded-xl bg-purple-600 text-white shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="font-bold text-slate-900 block">Trụ sở chính</span>
                      <span className="text-slate-600">Hà Nội &amp; TP. Hồ Chí Minh, Việt Nam</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-2xl bg-amber-50/50 border border-amber-100">
                    <div className="p-2.5 rounded-xl bg-amber-600 text-white shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="font-bold text-slate-900 block">Thời gian làm việc</span>
                      <span className="text-slate-600">Thứ 2 - Thứ 7: 8h00 - 18h00</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* FAQ HELPER BOX */}
              <div className="bg-gradient-to-br from-[#1261FF] to-[#0747C9] text-white rounded-3xl p-6 shadow-md space-y-3">
                <h3 className="font-extrabold text-base flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-amber-300" />
                  <span>Câu hỏi thường gặp?</span>
                </h3>
                <p className="text-xs text-blue-100 leading-relaxed">
                  Thầy/Cô có thể tham khảo mục Hướng dẫn sử dụng để xem nhanh các video và tài liệu hướng dẫn kích hoạt khóa học &amp; tải học liệu.
                </p>
                <Link href="/huong-dan" className="inline-block pt-1">
                  <span className="text-xs font-bold text-amber-300 hover:underline">
                    Xem hướng dẫn chi tiết &rarr;
                  </span>
                </Link>
              </div>
            </div>

            {/* RIGHT 7 COLS: FORM */}
            <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-md">
              {submitted ? (
                <div className="py-16 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200 shadow-inner">
                    <CheckCircle className="w-10 h-10" />
                  </div>
                  <h2 className="text-2xl font-extrabold text-[#10234A]">Gửi tin nhắn thành công!</h2>
                  <p className="text-slate-600 text-sm max-w-md mx-auto leading-relaxed">
                    Cảm ơn Thầy/Cô đã liên hệ với <strong>Giáo Viên Công Nghệ</strong>. Bộ phận hỗ trợ sẽ phản hồi lại Thầy/Cô qua Email <strong>{email}</strong> trong thời gian sớm nhất.
                  </p>
                  <Button
                    onClick={() => { setSubmitted(false); setMessage(""); }}
                    className="bg-[#1261FF] hover:bg-[#0747C9] text-white rounded-xl text-xs font-bold px-6 py-2.5 mt-2"
                  >
                    Gửi tin nhắn khác
                  </Button>
                </div>
              ) : (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#10234A]">Gửi tin nhắn hỗ trợ</h2>
                    <p className="text-xs text-slate-500">Vui lòng điền thông tin bên dưới, chúng tôi sẽ phản hồi trong vòng 24 giờ.</p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Họ và tên Thầy/Cô *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ví dụ: Thầy Nguyễn Văn A"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Địa chỉ Email *</label>
                        <input
                          type="email"
                          required
                          placeholder="giaovien@school.edu.vn"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Số điện thoại</label>
                        <input
                          type="tel"
                          placeholder="0912 xxx xxx"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Nội dung tin nhắn / Thắc mắc *</label>
                      <textarea
                        required
                        rows={5}
                        placeholder="Thầy/Cô cần hỗ trợ về khóa học, thanh toán hay góp ý tính năng..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-[#1261FF] hover:bg-[#0747C9] text-white font-extrabold rounded-xl py-3 justify-center text-sm shadow-md shadow-blue-500/20 gap-2 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{isSubmitting ? "Đang gửi..." : "GỬI TIN NHẮN HỖ TRỢ"}</span>
                    </Button>
                  </form>
                </div>
              )}
            </div>

          </div>
        </Container>
      </main>

      <Footer />
    </div>
  );
}
