/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Database } from "@/types/database.types";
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

function revalidatePostPaths(slug?: string) {
  try {
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath("/admin/blog");
    if (slug) {
      revalidatePath(`/blog/${slug}`);
    }
  } catch {
    // Ignore cache errors in build
  }
}

export async function GET() {
  try {
    const supabase = getAdminSupabase();
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Không tải được danh sách bài viết." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;
  return savePost(request, false);
}

export async function PATCH(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;
  return savePost(request, true);
}

async function savePost(request: Request, updating: boolean) {
  try {
    const post = await request.json();
    const db = getAdminSupabase();

    if (!post.title?.trim() || !post.slug?.trim() || !post.content?.trim()) {
      return NextResponse.json({ error: "Vui lòng nhập tiêu đề, slug và nội dung bài viết." }, { status: 400 });
    }

    const slug = post.slug.trim();

    // Slug uniqueness check
    if (!updating) {
      const { data: existing } = await db.from("posts").select("id").eq("slug", slug).maybeSingle();
      if (existing) {
        return NextResponse.json({ error: "Slug bài viết đã tồn tại. Vui lòng chọn slug khác." }, { status: 400 });
      }
    } else {
      if (!post.id) {
        return NextResponse.json({ error: "Thiếu ID bài viết cần cập nhật." }, { status: 400 });
      }
      const { data: existing } = await db.from("posts").select("id").eq("slug", slug).neq("id", post.id).maybeSingle();
      if (existing) {
        return NextResponse.json({ error: "Slug bài viết đã tồn tại. Vui lòng chọn slug khác." }, { status: 400 });
      }
    }

    const payload = {
      title: post.title.trim(),
      slug,
      summary: post.summary?.trim() || "",
      content: post.content,
      thumbnail_url: post.thumbnail_url || null,
      category: post.category || "tin-tuc-giao-duc",
      is_published: post.is_published !== false,
      updated_at: new Date().toISOString(),
    };

    const table = db.from("posts") as any;
    const query = updating ? table.update(payload).eq("id", post.id) : table.insert([payload]);
    const { data, error } = await query.select().single();

    if (error) throw error;

    revalidatePostPaths(slug);
    return NextResponse.json({ success: true, data });
  } catch (err: unknown) {
    const e = err as any;
    const msg = e?.code === "23505" ? "Slug bài viết đã tồn tại. Vui lòng chọn slug khác." : e?.message || "Không lưu được bài viết.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Thiếu id bài viết." }, { status: 400 });

    const supabase = getAdminSupabase();
    const { data: target } = await supabase.from("posts").select("slug").eq("id", id).maybeSingle();

    const { error } = await supabase.from("posts").delete().eq("id", id);
    if (error) throw error;

    revalidatePostPaths((target as any)?.slug);
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || String(err) }, { status: 500 });
  }
}
