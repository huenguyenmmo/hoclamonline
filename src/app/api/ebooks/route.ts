/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";

export const dynamic = "force-dynamic";

async function getEbookPricesMap(supabase: any): Promise<Record<string, { price: number; originalPrice: number }>> {
  try {
    const { data } = await (supabase.from("site_settings" as any) as any)
      .select("value")
      .eq("key", "ebook_prices")
      .maybeSingle();
    if (data?.value) {
      return typeof data.value === "string" ? JSON.parse(data.value) : data.value;
    }
  } catch (err) {
    console.warn("Lỗi đọc ebook_prices:", err);
  }
  return {};
}

export async function GET() {
  try {
    const supabase = getAdminSupabase();
    const [{ data, error }, pricesMap] = await Promise.all([
      (supabase.from("ebooks" as any) as any)
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false }),
      getEbookPricesMap(supabase),
    ]);

    if (error) throw error;

    const formattedEbooks = (data || []).map((e: any, idx: number) => {
      const custom = pricesMap[e.slug] || (e.id ? pricesMap[e.id] : undefined);
      const price =
        custom?.price !== undefined && custom?.price !== null
          ? Number(custom.price)
          : 0;
      const originalPrice =
        custom?.originalPrice !== undefined && custom?.originalPrice !== null
          ? Number(custom.originalPrice)
          : 299000;

      return {
        id: e.slug || e.id,
        db_id: e.id,
        slug: e.slug,
        num: (idx + 1).toString().padStart(2, "0"),
        title: e.title,
        category: e.category || "Ebook AI",
        author: e.author || "Huệ Nguyễn",
        pages: e.page_count || 100,
        file_size: e.file_size || "15 MB",
        thumbnail: e.cover_url || "/images/skill-char-video.jpg",
        cover_url: e.cover_url || "/images/skill-char-video.jpg",
        pdfUrl: e.download_url || "https://drive.google.com",
        download_url: e.download_url || "https://drive.google.com",
        description: e.description || "",
        is_published: e.is_published,
        price,
        originalPrice,
        created_at: e.created_at,
        updated_at: e.updated_at,
      };
    });

    return NextResponse.json({ success: true, ebooks: formattedEbooks });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Không tải được danh sách Ebook." }, { status: 500 });
  }
}
