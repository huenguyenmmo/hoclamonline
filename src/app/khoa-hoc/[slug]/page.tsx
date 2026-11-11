/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound, useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/layout/Container";
import { PaymentModal } from "@/components/modals/PaymentModal";
import {
  Star,
  Users,
  CheckCircle2,
  PlayCircle,
  Lock,
  ChevronDown,
  ChevronUp,
  Clock,
  BookOpen,
  ShoppingCart,
  X,
  RotateCcw,
  Loader2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

function extractYouTubeId(urlOrId: string): string {
  if (!urlOrId) return "";
  const cleaned = String(urlOrId).trim();
  
  // 1. Direct 11-character video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(cleaned)) return cleaned;
  
  // 2. Shorts URL pattern: shorts/ID
  const shortsMatch = cleaned.match(/shorts\/([a-zA-Z0-9_-]{11})/);
  if (shortsMatch && shortsMatch[1]) return shortsMatch[1];
  
  // 3. Standard watch?v=ID or embed/ID or youtu.be/ID
  const standardMatch = cleaned.match(/(?:v=|v\/|embed\/|youtu\.be\/|\/v\/|watch\?v=|\&v=)([a-zA-Z0-9_-]{11})/);
  if (standardMatch && standardMatch[1]) return standardMatch[1];

  // 4. Fallback: match any 11-character sequence of valid characters
  const fallbackMatch = cleaned.match(/([a-zA-Z0-9_-]{11})/g);
  if (fallbackMatch && fallbackMatch.length > 0) {
    return fallbackMatch[fallbackMatch.length - 1];
  }
  
  return "";
}

function parseDurationToSeconds(durStr: string | number): number {
  if (typeof durStr === "number") return durStr;
  if (!durStr) return 0;
  const parts = String(durStr).split(":").map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

function formatTotalDuration(seconds: number): string {
  if (!seconds || isNaN(seconds) || seconds <= 0) return "";
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hours > 0) {
    return `${hours} giờ ${mins} phút`;
  }
  if (mins > 0) {
    return `${mins} phút ${secs} giây`;
  }
  return `${secs} giây`;
}

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [dbCourse, setDbCourse] = useState<any>(null);
  const [dbSections, setDbSections] = useState<any[]>([]);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  
  // Preview Video Modal State
  const [previewLesson, setPreviewLesson] = useState<{
    id: string;
    title: string;
    youtubeVideoId: string;
    youtubeUrl: string;
  } | null>(null);
  const [previewLoading, setPreviewLoading] = useState(true);
  const [previewError, setPreviewError] = useState(false);

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [bioExpanded, setBioExpanded] = useState(false);
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);

  const { addToCart, isInCart } = useCart();
  const { user, isPurchased, isAdmin } = useAuth();
  const [cartAdded, setCartAdded] = useState(false);

  // Keyboard Escape key to close Preview Modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && previewLesson) {
        setPreviewLesson(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewLesson]);

  useEffect(() => {
    async function loadCourseFromDb() {
      try {
        const { fetchCoursesFromSupabase } = await import("@/lib/supabase/db");
        const allCourses: any = await fetchCoursesFromSupabase();
        if (allCourses && Array.isArray(allCourses) && allCourses.length > 0) {
          const match = allCourses.find((c: any) => c.slug === resolvedParams.slug);
          if (match) {
            setDbCourse(match);

            if (Array.isArray(match.course_sections)) {
              const openSecs: Record<string, boolean> = {};
              const formattedSections = [...match.course_sections]
                .sort((a: any, b: any) => a.order_index - b.order_index)
                .map((sec: any, idx: number) => {
                  if (idx === 0) openSecs[sec.id] = true;
                  return {
                    id: sec.id,
                    title: sec.title,
                    lessonCount: sec.course_lessons?.length || 0,
                    lessons: [...(sec.course_lessons || [])]
                      .sort((a: any, b: any) => a.order_index - b.order_index)
                      .map((les: any) => ({
                        id: les.id,
                        title: les.title,
                        duration: les.duration_formatted || "",
                        durationSeconds: parseDurationToSeconds(les.duration_formatted) || les.duration_seconds || 0,
                        isPreview: !!les.is_preview,
                        youtubeVideoId: "",
                        youtubeUrl: "",
                      })),
                  };
                });
              setDbSections(formattedSections);
              setOpenSections(openSecs);
            }
          }
        }
      } catch {
        setError("Không tải được khóa học. Vui lòng kiểm tra kết nối mạng.");
      } finally {
        setLoading(false);
      }
    }
    loadCourseFromDb();
  }, [resolvedParams.slug]);

  const courseTitle = dbCourse?.title || "";
  const courseSlug = dbCourse?.slug || "";
  const courseId = dbCourse?.id || "";
  const coursePrice = Number(dbCourse?.price ?? 0);
  const courseOriginalPrice = Number(dbCourse?.original_price ?? 0);
  const courseInstructor = dbCourse?.instructors?.full_name || "";
  const courseInstructorTitle = dbCourse?.instructors?.title || "";
  const courseInstructorBio = dbCourse?.instructors?.bio || "";
  const courseInstructorAvatar = dbCourse?.instructors?.avatar_url || "";

  // Introduction text strictly from course description or full_intro
  const courseIntro = dbCourse?.description || dbCourse?.full_intro || "";
  const whatYouWillLearn = dbCourse && Array.isArray(dbCourse.what_you_will_learn) ? dbCourse.what_you_will_learn : null;

  // Real Database Metrics
  const dbRating = dbCourse?.rating ? String(dbCourse.rating) : null;
  const dbStudentCount = dbCourse?.student_count ? Number(dbCourse.student_count).toLocaleString("vi-VN") : null;
  const totalLessons = dbSections.reduce((acc, s) => acc + (s.lessons?.length || 0), 0);

  // Sum total seconds dynamically across all lessons
  let computedTotalSeconds = 0;
  dbSections.forEach((sec) => {
    (sec.lessons || []).forEach((les: any) => {
      if (les.durationSeconds) {
        computedTotalSeconds += Number(les.durationSeconds);
      } else if (les.duration) {
        computedTotalSeconds += parseDurationToSeconds(les.duration);
      }
    });
  });
  const computedTotalDurationFormatted = formatTotalDuration(computedTotalSeconds) || dbCourse?.total_duration || "";

  // Discount percentage (Integer %)
  const discountPercent =
    courseOriginalPrice > coursePrice && courseOriginalPrice > 0
      ? Math.round(((courseOriginalPrice - coursePrice) / courseOriginalPrice) * 100)
      : 0;

  const isCourseOwned = isAdmin || isPurchased(courseId || courseSlug, "course");
  const isItemInCart = isInCart(courseId || courseSlug);

  const handleAddToCart = async () => {
    if (isItemInCart || cartAdded) {
      router.push("/gio-hang");
      return;
    }
    await addToCart({
      id: courseId || courseSlug,
      title: courseTitle,
      price: coursePrice,
      type: "course",
      slug: courseSlug,
    });
    setCartAdded(true);
  };

  const handleBuyNow = () => {
    if (isCourseOwned) {
      router.push(`/khoa-hoc/${courseSlug || resolvedParams.slug}/hoc`);
      return;
    }
    if (!user) {
      router.push(`/dang-nhap?redirect=/khoa-hoc/${encodeURIComponent(resolvedParams.slug)}`);
      return;
    }
    setIsPaymentModalOpen(true);
  };

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleOpenPreviewModal = async (les: any) => {
    if (!les?.id) return;
    setPreviewLoading(true);
    setPreviewError(false);
    setPreviewLesson({
      id: les.id,
      title: les.title,
      youtubeVideoId: "",
      youtubeUrl: "",
    });

    try {
      const res = await fetch(
        `/api/courses/${encodeURIComponent(resolvedParams.slug)}/preview-lesson?lessonId=${encodeURIComponent(les.id)}`
      );
      const data = await res.json();
      if (!res.ok || data.error) {
        setPreviewError(true);
      } else {
        setPreviewLesson({
          id: les.id,
          title: les.title,
          youtubeVideoId: data.youtubeVideoId || "",
          youtubeUrl: data.youtubeUrl || "",
        });
      }
    } catch {
      setPreviewError(true);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleLockedLessonClick = (title: string) => {
    setLockedNotice(`Thầy/Cô vui lòng đăng ký khóa học để mở khóa bài giảng "${title}".`);
    const purchaseEl = document.getElementById("purchase-card");
    if (purchaseEl) {
      purchaseEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  if (loading || error) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F9FAFB]">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center p-12 text-slate-500 font-medium gap-3">
          <Loader2 className="w-8 h-8 text-[#1261FF] animate-spin" />
          <span>{error || "Đang tải thông tin khóa học…"}</span>
        </main>
        <Footer />
      </div>
    );
  }

  if (!dbCourse) notFound();

  // Find promo video ID from course intro_video_youtube_id
  const promoRawInput = dbCourse?.intro_video_youtube_id || "";
  const promoYoutubeId = extractYouTubeId(promoRawInput);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAFB] text-[#10234A] font-sans">
      <Header />

      {/* 1. TOP OCEAN BLUE GRADIENT BANNER */}
      <section className="bg-gradient-to-r from-[#0B3C91] via-[#1261FF] to-[#0747C9] text-white py-8 sm:py-12 border-b border-blue-900/30">
        <Container>
          <div className="max-w-[1240px] mx-auto space-y-4">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-blue-200 flex-wrap">
              <Link href="/" className="hover:underline hover:text-white">Trang chủ</Link>
              <span>&rsaquo;</span>
              <Link href="/khoa-hoc" className="hover:underline hover:text-white">Khóa học</Link>
              <span>&rsaquo;</span>
              <span className="text-white font-semibold truncate max-w-xs">{courseTitle}</span>
            </nav>

            {/* Course Title */}
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-snug max-w-4xl">
              {courseTitle}
            </h1>

            {/* Rating, Student Stats & Instructor Header */}
            <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
              {dbRating && (
                <div className="flex items-center gap-1 text-amber-300 font-extrabold bg-white/10 px-3 py-1.5 rounded-full border border-white/20">
                  <Star className="w-4 h-4 fill-amber-300 text-amber-300" />
                  <span>{dbRating} Đánh giá</span>
                </div>
              )}

              {dbStudentCount && (
                <div className="flex items-center gap-1.5 text-blue-100 bg-white/10 px-3 py-1.5 rounded-full border border-white/20">
                  <Users className="w-4 h-4 text-blue-200" />
                  <span><strong>{dbStudentCount}</strong> học viên</span>
                </div>
              )}

              {courseInstructor && (
                <div className="flex items-center gap-2 text-blue-100 bg-white/10 px-3 py-1.5 rounded-full border border-white/20">
                  {courseInstructorAvatar && (
                    <div className="w-5 h-5 rounded-full overflow-hidden border border-white/40 shrink-0">
                      <Image
                        src={courseInstructorAvatar}
                        alt={courseInstructor}
                        width={20}
                        height={20}
                        className="object-cover w-full h-full"
                      />
                    </div>
                  )}
                  <span>Giảng viên: <strong className="text-white">{courseInstructor}</strong></span>
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* 2. MAIN BODY CONTENT & RIGHT SIDEBAR */}
      <main id="main-content" className="py-8 sm:py-12">
        <Container>
          <div className="max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* MOBILE ONLY: Purchase Card Placed Immediately After Header */}
            <div className="block lg:hidden w-full space-y-4">
              <div id="purchase-card-mobile" className="bg-white rounded-2xl border border-slate-200/90 shadow-xl p-5 space-y-5">
                
                {/* Promo Video / Thumbnail Box */}
                {promoYoutubeId ? (
                  <div className="relative aspect-video rounded-xl bg-slate-950 overflow-hidden shadow-inner border border-slate-800">
                    <iframe
                      src={`https://www.youtube.com/embed/${promoYoutubeId}?autoplay=0&rel=0`}
                      title="Video giới thiệu khóa học"
                      className="w-full h-full border-0"
                      allowFullScreen
                    />
                  </div>
                ) : dbCourse?.thumbnail_url ? (
                  <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-200">
                    <Image
                      src={dbCourse.thumbnail_url}
                      alt={courseTitle}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : null}

                {/* Pricing Area */}
                {isCourseOwned ? (
                  <div className="space-y-3">
                    <Link href={`/khoa-hoc/${courseSlug || resolvedParams.slug}/hoc`} className="block w-full">
                      <Button
                        variant="primary"
                        size="md"
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl py-3.5 justify-center text-sm uppercase tracking-wide shadow-md shadow-emerald-500/20 flex items-center gap-2 cursor-pointer"
                      >
                        <PlayCircle className="w-5 h-5 text-white" />
                        <span>VÀO HỌC NGAY</span>
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="space-y-1">
                      <div className="flex items-baseline gap-3">
                        <span className="text-3xl font-extrabold text-orange-600">
                          {coursePrice === 0 ? "Miễn phí (0đ)" : `${coursePrice.toLocaleString("vi-VN")}đ`}
                        </span>
                        {courseOriginalPrice > coursePrice && courseOriginalPrice > 0 && (
                          <span className="text-sm text-slate-400 line-through font-medium">
                            {courseOriginalPrice.toLocaleString("vi-VN")}đ
                          </span>
                        )}
                        {discountPercent > 0 && (
                          <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                            -{discountPercent}%
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-3">
                      <button
                        onClick={handleBuyNow}
                        className="w-full bg-[#FF5722] hover:bg-[#E64A19] text-white font-extrabold rounded-xl py-3.5 text-center text-sm uppercase tracking-wide shadow-md shadow-orange-500/20 transition-colors cursor-pointer flex items-center justify-center gap-2 min-h-[48px]"
                      >
                        <span>MUA NGAY</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <button
                        onClick={handleAddToCart}
                        className="w-full bg-[#EAF5FF] hover:bg-[#D9E8F8] text-[#1261FF] font-extrabold rounded-xl py-3 text-center text-xs uppercase tracking-wide border border-[#BCE0FD] transition-colors cursor-pointer flex items-center justify-center gap-2 min-h-[48px]"
                      >
                        <ShoppingCart className="w-4 h-4 text-[#1261FF]" />
                        <span>{isItemInCart || cartAdded ? "XEM GIỎ HÀNG (ĐÃ THÊM ✓)" : "THÊM VÀO GIỎ HÀNG"}</span>
                      </button>
                    </div>
                  </>
                )}

                {/* Features Checklist */}
                <div className="space-y-2.5 text-xs text-slate-600 pt-3 border-t border-slate-100 font-medium">
                  {computedTotalDurationFormatted && (
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#1261FF] shrink-0" />
                      <span>Thời lượng: {computedTotalDurationFormatted}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#1261FF] shrink-0" />
                    <span>Giáo trình: {totalLessons} bài giảng</span>
                  </div>
                </div>

              </div>
            </div>

            {/* LEFT 8 COLUMNS: Main Course Details (Desktop & Mobile Order) */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* ITEM 1: "Giới thiệu khóa học" */}
              {courseIntro && (
                <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs space-y-4">
                  <h2 className="text-xl font-extrabold text-[#10234A] flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#1261FF]" />
                    <span>Giới thiệu khóa học</span>
                  </h2>
                  <div className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal whitespace-pre-line space-y-3">
                    <p>{courseIntro}</p>
                  </div>
                </div>
              )}

              {/* ITEM 2: "Bạn sẽ học được gì?" */}
              {!!whatYouWillLearn?.length && (
                <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs space-y-4">
                  <h2 className="text-xl font-extrabold text-[#10234A]">
                    Bạn sẽ học được gì?
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                    {whatYouWillLearn.map((item: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-2.5 bg-blue-50/40 p-3 rounded-xl border border-blue-100/60">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ITEM 3: "Nội dung khóa học" */}
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs space-y-5">
                
                {/* Header & Meta counts */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <h2 className="text-xl font-extrabold text-[#10234A]">
                    Nội dung khóa học
                  </h2>
                  <div className="flex items-center gap-3 text-xs text-slate-500 font-semibold">
                    <span>{dbSections.length} Phần</span>
                    <span>•</span>
                    <span>{totalLessons} bài giảng</span>
                    {computedTotalDurationFormatted && (
                      <>
                        <span>•</span>
                        <span>Thời lượng {computedTotalDurationFormatted}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Locked Lesson Friendly Notice Banner */}
                {lockedNotice && (
                  <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-semibold flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>{lockedNotice}</span>
                    </div>
                    <button
                      onClick={() => setLockedNotice(null)}
                      className="text-slate-400 hover:text-slate-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Accordion Sections & Lessons List */}
                <div className="space-y-3">
                  {dbSections.map((sec) => {
                    const isOpen = !!openSections[sec.id];
                    return (
                      <div
                        key={sec.id}
                        className="border border-slate-200/90 rounded-xl overflow-hidden bg-white"
                      >
                        {/* Section Accordion Title Header */}
                        <button
                          onClick={() => toggleSection(sec.id)}
                          className="w-full px-4 py-3.5 bg-slate-50/90 hover:bg-slate-100 transition-colors flex items-center justify-between text-left font-extrabold text-[#10234A] text-xs sm:text-sm cursor-pointer gap-2"
                        >
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            {isOpen ? (
                              <ChevronUp className="w-4 h-4 text-[#1261FF] shrink-0" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <span className="truncate">{sec.title}</span>
                          </div>
                          <span className="text-xs text-slate-500 font-normal shrink-0">
                            {sec.lessonCount || sec.lessons?.length || 0} bài học
                          </span>
                        </button>

                        {/* Lessons List inside Section */}
                        {isOpen && (
                          <div className="divide-y divide-slate-100 bg-white">
                            {(sec.lessons || []).map((les: any) => {
                              const canPlayDirect = isCourseOwned;
                              const isPreview = les.isPreview;

                              return (
                                <div
                                  key={les.id}
                                  className="px-4 py-3 flex items-center justify-between hover:bg-blue-50/40 transition-colors text-xs text-slate-700 gap-3"
                                >
                                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                                    {canPlayDirect || isPreview ? (
                                      <PlayCircle className="w-4 h-4 text-[#1261FF] shrink-0" />
                                    ) : (
                                      <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                                    )}
                                    <span className="font-medium truncate">{les.title}</span>
                                  </div>

                                  <div className="flex items-center gap-3 shrink-0">
                                    <span className="text-[11px] text-slate-400 font-mono">{les.duration}</span>
                                    
                                    {canPlayDirect ? (
                                      <Link href={`/khoa-hoc/${courseSlug || resolvedParams.slug}/hoc`}>
                                        <button className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer flex items-center gap-1">
                                          <span>🎥 Vào học</span>
                                        </button>
                                      </Link>
                                    ) : isPreview ? (
                                      <button
                                        onClick={() => handleOpenPreviewModal(les)}
                                        className="text-[11px] font-bold text-[#1261FF] hover:text-blue-800 bg-[#EAF5FF] px-3 py-1 rounded-full border border-[#BCE0FD] hover:bg-blue-100 transition-colors cursor-pointer flex items-center gap-1"
                                      >
                                        <span>🎥 Học thử</span>
                                      </button>
                                    ) : (
                                      <button
                                        onClick={() => handleLockedLessonClick(les.title)}
                                        className="text-[11px] text-slate-400 font-medium flex items-center gap-1 hover:text-slate-600 cursor-pointer px-2 py-0.5"
                                      >
                                        <Lock className="w-3 h-3" />
                                        <span>Khóa</span>
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

              </div>

            </div>

            {/* RIGHT 4 COLUMNS: DESKTOP SIDEBAR (Poster, Purchase Card, Instructor Card) */}
            <div className="hidden lg:block lg:col-span-4 sticky top-24 space-y-6">
              
              {/* Purchase Card */}
              <div id="purchase-card" className="bg-white rounded-2xl border border-slate-200/90 shadow-xl overflow-hidden p-6 space-y-5">
                
                {/* Poster / Video Box */}
                {promoYoutubeId ? (
                  <div className="relative aspect-video rounded-xl bg-slate-950 overflow-hidden shadow-inner border border-slate-800">
                    <iframe
                      src={`https://www.youtube.com/embed/${promoYoutubeId}?autoplay=0&rel=0`}
                      title="Video giới thiệu khóa học"
                      className="w-full h-full border-0"
                      allowFullScreen
                    />
                  </div>
                ) : dbCourse?.thumbnail_url ? (
                  <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-200">
                    <Image
                      src={dbCourse.thumbnail_url}
                      alt={courseTitle}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : null}

                {/* Pricing & Actions */}
                {isCourseOwned ? (
                  <div className="space-y-3 pt-1">
                    <Link href={`/khoa-hoc/${courseSlug || resolvedParams.slug}/hoc`} className="block w-full">
                      <Button
                        variant="primary"
                        size="md"
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl py-3.5 justify-center text-sm uppercase tracking-wide shadow-md shadow-emerald-500/20 flex items-center gap-2 cursor-pointer"
                      >
                        <PlayCircle className="w-5 h-5 text-white" />
                        <span>VÀO HỌC NGAY</span>
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <>
                    {/* Pricing Area */}
                    <div className="space-y-1">
                      <div className="flex items-baseline gap-3">
                        <span className="text-3xl font-extrabold text-orange-600">
                          {coursePrice === 0 ? "Miễn phí (0đ)" : `${coursePrice.toLocaleString("vi-VN")}đ`}
                        </span>
                        {courseOriginalPrice > coursePrice && courseOriginalPrice > 0 && (
                          <span className="text-sm text-slate-400 line-through font-medium">
                            {courseOriginalPrice.toLocaleString("vi-VN")}đ
                          </span>
                        )}
                        {discountPercent > 0 && (
                          <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                            -{discountPercent}%
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Primary Action Buttons */}
                    <div className="space-y-3">
                      {/* 1. MUA NGAY Button */}
                      <button
                        onClick={handleBuyNow}
                        className="w-full bg-[#FF5722] hover:bg-[#E64A19] text-white font-extrabold rounded-xl py-3.5 text-center text-sm uppercase tracking-wide shadow-md shadow-orange-500/20 transition-colors cursor-pointer flex items-center justify-center gap-2 min-h-[48px]"
                      >
                        <span>MUA NGAY</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      {/* 2. THÊM VÀO GIỎ HÀNG Button */}
                      <button
                        onClick={handleAddToCart}
                        className="w-full bg-[#EAF5FF] hover:bg-[#D9E8F8] text-[#1261FF] font-extrabold rounded-xl py-3 text-center text-xs uppercase tracking-wide border border-[#BCE0FD] transition-colors cursor-pointer flex items-center justify-center gap-2 min-h-[48px]"
                      >
                        <ShoppingCart className="w-4 h-4 text-[#1261FF]" />
                        <span>{isItemInCart || cartAdded ? "XEM GIỎ HÀNG (ĐÃ THÊM ✓)" : "THÊM VÀO GIỎ HÀNG"}</span>
                      </button>
                    </div>
                  </>
                )}

                {/* Feature Summary Checklist */}
                <div className="space-y-2.5 text-xs text-slate-600 pt-3 border-t border-slate-100 font-medium">
                  {computedTotalDurationFormatted && (
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#1261FF] shrink-0" />
                      <span>Thời lượng: {computedTotalDurationFormatted}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#1261FF] shrink-0" />
                    <span>Giáo trình: {totalLessons} bài giảng</span>
                  </div>
                </div>

              </div>

              {/* ITEM 4: "Thông tin giảng viên" (Placed on Right Column below Purchase Box) */}
              {courseInstructor && (
                <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-4">
                  <h2 className="text-lg font-extrabold text-[#10234A] flex items-center gap-2 border-b border-slate-100 pb-3">
                    <Users className="w-4 h-4 text-[#1261FF]" />
                    <span>Thông tin giảng viên</span>
                  </h2>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3.5">
                      {courseInstructorAvatar ? (
                        <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-blue-100 shrink-0 shadow-xs">
                          <Image
                            src={courseInstructorAvatar}
                            alt={courseInstructor}
                            width={56}
                            height={56}
                            className="object-cover w-full h-full"
                          />
                        </div>
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-blue-100 text-[#1261FF] font-bold flex items-center justify-center text-lg shrink-0">
                          {courseInstructor.charAt(0)}
                        </div>
                      )}

                      <div className="space-y-0.5 truncate">
                        <h3 className="text-base font-extrabold text-[#10234A] truncate">
                          {courseInstructor}
                        </h3>
                        <p className="text-xs text-slate-500 font-medium truncate">
                          {courseInstructorTitle}
                        </p>
                      </div>
                    </div>

                    {/* Instructor Stats */}
                    <div className="grid grid-cols-2 gap-2 text-xs font-semibold pt-2 border-t border-slate-100 text-slate-600">
                      {dbCourse.instructors?.rating != null && (
                        <span className="flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-1 rounded-lg">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {dbCourse.instructors?.rating} Đánh giá
                        </span>
                      )}
                      {dbCourse.instructors?.student_count != null && (
                        <span className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">
                          <Users className="w-3.5 h-3.5 text-blue-500" />
                          {dbCourse.instructors?.student_count} Học viên
                        </span>
                      )}
                    </div>

                    {/* Bio with "Xem thêm" collapsible */}
                    {courseInstructorBio && (
                      <div className="pt-2 text-xs text-slate-600 leading-relaxed font-normal space-y-1">
                        <p className={bioExpanded ? "" : "line-clamp-3"}>
                          {courseInstructorBio}
                        </p>
                        {courseInstructorBio.length > 120 && (
                          <button
                            onClick={() => setBioExpanded(!bioExpanded)}
                            className="text-[#1261FF] font-bold hover:underline cursor-pointer pt-0.5 block"
                          >
                            {bioExpanded ? "Thu gọn ▲" : "Xem thêm ▼"}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>

          </div>
        </Container>
      </main>

      <Footer />

      {/* 3. PREVIEW LESSON VIDEO MODAL */}
      {previewLesson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="relative w-full max-w-3xl bg-slate-900 rounded-3xl shadow-2xl border border-slate-800 overflow-hidden my-6 text-white space-y-0 animate-in fade-in zoom-in duration-200">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 bg-slate-800/90 border-b border-slate-800">
              <div className="flex items-center gap-2 truncate pr-2">
                <span className="text-[10px] font-bold text-blue-400 bg-blue-950/90 px-2 py-0.5 rounded border border-blue-800/60 uppercase shrink-0">
                  Học thử miễn phí
                </span>
                <h3 className="font-extrabold text-sm sm:text-base text-white truncate">
                  {previewLesson.title}
                </h3>
              </div>
              <button
                onClick={() => setPreviewLesson(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
                title="Đóng (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Player Box */}
            <div className="relative aspect-video w-full bg-black">
              {(() => {
                // 1. Loading state takes strict precedence: show spinner while fetching preview video
                if (previewLoading) {
                  return (
                    <div className="w-full h-full bg-slate-950 flex flex-col items-center justify-center text-slate-400 space-y-3">
                      <Loader2 className="w-8 h-8 text-[#1261FF] animate-spin" />
                      <span className="text-xs font-medium">Đang tải video học thử...</span>
                    </div>
                  );
                }

                // 2. Once loading finishes, check for errors or missing YouTube embed ID
                const previewYoutubeId = extractYouTubeId(previewLesson.youtubeVideoId || previewLesson.youtubeUrl);
                if (previewError || !previewYoutubeId) {
                  return (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-slate-400 space-y-3 bg-slate-900">
                      <AlertCircle className="w-10 h-10 text-amber-400 mb-1" />
                      <h4 className="font-bold text-sm text-slate-200">Không thể tải video học thử</h4>
                      <p className="text-xs text-slate-400 max-w-sm">
                        Video này chưa có mã nhúng hợp lệ hoặc bị gián đoạn kết nối. Vui lòng thử lại sau.
                      </p>
                      <button
                        onClick={() => handleOpenPreviewModal(previewLesson)}
                        className="px-4 py-2 bg-[#1261FF] hover:bg-blue-600 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Thử lại</span>
                      </button>
                    </div>
                  );
                }

                // 3. Valid YouTube ID: render player iframe
                return (
                  <iframe
                    key={previewLesson.id}
                    src={`https://www.youtube.com/embed/${previewYoutubeId}?autoplay=1&rel=0&enablejsapi=1`}
                    title={previewLesson.title}
                    className="w-full h-full border-0 relative z-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    onError={() => {
                      setPreviewError(true);
                    }}
                  />
                );
              })()}
            </div>

            {/* Modal Footer / Other Preview Lessons Switcher */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs gap-3">
              <span className="text-slate-400 hidden sm:inline">
                Khóa học: <strong>{courseTitle}</strong>
              </span>

              <button
                onClick={() => setPreviewLesson(null)}
                className="ml-auto px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold transition-colors cursor-pointer"
              >
                Đóng
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Auto QR Payment Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        product={{
          id: courseId || courseSlug,
          title: courseTitle,
          price: coursePrice,
          type: "course",
        }}
      />
    </div>
  );
}
