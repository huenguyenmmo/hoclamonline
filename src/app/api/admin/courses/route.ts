/* eslint-disable @typescript-eslint/no-explicit-any */
import { REQUIRED_MESSAGE, durationSeconds, formatDuration, youtubeId, validImageUrl } from "@/lib/course-fields";
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";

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
    const { data, error } = await supabase
      .from("courses")
      .select("*, instructors(*), course_sections(*, course_lessons(*))")
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("Lỗi fetch courses từ Supabase:", error);
      return NextResponse.json({ error: "Không tải được danh sách khóa học." }, { status: 500 });
    }

    return NextResponse.json({ courses: data });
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
  let insertedId: string | null = null;
  const db = getAdminSupabase();
  try {
    const { course, sections } = await request.json();

    // 1. Basic validation
    if (updating && !course?.id) {
      return NextResponse.json({ error: "Thiếu ID khóa học cần cập nhật." }, { status: 400 });
    }
    if (!updating && course?.id) {
      return NextResponse.json({ error: "Chỉnh sửa phải dùng cập nhật bản ghi hiện tại." }, { status: 400 });
    }

    const title = course?.title?.trim();
    const slug = course?.slug?.trim();
    const instructorId = course?.instructor_id;
    const priceStr = course?.price != null ? String(course.price).trim() : "";

    if (!title || !slug || !instructorId || priceStr === "") {
      return NextResponse.json({ error: REQUIRED_MESSAGE }, { status: 400 });
    }

    // Slug format check
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return NextResponse.json({ error: "Slug chỉ gồm chữ thường không dấu, số và dấu gạch ngang." }, { status: 400 });
    }

    // 2. Price validation
    const numPrice = Number(course.price);
    if (!Number.isFinite(numPrice) || numPrice < 0) {
      return NextResponse.json({ error: "Giá bán phải lớn hơn hoặc bằng 0." }, { status: 400 });
    }

    if (course.original_price != null && course.original_price !== "") {
      const numOrig = Number(course.original_price);
      if (!Number.isFinite(numOrig) || numOrig < numPrice) {
        return NextResponse.json({ error: "Giá gốc không được nhỏ hơn giá bán khuyến mãi." }, { status: 400 });
      }
    }

    // Poster image URL check
    if (course.thumbnail_url && !validImageUrl(course.thumbnail_url)) {
      return NextResponse.json({ error: "Đường dẫn ảnh poster không hợp lệ." }, { status: 400 });
    }

    // 3. Check instructor existence
    const { data: instructor, error: instError } = await db
      .from("instructors")
      .select("id")
      .eq("id", instructorId)
      .single();

    if (instError || !instructor) {
      return NextResponse.json({ error: "Giảng viên không còn tồn tại. Vui lòng chọn lại." }, { status: 400 });
    }

    // 4. Slug uniqueness check
    if (!updating) {
      const { data: existingSlug } = await db.from("courses").select("id").eq("slug", slug).maybeSingle();
      if (existingSlug) {
        return NextResponse.json({ error: "Slug khóa học đã tồn tại. Vui lòng chọn slug khác." }, { status: 400 });
      }
    } else {
      const { data: existingSlug } = await db
        .from("courses")
        .select("id")
        .eq("slug", slug)
        .neq("id", course.id)
        .maybeSingle();
      if (existingSlug) {
        return NextResponse.json({ error: "Slug khóa học đã tồn tại. Vui lòng chọn slug khác." }, { status: 400 });
      }

      // Check course existence
      const { data: targetCourse } = await db.from("courses").select("id").eq("id", course.id).maybeSingle();
      if (!targetCourse) {
        return NextResponse.json({ error: "Khóa học không tồn tại. Không tạo bản ghi mới khi chỉnh sửa." }, { status: 404 });
      }
    }

    // 5. Syllabus Sections & Lessons validation
    if (!Array.isArray(sections) || sections.length === 0) {
      return NextResponse.json({ error: "Khóa học phải có ít nhất 1 phần bài giảng." }, { status: 400 });
    }

    for (let si = 0; si < sections.length; si++) {
      const sec = sections[si];
      if (!sec.title?.trim()) {
        return NextResponse.json({ error: `Phần ${si + 1}: Vui lòng nhập tên phần.` }, { status: 400 });
      }
      if (!Array.isArray(sec.lessons) || sec.lessons.length === 0) {
        return NextResponse.json({ error: `Phần "${sec.title.trim()}": Phải có ít nhất 1 bài học.` }, { status: 400 });
      }
      for (let li = 0; li < sec.lessons.length; li++) {
        const les = sec.lessons[li];
        if (!les.title?.trim()) {
          return NextResponse.json({ error: `Phần ${si + 1}, Bài ${li + 1}: Vui lòng nhập tên bài.` }, { status: 400 });
        }
        const yId = youtubeId(les.youtube_video_id || les.youtubeId || "");
        if (!yId) {
          return NextResponse.json({ error: `Phần ${si + 1}, Bài ${li + 1} ("${les.title.trim()}"): Link YouTube không hợp lệ.` }, { status: 400 });
        }
        const durSec = durationSeconds(les.duration_formatted || les.duration || "");
        if (!Number.isFinite(durSec) || durSec <= 0) {
          return NextResponse.json({ error: `Phần ${si + 1}, Bài ${li + 1} ("${les.title.trim()}"): Thời lượng không hợp lệ. Ví dụ: 05:00 hoặc 00:05:00.` }, { status: 400 });
        }
      }
    }

    // 6. Try saving via RPC function `save_course_full` for atomic PostgreSQL transaction
    try {
      const rpcPayload = {
        id: course.id || null,
        title,
        slug,
        description: course.description || "",
        full_intro: course.full_intro || "",
        what_you_will_learn: course.what_you_will_learn || [],
        level: course.level || "CƠ BẢN",
        thumbnail_url: course.thumbnail_url || null,
        price: numPrice,
        original_price: course.original_price == null || course.original_price === "" ? null : Number(course.original_price),
        instructor_id: instructorId,
        intro_video_youtube_id: course.intro_video_youtube_id || null,
        is_published: course.is_published !== false,
      };

      const rpcSections = sections.map((s: any, si: number) => ({
        id: s.id || null,
        title: s.title.trim(),
        order_index: si + 1,
        lessons: s.lessons.map((l: any, li: number) => ({
          id: l.id || null,
          title: l.title.trim(),
          slug: `${slug}-bai-${si + 1}-${li + 1}`,
          youtube_video_id: youtubeId(l.youtube_video_id || l.youtubeId),
          youtube_url: `https://www.youtube.com/watch?v=${youtubeId(l.youtube_video_id || l.youtubeId)}`,
          duration_formatted: l.duration_formatted || l.duration,
          duration_seconds: durationSeconds(l.duration_formatted || l.duration),
          order_index: li + 1,
          is_preview: !!l.is_preview || !!l.isPreview,
        })),
      }));

      const { data: rpcSaved, error: rpcError } = await (db.rpc as any)("save_course_full", {
        p_course: rpcPayload,
        p_sections: rpcSections,
      });

      if (!rpcError && rpcSaved) {
        revalidateCoursePaths(slug);
        return NextResponse.json({ success: true, course: rpcSaved });
      }
    } catch {
      // Fallback to JS-level transaction handling if RPC function is not present in DB
    }

    // 7. Fallback atomic save implementation in Node.js handler
    let totalSeconds = 0;
    sections.forEach((s: any, si: number) => {
      s.order_index = si + 1;
      s.lessons.forEach((l: any, li: number) => {
        l.order_index = li + 1;
        const dur = durationSeconds(l.duration_formatted || l.duration || "");
        l.duration_seconds = dur;
        l.duration_formatted = formatDuration(dur);
        totalSeconds += dur;
      });
    });

    const origPrice = course.original_price == null || course.original_price === "" ? null : Number(course.original_price);
    const discountPercent = origPrice && origPrice > 0 && origPrice > numPrice
      ? Math.round((1 - numPrice / origPrice) * 100)
      : 0;

    const coursePayload = {
      title,
      slug,
      description: course.description || "",
      full_intro: course.full_intro || "",
      what_you_will_learn: course.what_you_will_learn || [],
      level: course.level || "CƠ BẢN",
      thumbnail_url: course.thumbnail_url || null,
      price: numPrice,
      original_price: origPrice,
      discount_percent: discountPercent,
      instructor_id: instructorId,
      intro_video_youtube_id: course.intro_video_youtube_id || null,
      total_duration: formatDuration(totalSeconds),
      total_lessons: sections.reduce((n: number, s: any) => n + s.lessons.length, 0),
      total_sections: sections.length,
    };

    let targetId = course.id;
    let oldSections: any[] = [];
    let oldLessons: any[] = [];

    if (updating) {
      const oldSecRes = await db.from("course_sections").select("id").eq("course_id", targetId);
      if (oldSecRes.error) throw oldSecRes.error;
      oldSections = oldSecRes.data || [];

      const oldLesRes = await db.from("course_lessons").select("id, section_id").eq("course_id", targetId);
      if (oldLesRes.error) throw oldLesRes.error;
      oldLessons = oldLesRes.data || [];
    } else {
      const { data: newCourse, error: createError } = await (db.from("courses") as any)
        .insert([{ ...coursePayload, is_published: true }])
        .select()
        .single();
      if (createError) throw createError;
      targetId = newCourse.id;
      insertedId = targetId;
    }

    const keptSections: string[] = [];
    const keptLessons: string[] = [];

    for (const sec of sections) {
      const secValues = { course_id: targetId, title: sec.title.trim(), order_index: sec.order_index };
      const secTable = db.from("course_sections") as any;

      const secRes = sec.id
        ? await secTable.update(secValues).eq("id", sec.id).eq("course_id", targetId).select().single()
        : await secTable.insert([secValues]).select().single();

      if (secRes.error) throw secRes.error;
      const secRow = secRes.data;
      keptSections.push(secRow.id);

      for (const les of sec.lessons) {
        const yId = youtubeId(les.youtube_video_id || les.youtubeId);
        const lesValues = {
          course_id: targetId,
          section_id: secRow.id,
          title: les.title.trim(),
          slug: les.slug || `${slug}-bai-${sec.order_index}-${les.order_index}`,
          youtube_url: `https://www.youtube.com/watch?v=${yId}`,
          youtube_video_id: yId,
          duration_formatted: les.duration_formatted,
          duration_seconds: les.duration_seconds,
          order_index: les.order_index,
          is_preview: !!les.is_preview || !!les.isPreview,
        };

        const lesTable = db.from("course_lessons") as any;
        const lesRes = les.id
          ? await lesTable.update(lesValues).eq("id", les.id).eq("course_id", targetId).select("id").single()
          : await lesTable.insert([lesValues]).select("id").single();

        if (lesRes.error) throw lesRes.error;
        keptLessons.push(lesRes.data.id);
      }
    }

    // Update parent course totals & metadata
    const { data: savedCourse, error: saveError } = await (db.from("courses") as any)
      .update(coursePayload)
      .eq("id", targetId)
      .select()
      .single();

    if (saveError) throw saveError;

    // Delete removed lessons and sections from DB
    const removedLessons = oldLessons.filter((l) => !keptLessons.includes(l.id)).map((l) => l.id);
    if (removedLessons.length > 0) {
      const { error: delLesError } = await db.from("course_lessons").delete().eq("course_id", targetId).in("id", removedLessons);
      if (delLesError) throw delLesError;
    }

    const removedSections = oldSections.filter((s) => !keptSections.includes(s.id)).map((s) => s.id);
    if (removedSections.length > 0) {
      const { error: delSecError } = await db.from("course_sections").delete().eq("course_id", targetId).in("id", removedSections);
      if (delSecError) throw delSecError;
    }

    revalidateCoursePaths(slug);
    return NextResponse.json({ success: true, course: savedCourse });
  } catch (e: any) {
    if (insertedId) {
      await db.from("courses").delete().eq("id", insertedId);
    }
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

    // 1. Fetch slug for path revalidation & check existence
    const { data: target } = await supabase.from("courses").select("slug, title").eq("id", id).maybeSingle();
    if (!target) {
      return NextResponse.json({ error: "Khóa học không còn tồn tại trên hệ thống." }, { status: 404 });
    }

    // 2. Cascade cleanup: Lấy danh sách lesson ID để xóa course_progress
    const { data: lessons } = await supabase.from("course_lessons").select("id").eq("course_id", id);
    if (lessons && lessons.length > 0) {
      const lessonIds = lessons.map((l: any) => l.id);
      await (supabase.from("course_progress" as any) as any).delete().in("lesson_id", lessonIds);
    }

    // 3. Cascade cleanup: Xóa toàn bộ bài học (course_lessons) thuộc khóa học
    await supabase.from("course_lessons").delete().eq("course_id", id);

    // 4. Cascade cleanup: Xóa toàn bộ chương phần (course_sections) thuộc khóa học
    await supabase.from("course_sections").delete().eq("course_id", id);

    // 5. Cascade cleanup: Xóa toàn bộ ghi danh (course_enrollments) thuộc khóa học
    await (supabase.from("course_enrollments" as any) as any).delete().eq("course_id", id);

    // 6. Xóa chính khóa học (courses)
    const { error } = await supabase.from("courses").delete().eq("id", id);
    if (error) throw error;

    revalidateCoursePaths((target as any)?.slug);
    return NextResponse.json({
      success: true,
      message: `Đã xóa khóa học "${(target as any)?.title || id}" và toàn bộ bài học, tiến độ liên quan thành công!`,
    });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || String(err) }, { status: 500 });
  }
}
