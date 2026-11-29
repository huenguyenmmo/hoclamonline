"use client";

import React, { useState, useRef } from "react";
import { SiteSettings } from "@/types/site-settings";
import {
  Globe,
  ShieldCheck,
  FileText,
  DollarSign,
  Layers,
  HelpCircle,
  Gift,
  Tag,
  Save,
  Plus,
  Trash2,
  Upload,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
  Users,
  MessageCircle,
  Phone,
  Mail,
  Building2,
  Wrench,
  Zap,
  BookOpen,
  GraduationCap,
  Newspaper,
  Check,
  Copy,
  ChevronRight,
  Sparkles,
} from "lucide-react";

interface SiteSettingsManagerProps {
  settingsData: SiteSettings;
  setSettingsData: React.Dispatch<React.SetStateAction<SiteSettings>>;
  taxonomies: {
    toolGroups: string[];
    skillCategories: string[];
    ebookCategories: string[];
    courseCategories: string[];
    blogCategories: string[];
  };
  setTaxonomies: React.Dispatch<
    React.SetStateAction<{
      toolGroups: string[];
      skillCategories: string[];
      ebookCategories: string[];
      courseCategories: string[];
      blogCategories: string[];
    }>
  >;
  newTaxonomyInput: Record<string, string>;
  setNewTaxonomyInput: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  handleAddTaxonomyItem: (groupKey: any) => void;
  handleRemoveTaxonomyItem: (groupKey: any, itemToRemove: string) => void;
  onSave: () => void;
  showToast: (msg: string) => void;
}

