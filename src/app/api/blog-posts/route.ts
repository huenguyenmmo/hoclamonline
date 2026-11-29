/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";

export const dynamic = "force-dynamic";

function sanitizeImage(url?: string): string {
  if (!url || typeof url !== "string") return "/images/blog-video-automation.jpg";
  if (url.includes("tool-script-hook-3s.jpg")) return "/images/agent-2-copywriter.jpg";
  if (url.includes("tool-karaoke-sub-glow.jpg")) return "/images/slide-ai-video-creator.jpg";
  return url;
}

function parseTags(tags: any): string[] {
  if (Array.isArray(tags)) {
    return tags.map((t) => String(t).trim().replace(/^#/, "")).filter(Boolean);
  }
  if (typeof tags === "string") {
    return tags.split(",").map((t) => t.trim().replace(/^#/, "")).filter(Boolean);
  }
  return ["AI Agent 2026", "lamvideoai"];
}

function getSubCategory(cat: string, sub?: string): string {
  if (sub && sub.trim()) return sub.trim();
  if (cat === "Bản tin AI") return "Nghiên Cứu & Quét Xu Hướng";
  if (cat === "Kiến Thức Chia Sẻ") return "Chiến Lược Tự Động Hóa";
  return "Thực Hành Cầm Tay Chỉ Việc";
}

function getTimeAgo(dateStr?: string): string {
  if (!dateStr) return "Mới cập nhật";
  try {
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    if (diffMins < 60) return `${Math.max(5, diffMins)} phút trước`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} giờ trước`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 30) return `${diffDays} ngày trước`;
    return "Mới cập nhật";
  } catch {
    return "Mới cập nhật";
  }
}

export async function GET() {
  try {
    const supabase = getAdminSupabase();
    const { data, error } = await (supabase.from("blog_posts" as any) as any)
      .select("*")
      .eq("is_published", true)
      .order("published_at", { ascending: false });

    if (error) throw error;

    const formattedPosts = (data || []).map((p: any) => {
      const cover = sanitizeImage(p.cover_image);
      const tagsList = parseTags(p.tags);
      const paragraphs = p.content
        ? p.content
            .split(/\n\s*\n/)
            .map((s: string) => s.trim())
            .filter(Boolean)
        : [p.summary || ""];

      const wordsCount = (p.content || p.summary || "").split(/\s+/).length;
      const readMinutes = Math.max(4, Math.ceil(wordsCount / 50));

      return {
        id: p.slug || p.id,
        db_id: p.id,
        slug: p.slug,
        title: p.title,
        summary: p.summary || "",
        excerpt: p.summary || "",
        content: p.content || "",
        contentParagraphs: paragraphs.length > 0 ? paragraphs : [p.summary || ""],
        image: cover,
        thumbnail: cover,
        cover_image: cover,
        category: p.category || "Bản tin AI",
        subCategory: getSubCategory(p.category, p.sub_category),
        tags: tagsList,
        author: p.author_name || "Huệ Nguyễn AI",
        author_avatar: p.author_avatar || "/images/hue-nguyen-portrait.jpg",
        date: p.published_at ? new Date(p.published_at).toLocaleDateString("vi-VN") : "14/11/2026",
        timeAgo: getTimeAgo(p.published_at || p.created_at),
        readTime: p.read_time || `${readMinutes} phút đọc`,
        relatedCount: p.related_count || (Math.abs((p.view_count || 1000) % 15) + 6),
        views: p.view_count || 3500,
        isHot: p.is_hot ?? ((p.view_count || 0) > 3000),
        is_published: p.is_published !== false,
        created_at: p.created_at,
        updated_at: p.updated_at,
      };
    });

    return NextResponse.json({ success: true, posts: formattedPosts });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Không tải được danh sách bài viết." }, { status: 500 });
  }
}
