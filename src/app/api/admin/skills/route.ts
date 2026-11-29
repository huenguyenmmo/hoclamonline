/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";

function revalidateSkillPaths() {
  try {
    revalidatePath("/");
    revalidatePath("/kho-skill");
    revalidatePath("/admin");
  } catch {
    // Ignore cache errors
  }
}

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
      .order("sort_order", { ascending: true });

    if (error) {
      console.warn("Lỗi fetch ai_skills từ Supabase:", error);
      return NextResponse.json({ error: "Không tải được danh sách SKILL." }, { status: 500 });
    }

    const formattedSkills = (data || []).map((s: any) => {
      const fm = parseMarkdownFrontmatter(s.guide_markdown);
      const price = typeof fm.price === "number" ? fm.price : s.code?.includes("pack") || s.code?.includes("funnel") || s.code?.includes("agent") || s.code?.includes("cinematic") || s.code?.includes("video") || s.badge?.includes("PRO") ? 135000 : 0;
      const originalPrice = typeof fm.original_price === "number" ? fm.original_price : 299000;
      const num = s.sort_order ? s.sort_order.toString().padStart(2, "0") : (fm.num || "01");

      return {
        id: s.code || s.id,
        db_id: s.id,
        num,
        title: s.name,
        name: s.name,
        code: s.code,
        hall: s.category,
        category: s.category,
        badge: s.badge || "PRO",
        engineBadge: fm.engine_badge || (price === 0 ? "Dán vào AI" : "SKILL.md Pro"),
        price,
        originalPrice,
        usageMetric: fm.usage_metric || `${s.rating || 4.9} ★ • ${s.downloads || 2500} lượt dùng`,
        thumbnail: (s.preview_video_url && !s.preview_video_url.includes('youtu') && !s.preview_video_url.endsWith('.mp4')) ? s.preview_video_url : (fm.thumbnail || "/images/skill-char-main.jpg"),
        videoUrl: fm.video_url || (s.preview_video_url && (s.preview_video_url.includes('youtu') || s.preview_video_url.endsWith('.mp4')) ? s.preview_video_url : ""),
        videoRatio: fm.video_ratio || "vertical",
        toolId: fm.tool_id || "remove-bg",
        posterHeadline: s.short_description || fm.poster_headline || s.name.toUpperCase(),
        summary: s.description || "",
        promptContent: s.guide_markdown || "",
        markdownContent: s.guide_markdown || "",
        outputs: [
          "Quy trình thực thi chuẩn hóa",
          "Tự động hóa theo tiêu chuẩn 2026",
          "Sẵn sàng ứng dụng ngay"
        ],
        created_at: s.created_at,
        updated_at: s.updated_at,
      };
    });

    return NextResponse.json({ skills: formattedSkills });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || String(err) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;
  return saveSkill(request, false);
}

export async function PATCH(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;
  return saveSkill(request, true);
}

