/* eslint-disable react/no-unescaped-entities */
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/layout/Container";
import {
  ShieldCheck,
  Lock,
  FileText,
  User,
  CreditCard,
  Layers,
  Cookie,
  Bot,
  Database,
  ShieldAlert,
  UserCheck,
  ExternalLink,
  RefreshCw,
  Mail,
  ChevronRight,
  Info,
} from "lucide-react";

interface TocSection {
  id: string;
  title: string;
  icon: React.ElementType;
}

const TOC_SECTIONS: TocSection[] = [
  { id: "sec-1", title: "1. Thông tin đơn vị vận hành", icon: User },
  { id: "sec-2", title: "2. Thông tin được thu thập và xử lý", icon: FileText },
  { id: "sec-3", title: "3. Mục đích xử lý thông tin", icon: ShieldCheck },
  { id: "sec-4", title: "4. Thanh toán và cấp quyền truy cập", icon: CreditCard },
  { id: "sec-5", title: "5. Các bên tham gia xử lý dữ liệu", icon: Layers },
  { id: "sec-6", title: "6. Cookie và công nghệ tương tự", icon: Cookie },
  { id: "sec-7", title: "7. Công cụ AI và thông tin học sinh", icon: Bot },
  { id: "sec-8", title: "8. Lưu trữ và xóa dữ liệu", icon: Database },
  { id: "sec-9", title: "9. Bảo vệ thông tin", icon: Lock },
  { id: "sec-10", title: "10. Quyền và yêu cầu của bạn", icon: UserCheck },
  { id: "sec-11", title: "11. Liên kết cộng đồng & Bên ngoài", icon: ExternalLink },
  { id: "sec-12", title: "12. Thay đổi chính sách", icon: RefreshCw },
  { id: "sec-13", title: "13. Thông tin liên hệ", icon: Mail },
];

