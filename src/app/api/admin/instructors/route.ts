/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Database } from "@/types/database.types";
import { REQUIRED_MESSAGE, validImageUrl } from "@/lib/course-fields";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";

function getAdminSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const serviceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "";

  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function revalidateInstructorPaths() {
  try {
    revalidatePath("/");
    revalidatePath("/khoa-hoc");
    revalidatePath("/admin/giang-vien");
    revalidatePath("/admin/khoa-hoc");
  } catch {
    // Ignore cache errors in static build
  }
}

export async function GET() {
  try {
    const { data, error } = await getAdminSupabase()
      .from("instructors")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Không tải được giảng viên." }, { status: 500 });
  }
}

async function save(request: Request, updating: boolean) {
  try {
    const body = await request.json();

    if (!body.full_name?.trim() || (updating && !body.id)) {
      return NextResponse.json({ error: REQUIRED_MESSAGE }, { status: 400 });
    }

    const studentCount = body.student_count != null ? Number(body.student_count) : 0;
    const rating = body.rating != null ? Number(body.rating) : 5.0;

    if (
      !Number.isFinite(studentCount) ||
      studentCount < 0 ||
      !Number.isFinite(rating) ||
      rating < 0 ||
      rating > 5 ||
      !validImageUrl(body.avatar_url || "")
    ) {
      return NextResponse.json({ error: "Vui lòng kiểm tra số học viên (>=0), đánh giá (0–5) và đường dẫn ảnh." }, { status: 400 });
    }

    const payload = {
      full_name: body.full_name.trim(),
      title: body.title?.trim() || null,
      bio: body.bio?.trim() || null,
      student_count: Math.round(studentCount),
      rating: Number(rating.toFixed(1)),
      avatar_url: body.avatar_url?.trim() || null,
    };

    const table = getAdminSupabase().from("instructors") as any;
    const query = updating ? table.update(payload).eq("id", body.id) : table.insert([payload]);
    const { data, error } = await query.select().single();

    if (error) throw error;

    revalidateInstructorPaths();
    return NextResponse.json({ success: true, data });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Không lưu được giảng viên." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;
  return save(request, false);
}

export async function PATCH(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;
  return save(request, true);
}

export async function DELETE(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Thiếu mã giảng viên." }, { status: 400 });

    const db = getAdminSupabase();

    // Check if instructor is assigned to any courses
    const { count, error: checkError } = await db
      .from("courses")
      .select("id", { count: "exact", head: true })
      .eq("instructor_id", id);

    if (checkError) throw checkError;

    if (count && count > 0) {
      return NextResponse.json(
        { error: "Giảng viên đang phụ trách khóa học. Vui lòng đổi giảng viên của các khóa học trước khi xóa." },
        { status: 409 }
      );
    }

    const { data, error } = await db.from("instructors").delete().eq("id", id).select("id");
    if (error) throw error;

    if (!data?.length) {
      return NextResponse.json({ error: "Giảng viên không còn tồn tại." }, { status: 404 });
    }

    revalidateInstructorPaths();
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Không xóa được giảng viên." }, { status: 500 });
  }
}
