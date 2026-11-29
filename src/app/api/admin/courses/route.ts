/* eslint-disable @typescript-eslint/no-explicit-any */
import { REQUIRED_MESSAGE, durationSeconds, formatDuration, youtubeId, validImageUrl } from "@/lib/course-fields";
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";
import { getCourseSchedules, saveCourseSchedule } from "@/lib/students";

function revalidateCoursePaths(slug?: string) {
  try {
    revalidatePath("/");
    revalidatePath("/khoa-hoc");
    revalidatePath("/admin/khoa-hoc");
    if (slug) {
      revalidatePath(`/khoa-hoc/${slug}`);
    }
  } catch {
    // Ignore cache revalidation errors during static build
  }
}

export async function GET() {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const supabase = getAdminSupabase();
    const courseSchedules = await getCourseSchedules();
    const { data, error } = await supabase
      .from("courses")
      .select("*, instructors(*), course_chapters(*, course_lessons(*))")
      .order("created_at", { ascending: true });

    if (error) {
      console.warn("Lỗi fetch courses từ Supabase:", error);
      return NextResponse.json({ error: "Không tải được danh sách khóa học." }, { status: 500 });
    }

    // Map course_chapters to course_sections for full compatibility with CourseEditorForm and Admin CMS
    const formattedCourses = (data || []).map((c: any) => {
      const chapters = Array.isArray(c.course_chapters)
        ? [...c.course_chapters].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
        : [];

      const sections = chapters.map((ch: any) => ({
        id: ch.id,
        title: ch.title,
        order_index: ch.sort_order,
        course_lessons: (Array.isArray(ch.course_lessons) ? [...ch.course_lessons] : [])
          .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
          .map((l: any) => ({
            id: l.id,
            title: l.title,
            slug: `${c.slug}-bai-${ch.sort_order}-${l.sort_order}`,
            youtube_video_id: l.youtube_url || "",
            youtube_url: l.youtube_url ? `https://www.youtube.com/watch?v=${l.youtube_url}` : "",
            duration_formatted: l.duration || "00:10:00",
            duration: l.duration || "00:10:00",
            order_index: l.sort_order,
            is_preview: !!l.is_free_preview,
            isPreview: !!l.is_free_preview,
          })),
        lessons: (Array.isArray(ch.course_lessons) ? [...ch.course_lessons] : [])
          .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
          .map((l: any) => ({
            id: l.id,
            title: l.title,
            youtubeId: l.youtube_url || "",
            duration: l.duration || "00:10:00",
            isPreview: !!l.is_free_preview,
          })),
      }));

      const schedMeta = (courseSchedules[c.slug] || courseSchedules[c.id]) || {};
      const schedule = schedMeta.schedule || c.duration_text || "Khai giảng hàng tháng • Tối T3 & T5 (19h30 - 21h30)";
      const location = schedMeta.location || "Phòng Zoom Online Trực Tuyến & Kho Video Thực Hành 24/7";

      return {
        id: c.slug || c.id,
        db_id: c.id,
        slug: c.slug,
        title: c.title,
        schedule,
        location,
        tagline: c.tagline || "",
        category: c.category || "Xây Kênh & Video AI",
        categoryLabel: c.category || "Xây Kênh & Video AI",
        topic: c.slug?.includes("agent") ? "ai-agent" : c.slug?.includes("affiliate") || c.slug?.includes("product") ? "ban-hang" : "xay-kenh",
        badge: c.badge || "",
        price: Number(c.price || 0),
        originalPrice: Number(c.original_price || c.price || 0),
        original_price: Number(c.original_price || c.price || 0),
        duration: c.duration_text || "Trọn đời",
        duration_text: c.duration_text || "Trọn đời",
        level: c.level || "ỨNG DỤNG",
        shortDesc: c.tagline || c.description || c.title,
        description: c.tagline || c.description || c.title,
        full_intro: c.description || c.tagline || "",
        thumbnail: c.thumbnail_url || "/images/course-seo-youtube.jpg",
        thumbnail_url: c.thumbnail_url || "/images/course-seo-youtube.jpg",
        driveLink: c.drive_folder_url || "",
        drive_folder_url: c.drive_folder_url || "",
        instructor_id: c.instructor_id,
        instructor: c.instructors?.full_name || "Huệ Nguyễn",
        highlights: Array.isArray(c.highlights) ? c.highlights : [],
        what_you_will_learn: Array.isArray(c.highlights) ? c.highlights : [],
        curriculum: chapters.map((ch: any) => ({
          title: ch.title,
          desc: (ch.course_lessons || []).map((l: any) => l.title).join(", ") || "Nội dung bài giảng thực hành.",
        })),
        course_chapters: chapters,
        course_sections: sections,
        total_sections: chapters.length,
        total_lessons: chapters.reduce((sum, ch) => sum + (ch.course_lessons?.length || 0), 0),
        created_at: c.created_at,
        updated_at: c.updated_at,
      };
    });

    return NextResponse.json({ courses: formattedCourses });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || String(err) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;
  return saveCourse(request, false);
}

