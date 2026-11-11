/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/layout/Container";
import { useAuth } from "@/context/AuthContext";
import {
  PlayCircle,
  CheckCircle2,
  Lock,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Download,
  AlertCircle,
  Clock,
  Menu,
  X,
  BookOpen,
  ArrowLeft,
  Loader2,
  Check,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface Lesson {
  id: string;
  sectionId: string;
  title: string;
  slug: string;
  duration: string;
  durationSeconds: number;
  isPreview: boolean;
  youtubeVideoId: string;
  youtubeUrl: string;
  attachedFileFormat?: string | null;
  attachedFileName?: string | null;
  attachedFileUrl?: string | null;
}

interface Section {
  id: string;
  title: string;
  orderIndex: number;
  lessons: Lesson[];
}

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

export default function ClassroomPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [isOwned, setIsOwned] = useState(false);

  const [course, setCourse] = useState<any>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, { isCompleted: boolean; lastPosition: number }>>({});

  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [syncStatus, setSyncStatus] = useState<"saved" | "saving" | "error">("saved");
  const [resumeNotice, setResumeNotice] = useState<number | null>(null);
  const [isTogglingComplete, setIsTogglingComplete] = useState(false);

  // Video State: loading and error
  const [videoLoading, setVideoLoading] = useState(true);
  const [videoError, setVideoError] = useState(false);

  const userId = user?.id;

  // Unauthenticated Guard Redirect
  useEffect(() => {
    if (!authLoading && !user) {
      router.push(`/dang-nhap?redirect=/khoa-hoc/${resolvedParams.slug}/hoc`);
    }
  }, [authLoading, user, router, resolvedParams.slug]);

  // Load Classroom Data from Server API Route
  useEffect(() => {
    if (authLoading) return;
    if (!userId) return;

    let isSubscribed = true;

    fetch(
      `/api/courses/${encodeURIComponent(resolvedParams.slug)}/classroom`
    )
      .then((res) => res.json())
      .then((data) => {
        if (!isSubscribed) return;
        if (data.error) {
          setErrorMsg(data.error || "Không tải được phòng học.");
          return;
        }

        setIsOwned(data.isOwned);
        setCourse(data.course);
        setSections(data.sections || []);

        // Build Progress Map
        const pMap: Record<string, { isCompleted: boolean; lastPosition: number }> = {};
        if (Array.isArray(data.progress)) {
          data.progress.forEach((p: any) => {
            pMap[p.lesson_id] = {
              isCompleted: !!p.is_completed,
              lastPosition: p.last_position_seconds || 0,
            };
          });
        }
        setProgressMap(pMap);

        // Flatten all accessible lessons & build section open map
        const allLessons: Lesson[] = [];
        const openSecs: Record<string, boolean> = {};

        (data.sections || []).forEach((sec: Section) => {
          openSecs[sec.id] = true;
          (sec.lessons || []).forEach((les: Lesson) => {
            allLessons.push(les);
          });
        });
        setOpenSections(openSecs);

        if (allLessons.length > 0) {
          // Find last accessed or first uncompleted accessible lesson
          let targetLesson = allLessons[0];
          for (const les of allLessons) {
            if (pMap[les.id] && !pMap[les.id].isCompleted) {
              targetLesson = les;
              break;
            }
          }
          setActiveLesson(targetLesson);

          if (pMap[targetLesson.id]?.lastPosition > 10) {
            setResumeNotice(pMap[targetLesson.id].lastPosition);
          }
        }
      })
      .catch(() => {
        if (isSubscribed) {
          setErrorMsg("Không tải được phòng học. Vui lòng kiểm tra kết nối mạng.");
        }
      })
      .finally(() => {
        if (isSubscribed) {
          setLoading(false);
        }
      });

    return () => {
      isSubscribed = false;
    };
  }, [authLoading, userId, resolvedParams.slug]);

  // Compute Overall Course Progress Percentage
  const allLessonsList = sections.flatMap((s) => s.lessons || []);
  const totalLessonsCount = allLessonsList.length;
  const completedLessonsCount = allLessonsList.filter((les) => progressMap[les.id]?.isCompleted).length;
  const progressPercent = totalLessonsCount > 0 ? Math.round((completedLessonsCount / totalLessonsCount) * 100) : 0;

  // Flattened ordered accessible lessons for Next/Prev navigation
  const activeIndex = allLessonsList.findIndex((les) => les.id === activeLesson?.id);
  const prevLesson = activeIndex > 0 ? allLessonsList[activeIndex - 1] : null;
  const nextLesson = activeIndex >= 0 && activeIndex < allLessonsList.length - 1 ? allLessonsList[activeIndex + 1] : null;

  // Toggle Section Accordion
  const toggleSection = (sectionId: string) => {
    setOpenSections((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }));
  };

  // Switch Lesson with Cleanup & State Reset
  const handleSelectLesson = (lesson: Lesson) => {
    if (!isOwned && !lesson.isPreview) return; // Block locked lessons
    setActiveLesson(lesson);
    setVideoLoading(true);
    setVideoError(false);
    setResumeNotice(progressMap[lesson.id]?.lastPosition > 10 ? progressMap[lesson.id].lastPosition : null);
    setIsSidebarOpen(false);

    // Auto open section containing the active lesson
    if (lesson.sectionId && !openSections[lesson.sectionId]) {
      setOpenSections((prev) => ({ ...prev, [lesson.sectionId]: true }));
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Save Progress Server Call
  const saveProgress = async (lessonId: string, positionSec: number, isComp?: boolean, toggleComp?: boolean) => {
    if (!user?.id || !course?.id) return;
    setSyncStatus("saving");

    try {
      const res = await fetch("/api/courses/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          courseId: course.id,
          lessonId,
          lastPositionSeconds: positionSec,
          isCompleted: isComp,
          toggleCompleted: toggleComp,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.progress) {
          setProgressMap((prev) => ({
            ...prev,
            [lessonId]: {
              isCompleted: !!data.progress.is_completed,
              lastPosition: data.progress.last_position_seconds || 0,
            },
          }));
          setSyncStatus("saved");
        } else {
          setSyncStatus("error");
        }
      } else {
        setSyncStatus("error");
      }
    } catch {
      setSyncStatus("error");
    }
  };

  // Toggle Lesson Completed Button
  const handleToggleComplete = async () => {
    if (!activeLesson) return;
    const currentStatus = !!progressMap[activeLesson.id]?.isCompleted;
    const nextStatus = !currentStatus;

    setIsTogglingComplete(true);
    await saveProgress(activeLesson.id, progressMap[activeLesson.id]?.lastPosition || 0, nextStatus, nextStatus);
    setIsTogglingComplete(false);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5FAFF]">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 font-medium gap-3">
          <Loader2 className="w-8 h-8 text-[#1261FF] animate-spin" />
          <span>Đang tải thông tin phòng học...</span>
        </div>
        <Footer />
      </div>
    );
  }

  if (errorMsg || !course) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5FAFF]">
        <Header />
        <Container className="flex-1 py-16 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#10234A]">Không thể truy cập phòng học</h1>
          <p className="text-slate-600 max-w-md text-sm leading-relaxed">
            {errorMsg || "Khóa học không tồn tại hoặc Thầy/Cô chưa đăng ký quyền truy cập."}
          </p>
          <div className="flex items-center gap-3 pt-2">
            <Link href={`/khoa-hoc/${resolvedParams.slug}`}>
              <Button variant="outline" className="rounded-xl border-slate-300">
                Trang giới thiệu khóa học
              </Button>
            </Link>
            <Link href="/tai-khoan">
              <Button className="bg-[#1261FF] hover:bg-[#0747C9] text-white rounded-xl">
                Kho học liệu &amp; Khóa học của tôi
              </Button>
            </Link>
          </div>
        </Container>
        <Footer />
      </div>
    );
  }

  const rawVideoInput = activeLesson?.youtubeVideoId || activeLesson?.youtubeUrl || "";
  const youtubeVideoId = extractYouTubeId(rawVideoInput);

  return (
    <div className="min-h-screen flex flex-col bg-[#0F172A] text-slate-100 font-sans">
      
      {/* 1. TOP CLASSROOM HEADER BAR */}
      <header className="bg-[#1E293B] border-b border-slate-800 sticky top-0 z-40 px-4 py-3 shadow-md">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          
          {/* Left: Back to My Courses & Course Title */}
          <div className="flex items-center gap-3 truncate">
            <Link
              href="/tai-khoan"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors shrink-0 flex items-center gap-1 text-xs font-bold"
              title="Quay lại Kho học liệu & Khóa học của tôi"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Khóa học của tôi</span>
            </Link>

            <div className="truncate space-y-0.5 border-l border-slate-700/80 pl-3">
              <span className="text-[10px] font-extrabold text-[#1261FF] uppercase tracking-wider block">
                Phòng học trực tuyến
              </span>
              <h1 className="font-extrabold text-sm sm:text-base text-white truncate">
                {course.title}
              </h1>
            </div>
          </div>

          {/* Right: Course Progress & Sync Badge & Mobile Drawer Button */}
          <div className="flex items-center gap-3 shrink-0">
            
            {/* Overall Course Progress */}
            <div className="hidden sm:flex items-center gap-3 bg-slate-800/90 px-3.5 py-1.5 rounded-xl border border-slate-700/80">
              <div className="space-y-0.5 text-right">
                <span className="text-[10px] font-bold text-slate-400 block">TIẾN ĐỘ KHÓA HỌC</span>
                <span className="text-xs font-extrabold text-emerald-400">
                  {completedLessonsCount}/{totalLessonsCount} bài ({progressPercent}%)
                </span>
              </div>
              <div className="w-20 h-2 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Sync Status Badge */}
            <div className="hidden md:flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-xl bg-slate-800 border border-slate-700">
              {syncStatus === "saving" && (
                <>
                  <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                  <span className="text-amber-400">Đang lưu...</span>
                </>
              )}
              {syncStatus === "saved" && (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Đã đồng bộ ✓</span>
                </>
              )}
              {syncStatus === "error" && (
                <button
                  onClick={() => activeLesson && saveProgress(activeLesson.id, progressMap[activeLesson.id]?.lastPosition || 0)}
                  className="text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Chưa lưu được (Thử lại)</span>
                </button>
              )}
            </div>

            {/* Mobile Outline Button */}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2 rounded-xl bg-[#1261FF] text-white hover:bg-blue-600 transition-colors flex items-center gap-1.5 text-xs font-bold cursor-pointer"
            >
              <Menu className="w-4 h-4" />
              <span>Đề cương ({completedLessonsCount}/{totalLessonsCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. MAIN CLASSROOM WORKSPACE LAYOUT */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex flex-col lg:flex-row gap-6 p-4 lg:p-6 items-start">
        
        {/* LEFT COLUMN: Video Player & Navigation Controls & Description */}
        <div className="flex-1 min-w-0 w-full space-y-4">
          
          {/* VIDEO PLAYER CONTAINER */}
          <div className="bg-slate-950 relative aspect-video w-full rounded-2xl overflow-hidden shadow-2xl border border-slate-800 group">
            
            {youtubeVideoId && !videoError ? (
              <>
                {videoLoading && (
                  <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center text-slate-400 space-y-3 z-10">
                    <Loader2 className="w-8 h-8 text-[#1261FF] animate-spin" />
                    <span className="text-xs font-medium">Đang tải video bài giảng...</span>
                  </div>
                )}
                <iframe
                  key={activeLesson?.id}
                  src={`https://www.youtube.com/embed/${youtubeVideoId}?autoplay=0&rel=0&enablejsapi=1`}
                  title={activeLesson?.title || "Video bài giảng"}
                  className="w-full h-full border-0 relative z-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  onLoad={() => setVideoLoading(false)}
                  onError={() => {
                    setVideoLoading(false);
                    setVideoError(true);
                  }}
                />
              </>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-slate-400 space-y-3 bg-slate-900/90">
                <div className="w-14 h-14 rounded-full bg-slate-800 text-amber-400 flex items-center justify-center mb-1">
                  <AlertCircle className="w-7 h-7" />
                </div>
                <h3 className="font-bold text-base text-slate-100">
                  {videoError ? "Không thể phát video bài giảng" : "Video chưa khả dụng"}
                </h3>
                <p className="text-xs text-slate-400 max-w-md leading-relaxed">
                  {videoError
                    ? "Đã xảy ra lỗi khi tải video từ nguồn nhúng YouTube. Vui lòng kiểm tra lại kết nối hoặc bấm nút bên dưới để thử lại."
                    : !isOwned && !activeLesson?.isPreview
                    ? "Thầy/Cô cần đăng ký khóa học để xem nội dung bài giảng trả phí này."
                    : "Bài giảng này hiện chưa được cập nhật đường dẫn video hợp lệ trong hệ thống."}
                </p>
                {videoError && (
                  <button
                    onClick={() => {
                      setVideoError(false);
                      setVideoLoading(true);
                    }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Thử lại</span>
                  </button>
                )}
              </div>
            )}

            {/* Resume Playback Timestamp Popup */}
            {resumeNotice && (
              <div className="absolute top-4 left-4 bg-blue-900/90 backdrop-blur-md border border-blue-400/40 text-white text-xs px-3.5 py-2 rounded-xl shadow-lg flex items-center gap-2.5 z-20">
                <Clock className="w-4 h-4 text-blue-300 shrink-0" />
                <span>Vị trí xem gần nhất: <strong>{Math.floor(resumeNotice / 60)} phút {resumeNotice % 60} giây</strong></span>
                <button
                  onClick={() => setResumeNotice(null)}
                  className="ml-2 text-slate-300 hover:text-white p-0.5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* LESSON NAVIGATION BAR & ACTION CONTROLS */}
          <div className="bg-[#1E293B] p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-md">
            
            {/* Current Lesson Title & Duration */}
            <div className="space-y-1 truncate pr-2">
              <span className="text-xs text-blue-400 font-bold block truncate">
                Đang xem bài: {activeLesson?.title}
              </span>
              <span className="text-xs text-slate-400 block">
                Thời lượng: {activeLesson?.duration || "00:00"}
              </span>
            </div>

            {/* Control Buttons */}
            <div className="flex items-center gap-2 justify-between sm:justify-end shrink-0">
              
              {/* Previous Lesson */}
              <Button
                variant="outline"
                size="sm"
                disabled={!prevLesson}
                onClick={() => prevLesson && handleSelectLesson(prevLesson)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 rounded-xl text-xs gap-1.5 py-2.5 px-3 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Bài trước</span>
              </Button>

              {/* Toggle Completed */}
              <Button
                variant="primary"
                size="sm"
                disabled={isTogglingComplete}
                onClick={handleToggleComplete}
                className={`rounded-xl text-xs gap-1.5 py-2.5 px-3.5 font-extrabold transition-all cursor-pointer ${
                  progressMap[activeLesson?.id || ""]?.isCompleted
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20"
                    : "bg-[#1261FF] hover:bg-blue-600 text-white shadow-md shadow-blue-600/20"
                }`}
              >
                {isTogglingComplete ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : progressMap[activeLesson?.id || ""]?.isCompleted ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-white" />
                    <span>Đã hoàn thành ✓</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Đánh dấu xong</span>
                  </>
                )}
              </Button>

              {/* Next Lesson */}
              <Button
                variant="outline"
                size="sm"
                disabled={!nextLesson}
                onClick={() => nextLesson && handleSelectLesson(nextLesson)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 rounded-xl text-xs gap-1.5 py-2.5 px-3 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Bài tiếp</span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* LESSON ATTACHMENTS AREA */}
          {activeLesson?.attachedFileName && (
            <div className="bg-[#1E293B] p-5 rounded-2xl border border-slate-800 space-y-3">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Download className="w-4 h-4 text-[#1261FF]" />
                <span>Tài liệu đính kèm bài giảng</span>
              </h3>
              <div className="p-3.5 bg-slate-900/80 rounded-xl border border-slate-800 flex items-center justify-between gap-3 text-xs">
                <div className="truncate space-y-0.5">
                  <span className="font-bold text-slate-200 block truncate">
                    {activeLesson.attachedFileName}
                  </span>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">
                    Định dạng: {activeLesson.attachedFileFormat || "Tài liệu"}
                  </span>
                </div>

                {activeLesson.attachedFileUrl ? (
                  <a
                    href={activeLesson.attachedFileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#1261FF] hover:bg-blue-600 text-white font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải về</span>
                  </a>
                ) : (
                  <span className="text-[11px] text-slate-500 italic">Cần mở khóa để tải</span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: COURSE SYLLABUS OUTLINE SIDEBAR */}
        <aside
          className={`fixed inset-y-0 right-0 z-50 w-80 sm:w-96 bg-[#1E293B] border-l border-slate-800 p-4 transition-transform duration-300 lg:static lg:w-[360px] xl:w-[380px] lg:shrink-0 lg:z-auto lg:translate-x-0 lg:border-l-0 lg:p-0 ${
            isSidebarOpen ? "translate-x-0 shadow-2xl" : "translate-x-full lg:translate-x-0"
          }`}
        >
          {/* Mobile Header */}
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800 lg:hidden">
            <span className="font-extrabold text-sm text-white">Đề cương khóa học</span>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="bg-[#1E293B] rounded-2xl border border-slate-800 overflow-hidden shadow-xl p-4 space-y-3">
            
            {/* Syllabus Sidebar Title & Progress Count */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#1261FF] shrink-0" />
                <h2 className="font-extrabold text-sm text-white uppercase tracking-wide">
                  Nội dung khóa học
                </h2>
              </div>
              <span className="text-xs font-extrabold text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-emerald-800/60 shrink-0">
                {completedLessonsCount}/{totalLessonsCount} bài
              </span>
            </div>

            {/* Sections Accordion List */}
            <div className="space-y-3 max-h-[calc(100vh-250px)] overflow-y-auto pr-1">
              {sections.map((sec) => {
                const isOpen = !!openSections[sec.id];
                return (
                  <div key={sec.id} className="border border-slate-800 rounded-xl overflow-hidden bg-slate-900/60">
                    <button
                      onClick={() => toggleSection(sec.id)}
                      className="w-full px-3.5 py-3 bg-slate-800/90 hover:bg-slate-800 transition-colors flex items-center justify-between text-left text-xs font-extrabold text-slate-200 cursor-pointer gap-2"
                    >
                      <span className="break-words flex-1 leading-snug">{sec.title}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="divide-y divide-slate-800/60">
                        {sec.lessons.map((les) => {
                          const isActive = les.id === activeLesson?.id;
                          const isComp = !!progressMap[les.id]?.isCompleted;
                          const canAccess = isOwned || les.isPreview;

                          return (
                            <button
                              key={les.id}
                              onClick={() => handleSelectLesson(les)}
                              disabled={!canAccess}
                              className={`w-full px-3.5 py-3 text-left flex items-start justify-between gap-2.5 text-xs transition-all cursor-pointer ${
                                isActive
                                  ? "bg-[#1261FF]/20 text-white font-extrabold border-l-4 border-[#1261FF]"
                                  : isComp
                                  ? "text-slate-200 hover:bg-slate-800/60"
                                  : canAccess
                                  ? "text-slate-300 hover:bg-slate-800/60"
                                  : "text-slate-600 cursor-not-allowed bg-slate-950/40 opacity-60"
                              }`}
                            >
                              <div className="flex items-start gap-2.5 flex-1 min-w-0">
                                {isComp ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                ) : canAccess ? (
                                  <PlayCircle className={`w-4 h-4 shrink-0 mt-0.5 ${isActive ? "text-[#1261FF]" : "text-slate-400"}`} />
                                ) : (
                                  <Lock className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                                )}
                                <span className="break-words leading-relaxed flex-1 font-medium">
                                  {les.title}
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                                <span className="text-[11px] text-slate-400 font-mono">{les.duration}</span>
                                {les.isPreview && !isOwned && (
                                  <span className="text-[9px] font-bold text-blue-400 bg-blue-950/80 px-1.5 py-0.5 rounded border border-blue-800/60 uppercase">
                                    Học thử
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

          </div>
        </aside>

      </div>

      <Footer />
    </div>
  );
}
