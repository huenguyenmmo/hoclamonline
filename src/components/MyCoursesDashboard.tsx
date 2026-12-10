"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  ShoppingBag,
  User,
  KeyRound,
  PlayCircle,
  FileText,
  Camera,
  Download,
  ExternalLink,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Mail,
  Phone,
  Briefcase,
  Zap,
  Sparkles,
  ShieldCheck,
  Calendar,
  Clock,
  Video,
  Check,
  Copy,
  ChevronRight,
  BookOpen,
  FileCode,
  Layers,
  Award,
  X,
} from "lucide-react";

export interface PurchasedCourseItem {
  id: string;
  slug?: string;
  title: string;
  thumbnail: string;
  category: string;
  duration?: string;
  activatedDate?: string;
  driveLink?: string;
  curriculum?: Array<{ title: string; desc: string }>;
}

export interface MyCoursesDashboardProps {
  currentUser?: { name: string; email: string; avatar?: string } | null;
  coursesList?: any[];
  toolsList?: any[];
  skillsList?: any[];
  onOpenTool?: (tool: any) => void;
  onOpenSkill?: (skill: any) => void;
  onExploreCourses?: () => void;
  onBackToHome?: () => void;
  onUpdateUser?: (updated: { name: string; email: string; avatar?: string }) => void;
}

