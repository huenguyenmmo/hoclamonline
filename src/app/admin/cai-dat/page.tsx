"use client";

import React, { useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import {
  Settings,
  Image as ImageIcon,
  Sliders,
  Globe,
  Upload,
  Save,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  Share2,
  Video,
  Send,
  Eye,
  EyeOff,
  Sparkles,
  Layers,
  BookOpen,
  ShoppingBag,
  Newspaper,
  ShieldAlert,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function AdminCaiDatPage() {
  const { isSuperAdmin, hasPerm, isLoading: isAuthLoading } = useAuth();
  const canManageSettings = isSuperAdmin || hasPerm("system.settings");

  const [activeTab, setActiveTab] = useState<"banner" | "header_footer" | "features">("features");
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Tab 1: Banner state
  const [heroBannerTitle, setHeroBannerTitle] = useState("Đột Phá Kỷ Nguyên Số Cùng AI Trong Giáo Dục");
  const [heroBannerSubtitle, setHeroBannerSubtitle] = useState("Cung cấp khóa học công nghệ giáo dục, học liệu chuẩn SGK và bộ công cụ AI toàn diện cho giáo viên.");
  const [heroBannerImage, setHeroBannerImage] = useState("/images/hero-banner.jpg");

  // Tab 2: Header / Footer state
  const [hotline, setHotline] = useState("0988.123.456");
  const [emailContact, setEmailContact] = useState("hotro@giaoviencongnghe.vn");
  const [address, setAddress] = useState("Tầng 5, Tòa nhà Công Nghệ, Quận Cầu Giấy, Hà Nội");
  const [facebookUrl, setFacebookUrl] = useState("https://facebook.com/giaoviencongnghe");
  const [youtubeUrl, setYoutubeUrl] = useState("https://youtube.com/@giaoviencongnghe");
  const [zaloNumber, setZaloNumber] = useState("0988.123.456");
  const [copyrightText, setCopyrightText] = useState("© 2026 Giáo Viên Công Nghệ. All rights reserved.");

  // Tab 3: Feature Toggles (Bật/Tắt tính năng)
  const [features, setFeatures] = useState({
    courses: true, // Khóa học trực tuyến
    learning_resources: true, // Kho học liệu & SGK AI
    ai_assistants: true, // Trợ lý AI giáo viên
    cart_payment: true, // Giỏ hàng & Thanh toán tự động SePay/PayOS
    blog_news: true, // Blog & Tin tức giáo dục
    interactive_games: true, // Mini-game tương tác học sinh
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Load existing settings on mount
  React.useEffect(() => {
    async function loadSettings() {
      try {
        setIsLoading(true);
        const res = await fetch("/api/admin/settings");
        if (res.ok) {
          const data = await res.json();
          if (data.settings) {
            const s = data.settings;
            if (s.heroBanner) {
              setHeroBannerTitle(s.heroBanner.title || "");
              setHeroBannerSubtitle(s.heroBanner.subtitle || "");
              setHeroBannerImage(s.heroBanner.imageUrl || "/images/hero-banner.jpg");
            }
            if (s.contacts) {
              setHotline(s.contacts.hotline || "");
              setEmailContact(s.contacts.email || "");
              setAddress(s.contacts.address || "");
              setFacebookUrl(s.contacts.facebookUrl || "");
              setYoutubeUrl(s.contacts.youtubeUrl || "");
              setZaloNumber(s.contacts.zaloNumber || "");
              setCopyrightText(s.contacts.copyrightText || "");
            }
            if (s.features) {
              setFeatures((prev) => ({ ...prev, ...s.features }));
            }
          }
        }
      } catch (err) {
        console.warn("Lỗi tải cài đặt:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadSettings();
  }, []);

  const toggleFeature = (key: keyof typeof features) => {
    setFeatures((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      setErrorMessage("");
      const payload = {
        heroBanner: {
          title: heroBannerTitle,
          subtitle: heroBannerSubtitle,
          imageUrl: heroBannerImage,
        },
        contacts: {
          hotline,
          email: emailContact,
          address,
          facebookUrl,
          youtubeUrl,
          zaloNumber,
          copyrightText,
        },
        features,
      };

      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Không thể lưu cài đặt");
      }

      // Also persist to localStorage for client-side instant access
      if (typeof window !== "undefined") {
        localStorage.setItem("gvcn_site_settings", JSON.stringify(payload));
      }

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || "Lỗi lưu cấu hình. Vui lòng thử lại.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isAuthLoading) {
    return (
      <AdminLayout>
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-[#1261FF] animate-spin" />
          <p className="text-xs font-bold text-slate-500">Đang kiểm tra quyền truy cập hệ thống...</p>
        </div>
      </AdminLayout>
    );
  }

  if (!canManageSettings) {
    return (
      <AdminLayout>
        <div className="max-w-lg mx-auto my-12 bg-white rounded-3xl p-8 border border-slate-200 shadow-xl text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">Quyền Hạn Không Đủ</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Khu vực Cài đặt hệ thống chỉ dành cho Quản trị viên cấp cao (Super Admin) hoặc tài khoản được cấp quyền system.settings.
          </p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      {/* Title Bar */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#D9E8F8] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#1261FF] uppercase tracking-wider bg-[#EAF5FF] px-3 py-1 rounded-full border border-[#D9E8F8]">
              Cấu Hình Hệ Thống
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Quản trị hiển thị website
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10234A] flex items-center gap-2">
            <Settings className="w-8 h-8 text-blue-600" />
            <span>Cài Đặt Website & Bật/Tắt Tính Năng</span>
          </h1>
          <p className="text-xs text-[#526987]">
            Quản lý toàn bộ ảnh bìa, thông tin nhập trên Header/Footer và cho phép ẩn hoặc hiện các tính năng lên website.
          </p>
        </div>

        <button
          onClick={handleSaveSettings}
          disabled={isSaving}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold rounded-2xl px-6 py-3 text-xs flex items-center gap-2 shadow-md shadow-emerald-600/20 transition-all shrink-0 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? "Đang lưu cấu hình..." : "Lưu Tất Cả Cài Đặt"}</span>
        </button>
      </div>

      {/* Save Success Alert */}
      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2 shadow-xs animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Đã lưu thành công toàn bộ cấu hình vào hệ thống! Website đã được cập nhật.</span>
        </div>
      )}

      {/* Error Alert */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-xs font-bold flex items-center gap-2 shadow-xs animate-in fade-in">
          <span>⚠️ {errorMessage}</span>
        </div>
      )}

      {/* 3 Tabs */}
      <div className="bg-white p-2 rounded-2xl border border-[#D9E8F8] shadow-xs flex flex-wrap gap-1">
        {[
          { id: "features", label: "Bật / Tắt Tính Năng Website", icon: Sliders },
          { id: "banner", label: "Quản Lý Ảnh Bìa & Banner", icon: ImageIcon },
          { id: "header_footer", label: "Thông Tin Header & Footer", icon: Globe },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: FEATURE TOGGLES (BẬT / TẮT TÍNH NĂNG) */}
      {activeTab === "features" && (
        <div className="bg-white rounded-3xl border border-[#D9E8F8] p-6 shadow-xs space-y-6">
          <div>
            <h2 className="text-base font-extrabold text-[#10234A] flex items-center gap-2">
              <Sliders className="w-5 h-5 text-[#1261FF]" />
              Công Tắc Bật / Tắt Phân Hệ Tính Năng
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Khi gạt tắt một tính năng, menu trên Header và các trang liên quan ngoài website sẽ tự động ẩn đi đối với người dùng thông thường.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                key: "learning_resources" as const,
                title: "Kho Học Liệu & SGK Tương Tác",
                desc: "Phân hệ học liệu số, bóc tách SGK, Flashcard và đề thi luyện tập.",
                icon: BookOpen,
              },
              {
                key: "courses" as const,
                title: "Khóa Học Trực Tuyến & Lớp Học",
                desc: "Hệ thống danh sách khóa học, video bài giảng và giảng viên.",
                icon: Layers,
              },
              {
                key: "ai_assistants" as const,
                title: "Trợ Lý AI Dành Cho Giáo Viên",
                desc: "Bộ công cụ AI soạn giáo án, tạo câu hỏi và hỗ trợ giảng dạy tự động.",
                icon: Sparkles,
              },
              {
                key: "cart_payment" as const,
                title: "Giỏ Hàng & Thanh Toán Tự Động (QR)",
                desc: "Cổng thanh toán tự động SePay, PayOS và tạo đơn hàng online.",
                icon: ShoppingBag,
              },
              {
                key: "blog_news" as const,
                title: "Bài Viết / Blog Tin Tức Giáo Dục",
                desc: "Trang tin tức, bài viết chia sẻ kinh nghiệm giảng dạy công nghệ.",
                icon: Newspaper,
              },
              {
                key: "interactive_games" as const,
                title: "Trò Chơi Tương Tác Học Sinh",
                desc: "Game nối từ, ghép tranh và các trò chơi rèn luyện trí nhớ.",
                icon: Globe,
              },
            ].map((item) => {
              const isEnabled = features[item.key];
              const Icon = item.icon;
              return (
                <div
                  key={item.key}
                  className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                    isEnabled
                      ? "bg-blue-50/40 border-blue-200"
                      : "bg-slate-50 border-slate-200 opacity-75"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2.5 rounded-xl ${
                        isEnabled ? "bg-blue-600 text-white" : "bg-slate-300 text-slate-600"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-sm text-[#10234A]">{item.title}</h3>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isEnabled
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {isEnabled ? "Đang bật" : "Đã ẩn"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 leading-snug">{item.desc}</p>
                    </div>
                  </div>

                  {/* Toggle button */}
                  <button
                    onClick={() => toggleFeature(item.key)}
                    className={`w-12 h-6 rounded-full transition-colors relative shrink-0 p-0.5 ${
                      isEnabled ? "bg-[#1261FF]" : "bg-slate-300"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        isEnabled ? "translate-x-6" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: QUẢN LÝ ẢNH BÌA & BANNER */}
      {activeTab === "banner" && (
        <div className="bg-white rounded-3xl border border-[#D9E8F8] p-6 shadow-xs space-y-6">
          <div>
            <h2 className="text-base font-extrabold text-[#10234A] flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-[#1261FF]" />
              Quản Lý Ảnh Bìa & Slider Trang Chủ
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Cập nhật hình ảnh banner lớn (Hero Banner) xuất hiện ở đầu trang chủ website.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Tiêu đề lớn trên Banner (Hero Title)
              </label>
              <input
                type="text"
                value={heroBannerTitle}
                onChange={(e) => setHeroBannerTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#1261FF]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Nội dung phụ / Giới thiệu ngắn trên Banner
              </label>
              <textarea
                rows={3}
                value={heroBannerSubtitle}
                onChange={(e) => setHeroBannerSubtitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-[#1261FF]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Tải lên Ảnh Bìa Mới (Kích thước khuyến nghị: 1920x600 px)
              </label>
              <div className="border-2 border-dashed border-blue-200 rounded-2xl p-6 text-center bg-blue-50/30 hover:bg-blue-50/60 transition-colors">
                <Upload className="w-8 h-8 text-[#1261FF] mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-700">Kéo thả tệp ảnh hoặc bấm để chọn tệp</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Hỗ trợ PNG, JPG, WebP tối đa 5MB</p>
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 mt-3 rounded-xl text-xs font-bold bg-[#1261FF] text-white hover:bg-blue-600 shadow-2xs">
                  <span>Duyệt Ảnh Từ Máy</span>
                  <input type="file" accept="image/*" className="hidden" />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: THÔNG TIN HEADER & FOOTER */}
      {activeTab === "header_footer" && (
        <div className="bg-white rounded-3xl border border-[#D9E8F8] p-6 shadow-xs space-y-6">
          <div>
            <h2 className="text-base font-extrabold text-[#10234A] flex items-center gap-2">
              <Globe className="w-5 h-5 text-[#1261FF]" />
              Thông Tin Nhập Trên Header & Footer
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Cập nhật thông tin liên hệ, đường link mạng xã hội và bản quyền chân trang.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1">
                <Phone className="w-3.5 h-3.5 text-blue-600" /> Hotline Tư Vấn / Hỗ Trợ
              </label>
              <input
                type="text"
                value={hotline}
                onChange={(e) => setHotline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-[#1261FF]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1">
                <Mail className="w-3.5 h-3.5 text-blue-600" /> Email Liên Hệ Chính Thức
              </label>
              <input
                type="email"
                value={emailContact}
                onChange={(e) => setEmailContact(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-[#1261FF]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1">
                <MapPin className="w-3.5 h-3.5 text-blue-600" /> Địa Chỉ Văn Phòng / Trung Tâm
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-[#1261FF]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1">
                <Share2 className="w-3.5 h-3.5 text-blue-700" /> Link Trang Facebook
              </label>
              <input
                type="text"
                value={facebookUrl}
                onChange={(e) => setFacebookUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-[#1261FF]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1">
                <Video className="w-3.5 h-3.5 text-rose-600" /> Link Kênh YouTube
              </label>
              <input
                type="text"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-[#1261FF]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Bản Quyền Chân Trang (Footer Copyright Text)
              </label>
              <input
                type="text"
                value={copyrightText}
                onChange={(e) => setCopyrightText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-[#1261FF]"
              />
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
