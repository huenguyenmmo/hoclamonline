/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";

export const dynamic = "force-dynamic";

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

function getToolVisualType(slug?: string): string {
  switch (slug) {
    case "remove-bg":
      return "perfume-cutout";
    case "color-palette":
      return "palette-deck";
    case "sfx-ai":
    case "sfx-studio-pro":
      return "sfx-pads";
    case "qr-code":
    case "vietqr-art":
      return "qr-logo";
    case "font-pairing":
      return "font-summer";
    case "upscale-img":
      return "upscale-compare";
    default:
      if (slug?.includes("sfx")) return "sfx-pads";
      if (slug?.includes("qr")) return "qr-logo";
      if (slug?.includes("font")) return "font-summer";
      if (slug?.includes("upscale") || slug?.includes("resolution")) return "upscale-compare";
      if (slug?.includes("cutout") || slug?.includes("remove-bg")) return "perfume-cutout";
      if (slug?.includes("color") || slug?.includes("palette")) return "palette-deck";
      return "script-ai";
  }
}

export async function GET() {
  try {
    const supabase = getAdminSupabase();
    const { data, error } = await supabase
      .from("ai_tools")
      .select("*")
      .order("created_at", { ascending: true });

    if (error || !data || data.length === 0) {
      return NextResponse.json({ error: "Không tải được danh sách công cụ." }, { status: 500 });
    }

    const tools = data.map((t: any, index: number) => {
      const category = t.tool_type || "free";
      const categoryLabel = getGroupLabel(category);
      const isFree = Number(t.price || 0) === 0;

      const isVideo = Boolean(t.url_path && (t.url_path.includes("youtu") || t.url_path.endsWith(".mp4") || t.url_path.endsWith(".webm")));

      return {
        id: t.slug || t.id,
        db_id: t.id,
        slug: t.slug,
        num: (index + 1).toString().padStart(2, "0"),
        title: t.title,
        subtitle: t.description || "",
        posterHeadline: t.title.toUpperCase(),
        shortLabel: t.badge || categoryLabel,
        category,
        categoryLabel,
        group: categoryLabel,
        price: Number(t.price || 0),
        originalPrice: Number(t.price || 0) > 0 ? Number(t.price) + 100000 : 0,
        badge: t.badge || (isFree ? "MIỄN PHÍ" : "PRO"),
        discountText: t.badge || (isFree ? "Miễn phí 100%" : "Ưu đãi"),
        toolUrl: t.url_path?.startsWith("http") ? t.url_path : `https://hoclamonline.com/tools/${t.slug}`,
        thumbnail: !isVideo ? t.url_path : "/images/slide-ai-video-creator.jpg",
        videoUrl: isVideo ? t.url_path : "",
        videoRatio: "vertical",
        beforeImage: t.slug === "remove-bg" ? "/images/sample-product-before.png" : t.url_path,
        afterImage: t.slug === "remove-bg" ? "/images/sample-product-after.png" : t.url_path,
        summary: t.description || "",
        shortDesc: t.description || "",
        bgClass: category === "free" ? "bg-[#f4f1fb]" : category === "sales-video" ? "bg-[#fff6f0]" : category === "edu-video" ? "bg-[#f0f9ff]" : "bg-[#fdf2f8]",
        visualType: getToolVisualType(t.slug),
        features: [
          "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
          "Tự động hóa tối ưu cho người làm nội dung",
          "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
        ]
      };
    });

    return NextResponse.json({ tools, data: tools });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || String(err) }, { status: 500 });
  }
}
