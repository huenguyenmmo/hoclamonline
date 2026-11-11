/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Database } from "@/types/database.types";

function getAdminSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const serviceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "";

  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, courseId, lessonId, lastPositionSeconds, isCompleted, toggleCompleted } = body;

    if (!userId || !courseId || !lessonId) {
      return NextResponse.json({ error: "Thiếu tham số lưu tiến độ học tập." }, { status: 400 });
    }

    const supabase: any = getAdminSupabase();

    // 1. Verify User Role / Entitlement
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();

    const isAdmin = profile?.role === "admin";

    // If not admin, verify course entitlement or lesson preview status
    if (!isAdmin) {
      const { data: entitlement } = await supabase
        .from("user_entitlements")
        .select("id")
        .eq("user_id", userId)
        .eq("product_type", "course")
        .eq("product_id", courseId)
        .maybeSingle();

      if (!entitlement) {
        // Check if lesson is preview
        const { data: lesson } = await supabase
          .from("course_lessons")
          .select("is_preview")
          .eq("id", lessonId)
          .maybeSingle();

        if (!lesson?.is_preview) {
          return NextResponse.json(
            { error: "Thầy/Cô chưa sở hữu khóa học này để ghi nhận tiến độ bài giảng trả phí." },
            { status: 403 }
          );
        }
      }
    }

    // 2. Fetch existing progress record to preserve state & prevent race condition
    const { data: existingProgress } = await supabase
      .from("user_lesson_progress")
      .select("*")
      .eq("user_id", userId)
      .eq("lesson_id", lessonId)
      .maybeSingle();

    let finalIsCompleted = existingProgress?.is_completed || false;
    let finalCompletedAt = existingProgress?.completed_at || null;

    if (toggleCompleted !== undefined) {
      finalIsCompleted = Boolean(toggleCompleted);
      finalCompletedAt = finalIsCompleted ? new Date().toISOString() : null;
    } else if (isCompleted) {
      finalIsCompleted = true;
      if (!finalCompletedAt) {
        finalCompletedAt = new Date().toISOString();
      }
    }

    const positionSec = typeof lastPositionSeconds === "number" && lastPositionSeconds >= 0
      ? Math.floor(lastPositionSeconds)
      : existingProgress?.last_position_seconds || 0;

    const payload = {
      user_id: userId,
      course_id: courseId,
      lesson_id: lessonId,
      last_position_seconds: positionSec,
      is_completed: finalIsCompleted,
      completed_at: finalCompletedAt,
      last_accessed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // 3. Upsert progress into user_lesson_progress table
    const { data: savedProgress, error: upsertError } = await supabase
      .from("user_lesson_progress")
      .upsert(payload, { onConflict: "user_id,lesson_id" })
      .select()
      .single();

    if (upsertError) {
      throw upsertError;
    }

    return NextResponse.json({ success: true, progress: savedProgress });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json(
      { error: e?.message || "Không lưu được tiến độ bài học." },
      { status: 500 }
    );
  }
}
