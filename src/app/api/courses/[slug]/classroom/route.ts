/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { createClient } from "@/lib/supabase/server";

function parseDurationToSeconds(durStr: string | number): number {
  if (typeof durStr === "number") return durStr;
  if (!durStr) return 0;
  const parts = String(durStr).split(":").map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const resolvedParams = await params;
    const { slug } = resolvedParams;

    if (!slug) {
      return NextResponse.json({ error: "Thiếu đường dẫn khóa học." }, { status: 400 });
    }

    const adminSupabase = getAdminSupabase();

    // 1. Fetch course details by slug or ID
    const isUuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(slug);
    let courseQuery = (adminSupabase.from("courses") as any).select("*, instructors(*)");
    if (isUuid) {
      courseQuery = courseQuery.eq("id", slug);
    } else {
      courseQuery = courseQuery.eq("slug", slug);
    }
    const { data: course, error: courseError } = await courseQuery.maybeSingle();

    if (courseError || !course) {
      return NextResponse.json({ error: "Không tìm thấy khóa học." }, { status: 404 });
    }

    // 2. Check Authentication & Ownership via server session cookie (IDOR prevention)
    let isOwned = false;
    let userRole = "guest";
    let verifiedUserId: string | null = null;

    try {
      const serverClient = await createClient();
      const { data: { user } } = await serverClient.auth.getUser();
      if (user?.id) {
        verifiedUserId = user.id;

        const { data: profile } = await (adminSupabase
          .from("profiles") as any)
          .select("role")
          .eq("id", user.id)
          .maybeSingle();

        if (profile?.role === "admin") {
          isOwned = true;
          userRole = "admin";
        } else {
          const { data: entitlement } = await (adminSupabase
            .from("user_entitlements") as any)
            .select("id")
            .eq("user_id", user.id)
            .eq("product_type", "course")
            .eq("product_id", course.id)
            .maybeSingle();

          if (entitlement) {
            isOwned = true;
            userRole = "member";
          }
        }
      }
    } catch {
      // In case session reading throws, gracefully fall back to guest
      verifiedUserId = null;
    }

    // 3. Fetch course sections and lessons from course_chapters and course_lessons
    const { data: rawSections } = await (adminSupabase
      .from("course_chapters") as any)
      .select("*, course_lessons(*)")
      .eq("course_id", course.id)
      .order("sort_order", { ascending: true });

    const sections = (rawSections || []).map((sec: any) => {
      const lessons = [...(sec.course_lessons || [])]
        .sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0))
        .map((les: any) => {
          const canAccessVideo = isOwned || les.is_free_preview;
          return {
            id: les.id,
            sectionId: sec.id,
            title: les.title,
            slug: `${course.slug}-bai-${sec.sort_order || 1}-${les.sort_order || 1}`,
            duration: les.duration || "00:10:00",
            durationSeconds: parseDurationToSeconds(les.duration) || 600,
            isPreview: !!les.is_free_preview,
            // Server-side video URL protection: hide YouTube ID if not accessible!
            youtubeVideoId: canAccessVideo ? les.youtube_url || "" : "",
            youtubeUrl: canAccessVideo ? (les.youtube_url ? `https://www.youtube.com/watch?v=${les.youtube_url}` : "") : "",
            attachedFileFormat: null,
            attachedFileName: null,
            attachedFileUrl: null,
          };
        });

      return {
        id: sec.id,
        title: sec.title,
        orderIndex: sec.sort_order,
        lessons,
      };
    });

    // 4. Fetch User Progress only if authenticated and verified
    let progressList: any[] = [];
    if (verifiedUserId) {
      const { data: progData } = await (adminSupabase
        .from("user_lesson_progress") as any)
        .select("*")
        .eq("user_id", verifiedUserId)
        .eq("course_id", course.id);

      if (progData) {
        progressList = progData;
      }
    }

    return NextResponse.json({
      success: true,
      isOwned,
      userRole,
      course: {
        id: course.id,
        title: course.title,
        slug: course.slug,
        description: course.description,
        fullIntro: course.full_intro,
        thumbnailUrl: course.thumbnail_url,
        instructorName: course.instructors?.full_name || "",
        instructorAvatar: course.instructors?.avatar_url || "",
        totalDuration: course.total_duration || "",
      },
      sections,
      progress: progressList,
    });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json(
      { error: e?.message || "Không thể tải dữ liệu phòng học." },
      { status: 500 }
    );
  }
}
