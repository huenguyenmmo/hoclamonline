/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  Video,
  BookOpen,
  User,
  DollarSign,
  ListPlus,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { REQUIRED_MESSAGE, durationSeconds, formatDuration, youtubeId, validImageUrl } from "@/lib/course-fields";
import { Button } from "@/components/ui/Button";

function generateSlug(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

type LessonDraft = { id?: string; title: string; youtubeId: string; duration: string; isPreview: boolean };
type SectionDraft = { id?: string; title: string; lessons: LessonDraft[] };

const DEFAULT_INSTRUCTORS = [
  { id: "gv-hue-minh", full_name: "Huệ Minh", title: "Chuyên gia đào tạo AI ứng dụng" },
  { id: "gv-thanh-nga", full_name: "Thanh Nga", title: "Chuyên gia đào tạo Giọng nói" },
  { id: "gv-hue-nguyen", full_name: "huệ nguyễn", title: "Chuyên gia đào tạo AI" },
  { id: "gv-minh-hai", full_name: "Trần Thị Minh Hải", title: "Chuyên gia đào tạo Giọng nói" },
];

export interface CourseEditorFormProps {
  courseId?: string | null;
  onBack: () => void;
  onSaved?: (course: any) => void;
  isInline?: boolean;
}

export function CourseEditorForm({
  courseId: initialCourseId,
  onBack,
  onSaved,
  isInline = false,
}: CourseEditorFormProps) {
  const [courseId, setCourseId] = useState<string | null>(initialCourseId || null);
  const [dbId, setDbId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [level, setLevel] = useState<"CƠ BẢN" | "ỨNG DỤNG" | "NÂNG CAO" | "CHUYÊN ĐỀ">("NÂNG CAO");
  const [price, setPrice] = useState("499000");
  const [originalPrice, setOriginalPrice] = useState("600000");
  const [instructorId, setInstructorId] = useState("");
  const [instructors, setInstructors] = useState<any[]>(DEFAULT_INSTRUCTORS);
  const [schedule, setSchedule] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [fullIntro, setFullIntro] = useState("");
  const [poster, setPoster] = useState("");
  const [introVideoId, setIntroVideoId] = useState("");
  const [loading, setLoading] = useState(!!initialCourseId);
  const [savingStatus, setSavingStatus] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [instructorsLoading, setInstructorsLoading] = useState(false);

  // Field validation refs
  const titleRef = useRef<HTMLInputElement>(null);
  const slugRef = useRef<HTMLInputElement>(null);
  const priceRef = useRef<HTMLInputElement>(null);
  const instructorRef = useRef<HTMLSelectElement>(null);

  // Missing fields highlighting state
  const [missingFields, setMissingFields] = useState<Record<string, boolean>>({});

  // "Bạn sẽ học được gì?" List
  const [learnList, setLearnList] = useState<string[]>([
    "Thành thạo ứng dụng AI vào quy trình sản xuất nội dung tự động",
    "Tự tin sáng tạo video triệu view không cần lộ mặt",
    "Xây dựng phễu bán hàng tự động kết hợp VietQR",
  ]);
  const [newLearnItem, setNewLearnItem] = useState("");

  // Syllabus Sections & Lessons
  const [sections, setSections] = useState<SectionDraft[]>([
    {
      title: "Phần 1: Nền tảng và tư duy cốt lõi",
      lessons: [
        {
          title: "Bài 1: Giới thiệu lộ trình học & Tư duy sáng tạo nội dung",
          youtubeId: "dQw4w9WgXcQ",
          duration: "00:08:30",
          isPreview: true,
        },
        {
          title: "Bài 2: Thiết lập môi trường & Công cụ AI cần thiết",
          youtubeId: "dQw4w9WgXcQ",
          duration: "00:12:45",
          isPreview: false,
        },
      ],
    },
    {
      title: "Phần 2: Thực chiến sản xuất video và tối ưu hóa",
      lessons: [
        {
          title: "Bài 3: Quy trình tạo kịch bản viral trong 3 phút",
          youtubeId: "dQw4w9WgXcQ",
          duration: "00:15:20",
          isPreview: false,
        },
      ],
    },
  ]);

  // Load instructors
  const fetchInstructorsList = async () => {
    setInstructorsLoading(true);
    try {
      const r = await fetch("/api/admin/instructors", { cache: "no-store" });
      if (r.ok) {
        const data = await r.json();
        if (data.data && Array.isArray(data.data) && data.data.length > 0) {
          setInstructors(data.data);
          if (!instructorId) {
            setInstructorId(data.data[0].id);
          }
          return;
        }
      }
    } catch {
      // Fallback gracefully without showing blocking red error
    } finally {
      setInstructorsLoading(false);
    }

    // Default fallback
    setInstructors(DEFAULT_INSTRUCTORS);
    if (!instructorId) {
      setInstructorId(DEFAULT_INSTRUCTORS[0].id);
    }
  };

  useEffect(() => {
    fetchInstructorsList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load existing course data if editing
  useEffect(() => {
    if (!initialCourseId) {
      setLoading(false);
      return;
    }

    async function loadExistingCourse() {
      try {
        const res = await fetch("/api/admin/courses");
        if (res.ok) {
          const json = await res.json();
          const allCourses: any[] = json.courses || [];
          const match = allCourses.find((c: any) => c.id === initialCourseId || c.slug === initialCourseId || c.db_id === initialCourseId);
          if (match) {
            if (match.db_id) setDbId(match.db_id);
            setCourseId(match.id);
            setTitle(match.title || "");
            setSlug(match.slug || "");
            if (["CƠ BẢN", "ỨNG DỤNG", "NÂNG CAO", "CHUYÊN ĐỀ"].includes(match.level)) {
              setLevel(match.level);
            }
            setPrice(match.price == null ? "" : String(match.price));
            setOriginalPrice(match.original_price == null ? "" : String(match.original_price));
            if (match.instructor_id) setInstructorId(match.instructor_id);
            setSchedule(match.schedule || match.duration_text || "");
            setLocation(match.location || "");
            setDescription(match.description || "");
            setFullIntro(match.full_intro || "");
            setPoster(match.thumbnail_url || match.thumbnail || "");
            setIntroVideoId(match.intro_video_youtube_id || "");
            if (Array.isArray(match.what_you_will_learn) && match.what_you_will_learn.length > 0) {
              setLearnList(match.what_you_will_learn);
            }
            if (Array.isArray(match.course_sections) && match.course_sections.length > 0) {
              const formattedSections = [...match.course_sections]
                .sort((a: any, b: any) => (a.order_index || 0) - (b.order_index || 0))
                .map((sec: any) => ({
                  id: sec.id,
                  title: sec.title || "",
                  lessons: Array.isArray(sec.course_lessons)
                    ? [...sec.course_lessons]
                        .sort((a: any, b: any) => (a.order_index || 0) - (b.order_index || 0))
                        .map((les: any) => ({
                          id: les.id,
                          title: les.title || "",
                          youtubeId: les.youtube_video_id || "",
                          duration: les.duration_formatted || "",
                          isPreview: !!les.is_preview,
                        }))
                    : [],
                }));
              setSections(formattedSections);
            }
          }
        }
      } catch (err) {
        console.warn("Could not load course from API, checking local drafts", err);
      } finally {
        setLoading(false);
      }
    }

    loadExistingCourse();
  }, [initialCourseId]);

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    setMissingFields((prev) => ({ ...prev, title: !newTitle.trim() }));
    if (!courseId) {
      setSlug(generateSlug(newTitle));
      setMissingFields((prev) => ({ ...prev, slug: !generateSlug(newTitle) }));
    }
  };

  const handleAddLearnItem = () => {
    if (!newLearnItem.trim()) return;
    setLearnList([...learnList, newLearnItem.trim()]);
    setNewLearnItem("");
  };

  const handleRemoveLearnItem = (idx: number) => {
    setLearnList(learnList.filter((_, i) => i !== idx));
  };

  const handleAddSection = () => {
    setSections([
      ...sections,
      {
        title: `Phần ${sections.length + 1}: Nội dung mới`,
        lessons: [{ title: "", youtubeId: "", duration: "00:10:00", isPreview: false }],
      },
    ]);
  };

  const handleRemoveSection = (secIdx: number) => {
    setSections(sections.filter((_, idx) => idx !== secIdx));
  };

  const moveSectionUp = (secIdx: number) => {
    if (secIdx <= 0) return;
    const updated = [...sections];
    const temp = updated[secIdx];
    updated[secIdx] = updated[secIdx - 1];
    updated[secIdx - 1] = temp;
    setSections(updated);
  };

  const moveSectionDown = (secIdx: number) => {
    if (secIdx >= sections.length - 1) return;
    const updated = [...sections];
    const temp = updated[secIdx];
    updated[secIdx] = updated[secIdx + 1];
    updated[secIdx + 1] = temp;
    setSections(updated);
  };

  const handleAddLesson = (secIdx: number) => {
    const updated = [...sections];
    updated[secIdx].lessons.push({
      title: "",
      youtubeId: "",
      duration: "00:10:00",
      isPreview: false,
    });
    setSections(updated);
  };

  const handleRemoveLesson = (secIdx: number, lesIdx: number) => {
    const updated = [...sections];
    updated[secIdx].lessons = updated[secIdx].lessons.filter((_, i) => i !== lesIdx);
    setSections(updated);
  };

  const moveLessonUp = (secIdx: number, lesIdx: number) => {
    if (lesIdx <= 0) return;
    const updated = [...sections];
    const lessons = [...updated[secIdx].lessons];
    const temp = lessons[lesIdx];
    lessons[lesIdx] = lessons[lesIdx - 1];
    lessons[lesIdx - 1] = temp;
    updated[secIdx].lessons = lessons;
    setSections(updated);
  };

  const moveLessonDown = (secIdx: number, lesIdx: number) => {
    const updated = [...sections];
    if (lesIdx >= updated[secIdx].lessons.length - 1) return;
    const lessons = [...updated[secIdx].lessons];
    const temp = lessons[lesIdx];
    lessons[lesIdx] = lessons[lesIdx + 1];
    lessons[lesIdx + 1] = temp;
    updated[secIdx].lessons = lessons;
    setSections(updated);
  };

  const handleSaveCourse = async () => {
    if (isSubmitting || loading) return;

    // Validate required fields
    const missing: Record<string, boolean> = {};
    if (!title.trim()) missing.title = true;
    if (!slug.trim()) missing.slug = true;
    if (!instructorId) missing.instructorId = true;
    if (price.trim() === "") missing.price = true;

    setMissingFields(missing);

    if (missing.title) {
      setSavingStatus(REQUIRED_MESSAGE);
      titleRef.current?.focus();
      titleRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (missing.slug) {
      setSavingStatus(REQUIRED_MESSAGE);
      slugRef.current?.focus();
      slugRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (missing.instructorId) {
      setSavingStatus(REQUIRED_MESSAGE);
      instructorRef.current?.focus();
      instructorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (missing.price) {
      setSavingStatus(REQUIRED_MESSAGE);
      priceRef.current?.focus();
      priceRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const numPrice = Number(price);
    if (!Number.isFinite(numPrice) || numPrice < 0) {
      setSavingStatus("❌ Giá bán phải lớn hơn hoặc bằng 0.");
      priceRef.current?.focus();
      return;
    }

    if (originalPrice !== "") {
      const numOrig = Number(originalPrice);
      if (!Number.isFinite(numOrig) || numOrig < numPrice) {
        setSavingStatus("❌ Giá gốc không được nhỏ hơn giá bán khuyến mãi.");
        return;
      }
    }

    // Đảm bảo luôn có ảnh poster hợp lệ; nếu chưa có thì tự động dùng ảnh mặc định
    let finalPoster = (poster || "").trim();
    if (!finalPoster) {
      finalPoster = "/images/course-featured-vn.jpg";
      setPoster(finalPoster);
    } else if (!validImageUrl(finalPoster)) {
      setSavingStatus("❌ Định dạng ảnh poster chưa hợp lệ. Vui lòng bấm 'Tải ảnh từ máy tính' để chọn ảnh.");
      return;
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.trim())) {
      setSavingStatus("❌ Slug chỉ gồm chữ thường không dấu, số và dấu gạch ngang.");
      slugRef.current?.focus();
      return;
    }

    // Validate Sections & Lessons
    for (let si = 0; si < sections.length; si++) {
      const sec = sections[si];
      if (!sec.title.trim()) {
        setSavingStatus(`❌ Phần ${si + 1}: Vui lòng nhập tên phần.`);
        return;
      }
      if (sec.lessons.length === 0) {
        setSavingStatus(`❌ Phần "${sec.title.trim()}": Phải có ít nhất 1 bài học.`);
        return;
      }
      for (let li = 0; li < sec.lessons.length; li++) {
        const les = sec.lessons[li];
        if (!les.title.trim()) {
          setSavingStatus(`❌ Phần ${si + 1}, Bài ${li + 1}: Vui lòng nhập tên bài.`);
          return;
        }
        if (!youtubeId(les.youtubeId)) {
          setSavingStatus(`❌ Phần ${si + 1}, Bài ${li + 1} ("${les.title.trim()}"): Link YouTube không hợp lệ.`);
          return;
        }
        const dur = durationSeconds(les.duration);
        if (!Number.isFinite(dur) || dur <= 0) {
          setSavingStatus(
            `❌ Phần ${si + 1}, Bài ${li + 1} ("${les.title.trim()}"): Thời lượng không hợp lệ (ví dụ 00:05:00).`
          );
          return;
        }
      }
    }

    setIsSubmitting(true);
    setSavingStatus("Đang lưu khóa học...");

    const newOrUpdatedCourseData: any = {
      id: courseId || slug.trim() || `course-${Date.now()}`,
      title: title.trim(),
      slug: slug.trim(),
      schedule: schedule.trim(),
      location: location.trim(),
      description: description.trim(),
      shortDesc: description.trim() || title.trim(),
      full_intro: fullIntro,
      thumbnail: finalPoster || "/images/course-ai-video-k02.jpg",
      thumbnail_url: finalPoster || "/images/course-ai-video-k02.jpg",
      what_you_will_learn: learnList,
      level,
      price: numPrice,
      originalPrice: originalPrice === "" ? numPrice : Number(originalPrice),
      original_price: originalPrice === "" ? null : Number(originalPrice),
      category: level,
      badge: "MỚI",
      instructor_id: instructorId,
      instructor: instructors.find((i) => i.id === instructorId)?.full_name || "Huệ Minh",
      intro_video_youtube_id: introVideoId || null,
      total_lessons: sections.reduce((sum, s) => sum + s.lessons.length, 0),
      total_sections: sections.length,
      course_sections: sections.map((s, si) => ({
        id: s.id || `sec-${si}`,
        title: s.title.trim(),
        order_index: si + 1,
        course_lessons: s.lessons.map((l, li) => ({
          id: l.id || `les-${si}-${li}`,
          title: l.title.trim(),
          slug: `${slug.trim()}-bai-${si + 1}-${li + 1}`,
          youtube_video_id: youtubeId(l.youtubeId),
          duration_formatted: l.duration,
          order_index: li + 1,
          is_preview: l.isPreview,
        })),
      })),
    };

    try {
      const { insertCourseToSupabase } = await import("@/lib/supabase/db");
      const total = sections.reduce(
        (sum, s) => sum + s.lessons.reduce((n, l) => n + durationSeconds(l.duration), 0),
        0
      );
      const saved = await insertCourseToSupabase({
        course: {
          id: dbId || courseId || undefined,
          title: title.trim(),
          slug: slug.trim(),
          description: description.trim(),
          full_intro: fullIntro,
          thumbnail_url: finalPoster || "/images/course-ai-video-k02.jpg",
          what_you_will_learn: learnList,
          level,
          price: numPrice,
          original_price: originalPrice === "" ? null : Number(originalPrice),
          discount_percent:
            originalPrice !== "" && Number(originalPrice) > numPrice
              ? Math.round((1 - numPrice / Number(originalPrice)) * 100)
              : 0,
          instructor_id: instructorId,
          intro_video_youtube_id: introVideoId || null,
          total_duration: formatDuration(total),
          total_lessons: sections.reduce((sum, s) => sum + s.lessons.length, 0),
          total_sections: sections.length,
          ...(!courseId && !dbId ? { is_published: true } : {}),
        },
        sections: sections.map((s, si) => ({
          id: s.id,
          title: s.title.trim(),
          order_index: si + 1,
          lessons: s.lessons.map((l, li) => ({
            id: l.id,
            title: l.title.trim(),
            slug: `${slug.trim()}-bai-${si + 1}-${li + 1}`,
            youtube_video_id: youtubeId(l.youtubeId),
            youtube_url: `https://www.youtube.com/watch?v=${youtubeId(l.youtubeId)}`,
            duration_formatted: l.duration,
            duration_seconds: durationSeconds(l.duration),
            order_index: li + 1,
            is_preview: l.isPreview,
          })),
        })),
      });

      if (saved?.id) {
        newOrUpdatedCourseData.id = saved.slug || saved.id;
        newOrUpdatedCourseData.db_id = saved.id;
        newOrUpdatedCourseData.slug = saved.slug;
        setDbId(saved.id);
        setCourseId(saved.slug || saved.id);
      }

      if (onSaved) {
        onSaved(newOrUpdatedCourseData);
      }

      setSavingStatus("✅ Đã lưu và cập nhật khóa học vào CSDL Supabase thành công!");
      setTimeout(() => {
        onBack();
      }, 1200);
    } catch (e: any) {
      setSavingStatus("❌ " + (e?.message || "Không thể lưu khóa học vào CSDL Supabase."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`space-y-6 font-sans ${isInline ? "" : "min-h-screen bg-[#FFF8F6] p-4 sm:p-6 lg:p-10"}`}>
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-7 rounded-3xl border border-[#F2D9D3] shadow-xs">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF914D] hover:text-[#C45050] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Trở về Danh sách Khóa học</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A0317] tracking-tight">
            {courseId ? "Quản Trị Admin — Chỉnh Sửa Khóa Học" : "Quản Trị Admin — Tạo Khóa Học"}
          </h1>
          <p className="text-xs text-slate-500">
            Tạo bài giảng mới, nhập giá bán, thông tin giảng viên và nhúng video YouTube bài học.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={handleSaveCourse}
          disabled={isSubmitting || loading}
          className="bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:brightness-105 text-white font-bold rounded-2xl px-6 py-3 gap-2 justify-center shadow-md shadow-orange-500/20 cursor-pointer transition-all shrink-0"
        >
          <Save className="w-4 h-4" />
          <span>{courseId ? "Cập Nhật Khóa Học" : "Xuất Bản Khóa Học"}</span>
        </Button>
      </div>

      {loading && <p className="text-xs text-slate-500">Đang tải thông tin khóa học...</p>}
      {savingStatus && (
        <div
          role="alert"
          className={`p-4 rounded-2xl text-xs font-bold border flex items-center gap-2 animate-in fade-in duration-200 ${
            savingStatus.startsWith("❌") || savingStatus === REQUIRED_MESSAGE
              ? "bg-rose-50 text-rose-800 border-rose-200"
              : "bg-emerald-50 text-emerald-800 border-emerald-200"
          }`}
        >
          {savingStatus.startsWith("❌") || savingStatus === REQUIRED_MESSAGE ? (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          )}
          <span>{savingStatus}</span>
        </div>
      )}

      {/* Main 2-Column Form (8/4 Layout matching reference image) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 8 Cols: Main Form Inputs */}
        <div className="lg:col-span-8 space-y-6">
          {/* BLOCK 1: General Info */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#F2D9D3] shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-[#0A0317] font-bold text-sm border-b border-[#F2D9D3] pb-3">
              <BookOpen className="w-5 h-5 text-[#FF914D]" />
              <span>1. Thông tin chung khóa học</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-bold text-[#0A0317] mb-1">
                  Tiêu đề khóa học <span className="text-rose-500">*</span>
                </label>
                <input
                  ref={titleRef}
                  type="text"
                  aria-label="Tiêu đề khóa học"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Nhập tên khóa học..."
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm text-[#0A0317] font-bold placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:outline-none focus:ring-2 ${
                    missingFields.title
                      ? "border-rose-500 ring-2 ring-rose-200"
                      : "border-[#F2D9D3] focus:border-[#FF914D] focus:ring-[#FF914D]/30"
                  }`}
                />
              </div>

              <div>
                <label className="block font-bold text-[#0A0317] mb-1">
                  Slug URL <span className="text-rose-500">*</span>
                </label>
                <input
                  ref={slugRef}
                  type="text"
                  aria-label="Slug URL"
                  value={slug}
                  onChange={(e) => {
                    setSlug(e.target.value);
                    setMissingFields((prev) => ({ ...prev, slug: !e.target.value.trim() }));
                  }}
                  placeholder="lam-chu-giong-noi"
                  className={`w-full px-4 py-2 rounded-xl border text-xs font-mono text-[#0A0317] placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:outline-none focus:ring-2 ${
                    missingFields.slug
                      ? "border-rose-500 ring-2 ring-rose-200"
                      : "border-[#F2D9D3] focus:border-[#FF914D] focus:ring-[#FF914D]/30"
                  }`}
                />
              </div>

              <div>
                <label className="block font-bold text-[#0A0317] mb-1">Cấp độ thực hành</label>
                <select
                  value={level}
                  onChange={(e) =>
                    setLevel(e.target.value as "CƠ BẢN" | "ỨNG DỤNG" | "NÂNG CAO" | "CHUYÊN ĐỀ")
                  }
                  className="w-full px-4 py-2 rounded-xl border border-[#F2D9D3] text-xs font-bold text-[#0A0317] bg-white focus:outline-none focus:ring-2 focus:border-[#FF914D] focus:ring-[#FF914D]/30"
                >
                  <option value="CƠ BẢN">CƠ BẢN</option>
                  <option value="ỨNG DỤNG">ỨNG DỤNG</option>
                  <option value="NÂNG CAO">NÂNG CAO</option>
                  <option value="CHUYÊN ĐỀ">CHUYÊN ĐỀ</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 pt-2 text-xs">
              <div>
                <label className="block font-bold text-[#0A0317] mb-1">Mô tả ngắn khóa học</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Giới thiệu ngắn hiển thị trên danh sách khóa học..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#F2D9D3] text-xs text-[#0A0317] placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:outline-none focus:ring-2 focus:border-[#FF914D] focus:ring-[#FF914D]/30"
                />
              </div>

              <div>
                <label className="block font-bold text-[#0A0317] mb-1">Giới thiệu chi tiết khóa học</label>
                <textarea
                  rows={5}
                  value={fullIntro}
                  onChange={(e) => setFullIntro(e.target.value)}
                  placeholder="Nội dung giới thiệu chi tiết khóa học lấy từ cơ sở dữ liệu Supabase..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#F2D9D3] text-xs text-[#0A0317] placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:outline-none focus:ring-2 focus:border-[#FF914D] focus:ring-[#FF914D]/30"
                />
              </div>

              {/* Khai báo Thời Gian Học & Địa Điểm Học */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 p-3.5 bg-orange-50/50 rounded-2xl border border-orange-200/60">
                <div>
                  <label className="block font-bold text-[#0A0317] mb-1">
                    📅 Thời Gian Học (Lịch Khai Giảng &amp; Buổi Học)
                  </label>
                  <input
                    type="text"
                    value={schedule}
                    onChange={(e) => setSchedule(e.target.value)}
                    placeholder="Ví dụ: Khai giảng 15 hàng tháng • Tối T3 &amp; T5 (19h30 - 21h30)"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#F2D9D3] bg-white text-xs text-[#0A0317] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-[#FF914D] focus:ring-[#FF914D]/30 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0A0317] mb-1">
                    📍 Địa Điểm Học (Online / Giảng đường)
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Ví dụ: Phòng Zoom Online Trực Tiếp &amp; Kho Video Thực Hành 24/7"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#F2D9D3] bg-white text-xs text-[#0A0317] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-[#FF914D] focus:ring-[#FF914D]/30 font-medium"
                  />
                </div>
              </div>

              <ImageUploader
                value={poster}
                onChange={setPoster}
                folder="courses"
                label="Ảnh poster khóa học"
                aspectRatio="video"
              />
            </div>
          </div>

          {/* BLOCK 2: "Bạn sẽ học được gì?" */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#F2D9D3] shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#F2D9D3] pb-3">
              <div className="flex items-center gap-2 text-[#0A0317] font-bold text-sm">
                <ListPlus className="w-5 h-5 text-[#FF914D]" />
                <span>2. Danh sách &ldquo;Bạn sẽ học được gì?&rdquo;</span>
              </div>
            </div>

            <div className="space-y-2">
              {learnList.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between bg-[#FFF8F6] p-3 rounded-xl border border-[#F2D9D3] text-xs"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="font-medium text-[#0A0317]">{item}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveLearnItem(idx)}
                    className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer transition-colors"
                    title="Xóa mục này"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={newLearnItem}
                  onChange={(e) => setNewLearnItem(e.target.value)}
                  placeholder="Nhập kết quả đạt được..."
                  className="flex-1 px-4 py-2 rounded-xl border border-[#F2D9D3] text-xs text-[#0A0317] placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:outline-none focus:ring-2 focus:border-[#FF914D] focus:ring-[#FF914D]/30"
                />
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleAddLearnItem}
                  className="bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:brightness-105 text-white font-bold text-xs rounded-xl px-5 py-2 cursor-pointer shadow-sm shadow-orange-500/20 transition-all"
                >
                  Thêm mục
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Pricing & Instructor Setup */}
        <div className="lg:col-span-4 space-y-6">
          {/* Pricing Settings */}
          <div className="bg-white rounded-3xl p-6 border border-[#F2D9D3] shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-[#0A0317] font-bold text-sm border-b border-[#F2D9D3] pb-3">
              <DollarSign className="w-5 h-5 text-[#FF914D]" />
              <span>Giá bán &amp; Giảm giá</span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#0A0317] mb-1">
                  Giá bán khuyến mãi (đ) <span className="text-rose-500">*</span>
                </label>
                <input
                  ref={priceRef}
                  type="number"
                  aria-label="Giá bán khuyến mãi"
                  min="0"
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    setMissingFields((prev) => ({ ...prev, price: e.target.value.trim() === "" }));
                  }}
                  placeholder="499000"
                  className={`w-full px-4 py-2 rounded-xl border font-extrabold text-[#C45050] text-base placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:outline-none focus:ring-2 ${
                    missingFields.price
                      ? "border-rose-500 ring-2 ring-rose-200"
                      : "border-[#F2D9D3] focus:border-[#FF914D] focus:ring-[#FF914D]/30"
                  }`}
                />
              </div>

              <div>
                <label className="block font-bold text-[#0A0317] mb-1">Giá gốc chưa giảm (đ)</label>
                <input
                  type="number"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  placeholder="600000"
                  className="w-full px-4 py-2 rounded-xl border border-[#F2D9D3] font-bold text-slate-400 placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:outline-none focus:ring-2 focus:border-[#FF914D] focus:ring-[#FF914D]/30"
                />
              </div>
            </div>
          </div>

          {/* Instructor Information */}
          <div className="bg-white rounded-3xl p-6 border border-[#F2D9D3] shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-[#0A0317] font-bold text-sm border-b border-[#F2D9D3] pb-3">
              <User className="w-5 h-5 text-[#FF914D]" />
              <span>Thông tin Giảng viên</span>
            </div>

            <div className="space-y-3 text-xs">
              <label className="block font-bold text-[#0A0317] mb-1">
                Giảng viên <span className="text-rose-500">*</span>
              </label>
              <select
                ref={instructorRef}
                aria-label="Giảng viên"
                value={instructorId}
                onChange={(e) => {
                  setInstructorId(e.target.value);
                  setMissingFields((prev) => ({ ...prev, instructorId: !e.target.value }));
                }}
                disabled={instructorsLoading}
                className={`w-full px-4 py-2.5 rounded-xl border text-xs font-bold text-[#0A0317] bg-white transition-all focus:outline-none focus:ring-2 ${
                  missingFields.instructorId
                    ? "border-rose-500 ring-2 ring-rose-200"
                    : "border-[#F2D9D3] focus:border-[#FF914D] focus:ring-[#FF914D]/30"
                }`}
              >
                <option value="">{instructorsLoading ? "Đang tải..." : "Chọn giảng viên"}</option>
                {instructors.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.full_name}
                    {i.title ? " — " + i.title : ""}
                  </option>
                ))}
              </select>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-500 text-[11px]">Quản lý giảng viên trong Tab Giảng viên</span>
                <button
                  type="button"
                  className="text-slate-500 hover:text-[#0A0317] underline cursor-pointer transition-colors inline-flex items-center gap-1"
                  onClick={fetchInstructorsList}
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Làm mới</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MỤC 3: ĐỀ CƯƠNG BÀI GIẢNG & LINK YOUTUBE (KÉO DÀI FULL-WIDTH SANG PHẢI) */}
      {/* ========================================================================= */}
      <div className="w-full bg-white rounded-3xl p-6 sm:p-8 border border-[#F2D9D3] shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F2D9D3] pb-4">
          <div className="flex items-center gap-2 text-[#0A0317] font-bold text-base">
            <Video className="w-6 h-6 text-[#FF914D]" />
            <span>3. Đề cương bài giảng &amp; Link YouTube</span>
            <span className="text-xs text-slate-400 font-normal ml-2">
              (Khung nhập liệu mở rộng tràn viền sang phải giúp nhập tên bài và link YouTube thoải mái)
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleAddSection}
            className="bg-orange-50 hover:bg-orange-100 text-[#FF914D] border border-orange-200 font-bold text-xs rounded-xl gap-1.5 cursor-pointer shadow-2xs transition-colors px-4 py-2 shrink-0"
          >
            <Plus className="w-4 h-4 text-[#FF914D]" />
            <span>+ Thêm Phần mới</span>
          </Button>
        </div>

        <div className="space-y-6">
          {sections.map((sec, secIdx) => (
            <div
              key={secIdx}
              className="bg-[#FFF8F6] p-4 sm:p-6 rounded-3xl border border-[#F2D9D3] space-y-4 shadow-xs"
            >
              {/* Section Title Bar */}
              <div className="flex items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-[#F2D9D3] shadow-2xs">
                <div className="flex items-center gap-1 shrink-0 text-slate-400">
                  <button
                    type="button"
                    onClick={() => moveSectionUp(secIdx)}
                    disabled={secIdx === 0}
                    title="Di chuyển phần lên"
                    className="p-1 hover:text-[#FF914D] disabled:opacity-30 cursor-pointer transition-colors"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSectionDown(secIdx)}
                    disabled={secIdx === sections.length - 1}
                    title="Di chuyển phần xuống"
                    className="p-1 hover:text-[#FF914D] disabled:opacity-30 cursor-pointer transition-colors"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>

                <input
                  type="text"
                  value={sec.title}
                  onChange={(e) => {
                    const updated = [...sections];
                    updated[secIdx].title = e.target.value;
                    setSections(updated);
                  }}
                  placeholder="Nhập tên phần..."
                  className="flex-1 px-3 py-1.5 rounded-lg border-0 text-sm font-extrabold text-[#0A0317] placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:ring-0 focus:outline-none"
                />

                <button
                  type="button"
                  onClick={() => handleRemoveSection(secIdx)}
                  className="text-rose-500 hover:bg-rose-50 p-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-bold shrink-0 border border-transparent hover:border-rose-200"
                  title="Xóa phần bài giảng này"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Xóa phần</span>
                </button>
              </div>

              {/* Lessons List: Kéo dài full-width sang phải */}
              <div className="space-y-3">
                {sec.lessons.map((les, lesIdx) => (
                  <div
                    key={lesIdx}
                    className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#F2D9D3] flex items-end gap-2.5 sm:gap-3 text-xs shadow-2xs transition-all hover:border-[#FF914D]/40 w-full"
                  >
                    {/* Reorder Buttons */}
                    <div className="flex items-center justify-center gap-0.5 text-slate-400 shrink-0 pb-2">
                      <button
                        type="button"
                        onClick={() => moveLessonUp(secIdx, lesIdx)}
                        disabled={lesIdx === 0}
                        title="Lên"
                        className="p-1 hover:text-[#FF914D] disabled:opacity-20 cursor-pointer transition-colors"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveLessonDown(secIdx, lesIdx)}
                        disabled={lesIdx === sec.lessons.length - 1}
                        title="Xuống"
                        className="p-1 hover:text-[#FF914D] disabled:opacity-20 cursor-pointer transition-colors"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* 1. Tên bài học (kéo dài cực rộng) */}
                    <div className="flex-[6] min-w-0">
                      <label className="block text-[11px] font-bold text-slate-600 mb-1 truncate">
                        Tên bài
                      </label>
                      <input
                        type="text"
                        value={les.title}
                        onChange={(e) => {
                          const updated = [...sections];
                          updated[secIdx].lessons[lesIdx].title = e.target.value;
                          setSections(updated);
                        }}
                        placeholder="Nhập tên bài học..."
                        className="w-full px-3.5 py-2 rounded-xl border border-[#F2D9D3] text-xs font-bold text-[#0A0317] placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:outline-none focus:ring-2 focus:border-[#FF914D] focus:ring-[#FF914D]/30"
                      />
                    </div>

                    {/* 2. Link YouTube (kéo dài cực rộng) */}
                    <div className="flex-[5] min-w-0">
                      <label className="block text-[11px] font-bold text-slate-600 mb-1 truncate">
                        Link YouTube
                      </label>
                      <input
                        type="text"
                        value={les.youtubeId}
                        onChange={(e) => {
                          const updated = [...sections];
                          updated[secIdx].lessons[lesIdx].youtubeId = e.target.value;
                          setSections(updated);
                        }}
                        placeholder="https://www.youtube.com/watch?v=... hoặc Video ID"
                        className="w-full px-3.5 py-2 rounded-xl border border-[#F2D9D3] text-xs font-mono text-[#0A0317] placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:outline-none focus:ring-2 focus:border-[#FF914D] focus:ring-[#FF914D]/30"
                      />
                    </div>

                    {/* 3. Thời lượng */}
                    <div className="w-24 sm:w-28 shrink-0">
                      <label className="block text-[11px] font-bold text-slate-600 mb-1 text-center truncate">
                        Thời lượng
                      </label>
                      <input
                        type="text"
                        value={les.duration}
                        onChange={(e) => {
                          const updated = [...sections];
                          updated[secIdx].lessons[lesIdx].duration = e.target.value;
                          setSections(updated);
                        }}
                        placeholder="00:10:00"
                        title="Ví dụ: 00:10:00"
                        className="w-full px-2 py-2 rounded-xl border border-[#F2D9D3] text-xs font-mono font-bold text-center text-[#0A0317] placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:outline-none focus:ring-2 focus:border-[#FF914D] focus:ring-[#FF914D]/30"
                      />
                    </div>

                    {/* 4. Học thử checkbox */}
                    <div className="shrink-0 pb-2">
                      <label className="flex items-center gap-1.5 cursor-pointer text-xs font-semibold text-slate-700 hover:text-emerald-700 select-none px-1 py-1">
                        <input
                          type="checkbox"
                          checked={les.isPreview}
                          onChange={(e) => {
                            const updated = [...sections];
                            updated[secIdx].lessons[lesIdx].isPreview = e.target.checked;
                            setSections(updated);
                          }}
                          className="rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer w-4 h-4 border-slate-300"
                        />
                        <span className={les.isPreview ? "text-emerald-700 font-bold" : "text-slate-600"}>Học thử</span>
                      </label>
                    </div>

                    {/* 5. Nút Xóa bài */}
                    <div className="shrink-0 pb-2">
                      <button
                        type="button"
                        onClick={() => handleRemoveLesson(secIdx, lesIdx)}
                        title="Xóa bài học này"
                        className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleAddLesson(secIdx)}
                className="text-xs font-bold text-[#FF914D] hover:text-[#C45050] inline-flex items-center gap-1.5 pt-1 cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>+ Thêm bài học vào phần này</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
