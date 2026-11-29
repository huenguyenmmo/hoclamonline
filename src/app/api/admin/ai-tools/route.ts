/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";

function revalidateAIToolPaths() {
  try {
    revalidatePath("/");
    revalidatePath("/cong-cu-ai");
    revalidatePath("/admin");
  } catch {
    // Ignore cache errors
  }
}

function getGroupLabel(category?: string): string {
  switch (category) {
    case "sales-video":
      return "Công cụ tạo video bán hàng";
    case "edu-video":
      return "Công cụ tạo video giáo dục";
    case "brand-video":
      return "Công cụ tạo video nhân hiệu";
    case "free":
    default:
      return "Công cụ miễn phí";
  }
}

function getCategoryFromGroup(group?: string): string {
  if (!group) return "free";
  const g = group.toLowerCase();
  if (g.includes("bán hàng") || g.includes("sales")) return "sales-video";
  if (g.includes("giáo dục") || g.includes("edu")) return "edu-video";
  if (g.includes("nhân hiệu") || g.includes("brand")) return "brand-video";
  return "free";
}

export async function GET() {
  try {
    const supabase = getAdminSupabase();
    const { data, error } = await supabase
      .from("ai_tools")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      console.warn("Lỗi fetch ai_tools từ Supabase:", error);
      return NextResponse.json({ error: "Không tải được danh sách công cụ AI." }, { status: 500 });
    }

    const formattedTools = (data || []).map((t: any, index: number) => {
      const category = t.tool_type || "free";
      const group = getGroupLabel(category);
      const isFree = Number(t.price || 0) === 0;

      const isVideo = Boolean(t.url_path && (t.url_path.includes("youtu") || t.url_path.endsWith(".mp4") || t.url_path.endsWith(".webm")));

      return {
        id: t.slug || t.id,
        db_id: t.id,
        slug: t.slug,
        num: (index + 1).toString().padStart(2, "0"),
        title: t.title,
        group,
        category,
        categoryLabel: group,
        price: Number(t.price || 0),
        discountText: t.badge || (isFree ? "Miễn phí 100%" : "Ưu đãi"),
        badge: t.badge || (isFree ? "MIỄN PHÍ" : "PRO"),
        toolUrl: t.url_path?.startsWith("http") ? t.url_path : `https://hoclamonline.com/tools/${t.slug}`,
        thumbnail: !isVideo ? t.url_path : "/images/slide-ai-video-creator.jpg",
        videoUrl: isVideo ? t.url_path : "",
        videoRatio: "vertical",
        beforeImage: t.slug === "remove-bg" ? "/images/sample-product-before.png" : t.url_path,
        afterImage: t.slug === "remove-bg" ? "/images/sample-product-after.png" : t.url_path,
        shortDesc: t.description || "",
        subtitle: t.description || "",
        icon_name: t.icon_name || "Sparkles",
        created_at: t.created_at,
        updated_at: t.updated_at,
      };
    });

    return NextResponse.json({ tools: formattedTools, data: formattedTools });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Không tải được danh sách công cụ AI." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;
  return saveAITool(request, false);
}

export async function PATCH(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;
  return saveAITool(request, true);
}

async function saveAITool(request: Request, updating: boolean) {
  const db = getAdminSupabase();
  try {
    const tool = await request.json();
    const title = tool.title?.trim();
    const slug = tool.slug?.trim() || tool.id?.trim();
    const group = tool.group?.trim();
    const category = tool.category || getCategoryFromGroup(group);

    if (!title || !slug) {
      return NextResponse.json({ error: "Vui lòng nhập tên công cụ và slug." }, { status: 400 });
    }

    const price = Number(tool.price || 0);
    const isFree = price === 0;

    const mediaUrl = tool.videoUrl ? tool.videoUrl : (tool.thumbnail || "/images/slide-ai-video-creator.jpg");

    const toolPayload: any = {
      slug,
      title,
      description: tool.shortDesc?.trim() || tool.description?.trim() || "",
      price,
      is_free: isFree,
      badge: tool.badge?.trim() || (isFree ? "MIỄN PHÍ" : "PRO"),
      icon_name: tool.icon_name || "Sparkles",
      url_path: mediaUrl,
      tool_type: category,
      updated_at: new Date().toISOString(),
    };

    let resultData: any = null;
    const client: any = db;

    if (updating) {
      let query = client.from("ai_tools").update(toolPayload);
      if (tool.db_id) {
        query = query.eq("id", tool.db_id);
      } else {
        query = query.eq("slug", slug);
      }
      const { data, error } = await query.select();
      if (error) {
        return NextResponse.json({ error: "Lỗi cập nhật công cụ AI: " + error.message }, { status: 500 });
      }
      resultData = data;
    } else {
      const { data: existing } = await client.from("ai_tools").select("id").eq("slug", slug).maybeSingle();
      if (existing) {
        return NextResponse.json({ error: `Slug "${slug}" đã tồn tại. Vui lòng chọn slug khác.` }, { status: 400 });
      }

      const { data, error } = await client.from("ai_tools").insert([{
        ...toolPayload,
        created_at: new Date().toISOString(),
      }]).select();

      if (error) {
        return NextResponse.json({ error: "Lỗi thêm mới công cụ AI: " + error.message }, { status: 500 });
      }
      resultData = data;
    }

    revalidateAIToolPaths();
    return NextResponse.json({ success: true, data: resultData });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Lỗi xử lý lưu công cụ AI." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  const { searchParams } = new URL(request.url);
  const idOrSlug = searchParams.get("id");

  if (!idOrSlug) {
    return NextResponse.json({ error: "Thiếu ID hoặc slug của công cụ để xóa." }, { status: 400 });
  }

  const db = getAdminSupabase();
  try {
    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    let query = db.from("ai_tools").delete();

    if (UUID_REGEX.test(idOrSlug)) {
      query = query.eq("id", idOrSlug);
    } else {
      query = query.eq("slug", idOrSlug);
    }

    const { error } = await query;
    if (error) {
      return NextResponse.json({ error: "Lỗi xóa công cụ AI: " + error.message }, { status: 500 });
    }

    revalidateAIToolPaths();
    return NextResponse.json({ success: true, message: "Đã xóa công cụ thành công." });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Lỗi khi xóa công cụ." }, { status: 500 });
  }
}
