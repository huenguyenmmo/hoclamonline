/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";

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
    const { data, error } = await (supabase.from("blog_posts" as any) as any)
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const formattedPosts = (data || []).map((p: any) => {
      let cover = p.cover_image || "/images/blog-video-automation.jpg";
      if (cover.includes("tool-script-hook-3s.jpg")) cover = "/images/agent-2-copywriter.jpg";
      if (cover.includes("tool-karaoke-sub-glow.jpg")) cover = "/images/slide-ai-video-creator.jpg";

      return {
        id: p.slug || p.id,
        db_id: p.id,
        slug: p.slug,
        title: p.title,
        summary: p.summary || "",
        excerpt: p.summary || "",
        content: p.content || "",
        image: cover,
        thumbnail: cover,
        cover_image: cover,
        category: p.category || "Bản tin AI",
        tags: Array.isArray(p.tags) ? p.tags.join(", ") : (p.tags || "#AI, #Video"),
        author: p.author_name || "Huệ Nguyễn AI",
        author_avatar: p.author_avatar || "/images/hue-nguyen-portrait.jpg",
        date: p.published_at ? new Date(p.published_at).toLocaleDateString("vi-VN") : "14/11/2026",
        is_published: p.is_published !== false,
        seoKeyword: p.tags?.[0] || "AI Video",
        created_at: p.created_at,
        updated_at: p.updated_at,
      };
    });

    return NextResponse.json({ success: true, posts: formattedPosts, data: formattedPosts });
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

    const title = post.title?.trim();
    const slug = (post.slug || post.id || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (!title || !post.content?.trim()) {
      return NextResponse.json({ error: "Vui lòng nhập tiêu đề và nội dung bài viết." }, { status: 400 });
    }

    const tagsArray = typeof post.tags === "string"
      ? post.tags.split(",").map((t: string) => t.trim()).filter(Boolean)
      : Array.isArray(post.tags) ? post.tags : ["#AI", "#Video"];

    const payload: any = {
      title,
      slug: slug || `bai-viet-${Date.now()}`,
      summary: post.summary?.trim() || post.excerpt?.trim() || "",
      content: post.content,
      cover_image: post.thumbnail || post.cover_image || "/images/blog-video-automation.jpg",
      category: post.category || "Bản tin AI",
      tags: tagsArray,
      author_name: post.author || post.author_name || "Huệ Nguyễn",
      author_avatar: post.author_avatar || "/images/hue-nguyen-portrait.jpg",
      is_published: post.is_published !== false,
      published_at: post.published_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    let targetId = post.db_id || post.id;
    let existing: any = null;

    if (targetId && UUID_REGEX.test(targetId)) {
      const { data } = await (db.from("blog_posts" as any) as any).select("id").eq("id", targetId).maybeSingle();
      existing = data;
    }
    if (!existing && payload.slug) {
      const { data } = await (db.from("blog_posts" as any) as any).select("id").eq("slug", payload.slug).maybeSingle();
      existing = data;
    }
    if (!existing && targetId) {
      const { data } = await (db.from("blog_posts" as any) as any).select("id").eq("slug", targetId).maybeSingle();
      existing = data;
    }

    let saved: any = null;
    if (existing) {
      const { data: updated, error: updErr } = await (db.from("blog_posts" as any) as any)
        .update(payload)
        .eq("id", existing.id)
        .select()
        .single();
      if (updErr) throw updErr;
      saved = updated;
    } else {
      const { data: inserted, error: insErr } = await (db.from("blog_posts" as any) as any)
        .insert([payload])
        .select()
        .single();
      if (insErr) throw insErr;
      saved = inserted;
    }

    revalidatePostPaths(saved.slug);

    return NextResponse.json({
      success: true,
      post: {
        id: saved.slug || saved.id,
        db_id: saved.id,
        slug: saved.slug,
        title: saved.title,
        summary: saved.summary,
        excerpt: saved.summary,
        content: saved.content,
        image: saved.cover_image,
        thumbnail: saved.cover_image,
        cover_image: saved.cover_image,
        category: saved.category,
        tags: Array.isArray(saved.tags) ? saved.tags.join(", ") : saved.tags,
        author: saved.author_name,
        date: saved.published_at ? new Date(saved.published_at).toLocaleDateString("vi-VN") : "14/11/2026",
        is_published: saved.is_published,
        created_at: saved.created_at,
        updated_at: saved.updated_at,
      },
    });
  } catch (err: unknown) {
    const e = err as any;
    const msg = e?.code === "23505" ? "Slug bài viết đã tồn tại." : e?.message || "Không lưu được bài viết.";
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
    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    let target: any = null;
    if (UUID_REGEX.test(id)) {
      const { data } = await (supabase.from("blog_posts" as any) as any).select("id, slug, title").eq("id", id).maybeSingle();
      target = data;
    }
    if (!target) {
      const { data } = await (supabase.from("blog_posts" as any) as any).select("id, slug, title").eq("slug", id).maybeSingle();
      target = data;
    }

    if (!target) {
      return NextResponse.json({ error: "Bài viết không còn tồn tại trên hệ thống." }, { status: 404 });
    }

    const { error } = await (supabase.from("blog_posts" as any) as any).delete().eq("id", (target as any).id);
    if (error) throw error;

    revalidatePostPaths((target as any).slug);
    return NextResponse.json({
      success: true,
      message: `Đã xóa bài viết "${(target as any).title || id}" thành công!`,
    });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || String(err) }, { status: 500 });
  }
}
