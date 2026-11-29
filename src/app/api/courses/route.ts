/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { COURSES_DATA } from "@/components/AiAcademyWeb";
import { getCourseSchedules } from "@/lib/students";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = getAdminSupabase();
    const courseSchedules = await getCourseSchedules();

    const { data, error } = await supabase
      .from("courses")
      .select("*, instructors(*), course_chapters(*, course_lessons(*))")
      .eq("is_published", true)
      .order("created_at", { ascending: true });

    if (error || !data || data.length === 0) {
      console.warn("Lỗi fetch public courses, sử dụng COURSES_DATA mặc định:", error);
      return NextResponse.json({ courses: COURSES_DATA });
    }

    const courses = data.map((c: any) => {
      const chapters = Array.isArray(c.course_chapters)
        ? [...c.course_chapters].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
        : [];

      const topic = c.slug?.includes("agent")
        ? "ai-agent"
        : c.slug?.includes("affiliate") || c.slug?.includes("product") || (c.category && c.category.toLowerCase().includes("bán hàng"))
        ? "ban-hang"
        : "xay-kenh";

      const categoryLabel = c.category && c.category !== "Xây Kênh & Video AI"
        ? c.category
        : (topic === "ban-hang" ? "Marketing & Bán Hàng" : topic === "ai-agent" ? "AI Agent Automation" : "Xây Kênh & Video AI");

      const schedMeta = (courseSchedules[c.slug] || courseSchedules[c.id]) || {};
      const schedule = schedMeta.schedule || c.duration_text || "Khai giảng hàng tháng • Tối T3 & T5 (19h30 - 21h30)";
      const location = schedMeta.location || "Phòng Zoom Online Trực Tuyến & Kho Video Thực Hành 24/7";
      const detailedContent = schedMeta.content || c.description || c.tagline || c.title;

      return {
        id: c.slug || c.id,
        db_id: c.id,
        slug: c.slug,
        title: c.title,
        category: c.slug?.includes("product") ? "starter-kit" : "course",
        topic,
        categoryLabel,
        badge: c.badge || (c.price === 0 ? "Miễn phí 0đ" : undefined),
        price: Number(c.price || 0),
        originalPrice: Number(c.original_price || c.price || 0),
        duration: c.duration_text || "Trọn đời",
        schedule,
        location,
        content: detailedContent,
        shortDesc: c.description || c.tagline || c.title,
        thumbnail: c.thumbnail_url || "/images/course-seo-youtube.jpg",
        driveLink: c.drive_folder_url || undefined,
        highlights: Array.isArray(c.highlights) && c.highlights.length > 0
          ? c.highlights
          : [
              "Học online thực chiến theo quy trình từng bước",
              "Hệ thống hóa bài giảng và tài liệu tải về ngay",
              "Hỗ trợ giải đáp và cập nhật kiến thức liên tục"
            ],
        curriculum: chapters.length > 0
          ? chapters.map((ch: any) => ({
              title: ch.title,
              desc: (ch.course_lessons || []).map((l: any) => l.title).join(", ") || "Nội dung bài học thực hành.",
            }))
          : [
              { title: "Phần 1: Kiến thức nền tảng & Thiết lập công cụ", desc: "Hướng dẫn cài đặt và làm quen giao diện thực chiến." },
              { title: "Phần 2: Ứng dụng thực hành & Xuất bản thành phẩm", desc: "Từng bước thao tác và vận hành hệ thống tự động." }
            ],
      };
    });

    return NextResponse.json({ courses });
  } catch (err: unknown) {
    const e = err as any;
    console.warn("Public courses fetch exception, fallback to COURSES_DATA:", e);
    return NextResponse.json({ courses: COURSES_DATA });
  }
}