export function SiteSettingsManager({
  settingsData,
  setSettingsData,
  taxonomies,
  setTaxonomies,
  newTaxonomyInput,
  setNewTaxonomyInput,
  handleAddTaxonomyItem,
  handleRemoveTaxonomyItem,
  onSave,
  showToast,
}: SiteSettingsManagerProps) {
  const [activeSubTab, setActiveSubTab] = useState<
    "general" | "policies" | "bundles" | "homepage" | "faqs" | "promo" | "taxonomies"
  >("general");

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Helper upload image
  const handleUploadImageGeneric = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onSuccess: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "settings");
      const res = await fetch("/api/admin/upload-image", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        onSuccess(data.url);
        showToast("Đã tải ảnh lên thành công!");
      } else {
        const reader = new FileReader();
        reader.onload = (ev) => {
          if (ev.target?.result) {
            onSuccess(ev.target.result as string);
            showToast("Đã lưu ảnh vào cấu hình!");
          }
        };
        reader.readAsDataURL(file);
      }
    } catch {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          onSuccess(ev.target.result as string);
          showToast("Đã lưu ảnh vào cấu hình!");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#1E293B] p-6 rounded-3xl border border-slate-700/80 shadow-md">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-[#FF914D] border border-orange-500/20 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Trung Tâm Quản Trị Cấu Hình Toàn Diện</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white">
            Cài Đặt &amp; Quản Trị Dữ Liệu Website
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Quản lý 100% dữ liệu hiển thị trên web: Logo, Thông tin chung, Chính sách bảo mật, Điều khoản, Bảng giá, Banner, FAQ và Phân loại.
          </p>
        </div>

        <button
          onClick={onSave}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:brightness-110 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-orange-500/20 transition-all cursor-pointer shrink-0"
        >
          <Save className="w-4 h-4" />
          <span>Lưu Toàn Bộ Cấu Hình</span>
        </button>
      </div>

      {/* Sub-Navigation Tabs Bar */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-[#0F172A] rounded-2xl border border-slate-800">
        {[
          { id: "general", label: "Website & Thương Hiệu", icon: Globe, count: null },
          { id: "policies", label: "Chính Sách & Điều Khoản", icon: ShieldCheck, count: "4 mục" },
          { id: "bundles", label: "Bảng Giá & Gói Combo", icon: DollarSign, count: `${settingsData.pricingBundles?.length || 0} gói` },
          { id: "homepage", label: "Banner & Trang Chủ", icon: Layers, count: "5 phần" },
          { id: "faqs", label: "Câu Hỏi Thường Gặp (FAQ)", icon: HelpCircle, count: `${settingsData.faqs?.length || 0} câu` },
          { id: "promo", label: "Popup Khuyến Mãi", icon: Gift, count: settingsData.promoPopup?.enabled ? "Bật" : "Tắt" },
          { id: "taxonomies", label: "Danh Mục Phân Loại", icon: Tag, count: "5 nhóm" },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? "bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                    isActive ? "bg-white/20 text-white" : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* 1. TAB WEBSITE & THƯƠNG HIỆU                                             */}
      {/* ========================================================================= */}
      {activeSubTab === "general" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Logo & Nhận Diện */}
            <div className="lg:col-span-5 bg-[#1E293B] p-6 rounded-3xl border border-slate-700/80 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-700">
                <Globe className="w-5 h-5 text-[#FF914D]" />
                <h3 className="font-bold text-white text-sm">Logo &amp; Nhận Diện Thương Hiệu</h3>
              </div>

              {/* Logo Preview */}
              <div className="p-4 rounded-2xl bg-[#0A0317] border border-slate-700 flex flex-col items-center justify-center text-center space-y-3">
                <span className="text-[11px] text-slate-400 font-medium">Xem trước hiển thị Header (Nền tối #0A0317)</span>
                <div className="h-14 flex items-center justify-center p-2 bg-white/5 rounded-xl border border-white/10 w-full max-w-xs">
                  {settingsData.general?.logoUrl ? (
                    <img
                      src={settingsData.general.logoUrl}
                      alt={settingsData.general?.siteName || "Logo"}
                      className="max-h-10 w-auto object-contain"
                    />
                  ) : (
                    <span className="text-xs text-slate-500 font-mono">Chưa có ảnh Logo</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Đường dẫn ảnh Logo (URL hoặc tải file)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={settingsData.general?.logoUrl || ""}
                    onChange={(e) =>
                      setSettingsData({
                        ...settingsData,
                        general: { ...settingsData.general, logoUrl: e.target.value },
                      })
                    }
                    placeholder="/logo-v3.png hoặc https://..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:ring-1 focus:ring-[#FF914D] outline-none"
                  />
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleUploadImageGeneric(e, (url) => {
                        setSettingsData({
                          ...settingsData,
                          general: { ...settingsData.general, logoUrl: url },
                        });
                      })
                    }
                  />
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Tải ảnh</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Bản quyền chân trang (Copyright Text)
                </label>
                <input
                  type="text"
                  value={settingsData.general?.copyrightText || ""}
                  onChange={(e) =>
                    setSettingsData({
                      ...settingsData,
                      general: { ...settingsData.general, copyrightText: e.target.value },
                    })
                  }
                  placeholder="Bản quyền thuộc về © Học Làm Online"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-[#FF914D] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Mô tả nền tảng (Hiển thị Footer &amp; SEO)
                </label>
                <textarea
                  rows={3}
                  value={settingsData.general?.description || ""}
                  onChange={(e) =>
                    setSettingsData({
                      ...settingsData,
                      general: { ...settingsData.general, description: e.target.value },
                    })
                  }
                  placeholder="Nền tảng chia sẻ AI ứng dụng..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs leading-relaxed focus:ring-1 focus:ring-[#FF914D] outline-none"
                />
              </div>
            </div>

            {/* Thông Tin Liên Hệ & Pháp Lý */}
            <div className="lg:col-span-7 bg-[#1E293B] p-6 rounded-3xl border border-slate-700/80 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-700">
                <Building2 className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-white text-sm">Thông Tin Liên Hệ &amp; Mạng Xã Hội</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Tên Thương Hiệu (Brand Name)</label>
                  <input
                    type="text"
                    value={settingsData.general?.siteName || ""}
                    onChange={(e) =>
                      setSettingsData({
                        ...settingsData,
                        general: { ...settingsData.general, siteName: e.target.value },
                      })
                    }
                    placeholder="Học Làm Online"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-bold focus:ring-1 focus:ring-[#FF914D] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Khẩu Hiệu / Slogan</label>
                  <input
                    type="text"
                    value={settingsData.general?.slogan || ""}
                    onChange={(e) =>
                      setSettingsData({
                        ...settingsData,
                        general: { ...settingsData.general, slogan: e.target.value },
                      })
                    }
                    placeholder="Tự học - Tự làm - Tự chủ | AI Marketing & Kinh Doanh"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-[#FF914D] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Hotline / Số Điện Thoại</label>
                  <input
                    type="text"
                    value={settingsData.general?.hotline || ""}
                    onChange={(e) =>
                      setSettingsData({
                        ...settingsData,
                        general: { ...settingsData.general, hotline: e.target.value },
                      })
                    }
                    placeholder="0975949538"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400 font-mono font-bold text-xs focus:ring-1 focus:ring-[#FF914D] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Email Hỗ Trợ</label>
                  <input
                    type="email"
                    value={settingsData.general?.email || ""}
                    onChange={(e) =>
                      setSettingsData({
                        ...settingsData,
                        general: { ...settingsData.general, email: e.target.value },
                      })
                    }
                    placeholder="huenguyenvideoai@gmail.com"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-[#FF914D] outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-300 mb-1">Địa Chỉ Văn Phòng / Trụ Sở</label>
                  <input
                    type="text"
                    value={settingsData.general?.address || ""}
                    onChange={(e) =>
                      setSettingsData({
                        ...settingsData,
                        general: { ...settingsData.general, address: e.target.value },
                      })
                    }
                    placeholder="Hà Nội, Việt Nam"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-[#FF914D] outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-300 mb-1">Giờ Làm Việc Hỗ Trợ</label>
                  <input
                    type="text"
                    value={settingsData.general?.workingHours || ""}
                    onChange={(e) =>
                      setSettingsData({
                        ...settingsData,
                        general: { ...settingsData.general, workingHours: e.target.value },
                      })
                    }
                    placeholder="08:00 - 22:00 (Thứ 2 - Chủ Nhật)"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-[#FF914D] outline-none"
                  />
                </div>
              </div>

              {/* 4 Mạng Xã Hội */}
              <div className="pt-3 border-t border-slate-700 space-y-3">
                <span className="text-xs font-bold text-[#FF914D] block uppercase tracking-wider">
                  Liên Kết Mạng Xã Hội (Hiển thị icon Footer)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1">Facebook URL</label>
                    <input
                      type="text"
                      value={settingsData.general?.social?.facebook || ""}
                      onChange={(e) =>
                        setSettingsData({
                          ...settingsData,
                          general: {
                            ...settingsData.general,
                            social: { ...settingsData.general?.social, facebook: e.target.value },
                          },
                        })
                      }
                      placeholder="https://facebook.com/..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-[#FF914D] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Zalo Link / Số Zalo</label>
                    <input
                      type="text"
                      value={settingsData.general?.social?.zalo || ""}
                      onChange={(e) =>
                        setSettingsData({
                          ...settingsData,
                          general: {
                            ...settingsData.general,
                            social: { ...settingsData.general?.social, zalo: e.target.value },
                          },
                        })
                      }
                      placeholder="https://zalo.me/0975949538"
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-[#FF914D] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">YouTube Channel URL</label>
                    <input
                      type="text"
                      value={settingsData.general?.social?.youtube || ""}
                      onChange={(e) =>
                        setSettingsData({
                          ...settingsData,
                          general: {
                            ...settingsData.general,
                            social: { ...settingsData.general?.social, youtube: e.target.value },
                          },
                        })
                      }
                      placeholder="https://youtube.com/@..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-[#FF914D] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">TikTok Profile URL</label>
                    <input
                      type="text"
                      value={settingsData.general?.social?.tiktok || ""}
                      onChange={(e) =>
                        setSettingsData({
                          ...settingsData,
                          general: {
                            ...settingsData.general,
                            social: { ...settingsData.general?.social, tiktok: e.target.value },
                          },
                        })
                      }
                      placeholder="https://tiktok.com/@..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-[#FF914D] outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. TAB CHÍNH SÁCH & ĐIỀU KHOẢN                                           */}
      {/* ========================================================================= */}
      {activeSubTab === "policies" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Chính Sách Bảo Mật */}
            <div className="bg-[#1E293B] p-6 rounded-3xl border border-slate-700/80 space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-700">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-bold text-white text-sm">Chính Sách Bảo Mật (Privacy Policy)</h3>
                </div>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono">
                  Hiển thị Popup Modal chân trang
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Cam kết bảo mật thông tin học viên, dữ liệu học tập, mục đích thu thập và quyền của người dùng.
              </p>
              <textarea
                rows={12}
                value={settingsData.policies?.privacyPolicy || ""}
                onChange={(e) =>
                  setSettingsData({
                    ...settingsData,
                    policies: { ...settingsData.policies, privacyPolicy: e.target.value },
                  })
                }
                className="w-full p-3.5 rounded-2xl bg-slate-900 border border-slate-700 text-white text-xs font-mono leading-relaxed focus:ring-1 focus:ring-emerald-400 outline-none"
                placeholder="Nhập nội dung chính sách bảo mật..."
              />
            </div>

            {/* Điều Khoản Sử Dụng */}
            <div className="bg-[#1E293B] p-6 rounded-3xl border border-slate-700/80 space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-700">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-400" />
                  <h3 className="font-bold text-white text-sm">Điều Khoản Sử Dụng (Terms of Service)</h3>
                </div>
                <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded font-mono">
                  Hiển thị Popup Modal chân trang
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Quy định quyền sở hữu trí tuệ khóa học &amp; SKILL, trách nhiệm người dùng và phạm vi dịch vụ.
              </p>
              <textarea
                rows={12}
                value={settingsData.policies?.termsOfService || ""}
                onChange={(e) =>
                  setSettingsData({
                    ...settingsData,
                    policies: { ...settingsData.policies, termsOfService: e.target.value },
                  })
                }
                className="w-full p-3.5 rounded-2xl bg-slate-900 border border-slate-700 text-white text-xs font-mono leading-relaxed focus:ring-1 focus:ring-blue-400 outline-none"
                placeholder="Nhập nội dung điều khoản sử dụng..."
              />
            </div>

            {/* Chính Sách Hoàn Tiền */}
            <div className="bg-[#1E293B] p-6 rounded-3xl border border-slate-700/80 space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-700">
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-5 h-5 text-amber-400" />
                  <h3 className="font-bold text-white text-sm">Chính Sách Hoàn Tiền (Refund Policy)</h3>
                </div>
                <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-mono">
                  Cam kết chất lượng
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Cam kết hoàn tiền trong 7 ngày, điều kiện và quy trình xử lý hoàn trả tiền cho học viên.
              </p>
              <textarea
                rows={8}
                value={settingsData.policies?.refundPolicy || ""}
                onChange={(e) =>
                  setSettingsData({
                    ...settingsData,
                    policies: { ...settingsData.policies, refundPolicy: e.target.value },
                  })
                }
                className="w-full p-3.5 rounded-2xl bg-slate-900 border border-slate-700 text-white text-xs font-mono leading-relaxed focus:ring-1 focus:ring-amber-400 outline-none"
                placeholder="Nhập chính sách hoàn tiền..."
              />
            </div>

            {/* Hướng Dẫn & Chính Sách Thanh Toán */}
            <div className="bg-[#1E293B] p-6 rounded-3xl border border-slate-700/80 space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-700">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-teal-400" />
                  <h3 className="font-bold text-white text-sm">Chính Sách &amp; Hướng Dẫn Thanh Toán</h3>
                </div>
                <span className="text-[10px] bg-teal-500/20 text-teal-300 px-2 py-0.5 rounded font-mono">
                  VietQR tự động
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Phương thức thanh toán qua mã VietQR, quy trình kích hoạt và hỗ trợ đơn hàng.
              </p>
              <textarea
                rows={8}
                value={settingsData.policies?.paymentGuide || ""}
                onChange={(e) =>
                  setSettingsData({
                    ...settingsData,
                    policies: { ...settingsData.policies, paymentGuide: e.target.value },
                  })
                }
                className="w-full p-3.5 rounded-2xl bg-slate-900 border border-slate-700 text-white text-xs font-mono leading-relaxed focus:ring-1 focus:ring-teal-400 outline-none"
                placeholder="Nhập hướng dẫn thanh toán..."
              />
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. TAB BẢNG GIÁ & GÓI COMBO SKILL                                        */}
      {/* ========================================================================= */}
      {activeSubTab === "bundles" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Quản Lý Các Gói Bảng Giá &amp; Combo SKILL</h2>
              <p className="text-xs text-slate-400">
                Các gói này hiển thị tại phần Bảng Giá ở Tab SKILL (Gói Khởi Đầu 0đ, Combo 12 SKILL 490k, Hệ thống All-in-One 1.990k).
              </p>
            </div>
            <button
              onClick={() => {
                const newBundle = {
                  id: `bundle-${Date.now()}`,
                  tag: "GÓI MỚI",
                  title: "Gói SKILL Chuyên Sâu",
                  priceText: "690.000 ₫",
                  subPrice: "Tiết kiệm 50%",
                  highlighted: false,
                  desc: "Mô tả quyền lợi gói...",
                  features: ["Truy cập trọn đời", "Tải file SKILL.md", "Hỗ trợ 24/7"],
                  ctaText: "Đăng Ký Ngay",
                  courseId: null,
                };
                setSettingsData({
                  ...settingsData,
                  pricingBundles: [...(settingsData.pricingBundles || []), newBundle],
                });
                showToast("Đã thêm gói bảng giá mới!");
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>+ Thêm Gói Mới</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {(settingsData.pricingBundles || []).map((bundle, bIdx) => (
              <div
                key={bundle.id || bIdx}
                className={`p-6 rounded-3xl border transition-all flex flex-col justify-between space-y-4 ${
                  bundle.highlighted
                    ? "bg-[#1E293B] border-[#FF914D] shadow-lg shadow-orange-500/10"
                    : "bg-[#1E293B]/80 border-slate-700"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <input
                      type="text"
                      value={bundle.tag}
                      onChange={(e) => {
                        const updated = [...settingsData.pricingBundles];
                        updated[bIdx].tag = e.target.value;
                        setSettingsData({ ...settingsData, pricingBundles: updated });
                      }}
                      className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-[#FF914D] text-[11px] font-black uppercase tracking-wider outline-none"
                    />
                    <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={bundle.highlighted}
                        onChange={(e) => {
                          const updated = [...settingsData.pricingBundles];
                          updated[bIdx].highlighted = e.target.checked;
                          setSettingsData({ ...settingsData, pricingBundles: updated });
                        }}
                        className="rounded text-[#FF914D] cursor-pointer"
                      />
                      <span>Nổi bật</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 font-bold mb-1">Tên Gói</label>
                    <input
                      type="text"
                      value={bundle.title}
                      onChange={(e) => {
                        const updated = [...settingsData.pricingBundles];
                        updated[bIdx].title = e.target.value;
                        setSettingsData({ ...settingsData, pricingBundles: updated });
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-extrabold text-sm outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-slate-400 font-bold mb-1">Giá Bán Hiển Thị</label>
                      <input
                        type="text"
                        value={bundle.priceText}
                        onChange={(e) => {
                          const updated = [...settingsData.pricingBundles];
                          updated[bIdx].priceText = e.target.value;
                          setSettingsData({ ...settingsData, pricingBundles: updated });
                        }}
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400 font-bold text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 font-bold mb-1">Ghi Chú Giá Phụ</label>
                      <input
                        type="text"
                        value={bundle.subPrice}
                        onChange={(e) => {
                          const updated = [...settingsData.pricingBundles];
                          updated[bIdx].subPrice = e.target.value;
                          setSettingsData({ ...settingsData, pricingBundles: updated });
                        }}
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 text-xs outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 font-bold mb-1">Mô Tả Gói</label>
                    <textarea
                      rows={2}
                      value={bundle.desc}
                      onChange={(e) => {
                        const updated = [...settingsData.pricingBundles];
                        updated[bIdx].desc = e.target.value;
                        setSettingsData({ ...settingsData, pricingBundles: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs leading-relaxed outline-none"
                    />
                  </div>

                  {/* Features List */}
                  <div className="space-y-1.5 pt-2 border-t border-slate-700">
                    <label className="block text-[11px] text-slate-400 font-bold">Danh Sách Tính Năng / Quyền Lợi</label>
                    {(bundle.features || []).map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={feat}
                          onChange={(e) => {
                            const updated = [...settingsData.pricingBundles];
                            updated[bIdx].features[fIdx] = e.target.value;
                            setSettingsData({ ...settingsData, pricingBundles: updated });
                          }}
                          className="flex-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 text-xs outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const updated = [...settingsData.pricingBundles];
                            updated[bIdx].features = updated[bIdx].features.filter((_, i) => i !== fIdx);
                            setSettingsData({ ...settingsData, pricingBundles: updated });
                          }}
                          className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        const updated = [...settingsData.pricingBundles];
                        updated[bIdx].features = [...(updated[bIdx].features || []), "Tính năng mới..."];
                        setSettingsData({ ...settingsData, pricingBundles: updated });
                      }}
                      className="text-[11px] text-[#FF914D] hover:underline font-bold pt-1 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Thêm tính năng</span>
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 font-bold mb-1">Chữ Trên Nút Bấm (CTA)</label>
                    <input
                      type="text"
                      value={bundle.ctaText}
                      onChange={(e) => {
                        const updated = [...settingsData.pricingBundles];
                        updated[bIdx].ctaText = e.target.value;
                        setSettingsData({ ...settingsData, pricingBundles: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold text-xs outline-none"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-700 flex justify-between items-center">
                  <span className="text-[10px] text-slate-500 font-mono">ID: {bundle.id}</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Xóa gói "${bundle.title}"?`)) {
                        const updated = settingsData.pricingBundles.filter((_, i) => i !== bIdx);
                        setSettingsData({ ...settingsData, pricingBundles: updated });
                        showToast("Đã xóa gói bảng giá!");
                      }
                    }}
                    className="text-rose-400 hover:text-rose-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa gói</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. TAB BANNER & NỘI DUNG TRANG CHỦ                                       */}
      {/* ========================================================================= */}
      {activeSubTab === "homepage" && (
        <div className="space-y-8">
          {/* 1. Hero Slides */}
          <div className="bg-[#1E293B] p-6 rounded-3xl border border-slate-700/80 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-700">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#FF914D]" />
                <h3 className="font-bold text-white text-base">3 Slide Banner Đầu Trang (Hero Carousel)</h3>
              </div>
              <span className="text-xs text-slate-400">Tự động chuyển mỗi 4.5s trên Trang chủ</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {(settingsData.heroSlides || []).map((slide, sIdx) => (
                <div key={slide.id || sIdx} className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#FF914D]">Slide 0{sIdx + 1}</span>
                    <input
                      type="text"
                      value={slide.tag}
                      onChange={(e) => {
                        const updated = [...settingsData.heroSlides];
                        updated[sIdx].tag = e.target.value;
                        setSettingsData({ ...settingsData, heroSlides: updated });
                      }}
                      className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 font-bold mb-1">Tiêu Đề Slide</label>
                    <textarea
                      rows={2}
                      value={slide.title}
                      onChange={(e) => {
                        const updated = [...settingsData.heroSlides];
                        updated[sIdx].title = e.target.value;
                        setSettingsData({ ...settingsData, heroSlides: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold text-xs outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 font-bold mb-1">Mô Tả Chi Tiết</label>
                    <textarea
                      rows={3}
                      value={slide.desc}
                      onChange={(e) => {
                        const updated = [...settingsData.heroSlides];
                        updated[sIdx].desc = e.target.value;
                        setSettingsData({ ...settingsData, heroSlides: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 text-xs leading-relaxed outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 font-bold mb-1">Ảnh Banner Slide</label>
                    <input
                      type="text"
                      value={slide.image}
                      onChange={(e) => {
                        const updated = [...settingsData.heroSlides];
                        updated[sIdx].image = e.target.value;
                        setSettingsData({ ...settingsData, heroSlides: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 font-bold mb-1">Nút Bấm CTA</label>
                    <input
                      type="text"
                      value={slide.ctaText}
                      onChange={(e) => {
                        const updated = [...settingsData.heroSlides];
                        updated[sIdx].ctaText = e.target.value;
                        setSettingsData({ ...settingsData, heroSlides: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold text-xs outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Section 10: Giới Thiệu Huệ Nguyễn (Founder) */}
          <div className="bg-[#1E293B] p-6 rounded-3xl border border-slate-700/80 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-700">
              <Users className="w-5 h-5 text-rose-400" />
              <h3 className="font-bold text-white text-base">Section 10: Người Sáng Lập &amp; Đồng Hành (Huệ Nguyễn)</h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4 space-y-3">
                <label className="block text-xs font-bold text-slate-300">Ảnh Chân Dung Người Sáng Lập</label>
                <div className="relative rounded-2xl overflow-hidden aspect-[3/4] bg-slate-900 border border-slate-700 flex items-center justify-center">
                  {settingsData.founder?.avatar ? (
                    <img
                      src={settingsData.founder.avatar}
                      alt={settingsData.founder?.name || "Founder"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-slate-500">Chưa có ảnh chân dung</span>
                  )}
                </div>
                <input
                  type="text"
                  value={settingsData.founder?.avatar || ""}
                  onChange={(e) =>
                    setSettingsData({
                      ...settingsData,
                      founder: { ...settingsData.founder, avatar: e.target.value },
                    })
                  }
                  placeholder="/images/hue-nguyen-portrait.jpg"
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono outline-none"
                />
              </div>

              <div className="lg:col-span-8 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Tên Tác Giả</label>
                    <input
                      type="text"
                      value={settingsData.founder?.name || ""}
                      onChange={(e) =>
                        setSettingsData({
                          ...settingsData,
                          founder: { ...settingsData.founder, name: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Tag Vai Trò</label>
                    <input
                      type="text"
                      value={settingsData.founder?.roleTag || ""}
                      onChange={(e) =>
                        setSettingsData({
                          ...settingsData,
                          founder: { ...settingsData.founder, roleTag: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Tiêu Đề Lớn</label>
                  <input
                    type="text"
                    value={settingsData.founder?.headline || ""}
                    onChange={(e) =>
                      setSettingsData({
                        ...settingsData,
                        founder: { ...settingsData.founder, headline: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Câu Trích Dẫn (Quote Card)</label>
                  <textarea
                    rows={2}
                    value={settingsData.founder?.quote || ""}
                    onChange={(e) =>
                      setSettingsData({
                        ...settingsData,
                        founder: { ...settingsData.founder, quote: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white italic"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Đoạn Giới Thiệu 1</label>
                  <textarea
                    rows={2}
                    value={settingsData.founder?.bioParagraph1 || ""}
                    onChange={(e) =>
                      setSettingsData({
                        ...settingsData,
                        founder: { ...settingsData.founder, bioParagraph1: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Đoạn Giới Thiệu 2</label>
                  <textarea
                    rows={2}
                    value={settingsData.founder?.bioParagraph2 || ""}
                    onChange={(e) =>
                      setSettingsData({
                        ...settingsData,
                        founder: { ...settingsData.founder, bioParagraph2: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white leading-relaxed"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. TAB CÂU HỎI THƯỜNG GẶP (FAQ)                                          */}
      {/* ========================================================================= */}
      {activeSubTab === "faqs" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Quản Lý Câu Hỏi Thường Gặp (FAQ)</h2>
              <p className="text-xs text-slate-400">
                Hiển thị tại Section 11 của Trang Chủ (dạng Accordion đóng mở câu trả lời).
              </p>
            </div>
            <button
              onClick={() => {
                const newFaq = {
                  q: "Câu hỏi thường gặp mới...",
                  a: "Câu trả lời chi tiết cho học viên...",
                };
                setSettingsData({
                  ...settingsData,
                  faqs: [...(settingsData.faqs || []), newFaq],
                });
                showToast("Đã thêm câu hỏi FAQ mới!");
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>+ Thêm Câu Hỏi FAQ</span>
            </button>
          </div>

          <div className="space-y-4">
            {(settingsData.faqs || []).map((faq, fIdx) => (
              <div key={fIdx} className="bg-[#1E293B] p-5 rounded-2xl border border-slate-700 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-1">
                    <span className="w-6 h-6 rounded-full bg-orange-500/20 text-[#FF914D] flex items-center justify-center font-bold text-xs shrink-0">
                      {fIdx + 1}
                    </span>
                    <input
                      type="text"
                      value={faq.q}
                      onChange={(e) => {
                        const updated = [...settingsData.faqs];
                        updated[fIdx].q = e.target.value;
                        setSettingsData({ ...settingsData, faqs: updated });
                      }}
                      placeholder="Nhập câu hỏi..."
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold text-xs sm:text-sm outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = settingsData.faqs.filter((_, i) => i !== fIdx);
                      setSettingsData({ ...settingsData, faqs: updated });
                      showToast("Đã xóa câu hỏi!");
                    }}
                    className="p-1.5 text-slate-500 hover:text-rose-400 cursor-pointer"
                    title="Xóa câu hỏi này"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <textarea
                    rows={3}
                    value={faq.a}
                    onChange={(e) => {
                      const updated = [...settingsData.faqs];
                      updated[fIdx].a = e.target.value;
                      setSettingsData({ ...settingsData, faqs: updated });
                    }}
                    placeholder="Nhập câu trả lời chi tiết..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs leading-relaxed outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. TAB POPUP KHUYẾN MÃI                                                  */}
      {/* ========================================================================= */}
      {activeSubTab === "promo" && (
        <div className="bg-[#1E293B] p-6 sm:p-8 rounded-3xl border border-slate-700/80 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-700">
            <div>
              <h2 className="text-lg font-bold text-white">Cấu Hình Popup Khuyến Mãi Khai Trương</h2>
              <p className="text-xs text-slate-400">
                Popup tự động xuất hiện 1 lần duy nhất khi khách truy cập vào trang chủ.
              </p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer bg-slate-800 px-4 py-2 rounded-xl border border-slate-700">
              <input
                type="checkbox"
                checked={settingsData.promoPopup?.enabled ?? true}
                onChange={(e) =>
                  setSettingsData({
                    ...settingsData,
                    promoPopup: { ...settingsData.promoPopup, enabled: e.target.checked },
                  })
                }
                className="rounded text-[#FF914D] cursor-pointer w-4 h-4"
              />
              <span className="text-xs font-bold text-white">
                {settingsData.promoPopup?.enabled ? "Đang Bật Hiển Thị" : "Đã Tắt Popup"}
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-300 mb-1">Huy Hiệu Đầu Popup (Badge)</label>
              <input
                type="text"
                value={settingsData.promoPopup?.badge || ""}
                onChange={(e) =>
                  setSettingsData({
                    ...settingsData,
                    promoPopup: { ...settingsData.promoPopup, badge: e.target.value },
                  })
                }
                placeholder="ƯU ĐÃI RA MẮT WEBSITE"
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-rose-400 font-bold uppercase"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Mã Ưu Đãi Hiển Thị</label>
              <input
                type="text"
                value={settingsData.promoPopup?.couponCode || ""}
                onChange={(e) =>
                  setSettingsData({
                    ...settingsData,
                    promoPopup: { ...settingsData.promoPopup, couponCode: e.target.value.toUpperCase() },
                  })
                }
                placeholder="KHAITRUONG"
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-rose-400 font-mono font-black text-sm uppercase tracking-widest"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Tiêu Đề Lớn (Title)</label>
              <input
                type="text"
                value={settingsData.promoPopup?.title || ""}
                onChange={(e) =>
                  setSettingsData({
                    ...settingsData,
                    promoPopup: { ...settingsData.promoPopup, title: e.target.value },
                  })
                }
                placeholder="Giảm ngay 50%"
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Tiêu Đề Phụ (Subtitle)</label>
              <input
                type="text"
                value={settingsData.promoPopup?.subtitle || ""}
                onChange={(e) =>
                  setSettingsData({
                    ...settingsData,
                    promoPopup: { ...settingsData.promoPopup, subtitle: e.target.value },
                  })
                }
                placeholder="Mừng ra mắt website Hoclamonline.com"
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-300 mb-1">Mô Tả Khuyến Mãi</label>
              <textarea
                rows={2}
                value={settingsData.promoPopup?.desc || ""}
                onChange={(e) =>
                  setSettingsData({
                    ...settingsData,
                    promoPopup: { ...settingsData.promoPopup, desc: e.target.value },
                  })
                }
                placeholder="Áp dụng cho toàn bộ khóa học, gói Combo SKILL..."
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-300 mb-1">Ghi Chú Phụ Bên Dưới Mã</label>
              <input
                type="text"
                value={settingsData.promoPopup?.note || ""}
                onChange={(e) =>
                  setSettingsData({
                    ...settingsData,
                    promoPopup: { ...settingsData.promoPopup, note: e.target.value },
                  })
                }
                placeholder="Hoặc giảm 50% trực tiếp khi nhập mã..."
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200"
              />
            </div>

            {/* Bullet Points */}
            <div className="sm:col-span-2 space-y-2 pt-2 border-t border-slate-700">
              <label className="block font-bold text-slate-300">Các Điểm Quyền Lợi (Bullet points)</label>
              {(settingsData.promoPopup?.bulletPoints || []).map((bp, bpIdx) => (
                <div key={bpIdx} className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                  <input
                    type="text"
                    value={bp}
                    onChange={(e) => {
                      const updated = [...(settingsData.promoPopup?.bulletPoints || [])];
                      updated[bpIdx] = e.target.value;
                      setSettingsData({
                        ...settingsData,
                        promoPopup: { ...settingsData.promoPopup, bulletPoints: updated },
                      });
                    }}
                    className="flex-1 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const updated = settingsData.promoPopup.bulletPoints.filter((_, i) => i !== bpIdx);
                      setSettingsData({
                        ...settingsData,
                        promoPopup: { ...settingsData.promoPopup, bulletPoints: updated },
                      });
                    }}
                    className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                  >
                    &times;
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => {
                  const updated = [...(settingsData.promoPopup?.bulletPoints || []), "Điểm quyền lợi mới..."];
                  setSettingsData({
                    ...settingsData,
                    promoPopup: { ...settingsData.promoPopup, bulletPoints: updated },
                  });
                }}
                className="text-xs text-[#FF914D] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer pt-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm dòng quyền lợi</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. TAB DANH MỤC PHÂN LOẠI (TAXONOMIES)                                   */}
      {/* ========================================================================= */}
      {activeSubTab === "taxonomies" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 1. Nhóm Chức Năng Công Cụ AI */}
          <div className="bg-[#1E293B] rounded-3xl p-5 border border-slate-700/80 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-700">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-blue-400" />
                <h3 className="font-bold text-white text-sm">Nhóm Chức Năng Công Cụ AI</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                {taxonomies.toolGroups.length} nhóm
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {taxonomies.toolGroups.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-500/10 text-blue-300 border border-blue-500/30 text-xs font-medium"
                >
                  {item}
                  <button
                    onClick={() => handleRemoveTaxonomyItem("toolGroups", item)}
                    className="text-slate-400 hover:text-rose-400 cursor-pointer"
                    title="Xóa mục"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <input
                type="text"
                value={newTaxonomyInput.toolGroups || ""}
                onChange={(e) =>
                  setNewTaxonomyInput({ ...newTaxonomyInput, toolGroups: e.target.value })
                }
                onKeyDown={(e) => e.key === "Enter" && handleAddTaxonomyItem("toolGroups")}
                placeholder="Tên nhóm công cụ mới..."
                className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#FF914D]"
              />
              <button
                onClick={() => handleAddTaxonomyItem("toolGroups")}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-xs font-bold cursor-pointer hover:brightness-110"
              >
                + Thêm
              </button>
            </div>
          </div>

          {/* 2. Loại SKILL Thực Chiến */}
          <div className="bg-[#1E293B] rounded-3xl p-5 border border-slate-700/80 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-700">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <h3 className="font-bold text-white text-sm">Loại SKILL Thực Chiến</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                {taxonomies.skillCategories.length} loại
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {taxonomies.skillCategories.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/10 text-amber-300 border border-amber-500/30 text-xs font-medium"
                >
                  {item}
                  <button
                    onClick={() => handleRemoveTaxonomyItem("skillCategories", item)}
                    className="text-slate-400 hover:text-rose-400 cursor-pointer"
                    title="Xóa mục"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <input
                type="text"
                value={newTaxonomyInput.skillCategories || ""}
                onChange={(e) =>
                  setNewTaxonomyInput({ ...newTaxonomyInput, skillCategories: e.target.value })
                }
                onKeyDown={(e) => e.key === "Enter" && handleAddTaxonomyItem("skillCategories")}
                placeholder="Tên loại SKILL mới..."
                className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#FF914D]"
              />
              <button
                onClick={() => handleAddTaxonomyItem("skillCategories")}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-xs font-bold cursor-pointer hover:brightness-110"
              >
                + Thêm
              </button>
            </div>
          </div>

          {/* 3. Loại Ebook */}
          <div className="bg-[#1E293B] rounded-3xl p-5 border border-slate-700/80 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-700">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-400" />
                <h3 className="font-bold text-white text-sm">Loại Ebook &amp; Tài Liệu AI</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                {taxonomies.ebookCategories.length} loại
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {taxonomies.ebookCategories.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 text-xs font-medium"
                >
                  {item}
                  <button
                    onClick={() => handleRemoveTaxonomyItem("ebookCategories", item)}
                    className="text-slate-400 hover:text-rose-400 cursor-pointer"
                    title="Xóa mục"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <input
                type="text"
                value={newTaxonomyInput.ebookCategories || ""}
                onChange={(e) =>
                  setNewTaxonomyInput({ ...newTaxonomyInput, ebookCategories: e.target.value })
                }
                onKeyDown={(e) => e.key === "Enter" && handleAddTaxonomyItem("ebookCategories")}
                placeholder="Tên loại Ebook mới..."
                className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#FF914D]"
              />
              <button
                onClick={() => handleAddTaxonomyItem("ebookCategories")}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-xs font-bold cursor-pointer hover:brightness-110"
              >
                + Thêm
              </button>
            </div>
          </div>

          {/* 4. Chuyên Mục Khóa Học */}
          <div className="bg-[#1E293B] rounded-3xl p-5 border border-slate-700/80 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-700">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-rose-400" />
                <h3 className="font-bold text-white text-sm">Chuyên Mục Khóa Học</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                {taxonomies.courseCategories.length} mục
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {taxonomies.courseCategories.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-500/10 text-rose-300 border border-rose-500/30 text-xs font-medium"
                >
                  {item}
                  <button
                    onClick={() => handleRemoveTaxonomyItem("courseCategories", item)}
                    className="text-slate-400 hover:text-rose-400 cursor-pointer"
                    title="Xóa mục"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <input
                type="text"
                value={newTaxonomyInput.courseCategories || ""}
                onChange={(e) =>
                  setNewTaxonomyInput({ ...newTaxonomyInput, courseCategories: e.target.value })
                }
                onKeyDown={(e) => e.key === "Enter" && handleAddTaxonomyItem("courseCategories")}
                placeholder="Tên chuyên mục khóa học..."
                className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#FF914D]"
              />
              <button
                onClick={() => handleAddTaxonomyItem("courseCategories")}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-xs font-bold cursor-pointer hover:brightness-110"
              >
                + Thêm
              </button>
            </div>
          </div>

          {/* 5. Chuyên Mục Tin Tức & Blog */}
          <div className="bg-[#1E293B] rounded-3xl p-5 border border-slate-700/80 space-y-4 md:col-span-2">
            <div className="flex items-center justify-between pb-2 border-b border-slate-700">
              <div className="flex items-center gap-2">
                <Newspaper className="w-4 h-4 text-teal-400" />
                <h3 className="font-bold text-white text-sm">Chuyên Mục Tin Tức &amp; Blog AI</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                {taxonomies.blogCategories.length} mục
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {taxonomies.blogCategories.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-teal-500/10 text-teal-300 border border-teal-500/30 text-xs font-medium"
                >
                  {item}
                  <button
                    onClick={() => handleRemoveTaxonomyItem("blogCategories", item)}
                    className="text-slate-400 hover:text-rose-400 cursor-pointer"
                    title="Xóa mục"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <input
                type="text"
                value={newTaxonomyInput.blogCategories || ""}
                onChange={(e) =>
                  setNewTaxonomyInput({ ...newTaxonomyInput, blogCategories: e.target.value })
                }
                onKeyDown={(e) => e.key === "Enter" && handleAddTaxonomyItem("blogCategories")}
                placeholder="Tên chuyên mục blog mới..."
                className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#FF914D]"
              />
              <button
                onClick={() => handleAddTaxonomyItem("blogCategories")}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-xs font-bold cursor-pointer hover:brightness-110"
              >
                + Thêm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Save Bar */}
      <div className="pt-4 flex items-center justify-between bg-[#1E293B] p-5 rounded-3xl border border-slate-700/80">
        <span className="text-xs text-slate-400">
          Mẹo: Sau khi chỉnh sửa, bấm nút <strong>Lưu Toàn Bộ Cấu Hình</strong> để cập nhật dữ liệu hiển thị tức thì trên website.
        </span>
        <button
          onClick={onSave}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer shrink-0"
        >
          <Save className="w-4 h-4" />
          <span>Lưu Toàn Bộ Cấu Hình Hệ Thống</span>
        </button>
      </div>
    </div>
  );
}
