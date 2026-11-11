/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, Suspense, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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
} from "lucide-react";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { REQUIRED_MESSAGE, durationSeconds, formatDuration, youtubeId, validImageUrl } from "@/lib/course-fields";
import type { Database } from "@/types/database.types";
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

function CourseFormRouter() {
  const params = useSearchParams();
  return <AdminCourseFormContent key={params.get("id") || "new"} />;
}

function AdminCourseFormContent() {
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");

  const [courseId, setCourseId] = useState<string | null>(editId);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [level, setLevel] = useState<"CƠ BẢN" | "ỨNG DỤNG" | "NÂNG CAO" | "CHUYÊN ĐỀ">("NÂNG CAO");
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [instructorId, setInstructorId] = useState("");
  const [instructors, setInstructors] = useState<Database["public"]["Tables"]["instructors"]["Row"][]>([]);
  const [description, setDescription] = useState("");
  const [fullIntro, setFullIntro] = useState("");
  const [poster, setPoster] = useState("");
  const [introVideoId, setIntroVideoId] = useState("");
  const [loading, setLoading] = useState(!!editId);
  const [loadError, setLoadError] = useState("");
  const [instructorsLoading, setInstructorsLoading] = useState(true);

  // Field validation refs for scrolling into view
  const titleRef = useRef<HTMLInputElement>(null);
  const slugRef = useRef<HTMLInputElement>(null);
  const priceRef = useRef<HTMLInputElement>(null);
  const instructorRef = useRef<HTMLSelectElement>(null);

  // Missing fields highlighting state
  const [missingFields, setMissingFields] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    fetch("/api/admin/instructors", { cache: "no-store" })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error);
        if (active) setInstructors(data.data || []);
      })
      .catch(() => {
        if (active) setLoadError("Không tải được danh sách giảng viên. Vui lòng tải lại trang.");
      })
      .finally(() => {
        if (active) setInstructorsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // "Bạn sẽ học được gì?" List
  const [learnList, setLearnList] = useState<string[]>([]);
  const [newLearnItem, setNewLearnItem] = useState("");

  // Syllabus Sections & Lessons
  const [sections, setSections] = useState<SectionDraft[]>([
    { title: "", lessons: [{ title: "", youtubeId: "", duration: "", isPreview: false }] },
  ]);

  const [savingStatus, setSavingStatus] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load existing course data if editing
  useEffect(() => {
    if (!editId) return;

    async function loadExistingCourse() {
      try {
        const res = await fetch("/api/admin/courses");
        const json = await res.json();
        const allCourses: any = json.courses || [];
        if (allCourses && Array.isArray(allCourses)) {
          const match = allCourses.find((c: any) => c.id === editId || c.slug === editId);
          if (!match) throw new Error("Không tìm thấy khóa học.");
          if (match) {
            setCourseId(match.id);
            setTitle(match.title || "");
            setSlug(match.slug || "");
            if (["CƠ BẢN", "ỨNG DỤNG", "NÂNG CAO", "CHUYÊN ĐỀ"].includes(match.level)) {
              setLevel(match.level);
            }
            setPrice(match.price == null ? "" : String(match.price));
            setOriginalPrice(match.original_price == null ? "" : String(match.original_price));
            setInstructorId(match.instructor_id || "");
            setDescription(match.description || "");
            setFullIntro(match.full_intro || "");
            setPoster(match.thumbnail_url || "");
            setIntroVideoId(match.intro_video_youtube_id || "");
            if (Array.isArray(match.what_you_will_learn)) {
              setLearnList(match.what_you_will_learn);
            }
            if (Array.isArray(match.course_sections)) {
              const formattedSections = [...match.course_sections]
                .sort((a: any, b: any) => a.order_index - b.order_index)
                .map((sec: any) => ({
                  id: sec.id,
                  title: sec.title || "",
                  lessons: Array.isArray(sec.course_lessons)
                    ? [...sec.course_lessons]
                        .sort((a: any, b: any) => a.order_index - b.order_index)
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
        setLoadError(err instanceof Error ? err.message : "Không tải được khóa học.");
      } finally {
        setLoading(false);
      }
    }

    loadExistingCourse();
  }, [editId]);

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
        title: "",
        lessons: [{ title: "", youtubeId: "", duration: "", isPreview: false }],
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
      duration: "",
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

  const handleSaveToSupabase = async () => {
    if (isSubmitting || loading || loadError || instructorsLoading) return;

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

    // Price checks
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

    if (!validImageUrl(poster)) {
      setSavingStatus("❌ Vui lòng nhập đường dẫn poster hợp lệ (http hoặc https).");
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
          setSavingStatus(`❌ Phần ${si + 1}, Bài ${li + 1} ("${les.title.trim()}"): Thời lượng không hợp lệ (ví dụ 05:00 hoặc 00:05:00).`);
          return;
        }
      }
    }

    setIsSubmitting(true);
    setSavingStatus("Đang lưu khóa học...");

    try {
      const { insertCourseToSupabase } = await import("@/lib/supabase/db");
      const total = sections.reduce(
        (sum, s) => sum + s.lessons.reduce((n, l) => n + durationSeconds(l.duration), 0),
        0
      );

      const saved = await insertCourseToSupabase({
        course: {
          id: courseId || undefined,
          title: title.trim(),
          slug: slug.trim(),
          description: description.trim(),
          full_intro: fullIntro,
          thumbnail_url: poster.trim() || null,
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
          ...(!courseId ? { is_published: true } : {}),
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

      setCourseId(saved.id);
      setSlug(saved.slug);

      const res = await fetch("/api/admin/courses");
      const json = await res.json();
      const fresh: any = (json.courses || []).find((c: any) => c.id === saved.id);
      if (fresh) {
        setSections(
          (fresh.course_sections || [])
            .sort((a: any, b: any) => a.order_index - b.order_index)
            .map((s: any) => ({
              id: s.id,
              title: s.title,
              lessons: (s.course_lessons || [])
                .sort((a: any, b: any) => a.order_index - b.order_index)
                .map((l: any) => ({
                  id: l.id,
                  title: l.title,
                  youtubeId: l.youtube_video_id,
                  duration: l.duration_formatted || "",
                  isPreview: l.is_preview,
                })),
            }))
        );
      }

      window.history.replaceState(null, "", "/admin/khoa-hoc/tao-moi?id=" + encodeURIComponent(saved.id));
      setSavingStatus("✅ Đã lưu khóa học thành công.");
    } catch (e) {
      setSavingStatus("❌ " + (e instanceof Error ? e.message : "Không lưu được khóa học."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
          {/* Header Title */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#D9E8F8] shadow-xs">
            <div className="space-y-1">
              <Link
                href="/admin/khoa-hoc"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1261FF] hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Trở về Danh sách Khóa học</span>
              </Link>
              <h1 className="text-2xl font-extrabold text-[#10234A]">
                {courseId ? "Quản Trị Admin — Chỉnh Sửa Khóa Học" : "Quản Trị Admin — Tạo Khóa Học"}
              </h1>
              <p className="text-xs text-[#526987]">
                {courseId
                  ? "Cập nhật thông tin khóa học, chỉnh sửa đề cương bài giảng và lưu trực tiếp lên Supabase."
                  : "Tạo bài giảng mới, nhập giá bán, thông tin giảng viên và nhúng video YouTube bài học."}
              </p>
            </div>

            <Button
              variant="primary"
              size="md"
              onClick={handleSaveToSupabase}
              disabled={isSubmitting || loading || !!loadError || instructorsLoading}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl px-6 py-3 gap-2 justify-center shadow-md shadow-emerald-500/20 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{courseId ? "Cập Nhật Khóa Học" : "Xuất Bản Khóa Học"}</span>
            </Button>
          </div>

          {loadError && <p role="alert" className="text-red-600 font-bold text-xs">{loadError}</p>}
          {loading && <p role="status" className="text-xs text-slate-500">Đang tải thông tin khóa học...</p>}
          {savingStatus && (
            <div
              role="alert"
              className={`p-4 rounded-2xl text-xs font-bold border flex items-center gap-2 ${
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

          {/* Form Content Grid */}
          <div className="course-editor grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 8 Cols: Main Form Inputs */}
            <div className="lg:col-span-8 space-y-6">
              {/* BLOCK 1: General Info */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#D9E8F8] shadow-xs space-y-4">
                <div className="flex items-center gap-2 text-[#1261FF] font-bold text-sm border-b border-[#D9E8F8] pb-3">
                  <BookOpen className="w-5 h-5" />
                  <span>1. Thông tin chung khóa học</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-[#10234A] mb-1">
                      Tiêu đề khóa học <span className="text-rose-500">*</span>
                    </label>
                    <input
                      ref={titleRef}
                      type="text"
                      aria-label="Tiêu đề khóa học"
                      value={title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      placeholder="Nhập tên khóa học..."
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm text-[#10234A] font-bold placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:ring-2 ${
                        missingFields.title
                          ? "border-rose-500 ring-2 ring-rose-200"
                          : "border-[#D9E8F8] focus:ring-blue-500"
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#10234A] mb-1">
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
                      className={`w-full px-4 py-2 rounded-xl border text-xs font-mono placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:ring-2 ${
                        missingFields.slug
                          ? "border-rose-500 ring-2 ring-rose-200"
                          : "border-[#D9E8F8] focus:ring-blue-500"
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#10234A] mb-1">Cấp độ thực hành</label>
                    <select
                      value={level}
                      onChange={(e) =>
                        setLevel(e.target.value as "CƠ BẢN" | "ỨNG DỤNG" | "NÂNG CAO" | "CHUYÊN ĐỀ")
                      }
                      className="w-full px-4 py-2 rounded-xl border border-[#D9E8F8] text-xs font-bold bg-white"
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
                    <label className="block font-bold text-[#10234A] mb-1">Mô tả ngắn khóa học</label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Giới thiệu ngắn hiển thị trên danh sách khóa học..."
                      className="w-full px-4 py-2.5 rounded-xl border border-[#D9E8F8] text-xs placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#10234A] mb-1">Giới thiệu chi tiết khóa học</label>
                    <textarea
                      rows={5}
                      value={fullIntro}
                      onChange={(e) => setFullIntro(e.target.value)}
                      placeholder="Nội dung giới thiệu chi tiết khóa học lấy từ cơ sở dữ liệu Supabase..."
                      className="w-full px-4 py-2.5 rounded-xl border border-[#D9E8F8] text-xs placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:ring-2 focus:ring-blue-500"
                    />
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
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#D9E8F8] shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-[#D9E8F8] pb-3">
                  <div className="flex items-center gap-2 text-[#1261FF] font-bold text-sm">
                    <ListPlus className="w-5 h-5" />
                    <span>2. Danh sách &ldquo;Bạn sẽ học được gì?&rdquo;</span>
                  </div>
                </div>

                <div className="space-y-2">
                  {learnList.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-[#F5FAFF] p-3 rounded-xl border border-[#D9E8F8] text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{item}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveLearnItem(idx)}
                        className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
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
                      className="flex-1 px-4 py-2 rounded-xl border border-[#D9E8F8] text-xs placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:ring-2 focus:ring-blue-500"
                    />
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleAddLearnItem}
                      className="bg-[#1261FF] font-bold text-xs rounded-xl px-4 py-2 cursor-pointer"
                    >
                      Thêm mục
                    </Button>
                  </div>
                </div>
              </div>

              {/* BLOCK 3: Syllabus Sections & YouTube Video Lessons */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#D9E8F8] shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-[#D9E8F8] pb-3">
                  <div className="flex items-center gap-2 text-[#1261FF] font-bold text-sm">
                    <Video className="w-5 h-5" />
                    <span>3. Đề cương bài giảng &amp; Link YouTube</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleAddSection}
                    className="text-[#1261FF] font-bold text-xs rounded-xl gap-1 border-[#D9E8F8] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Thêm Phần mới</span>
                  </Button>
                </div>

                <div className="space-y-5">
                  {sections.map((sec, secIdx) => (
                    <div
                      key={secIdx}
                      className="bg-[#F5FAFF] p-4 sm:p-5 rounded-2xl border border-[#D9E8F8] space-y-3"
                    >
                      {/* Section Title Bar with Reorder & Delete buttons */}
                      <div className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-xl border border-[#D9E8F8]">
                        <div className="flex items-center gap-1 shrink-0 text-slate-400">
                          <button
                            type="button"
                            onClick={() => moveSectionUp(secIdx)}
                            disabled={secIdx === 0}
                            title="Di chuyển phần lên"
                            className="p-1 hover:text-blue-600 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSectionDown(secIdx)}
                            disabled={secIdx === sections.length - 1}
                            title="Di chuyển phần xuống"
                            className="p-1 hover:text-blue-600 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                        </div>

                        <label className="sr-only">Tên phần {secIdx + 1}</label>
                        <input
                          type="text"
                          value={sec.title}
                          onChange={(e) => {
                            const updated = [...sections];
                            updated[secIdx].title = e.target.value;
                            setSections(updated);
                          }}
                          placeholder="Nhập tên phần"
                          className="flex-1 px-3 py-1.5 rounded-lg border-0 text-xs font-extrabold text-[#10234A] placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:ring-0 focus:outline-none"
                        />

                        <button
                          type="button"
                          onClick={() => handleRemoveSection(secIdx)}
                          className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-[11px] font-bold shrink-0"
                          title="Xóa phần bài giảng này"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span className="hidden sm:inline">Xóa phần</span>
                        </button>
                      </div>

                      {/* Lessons Grid (5 inputs per lesson row) */}
                      <div className="space-y-2.5">
                        {sec.lessons.map((les, lesIdx) => (
                          <div
                            key={lesIdx}
                            className="bg-white p-3.5 rounded-2xl border border-[#D9E8F8] grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center text-xs shadow-2xs"
                          >
                            {/* Reorder Buttons */}
                            <div className="sm:col-span-1 flex items-center justify-center gap-1 text-slate-400">
                              <button
                                type="button"
                                onClick={() => moveLessonUp(secIdx, lesIdx)}
                                disabled={lesIdx === 0}
                                title="Lên"
                                className="p-0.5 hover:text-blue-600 disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveLessonDown(secIdx, lesIdx)}
                                disabled={lesIdx === sec.lessons.length - 1}
                                title="Xuống"
                                className="p-0.5 hover:text-blue-600 disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* 1. Tên bài học */}
                            <div className="sm:col-span-4">
                              <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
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
                                placeholder="Nhập tên bài"
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>

                            {/* 2. Link / Video ID YouTube */}
                            <div className="sm:col-span-3">
                              <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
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
                                placeholder="Nhập link youtube"
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono text-slate-700 placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>

                            {/* 3. Thời lượng */}
                            <div className="sm:col-span-2">
                              <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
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
                                placeholder="Nhập thời lượng"
                                title="Ví dụ: 05:00 hoặc 00:05:00"
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>

                            {/* 4. Checkbox Học thử & 5. Nút Xóa bài học */}
                            <div className="sm:col-span-2 flex items-center justify-between gap-1.5 pl-1 pt-3 sm:pt-0">
                              <label className="flex items-center gap-1 cursor-pointer text-[11px] font-bold text-emerald-600 shrink-0">
                                <input
                                  type="checkbox"
                                  checked={les.isPreview}
                                  onChange={(e) => {
                                    const updated = [...sections];
                                    updated[secIdx].lessons[lesIdx].isPreview = e.target.checked;
                                    setSections(updated);
                                  }}
                                  className="rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                                />
                                <span>Học thử</span>
                              </label>

                              <button
                                type="button"
                                onClick={() => handleRemoveLesson(secIdx, lesIdx)}
                                title="Xóa bài học ở phía cuối"
                                aria-label="Xóa bài học"
                                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer shrink-0"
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
                        className="text-xs font-bold text-[#1261FF] hover:underline inline-flex items-center gap-1 pt-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ Thêm bài học vào phần này</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 4 Cols: Pricing & Instructor Setup */}
            <div className="lg:col-span-4 space-y-6">
              {/* Pricing Settings */}
              <div className="bg-white rounded-3xl p-6 border border-[#D9E8F8] shadow-xs space-y-4">
                <div className="flex items-center gap-2 text-[#1261FF] font-bold text-sm border-b border-[#D9E8F8] pb-3">
                  <DollarSign className="w-5 h-5" />
                  <span>Giá bán &amp; Giảm giá</span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-[#10234A] mb-1">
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
                      className={`w-full px-4 py-2 rounded-xl border font-extrabold text-orange-600 text-base placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:ring-2 ${
                        missingFields.price
                          ? "border-rose-500 ring-2 ring-rose-200"
                          : "border-[#D9E8F8] focus:ring-blue-500"
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#10234A] mb-1">Giá gốc chưa giảm (đ)</label>
                    <input
                      type="number"
                      value={originalPrice}
                      onChange={(e) => setOriginalPrice(e.target.value)}
                      placeholder="600000"
                      className="w-full px-4 py-2 rounded-xl border border-[#D9E8F8] font-bold text-slate-400 placeholder:text-slate-400 focus:placeholder:opacity-0 transition-all focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Instructor Information */}
              <div className="bg-white rounded-3xl p-6 border border-[#D9E8F8] shadow-xs space-y-4">
                <div className="flex items-center gap-2 text-[#1261FF] font-bold text-sm border-b border-[#D9E8F8] pb-3">
                  <User className="w-5 h-5" />
                  <span>Thông tin Giảng viên</span>
                </div>

                <div className="space-y-3 text-xs">
                  <label className="block font-bold text-[#10234A] mb-1">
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
                    className={`w-full px-4 py-2.5 rounded-xl border text-xs font-bold bg-white transition-all focus:ring-2 ${
                      missingFields.instructorId
                        ? "border-rose-500 ring-2 ring-rose-200"
                        : "border-[#D9E8F8] focus:ring-blue-500"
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
                    <Link
                      href="/admin/giang-vien"
                      target="_blank"
                      className="text-blue-600 font-bold hover:underline"
                    >
                      Quản lý giảng viên ↗
                    </Link>
                    <button
                      type="button"
                      className="text-slate-500 hover:text-slate-700 underline cursor-pointer"
                      onClick={async () => {
                        try {
                          const r = await fetch("/api/admin/instructors", { cache: "no-store" });
                          const result = await r.json();
                          if (!r.ok) throw new Error(result.error);
                          setInstructors(result.data || []);
                        } catch {
                          setSavingStatus("❌ Không tải được danh sách giảng viên.");
                        }
                      }}
                    >
                      Làm mới
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
    </div>
  );
}

export default function AdminCreateCoursePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs font-bold text-slate-500">Đang tải form...</div>}>
      <CourseFormRouter />
    </Suspense>
  );
}