export default function PrivacyPolicyPage() {
  const [activeSection, setActiveSection] = useState<string>("sec-1");

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 180;
      for (const sec of TOC_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(sec.id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const top = el.offsetTop - 100;
      window.scrollTo({ top, behavior: "smooth" });
      setActiveSection(id);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-[#10234A] font-sans">
      <Header />

      {/* HERO BANNER */}
      <section className="bg-gradient-to-r from-[#0B3C91] via-[#1261FF] to-[#0747C9] text-white py-12 sm:py-16">
        <Container>
          <div className="max-w-4xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold text-blue-200 uppercase tracking-wider bg-white/10 px-3.5 py-1 rounded-full border border-white/20">
                Chính sách bảo mật dữ liệu
              </span>
              <span className="text-xs font-bold text-amber-200 bg-amber-500/20 px-3 py-1 rounded-full border border-amber-300/30">
                Bản dự thảo ngày: 27/09/2026
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white leading-tight">
              CHÍNH SÁCH BẢO MẬT TÀI KHOẢN &amp; DỮ LIỆU CÁ NHÂN
            </h1>
            <p className="text-blue-100 text-xs sm:text-sm leading-relaxed max-w-3xl">
              Giáo Viên Công Nghệ (giaoviencongnghe.com) tôn trọng quyền riêng tư của người sử dụng. Chính sách này giải thích cách thức thông tin được xử lý khi Thầy/Cô đăng ký tài khoản, mua và sử dụng khóa học, học liệu hoặc các công cụ AI trên website.
            </p>
          </div>
        </Container>
      </section>

      {/* MAIN CONTENT AREA */}
      <main id="main-content" className="flex-1 py-10 sm:py-14">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* LEFT 4 COLS: STICKY TABLE OF CONTENTS (MỤC LỤC) */}
            <aside className="lg:col-span-4 sticky top-24 space-y-4 hidden lg:block">
              <div className="bg-white rounded-3xl p-5 border border-[#D9E8F8] shadow-xs space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-[#10234A] font-extrabold text-sm uppercase tracking-wide">
                  <ShieldCheck className="w-4 h-4 text-[#1261FF]" />
                  <span>Mục Lục Chính Sách</span>
                </div>
                <nav className="space-y-1 max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
                  {TOC_SECTIONS.map((sec) => {
                    const Icon = sec.icon;
                    const isActive = activeSection === sec.id;
                    return (
                      <button
                        key={sec.id}
                        onClick={() => scrollToSection(sec.id)}
                        className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                          isActive
                            ? "bg-[#1261FF] text-white font-bold shadow-xs"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 truncate pr-1">
                          <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
                          <span className="truncate">{sec.title}</span>
                        </div>
                        <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-white" : "opacity-0"}`} />
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* QUICK CONTACT BOX */}
              <div className="bg-blue-50/80 rounded-3xl p-5 border border-blue-200 space-y-3 text-xs text-blue-900">
                <span className="font-bold block text-blue-950 text-sm">Cần hỗ trợ về Dữ liệu?</span>
                <p className="text-[#526987]">
                  Nếu Thầy/Cô muốn yêu cầu xem, chỉnh sửa hoặc xóa dữ liệu cá nhân, vui lòng liên hệ trực tiếp:
                </p>
                <a
                  href="mailto:huenguyenvideoai@gmail.com"
                  className="inline-flex items-center gap-1.5 font-extrabold text-[#1261FF] hover:underline"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>huenguyenvideoai@gmail.com</span>
                </a>
              </div>
            </aside>

            {/* RIGHT 8 COLS: FULL POLICY CONTENT */}
            <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-10 border border-[#D9E8F8] shadow-xs space-y-10 text-xs sm:text-sm text-slate-700 leading-relaxed">

              {/* INTRO NOTICE */}
              <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl text-xs text-amber-900 flex items-start gap-3">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold block text-amber-950">Lưu ý quan trọng:</span>
                  <p>
                    Trong chính sách này, <strong>"chúng tôi"</strong> chỉ bên vận hành Giáo Viên Công Nghệ; <strong>"bạn"</strong> chỉ người sử dụng dịch vụ (Thầy/Cô giáo, thành viên hệ thống).
                  </p>
                </div>
              </div>

              {/* SECTION 1 */}
              <section id="sec-1" className="space-y-3 scroll-mt-28">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <User className="w-5 h-5 text-[#1261FF]" />
                  <h2 className="text-lg font-extrabold text-[#10234A]">1. Thông tin đơn vị vận hành</h2>
                </div>
                <div className="space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-xs">
                  <p>• <strong>Người vận hành</strong>: Huệ Nguyễn</p>
                  <p>• <strong>Website chính thức</strong>: <a href="https://giaoviencongnghe.com" target="_blank" rel="noopener noreferrer" className="text-[#1261FF] font-bold hover:underline">https://giaoviencongnghe.com</a></p>
                  <p>• <strong>Email tiếp nhận yêu cầu dữ liệu cá nhân</strong>: <a href="mailto:huenguyenvideoai@gmail.com" className="text-[#1261FF] font-bold hover:underline">huenguyenvideoai@gmail.com</a></p>
                </div>
              </section>

              {/* SECTION 2 */}
              <section id="sec-2" className="space-y-4 border-t border-slate-100 pt-8 scroll-mt-28">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <FileText className="w-5 h-5 text-[#1261FF]" />
                  <h2 className="text-lg font-extrabold text-[#10234A]">2. Thông tin được thu thập và xử lý</h2>
                </div>

                <div className="space-y-3">
                  <h3 className="font-bold text-[#10234A] text-sm">a) Thông tin tài khoản và liên hệ</h3>
                  <p>Tùy thuộc vào chức năng bạn sử dụng, các thông tin được xử lý gồm:</p>
                  <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                    <li>Địa chỉ Email, họ và tên hiển thị.</li>
                    <li>Số điện thoại liên hệ.</li>
                    <li>Ảnh đại diện (avatar).</li>
                    <li>Đơn vị công tác (Trường học), cấp học và môn giảng dạy nếu bạn chủ động cung cấp tại trang Tài khoản.</li>
                    <li>Mã tài khoản (User ID) và thông tin cần thiết để duy trì phiên đăng nhập bảo mật.</li>
                  </ul>
                  <p className="text-slate-600">
                    • <strong>Đăng ký bằng Email &amp; Mật khẩu</strong>: Thông tin xác thực được xử lý qua hệ thống bảo mật Supabase Auth. Bạn không cần cung cấp mật khẩu cho bất kỳ nhân sự hỗ trợ nào.
                    <br />
                    • <strong>Đăng nhập bằng Google</strong>: Chúng tôi chỉ nhận thông tin hồ sơ cơ bản (Họ tên, Email, Ảnh đại diện) theo phạm vi cấp quyền tiêu chuẩn của Google. Đăng nhập Google <strong>không có nghĩa</strong> bạn cho phép chúng tôi đọc nội dung Gmail hay Google Drive.
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  <h3 className="font-bold text-[#10234A] text-sm">b) Thông tin đơn hàng và thanh toán</h3>
                  <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                    <li>Mã đơn hàng, sản phẩm đăng ký (Khóa học, Học liệu, Công cụ AI) và giá bán tại thời điểm mua.</li>
                    <li>Mã ưu đãi (Coupon), số tiền giảm giá và tổng thanh toán.</li>
                    <li>Email và số điện thoại liên hệ của đơn hàng.</li>
                    <li>Mã giao dịch ngân hàng, số tiền, nội dung chuyển khoản, thời điểm và trạng thái đối soát từ cổng thanh toán SePay.</li>
                  </ul>
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-medium">
                    🚫 <strong>Cam kết an toàn:</strong> Chúng tôi tuyệt đối <strong>không yêu cầu</strong> bạn cung cấp mật khẩu ngân hàng, mã OTP hoặc thông tin đăng nhập ứng dụng ngân hàng.
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <h3 className="font-bold text-[#10234A] text-sm">c) Thông tin sử dụng khóa học &amp; kỹ thuật</h3>
                  <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                    <li>Danh sách khóa học/học liệu đã được cấp quyền, vị trí bài học truy cập gần nhất và tiến độ hoàn thành.</li>
                    <li>Thông tin kỹ thuật: Địa chỉ IP, loại trình duyệt, thiết bị, thời điểm truy cập và nhật ký sự cố hạ tầng Vercel / Supabase. Chúng tôi không mặc định toàn bộ dữ liệu kỹ thuật là ẩn danh tuyệt đối.</li>
                  </ul>
                </div>
              </section>

              {/* SECTION 3 */}
              <section id="sec-3" className="space-y-4 border-t border-slate-100 pt-8 scroll-mt-28">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <h2 className="text-lg font-extrabold text-[#10234A]">3. Mục đích xử lý thông tin</h2>
                </div>
                <p>Thông tin được thu thập và xử lý nhằm mục đích:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                    <span className="font-bold text-[#10234A] block">1. Quản lý tài khoản</span>
                    <p className="text-slate-600">Tạo tài khoản, xác thực người dùng và duy trì phiên đăng nhập an toàn.</p>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                    <span className="font-bold text-[#10234A] block">2. Đơn hàng &amp; Thanh toán</span>
                    <p className="text-slate-600">Xử lý tạo đơn, áp dụng mã giảm giá và đối soát tự động qua ngân hàng SePay.</p>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                    <span className="font-bold text-[#10234A] block">3. Cấp quyền sở hữu trọn đời</span>
                    <p className="text-slate-600">Cấp quyền học, tải tài liệu và lưu giữ tiến độ học tập trên tài khoản.</p>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                    <span className="font-bold text-[#10234A] block">4. Hỗ trợ &amp; Bảo mật</span>
                    <p className="text-slate-600">Gửi hướng dẫn sản phẩm, giải quyết khiếu nại và ngăn chặn gian lận hệ thống.</p>
                  </div>
                </div>
                <p className="text-slate-500 text-xs">
                  * Các thông tin bắt buộc được đánh dấu (*) tại biểu mẫu. Nếu không cung cấp, bạn có thể không thể hoàn thành chức năng tương ứng (ví dụ: không tạo được đơn hàng hoặc không nhận được tài khoản).
                </p>
              </section>

              {/* SECTION 4 */}
              <section id="sec-4" className="space-y-4 border-t border-slate-100 pt-8 scroll-mt-28">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  <h2 className="text-lg font-extrabold text-[#10234A]">4. Thanh toán và cấp quyền truy cập</h2>
                </div>
                <ul className="list-disc pl-5 space-y-2 text-slate-600">
                  <li>Website sử dụng giải pháp tích hợp tự động **SePay** để xác nhận giao dịch chuyển khoản ngân hàng qua VietQR.</li>
                  <li>Việc bấm nút tạo đơn hoặc gửi ảnh biên lai **không tự chứng minh** giao dịch đã thành công. Quyền học chỉ được cấp sau khi hệ thống ngân hàng ghi nhận chuyển khoản hợp lệ.</li>
                  <li>Email và số điện thoại được sử dụng để hỗ trợ đối soát đơn hàng và gửi sản phẩm. Việc nhập các thông tin này không đồng nghĩa với việc đã xác minh thanh toán thành công.</li>
                  <li>Dữ liệu đối soát từ SePay chỉ chứa thông tin dòng tiền giao dịch ngân hàng, tuyệt đối không chứa thông tin đăng nhập ứng dụng ngân hàng.</li>
                </ul>
              </section>

              {/* SECTION 5 */}
              <section id="sec-5" className="space-y-4 border-t border-slate-100 pt-8 scroll-mt-28">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Layers className="w-5 h-5 text-purple-600" />
                  <h2 className="text-lg font-extrabold text-[#10234A]">5. Các bên tham gia xử lý dữ liệu (Third-party Processors)</h2>
                </div>
                <p>Để phục vụ vận hành hệ thống, dữ liệu được xử lý thông qua hạ tầng của các đối tác công nghệ uy tín:</p>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse border border-slate-200 rounded-xl">
                    <thead>
                      <tr className="bg-[#F5FAFF] text-[#10234A] font-extrabold border-b border-slate-200">
                        <th className="p-3 border-r border-slate-200">Đối tác / Nền tảng</th>
                        <th className="p-3">Mục đích xử lý dữ liệu</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-600">
                      <tr>
                        <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Supabase Cloud</td>
                        <td className="p-3">Xác thực tài khoản (Supabase Auth), lưu trữ cơ sở dữ liệu PostgreSQL và hình ảnh avatar.</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Vercel Inc.</td>
                        <td className="p-3">Hạ tầng máy chủ hosting vận hành website và lưu trữ nhật ký kỹ thuật (System logs).</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Google Services</td>
                        <td className="p-3">Xác thực Đăng nhập bằng Google (Google OAuth) và trình phát video bài giảng nhúng YouTube.</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold text-slate-900 border-r border-slate-200">SePay &amp; Ngân hàng</td>
                        <td className="p-3">Cổng kết nối tự động xử lý thông tin chuyển khoản ngân hàng và đối soát mã đơn hàng.</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Instagram / Meta Chatbot &amp; Telegram</td>
                        <td className="p-3">Gửi thông báo vận hành đơn hàng tự động cho Admin/Khách hàng (không chứa mật khẩu).</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold text-slate-900 border-r border-slate-200">Supabase SMTP Email</td>
                        <td className="p-3">Gửi email xác thực tài khoản, khôi phục mật khẩu và biên nhận đơn hàng.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="text-slate-600">
                  Chúng tôi **cam kết không bán hoặc cho thuê** dữ liệu cá nhân của bạn cho bất kỳ bên thứ ba nào vì mục đích quảng cáo. Việc cung cấp dữ liệu cho cơ quan nhà nước có thẩm quyền chỉ được thực hiện khi có văn bản yêu cầu hợp pháp theo quy định pháp luật Việt Nam.
                </p>
              </section>

              {/* SECTION 6 */}
              <section id="sec-6" className="space-y-4 border-t border-slate-100 pt-8 scroll-mt-28">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Cookie className="w-5 h-5 text-amber-600" />
                  <h2 className="text-lg font-extrabold text-[#10234A]">6. Cookie và công nghệ tương tự</h2>
                </div>
                <ul className="list-disc pl-5 space-y-2 text-slate-600">
                  <li>Website sử dụng Cookie phiên đăng nhập (`sb-access-token`, `sb-refresh-token`) và LocalStorage để duy trì trạng thái đăng nhập bảo mật và lưu giữ giỏ hàng của bạn.</li>
                  <li>Bạn có thể chủ động quản lý hoặc xóa cookie trên trình duyệt. Tuy nhiên, việc tắt cookie thiết yếu có thể làm ngắt kết nối đăng nhập hoặc ảnh hưởng đến trải nghiệm mua hàng.</li>
                  <li>Trình phát video nhúng YouTube có thể sử dụng cookie theo dõi của Google nhằm ghi nhớ vị trí xem video bài giảng.</li>
                </ul>
              </section>

              {/* SECTION 7 */}
              <section id="sec-7" className="space-y-4 border-t border-slate-100 pt-8 scroll-mt-28">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Bot className="w-5 h-5 text-blue-600" />
                  <h2 className="text-lg font-extrabold text-[#10234A]">7. Nội dung nhập vào công cụ AI và bảo vệ thông tin học sinh</h2>
                </div>
                <p>Website cung cấp các công cụ AI hỗ trợ Giáo viên (Tạo giáo án 5512, Đề kiểm tra, Nhận xét học sinh):</p>
                <div className="bg-amber-50/90 border border-amber-300 p-4 rounded-2xl space-y-2 text-xs text-amber-950">
                  <span className="font-bold flex items-center gap-1.5 text-sm">
                    <ShieldAlert className="w-4 h-4 text-amber-700" />
                    <span>Khuyến nghị quan trọng dành cho Giáo viên:</span>
                  </span>
                  <p>
                    • Khi nhập yêu cầu (prompt) vào các công cụ AI, Thầy/Cô **không nên đưa các thông tin riêng tư nhạy cảm** của cá nhân hoặc học sinh như: Họ tên thật của học sinh, Địa chỉ nhà, Số điện thoại, Ảnh chân dung hoặc Thông tin lý lịch cá nhân.
                    <br />
                    • Website hướng tới đối tượng người dùng là Giáo viên. Chính sách này không cho phép việc thu thập hay công khai danh sách lớp học hoặc hình ảnh học sinh khi chưa được sự đồng ý hợp pháp của phụ huynh.
                  </p>
                </div>
              </section>

              {/* SECTION 8 */}
              <section id="sec-8" className="space-y-4 border-t border-slate-100 pt-8 scroll-mt-28">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Database className="w-5 h-5 text-emerald-600" />
                  <h2 className="text-lg font-extrabold text-[#10234A]">8. Thời gian lưu trữ và xóa dữ liệu</h2>
                </div>
                <p>Dữ liệu cá nhân được lưu trữ tương ứng với từng nhóm thông tin:</p>
                <div className="space-y-2 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    • <strong>Hồ sơ tài khoản &amp; Tiến độ học</strong>: Được lưu trữ trọn đời trong suốt thời gian tài khoản hoạt động để đảm bảo quyền học trọn đời của bạn.
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    • <strong>Đơn hàng &amp; Nhật ký giao dịch</strong>: Được lưu trữ tối thiểu <strong>5 năm</strong> theo quy định về kế toán và nghĩa vụ đối soát tài chính.
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    • <strong>Nhật ký kỹ thuật (System Logs)</strong>: Lưu trữ từ <strong>30 - 90 ngày</strong> trên hệ thống máy chủ Vercel / Supabase phục vụ bảo mật.
                  </div>
                </div>
                <p className="text-slate-600">
                  Khi bạn gửi yêu cầu xóa tài khoản, chúng tôi sẽ thực hiện ẩn danh hoặc xóa thông tin cá nhân. Trường hợp giao dịch liên quan đến nghĩa vụ lưu trữ thuế/tài chính bắt buộc, thông tin hóa đơn sẽ được giữ lại theo chu kỳ pháp luật quy định.
                </p>
              </section>

              {/* SECTION 9 */}
              <section id="sec-9" className="space-y-4 border-t border-slate-100 pt-8 scroll-mt-28">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Lock className="w-5 h-5 text-rose-600" />
                  <h2 className="text-lg font-extrabold text-[#10234A]">9. Bảo vệ thông tin và xử lý sự cố</h2>
                </div>
                <ul className="list-disc pl-5 space-y-2 text-slate-600">
                  <li>Toàn bộ dữ liệu truyền tải qua website được bảo vệ bằng mã hóa chuẩn SSL/TLS (HTTPS).</li>
                  <li>Mật khẩu đăng nhập được mã hóa một chiều (Bcrypt/Argon2) trực tiếp bởi Supabase Auth, quản trị viên không thể đọc mật khẩu thô của bạn.</li>
                  <li>Trong trường hợp xảy ra sự cố an ninh dữ liệu nằm ngoài tầm kiểm soát, chúng tôi sẽ tiến hành đánh giá, khắc phục khẩn cấp và thông báo cho người dùng theo quy định pháp luật.</li>
                </ul>
              </section>

              {/* SECTION 10 */}
              <section id="sec-10" className="space-y-4 border-t border-slate-100 pt-8 scroll-mt-28">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <UserCheck className="w-5 h-5 text-[#1261FF]" />
                  <h2 className="text-lg font-extrabold text-[#10234A]">10. Quyền và yêu cầu của bạn đối với Dữ liệu</h2>
                </div>
                <p>Theo quy định bảo vệ dữ liệu cá nhân, Thầy/Cô có đầy đủ các quyền:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-[#F5FAFF] border border-[#D9E8F8] rounded-xl font-medium">
                    ✓ Quyền xem &amp; Chỉnh sửa thông tin tại trang Tài khoản.
                  </div>
                  <div className="p-3 bg-[#F5FAFF] border border-[#D9E8F8] rounded-xl font-medium">
                    ✓ Quyền đề nghị trích xuất bản sao dữ liệu cá nhân.
                  </div>
                  <div className="p-3 bg-[#F5FAFF] border border-[#D9E8F8] rounded-xl font-medium">
                    ✓ Quyền đề nghị khóa hoặc xóa hoàn toàn tài khoản.
                  </div>
                  <div className="p-3 bg-[#F5FAFF] border border-[#D9E8F8] rounded-xl font-medium">
                    ✓ Quyền rút lại sự đồng ý đối với các mục đích xử lý tùy chọn.
                  </div>
                </div>
                <p className="text-slate-600">
                  Để thực hiện các quyền trên, Thầy/Cô vui lòng gửi email về địa chỉ: <a href="mailto:huenguyenvideoai@gmail.com" className="text-[#1261FF] font-bold underline">huenguyenvideoai@gmail.com</a> với tiêu đề:
                  <br />
                  <strong className="text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 mt-1 inline-block">"Yêu cầu dữ liệu cá nhân — [Nội dung yêu cầu]"</strong>
                </p>
              </section>

              {/* SECTION 11 */}
              <section id="sec-11" className="space-y-4 border-t border-slate-100 pt-8 scroll-mt-28">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <ExternalLink className="w-5 h-5 text-blue-600" />
                  <h2 className="text-lg font-extrabold text-[#10234A]">11. Liên kết cộng đồng và dịch vụ bên ngoài</h2>
                </div>
                <p className="text-slate-600">
                  Website có chứa các đường dẫn tới nhóm cộng đồng Zalo, trang Facebook hoặc kênh YouTube của Giáo Viên Công Nghệ. Khi Thầy/Cô bấm vào các liên kết này, việc xử lý dữ liệu sẽ tuân theo chính sách riêng tư của từng nền tảng tương ứng. Việc bấm liên kết không đồng nghĩa website tự động thêm bạn vào nhóm Zalo mà không qua quy trình xác nhận của bạn.
                </p>
              </section>

              {/* SECTION 12 */}
              <section id="sec-12" className="space-y-4 border-t border-slate-100 pt-8 scroll-mt-28">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <RefreshCw className="w-5 h-5 text-emerald-600" />
                  <h2 className="text-lg font-extrabold text-[#10234A]">12. Thay đổi chính sách bảo mật</h2>
                </div>
                <p className="text-slate-600">
                  Chính sách bảo mật này có thể được bổ sung hoặc điều chỉnh khi website nâng cấp tính năng mới. Mọi sự thay đổi quan trọng sẽ được ghi rõ ngày cập nhật ở đầu trang hoặc thông báo công khai trên website.
                </p>
              </section>

              {/* SECTION 13 */}
              <section id="sec-13" className="space-y-4 border-t border-slate-100 pt-8 scroll-mt-28">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Mail className="w-5 h-5 text-rose-600" />
                  <h2 className="text-lg font-extrabold text-[#10234A]">13. Thông tin liên hệ giải quyết thắc mắc</h2>
                </div>
                <div className="bg-[#1261FF] text-white p-6 rounded-2xl space-y-3 shadow-md">
                  <h3 className="font-extrabold text-base">Bộ phận tiếp nhận &amp; Xử lý Yêu cầu Dữ liệu</h3>
                  <div className="space-y-1.5 text-xs text-blue-100">
                    <p>• <strong>Người tiếp nhận</strong>: Huệ Nguyễn</p>
                    <p>• <strong>Email chính thức</strong>: <a href="mailto:huenguyenvideoai@gmail.com" className="text-white font-bold underline">huenguyenvideoai@gmail.com</a></p>
                    <p>• <strong>Website</strong>: <a href="https://giaoviencongnghe.com" target="_blank" rel="noopener noreferrer" className="text-white font-bold underline">https://giaoviencongnghe.com</a></p>
                  </div>
                  <div className="pt-2 border-t border-blue-400/40">
                    <Link
                      href="/lien-he"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-white text-[#1261FF] font-bold text-xs rounded-xl shadow-xs hover:bg-blue-50 transition-colors"
                    >
                      <span>Trang Hỗ Trợ &amp; Liên Hệ</span>
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </section>

            </div>
          </div>
        </Container>
      </main>

      <Footer />
    </div>
  );
}
