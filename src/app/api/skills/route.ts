/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";

export const dynamic = "force-dynamic";

function parseMarkdownFrontmatter(markdown: string | null) {
  if (!markdown) return {};
  const meta: Record<string, any> = {};
  const match = markdown.match(/^---\s*([\s\S]*?)\s*---/);
  if (match) {
    const lines = match[1].split("\n");
    for (const line of lines) {
      const idx = line.indexOf(":");
      if (idx > -1) {
        const key = line.substring(0, idx).trim();
        let val: any = line.substring(idx + 1).trim();
        if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
        if (!isNaN(Number(val)) && val !== "") val = Number(val);
        meta[key] = val;
      }
    }
  }
  return meta;
}

export async function GET() {
  try {
    const supabase = getAdminSupabase();
    const { data, error } = await (supabase.from("ai_skills" as any) as any)
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return NextResponse.json({ error: "Không tải được danh sách SKILL." }, { status: 500 });
    }

    const skills = data.map((s: any) => {
      const fm = parseMarkdownFrontmatter(s.guide_markdown);
      const price = typeof fm.price === "number" ? fm.price : s.code?.includes("pack") || s.code?.includes("funnel") || s.code?.includes("agent") || s.code?.includes("cinematic") || s.code?.includes("video") || s.badge?.includes("PRO") ? 135000 : 0;
      const originalPrice = typeof fm.original_price === "number" ? fm.original_price : 299000;
      const num = s.sort_order ? s.sort_order.toString().padStart(2, "0") : (fm.num || "01");

      return {
        id: s.code || s.id,
        db_id: s.id,
        num,
        title: s.name,
        posterHeadline: s.short_description || fm.poster_headline || s.name.toUpperCase(),
        shortLabel: fm.short_label || (s.category === "Thiết kế & Ảnh" ? "Thương hiệu & Poster" : s.category === "Video & Kịch bản" ? "Kịch bản chuyển đổi" : "Chốt đơn tự động"),
        category: s.category || "Thiết kế & Ảnh",
        hall: s.category || "Thiết kế & Ảnh",
        badge: s.badge || (price === 0 ? "MIỄN PHÍ" : "PRO"),
        engineBadge: fm.engine_badge || (price === 0 ? "Dán vào AI" : "SKILL.md Pro"),
        price,
        originalPrice,
        usageMetric: fm.usage_metric || `${s.rating || 4.9} ★ • ${s.downloads || 2500} lượt dùng`,
        thumbnail: (s.preview_video_url && !s.preview_video_url.includes('youtu') && !s.preview_video_url.endsWith('.mp4')) ? s.preview_video_url : (fm.thumbnail || "/images/skill-char-main.jpg"),
        videoUrl: fm.video_url || (s.preview_video_url && (s.preview_video_url.includes('youtu') || s.preview_video_url.endsWith('.mp4')) ? s.preview_video_url : ""),
        videoRatio: fm.video_ratio || "vertical",
        toolId: fm.tool_id || "remove-bg",
        summary: s.description || "",
        outputs: [
          "Quy trình thực thi chuẩn hóa",
          "Tự động hóa theo tiêu chuẩn 2026",
          "Sẵn sàng ứng dụng ngay"
        ],
        markdownContent: s.guide_markdown || "",
        promptContent: s.guide_markdown || "",
      };
    });

    return NextResponse.json({ skills });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || String(err) }, { status: 500 });
  }
}