export async function PATCH(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;
  return saveCourse(request, true);
}

async function saveCourse(request: Request, updating: boolean) {
  const db = getAdminSupabase();
  try {
    const body = await request.json();
    const course = body.course || body;
    const rawSections = body.sections || course.course_sections || course.course_chapters || [];

    const title = course?.title?.trim();
    const slug = course?.slug?.trim() || course?.id?.trim();
    const instructorId = course?.instructor_id || "c1000000-0000-0000-0000-000000000003";
    const priceStr = course?.price != null ? String(course.price).trim() : "";

    if (!title || !slug || priceStr === "") {
      return NextResponse.json({ error: REQUIRED_MESSAGE }, { status: 400 });
    }

    const numPrice = Number(course.price);
    if (!Number.isFinite(numPrice) || numPrice < 0) {
      return NextResponse.json({ error: "Giá bán phải lớn hơn hoặc bằng 0." }, { status: 400 });
    }

    const origPrice = course.original_price != null && course.original_price !== ""
      ? Number(course.original_price)
      : course.originalPrice != null
      ? Number(course.originalPrice)
      : null;

    if (origPrice !== null && (origPrice < 0 || origPrice < numPrice)) {
      return NextResponse.json({ error: "Giá gốc không được nhỏ hơn giá bán khuyến mãi." }, { status: 400 });
    }

    // Check existing course with smart UUID check to prevent Postgres 22P02 error
    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    let targetCourseId = course.db_id || course.id;
    let existingRecord: any = null;

    if (targetCourseId && UUID_REGEX.test(targetCourseId)) {
      const { data } = await db.from("courses").select("id, slug").eq("id", targetCourseId).maybeSingle();
      existingRecord = data;
    }
    if (!existingRecord && slug) {
      const { data } = await db.from("courses").select("id, slug").eq("slug", slug).maybeSingle();
      existingRecord = data;
    }
    if (!existingRecord && targetCourseId) {
      const { data } = await db.from("courses").select("id, slug").eq("slug", targetCourseId).maybeSingle();
      existingRecord = data;
    }

    const coursePayload: any = {
      title,
      slug,
      instructor_id: instructorId,
      description: course.full_intro || course.description || course.shortDesc || "",
      tagline: course.shortDesc || course.tagline || (course.full_intro ? course.description : "") || "",
      badge: course.badge || null,
      category: course.category || course.categoryLabel || "Xây Kênh & Video AI",
      thumbnail_url: course.thumbnail_url || course.thumbnail || "/images/course-seo-youtube.jpg",
      price: numPrice,
      original_price: origPrice,
      level: course.level || "ỨNG DỤNG",
      duration_text: course.duration_text || course.duration || "Trọn đời",
      highlights: course.highlights || course.what_you_will_learn || [],
      drive_folder_url: course.drive_folder_url || course.driveLink || null,
      is_published: course.is_published !== false,
      updated_at: new Date().toISOString(),
    };

    let savedCourse: any = null;

    if (existingRecord) {
      targetCourseId = existingRecord.id;
      const { data: updated, error: updErr } = await (db.from("courses") as any)
        .update(coursePayload)
        .eq("id", targetCourseId)
        .select()
        .single();
      if (updErr) throw updErr;
      savedCourse = updated;
    } else {
      const { data: inserted, error: insErr } = await (db.from("courses") as any)
        .insert([coursePayload])
        .select()
        .single();
      if (insErr) throw insErr;
      savedCourse = inserted;
      targetCourseId = savedCourse.id;
    }

    if (course.schedule || course.location || course.content) {
      await saveCourseSchedule(slug, {
        schedule: course.schedule,
        location: course.location,
        content: course.content || course.full_intro || course.description,
      });
      if (targetCourseId) {
        await saveCourseSchedule(targetCourseId, {
          schedule: course.schedule,
          location: course.location,
          content: course.content || course.full_intro || course.description,
        });
      }
    }

    // If sections/chapters were provided, update them
    if (Array.isArray(rawSections) && rawSections.length > 0) {
      // Clear old lessons & chapters for clean update
      await db.from("course_lessons").delete().eq("course_id", targetCourseId);
      await db.from("course_chapters").delete().eq("course_id", targetCourseId);

      for (let ci = 0; ci < rawSections.length; ci++) {
        const sec = rawSections[ci];
        const secTitle = sec.title?.trim() || `Phần ${ci + 1}`;
        const { data: chapRow, error: chapErr } = await (db.from("course_chapters" as any) as any)
          .insert({
            course_id: targetCourseId,
            title: secTitle,
            sort_order: ci + 1,
          })
          .select()
          .single();

        if (chapErr || !chapRow) continue;

        const lessons = sec.lessons || sec.course_lessons || [];
        for (let li = 0; li < lessons.length; li++) {
          const les = lessons[li];
          const lesTitle = les.title?.trim() || `Bài ${li + 1}`;
          const rawYoutube = les.youtube_video_id || les.youtubeId || les.youtube_url || "dQw4w9WgXcQ";
          const parsedYoutube = youtubeId(rawYoutube) || rawYoutube;
          const dur = les.duration_formatted || les.duration || "00:10:00";

          await (db.from("course_lessons" as any) as any).insert({
            course_id: targetCourseId,
            chapter_id: chapRow.id,
            title: lesTitle,
            youtube_url: parsedYoutube,
            duration: dur,
            is_free_preview: !!les.isPreview || !!les.is_preview || !!les.is_free_preview,
            sort_order: li + 1,
          });
        }
      }
    }

    revalidateCoursePaths(slug);

    return NextResponse.json({
      success: true,
      course: {
        ...savedCourse,
        id: savedCourse.slug || savedCourse.id,
        db_id: savedCourse.id,
        shortDesc: savedCourse.description,
        duration: savedCourse.duration_text,
        thumbnail: savedCourse.thumbnail_url,
      },
    });
  } catch (e: any) {
    const msg = e?.code === "23505"
      ? "Slug khóa học đã tồn tại. Vui lòng chọn slug khác."
      : e?.message || "Không lưu được khóa học.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Thiếu id khóa học." }, { status: 400 });

    const supabase = getAdminSupabase();

    // 1. Fetch target by id or slug (safe UUID check to prevent 22P02 error)
    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    let target: any = null;
    if (UUID_REGEX.test(id)) {
      const { data } = await (supabase.from("courses" as any) as any)
        .select("id, slug, title")
        .eq("id", id)
        .maybeSingle();
      target = data;
    }
    if (!target) {
      const { data } = await (supabase.from("courses" as any) as any)
        .select("id, slug, title")
        .eq("slug", id)
        .maybeSingle();
      target = data;
    }

    if (!target) {
      return NextResponse.json({ error: "Khóa học không còn tồn tại trên hệ thống." }, { status: 404 });
    }

    const courseId = (target as any).id;

    // 2. Cascade cleanup: Xóa toàn bộ bài học (course_lessons)
    await (supabase.from("course_lessons" as any) as any).delete().eq("course_id", courseId);

    // 3. Cascade cleanup: Xóa toàn bộ chương phần (course_chapters)
    await (supabase.from("course_chapters" as any) as any).delete().eq("course_id", courseId);

    // 4. Cascade cleanup: Xóa toàn bộ ghi danh nếu có
    try {
      await (supabase.from("course_enrollments" as any) as any).delete().eq("course_id", courseId);
    } catch {
      // ignore
    }

    // 5. Xóa khóa học
    const { error } = await (supabase.from("courses" as any) as any).delete().eq("id", courseId);
    if (error) throw error;

    revalidateCoursePaths((target as any).slug);
    return NextResponse.json({
      success: true,
      message: `Đã xóa khóa học "${(target as any).title || (target as any).slug}" thành công!`,
    });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || String(err) }, { status: 500 });
  }
}
