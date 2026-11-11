/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const { searchParams } = new URL(request.url);
    const lessonId = searchParams.get("lessonId");

    if (!slug || !lessonId) {
      return NextResponse.json(
        { error: "Thiếu thông tin khóa học hoặc bài học." },
        { status: 400 }
      );
    }

    const supabase: any = getAdminSupabase();

    // 1. Verify course existence
    const isUuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(slug);
    let courseQuery = supabase.from("courses").select("id");
    if (isUuid) {
      courseQuery = courseQuery.eq("id", slug);
    } else {
      courseQuery = courseQuery.eq("slug", slug);
    }
    const { data: course, error: courseErr } = await courseQuery.maybeSingle();

    if (courseErr || !course) {
      return NextResponse.json({ error: "Không tìm thấy khóa học." }, { status: 404 });
    }

    // 2. Fetch lesson details and ensure it belongs to course
    const { data: lesson, error: lessonErr } = await supabase
      .from("course_lessons")
      .select("id, course_id, title, is_preview, youtube_video_id, youtube_url")
      .eq("id", lessonId)
      .eq("course_id", course.id)
      .maybeSingle();

    if (lessonErr || !lesson) {
      return NextResponse.json({ error: "Không tìm thấy bài học." }, { status: 404 });
    }

    // 3. Strict security check: Only serve video if is_preview is TRUE
    if (!lesson.is_preview) {
      return NextResponse.json(
        { error: "Bài học này không có bản xem thử miễn phí. Vui lòng đăng ký khóa học để học tiếp." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      lessonId: lesson.id,
      title: lesson.title,
      youtubeVideoId: lesson.youtube_video_id || "",
      youtubeUrl: lesson.youtube_url || "",
    });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Lỗi tải video xem thử." }, { status: 500 });
  }
}