async function saveSkill(request: Request, updating: boolean) {
  const db = getAdminSupabase();
  try {
    const skill = await request.json();
    const title = skill.title?.trim() || skill.name?.trim();
    const code = skill.code?.trim() || skill.id?.trim();
    const hall = skill.hall?.trim() || skill.category?.trim() || "Thiết kế & Ảnh";

    if (!title || !code) {
      return NextResponse.json({ error: "Vui lòng nhập tên và mã code của SKILL." }, { status: 400 });
    }

    const num = skill.num ? parseInt(skill.num, 10) : 1;
    const price = Number(skill.price || 0);
    const originalPrice = Number(skill.originalPrice || 299000);
    const posterHeadline = skill.posterHeadline?.trim() || skill.short_description?.trim() || title.toUpperCase();
    const summary = skill.summary?.trim() || skill.description?.trim() || "";
    const thumbnail = skill.thumbnail || "/images/skill-char-main.jpg";
    const videoUrl = skill.videoUrl || "";
    const videoRatio = skill.videoRatio || "vertical";

    const promptBody = skill.promptContent || skill.markdownContent || `# SKILL: ${title}\n\n## Hướng dẫn thực thi\n1. Áp dụng chuẩn quy trình.`;
    const cleanPrompt = promptBody.replace(/^---\s*[\s\S]*?\s*---\s*/, "");
    const fullMarkdown = `---
name: ${code}
num: "${skill.num || String(num).padStart(2, "0")}"
price: ${price}
original_price: ${originalPrice}
poster_headline: "${posterHeadline}"
short_label: "${skill.shortLabel || hall}"
tool_id: "${skill.toolId || "remove-bg"}"
engine_badge: "${price === 0 ? "Dán vào AI" : "SKILL.md Pro"}"
---

${cleanPrompt}`;

    const skillPayload: any = {
      code,
      name: title,
      category: hall,
      category_id: hall.includes("Ảnh") ? "hall-image" : hall.includes("Video") ? "hall-video" : "hall-automation",
      badge: skill.badge || (price === 0 ? "MIỄN PHÍ" : "PRO"),
      description: summary,
      short_description: posterHeadline,
      preview_video_url: videoUrl ? videoUrl : thumbnail,
      guide_markdown: fullMarkdown,
      sort_order: isNaN(num) ? 1 : num,
      is_published: true,
      updated_at: new Date().toISOString(),
    };

    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    let targetId = skill.db_id || skill.id;
    let existing: any = null;

    if (targetId && UUID_REGEX.test(targetId)) {
      const { data } = await (db.from("ai_skills" as any) as any).select("id").eq("id", targetId).maybeSingle();
      existing = data;
    }
    if (!existing && code) {
      const { data } = await (db.from("ai_skills" as any) as any).select("id").eq("code", code).maybeSingle();
      existing = data;
    }
    if (!existing && targetId) {
      const { data } = await (db.from("ai_skills" as any) as any).select("id").eq("code", targetId).maybeSingle();
      existing = data;
    }

    let savedSkill: any = null;
    if (existing) {
      const { data: updated, error: updErr } = await (db.from("ai_skills" as any) as any)
        .update(skillPayload)
        .eq("id", existing.id)
        .select()
        .single();
      if (updErr) throw updErr;
      savedSkill = updated;
    } else {
      const { data: inserted, error: insErr } = await (db.from("ai_skills" as any) as any)
        .insert([skillPayload])
        .select()
        .single();
      if (insErr) throw insErr;
      savedSkill = inserted;
    }

    revalidateSkillPaths();

    return NextResponse.json({
      success: true,
      skill: {
        id: savedSkill.code || savedSkill.id,
        db_id: savedSkill.id,
        num: savedSkill.sort_order ? savedSkill.sort_order.toString().padStart(2, "0") : "01",
        title: savedSkill.name,
        hall: savedSkill.category,
        category: savedSkill.category,
        price,
        originalPrice,
        thumbnail: savedSkill.preview_video_url,
        posterHeadline: savedSkill.short_description,
        summary: savedSkill.description,
        promptContent: savedSkill.guide_markdown,
        markdownContent: savedSkill.guide_markdown,
      },
    });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Không lưu được bộ SKILL." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Thiếu id bộ SKILL." }, { status: 400 });

    const supabase = getAdminSupabase();

    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    let target: any = null;
    if (UUID_REGEX.test(id)) {
      const { data } = await (supabase.from("ai_skills" as any) as any)
        .select("id, code, name")
        .eq("id", id)
        .maybeSingle();
      target = data;
    }
    if (!target) {
      const { data } = await (supabase.from("ai_skills" as any) as any)
        .select("id, code, name")
        .eq("code", id)
        .maybeSingle();
      target = data;
    }

    if (!target) {
      return NextResponse.json({ error: "Bộ SKILL không còn tồn tại trên hệ thống." }, { status: 404 });
    }

    const { error } = await (supabase.from("ai_skills" as any) as any).delete().eq("id", (target as any).id);
    if (error) throw error;

    revalidateSkillPaths();
    return NextResponse.json({
      success: true,
      message: `Đã xóa bộ SKILL "${(target as any).name || id}" thành công!`,
    });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || String(err) }, { status: 500 });
  }
}