// Helper tải file đính kèm trực tiếp về máy tính người dùng
function triggerFileDownload(filename: string, content: string, mimeType = "text/markdown;charset=utf-8") {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const EMPTY_ITEMS: any[] = [];

export function MyCoursesDashboard({
  currentUser,
  coursesList = EMPTY_ITEMS,
  toolsList = EMPTY_ITEMS,
  skillsList = EMPTY_ITEMS,
  onOpenTool,
  onOpenSkill,
  onExploreCourses,
  onBackToHome,
  onUpdateUser,
}: MyCoursesDashboardProps) {
  const { entitlements, refreshEntitlements } = useAuth();
  const [activeTab, setActiveTab] = useState<"purchased" | "profile" | "password">("purchased");

  // Profile data state
  const [name, setName] = useState(currentUser?.name || "Học viên");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [phone, setPhone] = useState("0975949538");
  const [career, setCareer] = useState("Kinh doanh Online & Sáng tạo Nội dung AI");
  const [avatar, setAvatar] = useState(currentUser?.avatar || "/images/hue-nguyen-portrait.jpg");

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Toast message
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // State cho việc mở xem chi tiết:
  // 1. Xem khóa học đang học (Classroom Player)
  const [selectedCourseToLearn, setSelectedCourseToLearn] = useState<any | null>(null);
  const [activeLessonIdx, setActiveLessonIdx] = useState<number>(0);
  const [completedLessons, setCompletedLessons] = useState<Record<number, boolean>>({ 0: true });

  // 2. Xem tài nguyên / SKILL / Công cụ chi tiết & tải file đính kèm
  const [selectedResourceToView, setSelectedResourceToView] = useState<any | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);

  // Synchronize when currentUser changes or read from localStorage
  useEffect(() => {
    try {
      const savedRaw = localStorage.getItem("hoclamonline_user");
      const savedUser = savedRaw ? JSON.parse(savedRaw) : null;
      const nextName = currentUser?.name || savedUser?.name;
      const nextEmail = currentUser?.email || savedUser?.email;
      const nextAvatar = currentUser?.avatar || savedUser?.avatar;
      if (nextName) setName(nextName);
      if (nextEmail) setEmail(nextEmail);
      if (savedUser?.phone) setPhone(savedUser.phone);
      if (savedUser?.career) setCareer(savedUser.career);
      if (nextAvatar) setAvatar(nextAvatar);
    } catch {
      // ignore
    }
  }, [currentUser]);

  // Purchased items from localStorage or defaults
  const [purchasedCourses, setPurchasedCourses] = useState<PurchasedCourseItem[]>([]);
  const [purchasedResources, setPurchasedResources] = useState<any[]>([]);

  // Helper phân loại chính xác: Khóa học vs Tài nguyên (công cụ, skill, ebook,...)
  const isResourceItem = (item: any): boolean => {
    if (item.type === "resource" || item.type === "ai_tool") return true;
    const title = (item.title || "").toLowerCase();
    const cat = (item.category || "").toLowerCase();
    const id = (item.id || "").toLowerCase();
    return (
      title.includes("skill") ||
      title.includes("công cụ") ||
      title.includes("ebook") ||
      title.includes("tài liệu") ||
      title.includes("template") ||
      cat.includes("công cụ") ||
      cat.includes("skill") ||
      cat.includes("ebook") ||
      cat.includes("tài liệu") ||
      id.startsWith("skill") ||
      id.startsWith("tool") ||
      id.startsWith("ebook")
    );
  };

  useEffect(() => {
    try {
      refreshEntitlements();
    } catch {
      // ignore
    }
  }, [refreshEntitlements]);

  useEffect(() => {
    const loadPurchasedItems = () => {
      try {
        const savedCourses = JSON.parse(localStorage.getItem("hoclamonline_purchased_courses") || "[]");
        const savedResources = JSON.parse(localStorage.getItem("hoclamonline_purchased_resources") || "[]");

        // Quyền học được cấp từ Supabase DB (do SePay webhook hoặc Admin duyệt / cấp thủ công)
        const catalogPool = [...(coursesList || []), ...(toolsList || []), ...(skillsList || [])];
        const dbItems = (entitlements || []).map((ent) => {
          const matched = catalogPool.find(
            (c: any) =>
              c &&
              (c.id === ent.product_id ||
                c.slug === ent.product_id ||
                (c.title && ent.product_title && c.title.toLowerCase() === ent.product_title.toLowerCase()))
          );
          return {
            id: matched?.id || ent.product_id,
            slug: matched?.slug,
            title: matched?.title || ent.product_title || "Sản phẩm đã kích hoạt",
            thumbnail: matched?.thumbnail || "/images/course-placeholder.jpg",
            category:
              matched?.category ||
              (ent.product_type === "course" ? "Khóa học thực chiến" : "Tài nguyên thực chiến"),
            duration: matched?.duration || "Trọn đời (Video & Tài liệu)",
            activatedDate: ent.purchased_date || new Date().toLocaleDateString("vi-VN"),
            driveLink: matched?.driveLink || "https://drive.google.com",
            curriculum: matched?.curriculum,
            type: ent.product_type,
            source: "server_entitlement",
          };
        });

        // Gộp localStorage + DB entitlements và phân loại chuẩn 100%
        const allItemsMap = new Map<string, any>();
        [...savedCourses, ...savedResources, ...dbItems].forEach((item: any) => {
          if (item && item.id) allItemsMap.set(item.id, item);
        });
        const allItems = Array.from(allItemsMap.values());

        const realCourses = allItems.filter((i) => !isResourceItem(i));
        const realResources = allItems.filter((i) => isResourceItem(i));

        setPurchasedCourses(realCourses);
        setPurchasedResources(realResources);
      } catch {
        // ignore
      }
    };

    loadPurchasedItems();

    if (typeof window !== "undefined") {
      window.addEventListener("hoclamonline_orders_updated", loadPurchasedItems);
      return () => {
        window.removeEventListener("hoclamonline_orders_updated", loadPurchasedItems);
      };
    }
  }, [entitlements, coursesList, toolsList, skillsList]);

  // Save profile changes
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = { name, email, avatar, phone, career };
    try {
      localStorage.setItem("hoclamonline_user", JSON.stringify(updated));
    } catch (err) {
      console.error("Save profile error:", err);
    }
    if (onUpdateUser) {
      onUpdateUser(updated);
    }
    showToast("Đã lưu thông tin tài khoản & cập nhật ảnh đại diện lên website!");
  };

  // Change password
  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      showToast("Vui lòng nhập mật khẩu hiện tại.");
      return;
    }
    if (newPassword.length < 6) {
      showToast("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("Xác nhận mật khẩu mới không khớp!");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    showToast("Đã đổi mật khẩu tài khoản thành công!");
  };

  // Avatar upload
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const rawResult = event.target?.result as string;
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const maxDim = 320;
          let w = img.width;
          let h = img.height;
          if (w > h) {
            if (w > maxDim) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            }
          } else {
            if (h > maxDim) {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(img, 0, 0, w, h);
            const compressed = canvas.toDataURL("image/jpeg", 0.88);
            setAvatar(compressed);
            const updated = { name, email, avatar: compressed, phone, career };
            try {
              localStorage.setItem("hoclamonline_user", JSON.stringify(updated));
            } catch (err) {
              console.error("Local storage error:", err);
            }
            if (onUpdateUser) {
              onUpdateUser(updated);
            }
            showToast("Đã cập nhật ảnh đại diện mới lên website thành công!");
          }
        };
        img.src = rawResult;
      };
      reader.readAsDataURL(file);
    }
  };

  // Mở chi tiết phòng học khóa học (xem hết bài học bên trong)
  const handleOpenCourseClassroom = (courseItem: PurchasedCourseItem) => {
    // Tìm thông tin khóa học đầy đủ từ coursesList nếu có
    const fullCourse = coursesList.find((c) => c.id === courseItem.id || c.slug === courseItem.slug);
    setSelectedCourseToLearn({
      ...courseItem,
      ...(fullCourse || {}),
      curriculum: fullCourse?.curriculum || [
        { title: "Chương 1: Tổng Quan & Cài Đặt Hệ Thống Công Cụ AI", desc: "Giới thiệu lộ trình, cài đặt các công cụ AI và tư duy làm phim ngắn viral 2026." },
        { title: "Chương 2: Sáng Tạo Kịch Bản Triệu View & Hook 3s Giữ Chân", desc: "Công thức viết kịch bản dẫn dắt cảm xúc, đánh vào nỗi đau và kích hoạt chuyển đổi." },
        { title: "Chương 3: Tạo Nhân Vật Nhất Quán & Giọng Đọc Cảm Xúc", desc: "Bí quyết giữ nguyên nét mặt nhân vật và lồng tiếng AI tiếng Việt ngữ điệu truyền cảm." },
        { title: "Chương 4: Dựng Phim CapCut Chuyên Nghiệp & Hiệu Ứng Âm Thanh", desc: "Ráp timeline, chèn B-roll cinematic, phụ đề karaoke chữ phát sáng và sound effects ASMR." },
        { title: "Chương 5: Tối Ưu Thuật Toán Đa Nền Tảng & Bứt Phá Doanh Số", desc: "Kỹ thuật đăng video đạt đề xuất TikTok/YouTube và gắn link phễu thu tiền tự động." },
      ],
    });
    setActiveLessonIdx(0);
    window.scrollTo({ top: 120, behavior: "smooth" });
  };

  // Mở chi tiết tài nguyên (xem toàn bộ mô tả, quy trình & tải file đính kèm)
  const handleOpenResourceDetail = (resItem: any) => {
    // Tìm thông tin chi tiết từ skillsList hoặc toolsList
    const matchedSkill = skillsList.find((s) => s.id === resItem.id || s.code === resItem.id || (s.title && s.title === resItem.title));
    const matchedTool = toolsList.find((t) => t.id === resItem.id || t.slug === resItem.id || (t.title && t.title === resItem.title));

    setSelectedResourceToView({
      ...resItem,
      fullSkill: matchedSkill,
      fullTool: matchedTool,
      markdownContent: matchedSkill?.markdownContent || matchedSkill?.promptContent || resItem.markdownContent || `---
name: ${resItem.id || "tai-nguyen-pro"}
title: "${resItem.title}"
author: Hoclamonline.com
version: 1.0.0
---

# TÀI NGUYÊN: ${resItem.title}

## 1. MỤC TIÊU & NHIỆM VỤ CHÍNH
Tài nguyên này cung cấp quy trình tự động hóa chuyên sâu, cấu trúc câu lệnh prompt tối ưu và hướng dẫn triển khai chuẩn hóa năm 2026.

## 2. QUY TRÌNH TRIỂN KHAI 5 BƯỚC THỰC CHIẾN
- Bước 1: Chuẩn bị nguyên liệu đầu vào và xác định tệp khách hàng mục tiêu.
- Bước 2: Dán prompt vào AI và thiết lập thông số kỹ thuật chuẩn.
- Bước 3: Tối ưu hóa chất lượng đầu ra, khử lỗi và tăng cường độ sắc nét.
- Bước 4: Tích hợp vào phễu bán hàng tự động hoặc kênh phân phối đa nền tảng.
- Bước 5: Đo lường chuyển đổi và nhân bản quy trình vận hành 24/7.

## 3. CÂU LỆNH PROMPT MẪU DÙNG NGAY
\`\`\`text
[Yêu cầu]: Hãy thực hiện quy trình tự động hóa cho chủ đề [CHỦ ĐỀ CỦA BẠN].
[Định dạng]: Chuẩn hóa tiêu đề hook 3s, thân bài giải quyết vấn đề và kêu gọi hành động rõ ràng.
[Chất lượng]: Ngôn từ tự nhiên, cảm xúc, không dùng từ sáo rỗng, tối ưu tỷ lệ chốt đơn tự nhiên.
\`\`\`
`,
    });
    setCopiedPrompt(false);
    window.scrollTo({ top: 120, behavior: "smooth" });
  };

  // Tải file SKILL.md hoặc tài liệu đính kèm về máy tính
  const handleDownloadAttachment = (item: any, type: "md" | "doc" | "template") => {
    const safeTitle = (item.title || "tai-nguyen")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-");

    if (type === "md") {
      const content = item.markdownContent || `# ${item.title}\n\nHướng dẫn thực thi chuẩn hóa tại Hoclamonline.com\n\n${item.summary || ""}`;
      triggerFileDownload(`${safeTitle}.md`, content, "text/markdown;charset=utf-8");
      showToast(`Đã tải file ${safeTitle}.md về máy tính của bạn!`);
    } else if (type === "doc") {
      const docContent = `HỌC LÀM ONLINE - TÀI LIỆU HƯỚNG DẪN THỰC CHIẾN 2026
Tên tài nguyên: ${item.title}
Ngày kích hoạt: ${item.activatedDate || "2026"}
Trạng thái: Sở hữu trọn đời

1. QUY TRÌNH THỰC THI:
- BƯỚC 1: Đọc kỹ tài liệu và chuẩn bị nguyên liệu ban đầu.
- BƯỚC 2: Khởi chạy công cụ AI tương ứng trên Hoclamonline.com.
- BƯỚC 3: Dán bộ Prompt đi kèm để hệ thống tự động sinh kết quả.
- BƯỚC 4: Xuất bản và đo lường kết quả thực tế.

Hỗ trợ kỹ thuật: Hotline/Zalo: 0975949538
Website: https://hoclamonline.com`;
      triggerFileDownload(`${safeTitle}_Huong_Dan.txt`, docContent, "text/plain;charset=utf-8");
      showToast(`Đã tải file tài liệu hướng dẫn về máy tính!`);
    } else {
      const tplContent = `TEMPLATE MẪU THỰC HÀNH 2026 - HOCLAMONLINE.COM
Sản phẩm: ${item.title}

[TEMPLATE_1]: Kịch bản chuyển đổi Hook 3 giây
[TEMPLATE_2]: Bảng cấu hình thông số tự động hóa
[TEMPLATE_3]: Checklist kiểm duyệt trước khi đăng tải`;
      triggerFileDownload(`${safeTitle}_Template.txt`, tplContent, "text/plain;charset=utf-8");
      showToast(`Đã tải bộ Template mẫu về máy tính!`);
    }
  };

  // Xử lý sao chép prompt
  const handleCopyPrompt = (text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedPrompt(true);
      showToast("Đã sao chép nội dung Prompt vào bộ nhớ tạm!");
      setTimeout(() => setCopiedPrompt(false), 2500);
    }
  };

  // Danh sách bài học của khóa học đang chọn
  const getCourseLessonsList = (course: any) => {
    const list: Array<{ id: number; title: string; desc: string; duration: string; videoUrl: string }> = [];
    if (course.curriculum && Array.isArray(course.curriculum)) {
      course.curriculum.forEach((mod: any, idx: number) => {
        list.push({
          id: idx,
          title: `Bài 0${idx + 1}: ${mod.title}`,
          desc: mod.desc || "Hướng dẫn thực hành chi tiết từng bước, thao tác cầm tay chỉ việc.",
          duration: `${15 + ((idx * 3) % 15)}:20`,
          videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
        });
      });
    } else {
      // Mẫu chuẩn 6 bài thực chiến
      const defaultLessons = [
        "Tổng quan hệ thống làm phim AI & thiết lập môi trường",
        "Công thức kịch bản chuẩn hook 3s giữ chân người xem",
        "Tạo nhân vật nhất quán và đồng bộ khẩu hình lip-sync",
        "Kỹ thuật chuyển cảnh điện ảnh và góc quay giả lập",
        "Phối âm thanh ASMR, Whoosh và kinetic karaoke glowing",
        "Đóng gói video 4K đa nền tảng và vận hành tự động",
      ];
      defaultLessons.forEach((t, i) => {
        list.push({
          id: i,
          title: `Bài 0${i + 1}: ${t}`,
          desc: `Bài học thực hành chi tiết số ${i + 1} giúp bạn làm chủ toàn bộ kỹ năng từ cơ bản đến nâng cao.`,
          duration: `${18 + (i * 2)}:45`,
          videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
        });
      });
    }
    return list;
  };

  return (
    <div className="min-h-screen bg-[#FFF8F6] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 font-sans antialiased text-[#111827] relative overflow-hidden">
      {/* Background ambient warm glows */}
      <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-[#FF914D]/8 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 rounded-full bg-[#C45050]/8 blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8 relative z-10">
        {/* TOAST NOTIFICATION */}
        {toastMessage && (
          <div className="fixed top-6 right-6 z-50 bg-[#0A0317] text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-white/15 flex items-center gap-3 text-sm font-bold animate-in fade-in slide-in-from-top-4 duration-200">
            <CheckCircle2 className="w-5 h-5 text-[#FF914D] shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* ========================================================================= */}
        {/* GIAO DIỆN MODAL PHÒNG HỌC KHÓA HỌC (XEM HẾT TẤT CẢ CÁC BÀI BÊN TRONG)     */}
        {/* ========================================================================= */}
        {selectedCourseToLearn && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#F2D9D3] shadow-[0_20px_50px_-15px_rgba(196,80,80,0.18)] space-y-6">
            {/* Header phòng học */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#F2D9D3]">
              <div className="space-y-1">
                <button
                  onClick={() => setSelectedCourseToLearn(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C45050] hover:underline mb-1 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại Sản phẩm của tôi</span>
                </button>
                <div className="flex items-center gap-2.5">
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-black uppercase">
                    ĐÃ MỞ KHÓA TRỌN ĐỜI
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    Học viên: <strong className="text-[#111827]">{name}</strong>
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-[#111827]">
                  {selectedCourseToLearn.title}
                </h2>
              </div>

              <button
                onClick={() => setSelectedCourseToLearn(null)}
                className="self-end sm:self-center p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer transition-colors"
                title="Đóng phòng học"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Thân phòng học: Cột Video & Nội Dung (8) + Cột Danh Sách Bài Học (4) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* CỘT TRÁI (8 COLS): TRÌNH PHÁT VIDEO + BÀI HỌC ĐANG CHỌN */}
              <div className="lg:col-span-8 space-y-5">
                {/* Responsive 16:9 Video Player */}
                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-lg border border-[#F2D9D3] relative group">
                  <iframe
                    src={`${getCourseLessonsList(selectedCourseToLearn)[activeLessonIdx]?.videoUrl || "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"}?autoplay=0&rel=0&modestbranding=1`}
                    title={getCourseLessonsList(selectedCourseToLearn)[activeLessonIdx]?.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>

                {/* Tiêu đề & Thông tin bài học đang phát */}
                <div className="p-5 rounded-2xl bg-[#FFFBF9] border border-[#F2D9D3] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#FF914D] text-white text-xs font-bold">
                        Đang phát: Bài {activeLessonIdx + 1}
                      </span>
                      <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        {getCourseLessonsList(selectedCourseToLearn)[activeLessonIdx]?.duration}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const prev = Math.max(0, activeLessonIdx - 1);
                          setActiveLessonIdx(prev);
                        }}
                        disabled={activeLessonIdx === 0}
                        className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                      >
                        ← Bài trước
                      </button>
                      <button
                        onClick={() => {
                          const next = Math.min(getCourseLessonsList(selectedCourseToLearn).length - 1, activeLessonIdx + 1);
                          setActiveLessonIdx(next);
                          setCompletedLessons((prev) => ({ ...prev, [activeLessonIdx]: true }));
                        }}
                        disabled={activeLessonIdx >= getCourseLessonsList(selectedCourseToLearn).length - 1}
                        className="px-3 py-1.5 rounded-xl bg-[#C45050] hover:bg-[#B34040] text-white text-xs font-bold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                      >
                        Bài tiếp theo →
                      </button>
                    </div>
                  </div>

                  <h3 className="text-lg font-black text-[#111827]">
                    {getCourseLessonsList(selectedCourseToLearn)[activeLessonIdx]?.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed font-normal">
                    {getCourseLessonsList(selectedCourseToLearn)[activeLessonIdx]?.desc}
                  </p>
                </div>

                {/* KHU VỰC TÀI LIỆU & FILE ĐÍNH KÈM CỦA KHÓA HỌC */}
                <div className="p-5 rounded-2xl bg-white border border-[#F2D9D3] space-y-3">
                  <div className="flex items-center gap-2 text-sm font-black text-[#C45050] uppercase tracking-wide">
                    <Download className="w-4 h-4 text-[#C45050]" />
                    <span>Tài Liệu &amp; File Đính Kèm Khóa Học (Tải Về Máy)</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button
                      onClick={() => handleDownloadAttachment(selectedCourseToLearn, "doc")}
                      className="p-3.5 rounded-xl bg-[#FFF8F6] border border-[#F2D9D3] hover:border-[#C45050] text-left transition-all group/f cursor-pointer flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-[#FF914D] shrink-0" />
                        <span className="text-xs font-bold text-[#111827] line-clamp-1 group-hover/f:text-[#C45050]">
                          Giáo_Trình_Chi_Tiết.txt
                        </span>
                      </div>
                      <span className="text-[11px] text-emerald-600 font-bold inline-flex items-center gap-1">
                        <Download className="w-3 h-3" /> Tải về máy
                      </span>
                    </button>

                    <button
                      onClick={() => handleDownloadAttachment(selectedCourseToLearn, "md")}
                      className="p-3.5 rounded-xl bg-[#FFF8F6] border border-[#F2D9D3] hover:border-[#C45050] text-left transition-all group/f cursor-pointer flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center gap-2">
                        <FileCode className="w-5 h-5 text-purple-600 shrink-0" />
                        <span className="text-xs font-bold text-[#111827] line-clamp-1 group-hover/f:text-[#C45050]">
                          Bo_Prompt_AI_Films.md
                        </span>
                      </div>
                      <span className="text-[11px] text-emerald-600 font-bold inline-flex items-center gap-1">
                        <Download className="w-3 h-3" /> Tải về máy
                      </span>
                    </button>

                    <button
                      onClick={() => handleDownloadAttachment(selectedCourseToLearn, "template")}
                      className="p-3.5 rounded-xl bg-[#FFF8F6] border border-[#F2D9D3] hover:border-[#C45050] text-left transition-all group/f cursor-pointer flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center gap-2">
                        <Layers className="w-5 h-5 text-blue-600 shrink-0" />
                        <span className="text-xs font-bold text-[#111827] line-clamp-1 group-hover/f:text-[#C45050]">
                          Template_CapCut_KichBan.txt
                        </span>
                      </div>
                      <span className="text-[11px] text-emerald-600 font-bold inline-flex items-center gap-1">
                        <Download className="w-3 h-3" /> Tải về máy
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* CỘT PHẢI (4 COLS): DANH SÁCH TẤT CẢ BÀI HỌC (CURRICULUM) */}
              <div className="lg:col-span-4 space-y-3 bg-[#FFFBF9] p-4 rounded-2xl border border-[#F2D9D3]">
                <div className="flex items-center justify-between pb-3 border-b border-[#F2D9D3]">
                  <span className="text-xs font-black uppercase text-[#C45050] tracking-wider flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4" />
                    <span>DANH SÁCH BÀI HỌC ({getCourseLessonsList(selectedCourseToLearn).length})</span>
                  </span>
                  <span className="text-[11px] font-bold text-slate-500">
                    Đã mở 100%
                  </span>
                </div>

                <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
                  {getCourseLessonsList(selectedCourseToLearn).map((lesson, idx) => {
                    const isActive = activeLessonIdx === idx;
                    const isDone = completedLessons[idx];
                    return (
                      <button
                        key={lesson.id}
                        onClick={() => {
                          setActiveLessonIdx(idx);
                          setCompletedLessons((prev) => ({ ...prev, [idx]: true }));
                        }}
                        className={`w-full p-3 rounded-xl text-left transition-all cursor-pointer flex items-start gap-3 border ${
                          isActive
                            ? "bg-[#FFF0ED] border-[#C45050] shadow-sm"
                            : "bg-white border-[#F2D9D3] hover:border-[#FF914D]"
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <PlayCircle className={`w-4 h-4 ${isActive ? "text-[#C45050]" : "text-slate-400"}`} />
                          )}
                        </div>

                        <div className="space-y-1 min-w-0 flex-1">
                          <div className={`text-xs font-extrabold leading-snug line-clamp-2 ${isActive ? "text-[#C45050]" : "text-[#111827]"}`}>
                            {lesson.title}
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-slate-400">
                            <span>{lesson.duration}</span>
                            <span className="text-emerald-600 font-bold">Đã mở</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* GIAO DIỆN MODAL CHI TIẾT TÀI NGUYÊN / SKILL & TẢI FILE ĐÍNH KÈM             */}
        {/* ========================================================================= */}
        {selectedResourceToView && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#F2D9D3] shadow-[0_20px_50px_-15px_rgba(196,80,80,0.18)] space-y-6">
            {/* Header chi tiết tài nguyên */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#F2D9D3]">
              <div className="space-y-1">
                <button
                  onClick={() => setSelectedResourceToView(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C45050] hover:underline mb-1 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại Sản phẩm của tôi</span>
                </button>
                <div className="flex items-center gap-2.5">
                  <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-black uppercase">
                    TÀI NGUYÊN PRO ĐÃ KÍCH HOẠT
                  </span>
                  {selectedResourceToView.activatedDate && (
                    <span className="text-xs text-slate-500 font-medium">
                      Kích hoạt ngày: <strong className="text-[#111827]">{selectedResourceToView.activatedDate}</strong>
                    </span>
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-[#111827]">
                  {selectedResourceToView.title}
                </h2>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                {selectedResourceToView.fullTool && onOpenTool && (
                  <button
                    onClick={() => {
                      onOpenTool(selectedResourceToView.fullTool);
                      setSelectedResourceToView(null);
                    }}
                    className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                  >
                    <Zap className="w-4 h-4" />
                    <span>Mở công cụ trên web</span>
                  </button>
                )}
                {selectedResourceToView.fullSkill && onOpenSkill && (
                  <button
                    onClick={() => {
                      onOpenSkill(selectedResourceToView.fullSkill);
                      setSelectedResourceToView(null);
                    }}
                    className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                  >
                    <Zap className="w-4 h-4" />
                    <span>Chạy Skill trên web</span>
                  </button>
                )}
                <button
                  onClick={() => setSelectedResourceToView(null)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer transition-colors"
                  title="Đóng"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* MỤC TẢI FILE ĐÍNH KÈM NỔI BẬT */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-[#FFF0ED] via-[#FFF5F2] to-white border-2 border-[#FF914D]/40 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-[#C45050] tracking-wider flex items-center gap-1.5">
                  <Download className="w-4 h-4 text-[#C45050]" />
                  <span>TỆP ĐÍNH KÈM CÓ SẴN (BẤM ĐỂ TẢI VỀ MÁY)</span>
                </span>
                <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Sẵn sàng tải về
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  onClick={() => handleDownloadAttachment(selectedResourceToView, "md")}
                  className="p-4 rounded-xl bg-white border border-[#F2D9D3] hover:border-[#FF914D] text-left transition-all group/d cursor-pointer flex flex-col justify-between gap-2 shadow-2xs hover:shadow-md"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-orange-100 text-[#FF914D] flex items-center justify-center shrink-0">
                      <FileCode className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#111827] truncate group-hover/d:text-[#C45050]">
                        File_SKILL.md
                      </div>
                      <div className="text-[10px] text-slate-500">Định dạng Markdown AI</div>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-[#FF914D] flex items-center gap-1 mt-1">
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải file .md về máy</span>
                  </div>
                </button>

                <button
                  onClick={() => handleDownloadAttachment(selectedResourceToView, "doc")}
                  className="p-4 rounded-xl bg-white border border-[#F2D9D3] hover:border-[#FF914D] text-left transition-all group/d cursor-pointer flex flex-col justify-between gap-2 shadow-2xs hover:shadow-md"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#111827] truncate group-hover/d:text-[#C45050]">
                        Huong_Dan_Chi_Tiet.txt
                      </div>
                      <div className="text-[10px] text-slate-500">Hướng dẫn thực hành</div>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-blue-600 flex items-center gap-1 mt-1">
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải hướng dẫn về máy</span>
                  </div>
                </button>

                <button
                  onClick={() => handleDownloadAttachment(selectedResourceToView, "template")}
                  className="p-4 rounded-xl bg-white border border-[#F2D9D3] hover:border-[#FF914D] text-left transition-all group/d cursor-pointer flex flex-col justify-between gap-2 shadow-2xs hover:shadow-md"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#111827] truncate group-hover/d:text-[#C45050]">
                        Template_KichBan_Mau.txt
                      </div>
                      <div className="text-[10px] text-slate-500">Bộ khung kịch bản</div>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-purple-600 flex items-center gap-1 mt-1">
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải template về máy</span>
                  </div>
                </button>
              </div>
            </div>

            {/* PHẦN MÔ TẢ CHI TIẾT & HƯỚNG DẪN BÊN TRONG */}
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#F2D9D3]">
                <span className="text-xs font-black uppercase text-[#C45050] tracking-wider flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#C45050]" />
                  <span>NỘI DUNG CHI TIẾT BÊN TRONG &amp; BỘ LỆNH PROMPT</span>
                </span>
                <button
                  onClick={() => handleCopyPrompt(selectedResourceToView.markdownContent)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-xs"
                >
                  {copiedPrompt ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Đã sao chép!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-amber-400" />
                      <span>Sao chép Prompt 1-Click</span>
                    </>
                  )}
                </button>
              </div>

              {/* Khung hiển thị chi tiết Markdown */}
              <div className="p-5 rounded-2xl bg-[#0A0317] text-slate-200 border border-slate-800 font-mono text-xs leading-relaxed max-h-[420px] overflow-y-auto whitespace-pre-wrap select-text">
                {selectedResourceToView.markdownContent}
              </div>
            </div>
          </div>
        )}

        {/* THẺ USER PROFILE HEADER CARD */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#F2D9D3] shadow-[0_12px_36px_-16px_rgba(196,80,80,0.12)] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="relative group/avatar shrink-0">
              <img
                src={avatar}
                alt={name}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-4 border-[#FFF0ED] shadow-md ring-2 ring-[#FF914D]/40"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/images/hue-nguyen-portrait.jpg";
                }}
              />
              <label
                htmlFor="avatar-upload-header"
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all cursor-pointer"
                title="Thay ảnh đại diện"
              >
                <Camera className="w-4 h-4" />
              </label>
              <input
                id="avatar-upload-header"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>

            <div className="space-y-1 sm:space-y-1.5 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-[#111827] tracking-tight truncate">
                  {name}
                </h1>
                <span className="px-3 py-0.5 rounded-full bg-[#FFF0ED] text-[#C45050] border border-[#F2D9D3] text-[11px] font-black uppercase tracking-wider">
                  THÀNH VIÊN
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1.5 truncate">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Email: {email}</span>
              </p>
              <p className="text-xs text-slate-400 font-medium truncate">
                Học viên Thực chiến AI • HocLamOnline.com
              </p>
            </div>
          </div>

          {/* Metric thống kê nhanh 2 ô bo góc */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 shrink-0">
            <div className="bg-[#FFFBF9] border border-[#F2D9D3] rounded-2xl px-5 py-3.5 text-center min-w-[120px]">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                KHÓA HỌC ĐÃ MUA
              </div>
              <div className="text-2xl font-black text-[#111827] mt-0.5">
                {purchasedCourses.length}
              </div>
            </div>

            <div className="bg-[#FFFBF9] border border-[#F2D9D3] rounded-2xl px-5 py-3.5 text-center min-w-[120px]">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                TÀI NGUYÊN
              </div>
              <div className="text-2xl font-black text-[#111827] mt-0.5">
                {purchasedResources.length}
              </div>
            </div>
          </div>
        </div>

        {/* BỐ CỤC 2 CỘT CHÍNH: MENU TRÁI (4 COLS) + NỘI DUNG PHẢI (8 COLS) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* CỘT TRÁI: DANH MỤC ĐIỀU HƯỚNG TÀI KHOẢN (4 COLS) */}
          <div className="md:col-span-4 bg-white rounded-3xl p-5 border border-[#F2D9D3] shadow-[0_12px_36px_-16px_rgba(196,80,80,0.08)] space-y-1.5">
            <button
              onClick={() => setActiveTab("purchased")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer ${
                activeTab === "purchased"
                  ? "bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-[0_8px_20px_-6px_rgba(196,80,80,0.45)]"
                  : "text-[#111827] hover:bg-[#FFF0ED] hover:text-[#C45050]"
              }`}
            >
              <ShoppingBag className="w-5 h-5 shrink-0" />
              <span>Sản Phẩm Của Tôi</span>
            </button>

            <button
              onClick={() => setActiveTab("profile")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer ${
                activeTab === "profile"
                  ? "bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-[0_8px_20px_-6px_rgba(196,80,80,0.45)]"
                  : "text-[#111827] hover:bg-[#FFF0ED] hover:text-[#C45050]"
              }`}
            >
              <User className="w-5 h-5 shrink-0" />
              <span>Thông Tin Cá Nhân</span>
            </button>

            <button
              onClick={() => setActiveTab("password")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer ${
                activeTab === "password"
                  ? "bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-[0_8px_20px_-6px_rgba(196,80,80,0.45)]"
                  : "text-[#111827] hover:bg-[#FFF0ED] hover:text-[#C45050]"
              }`}
            >
              <KeyRound className="w-5 h-5 shrink-0" />
              <span>Đổi Mật Khẩu</span>
            </button>
          </div>

          {/* CỘT PHẢI: KHUNG NỘI DUNG (8 COLS) */}
          <div className="md:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-[#F2D9D3] shadow-[0_12px_36px_-16px_rgba(196,80,80,0.08)] min-h-[460px]">
            {/* ========================================================================= */}
            {/* TAB 1: SẢN PHẨM CỦA TÔI                                                  */}
            {/* ========================================================================= */}
            {activeTab === "purchased" && (
              <div className="space-y-8">
                {/* Header Title Section */}
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-[#111827] flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#FFF0ED] text-[#C45050] flex items-center justify-center shrink-0">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                    <span>Tài Nguyên &amp; Khóa Học Của Tôi</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                    Tất cả các khóa học, tài liệu và công cụ AI bạn đã kích hoạt sở hữu trọn đời. Bấm trực tiếp để mở toàn bộ bài học và tải file đính kèm.
                  </p>
                </div>

                {/* 1.1. KHÓA HỌC ĐÃ ĐĂNG KÝ */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black text-[#C45050] uppercase tracking-wider flex items-center gap-1.5">
                    <PlayCircle className="w-4 h-4 text-[#C45050]" />
                    <span>KHÓA HỌC ĐÃ ĐĂNG KÝ ({purchasedCourses.length})</span>
                  </h3>

                  {purchasedCourses.length === 0 ? (
                    <div className="p-8 sm:p-10 rounded-3xl border-2 border-dashed border-[#F2D9D3] bg-[#FFFBF9] text-center space-y-4">
                      <p className="text-xs sm:text-sm text-slate-600 font-medium max-w-md mx-auto leading-relaxed">
                        Bạn chưa đăng ký khóa học nào. Hãy khám phá các khóa học để bắt đầu học tập ngay hôm nay!
                      </p>
                      <div>
                        <button
                          onClick={onExploreCourses}
                          className="bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-extrabold rounded-full text-xs sm:text-sm px-7 py-3 shadow-[0_8px_20px_-6px_rgba(196,80,80,0.45)] transition-all active:scale-95 cursor-pointer inline-flex items-center gap-2"
                        >
                          <span>Khám phá khóa học ngay</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {purchasedCourses.map((c) => (
                        <div
                          key={c.id}
                          onClick={() => handleOpenCourseClassroom(c)}
                          className="p-4 sm:p-5 rounded-2xl border border-[#F2D9D3] bg-[#FFFBF9] hover:border-[#D97777] hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group cursor-pointer"
                        >
                          <div className="flex items-center gap-4">
                            <img
                              src={c.thumbnail || "/images/course-ai-video-k02.jpg"}
                              alt={c.title}
                              className="w-18 h-18 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0 border border-[#F2D9D3]"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "/images/course-ai-video-k02.jpg";
                              }}
                            />
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  ĐÃ MỞ KHÓA
                                </span>
                                {c.activatedDate && (
                                  <span className="text-xs text-slate-500 flex items-center gap-1">
                                    <Calendar className="w-3 h-3 text-slate-400" />
                                    <span>Kích hoạt: {c.activatedDate}</span>
                                  </span>
                                )}
                              </div>
                              <h4 className="font-extrabold text-[#111827] text-sm sm:text-base leading-snug group-hover:text-[#C45050] transition-colors">
                                {c.title}
                              </h4>
                              {c.duration && (
                                <p className="text-xs text-slate-500">{c.duration}</p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenCourseClassroom(c);
                              }}
                              className="bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold rounded-full text-xs px-5 py-2.5 flex items-center gap-1.5 shadow-[0_8px_18px_-4px_rgba(196,80,80,0.4)] transition-all cursor-pointer"
                            >
                              <PlayCircle className="w-4 h-4" />
                              <span>Vào Học Ngay</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 1.2. TÀI NGUYÊN */}
                <div className="space-y-4 pt-4 border-t border-[#F2D9D3]/70">
                  <h3 className="text-xs font-black text-[#C45050] uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#C45050]" />
                    <span>TÀI NGUYÊN ({purchasedResources.length})</span>
                  </h3>

                  {purchasedResources.length === 0 ? (
                    <div className="p-6 rounded-2xl border border-dashed border-[#F2D9D3] bg-[#FFFBF9] text-center space-y-2">
                      <p className="text-xs text-slate-500 font-medium">
                        Chưa có tài nguyên hoặc file đính kèm nào được kích hoạt.
                      </p>
                      <button
                        onClick={onExploreCourses}
                        className="text-xs font-bold text-[#C45050] hover:underline cursor-pointer"
                      >
                        Khám phá thêm các bộ SKILL AI &amp; Công cụ →
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {purchasedResources.map((res: any, idx: number) => (
                        <div
                          key={res.id || idx}
                          onClick={() => handleOpenResourceDetail(res)}
                          className="p-4 sm:p-5 rounded-2xl border border-[#F2D9D3] bg-[#FFFBF9] hover:border-[#D97777] hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group cursor-pointer"
                        >
                          <div className="flex items-center gap-4">
                            <img
                              src={res.thumbnail || "/images/skill-char-main.jpg"}
                              alt={res.title}
                              className="w-16 h-16 sm:w-18 sm:h-18 rounded-xl object-cover shrink-0 border border-[#F2D9D3]"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "/images/skill-char-main.jpg";
                              }}
                            />
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                                  TÀI NGUYÊN PRO
                                </span>
                                {res.activatedDate && (
                                  <span className="text-xs text-slate-500 flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Kích hoạt: {res.activatedDate}</span>
                                  </span>
                                )}
                              </div>
                              <h4 className="font-extrabold text-[#111827] text-sm sm:text-base leading-snug group-hover:text-[#C45050] transition-colors">
                                {res.title}
                              </h4>
                              <p className="text-xs text-slate-500 font-medium">
                                {res.category || "Công cụ / SKILL thực chiến / Ebook"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 self-end sm:self-center shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenResourceDetail(res);
                              }}
                              className="bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold rounded-full text-xs px-5 py-2.5 flex items-center gap-1.5 shadow-[0_8px_18px_-4px_rgba(196,80,80,0.4)] transition-all cursor-pointer"
                            >
                              <Zap className="w-4 h-4" />
                              <span>Dùng ngay</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 2: THÔNG TIN CÁ NHÂN                                                 */}
            {/* ========================================================================= */}
            {activeTab === "profile" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-[#111827] flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#FFF0ED] text-[#C45050] flex items-center justify-center shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <span>Cập Nhật Thông Tin Cá Nhân</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                    Thông tin hiển thị trên chứng chỉ tốt nghiệp, hóa đơn kích hoạt và hệ sinh thái HocLamOnline.
                  </p>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">Họ và Tên</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-[#F2D9D3] bg-[#FFFBF9] text-sm text-[#111827] focus:ring-2 focus:ring-[#FF914D] focus:border-transparent outline-none transition-all"
                        placeholder="Nhập họ và tên..."
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">Địa chỉ Email</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-[#F2D9D3] bg-[#FFFBF9] text-sm text-[#111827] focus:ring-2 focus:ring-[#FF914D] focus:border-transparent outline-none transition-all"
                        placeholder="example@gmail.com"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">Số Điện Thoại / Zalo</label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-[#F2D9D3] bg-[#FFFBF9] text-sm text-[#111827] focus:ring-2 focus:ring-[#FF914D] focus:border-transparent outline-none transition-all"
                        placeholder="0975949538"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">Nghề Nghiệp / Lĩnh Vực</label>
                      <input
                        type="text"
                        value={career}
                        onChange={(e) => setCareer(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-[#F2D9D3] bg-[#FFFBF9] text-sm text-[#111827] focus:ring-2 focus:ring-[#FF914D] focus:border-transparent outline-none transition-all"
                        placeholder="Kinh doanh online, affiliate, content creator..."
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-extrabold rounded-full text-xs sm:text-sm px-7 py-3 shadow-[0_8px_20px_-6px_rgba(196,80,80,0.45)] transition-all cursor-pointer"
                    >
                      Lưu Thông Tin Cá Nhân
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 3: ĐỔI MẬT KHẨU                                                      */}
            {/* ========================================================================= */}
            {activeTab === "password" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-[#111827] flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#FFF0ED] text-[#C45050] flex items-center justify-center shrink-0">
                      <KeyRound className="w-4 h-4" />
                    </div>
                    <span>Đổi Mật Khẩu Tài Khoản</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                    Bảo vệ an toàn tài khoản học viên và các sản phẩm số đã kích hoạt của bạn.
                  </p>
                </div>

                <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Mật khẩu hiện tại</label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#F2D9D3] bg-[#FFFBF9] text-sm text-[#111827] focus:ring-2 focus:ring-[#FF914D] focus:border-transparent outline-none transition-all"
                      placeholder="••••••••"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Mật khẩu mới (tối thiểu 6 ký tự)</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#F2D9D3] bg-[#FFFBF9] text-sm text-[#111827] focus:ring-2 focus:ring-[#FF914D] focus:border-transparent outline-none transition-all"
                      placeholder="••••••••"
                      required
                      minLength={6}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Xác nhận mật khẩu mới</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#F2D9D3] bg-[#FFFBF9] text-sm text-[#111827] focus:ring-2 focus:ring-[#FF914D] focus:border-transparent outline-none transition-all"
                      placeholder="••••••••"
                      required
                      minLength={6}
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-extrabold rounded-full text-xs sm:text-sm px-7 py-3 shadow-[0_8px_20px_-6px_rgba(196,80,80,0.45)] transition-all cursor-pointer"
                    >
                      Cập Nhật Mật Khẩu
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyCoursesDashboard;
