/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";

function revalidateResourcePaths(slug?: string) {
  try {
    revalidatePath("/");
    revalidatePath("/hoc-lieu");
    revalidatePath("/tai-nguyen");
    revalidatePath("/admin/hoc-lieu");
    if (slug) {
      revalidatePath(`/hoc-lieu/${slug}`);
    }
  } catch {
    // Ignore cache errors in build
  }
}

export async function GET() {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const supabase = getAdminSupabase();
    const { data, error } = await supabase
      .from("resources")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Không tải được học liệu." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;
  return saveResource(request, false);
}

export async function PATCH(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;
  return saveResource(request, true);
}

async function saveResource(request: Request, updating: boolean) {
  try {
    const resource = await request.json();
    const db = getAdminSupabase();

    if (!resource.title?.trim() || !resource.slug?.trim() || !resource.subject || !resource.grade_level || !resource.file_format) {
      return NextResponse.json({ error: "Vui lòng nhập đầy đủ các trường thông tin bắt buộc (*)." }, { status: 400 });
    }

    const slug = resource.slug.trim();

    // Check slug uniqueness
    if (!updating) {
      const { data: existing } = await db.from("resources").select("id").eq("slug", slug).maybeSingle();
      if (existing) {
        return NextResponse.json({ error: "Slug học liệu đã tồn tại. Vui lòng chọn slug khác." }, { status: 400 });
      }
    } else {
      if (!resource.id) {
        return NextResponse.json({ error: "Thiếu ID học liệu cần cập nhật." }, { status: 400 });
      }
      const { data: existing } = await db.from("resources").select("id").eq("slug", slug).neq("id", resource.id).maybeSingle();
      if (existing) {
        return NextResponse.json({ error: "Slug học liệu đã tồn tại. Vui lòng chọn slug khác." }, { status: 400 });
      }
    }

    const payload = {
      title: resource.title.trim(),
      slug,
      description: resource.description?.trim() || "",
      subject: resource.subject,
      grade_level: resource.grade_level,
      category: resource.category || "hoc-lieu",
      file_format: resource.file_format,
      file_url: resource.file_url || "#",
      preview_url: resource.preview_url || null,
      thumbnail_url: resource.thumbnail_url || null,
      thumbnail_type: resource.thumbnail_type || "worksheet",
      price: Number(resource.price || 0),
      is_free: Number(resource.price || 0) === 0,
      updated_at: new Date().toISOString(),
    };

    const table = db.from("resources") as any;
    const query = updating ? table.update(payload).eq("id", resource.id) : table.insert([payload]);
    const { data, error } = await query.select().single();

    if (error) throw error;

    revalidateResourcePaths(slug);
    return NextResponse.json({ success: true, data });
  } catch (err: unknown) {
    const e = err as any;
    const msg = e?.code === "23505" ? "Slug học liệu đã tồn tại. Vui lòng chọn slug khác." : e?.message || "Không lưu được học liệu.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Thiếu id tài nguyên học liệu." }, { status: 400 });

    const supabase = getAdminSupabase();
    const { data: target } = await supabase.from("resources").select("slug").eq("id", id).maybeSingle();

    const { error } = await supabase.from("resources").delete().eq("id", id);
    if (error) throw error;

    revalidateResourcePaths((target as any)?.slug);
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || String(err) }, { status: 500 });
  }
}
