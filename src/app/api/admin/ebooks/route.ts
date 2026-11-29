/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";

function revalidateEbookPaths(slug?: string) {
  try {
    revalidatePath("/");
    revalidatePath("/kho-tai-lieu");
    revalidatePath("/admin");
    if (slug) {
      revalidatePath(`/kho-tai-lieu/${slug}`);
    }
  } catch {
    // Ignore cache errors in build
  }
}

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

async function saveEbookPriceMap(supabase: any, keyId: string, price: number, originalPrice: number) {
  try {
    const pricesMap = await getEbookPricesMap(supabase);
    pricesMap[keyId] = { price, originalPrice };
    await (supabase.from("site_settings" as any) as any).upsert(
      {
        key: "ebook_prices",
        value: pricesMap,
        description: "Bảng lưu giá bán lẻ và giá gốc của các Ebook",
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );
  } catch (err) {
    console.warn("Lỗi lưu ebook_prices:", err);
  }
}

export async function GET() {
  try {
    const supabase = getAdminSupabase();
    const [{ data, error }, pricesMap] = await Promise.all([
      (supabase.from("ebooks" as any) as any)
        .select("*")
        .order("created_at", { ascending: false }),
      getEbookPricesMap(supabase),
    ]);

    if (error) throw error;

    const formattedEbooks = (data || []).map((e: any, idx: number) => {
      const custom = pricesMap[e.slug] || (e.id ? pricesMap[e.id] : undefined);
      const price =
        custom?.price !== undefined && custom?.price !== null
          ? Number(custom.price)
          : e.is_published
          ? 149000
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
        is_published: e.is_published !== false,
        price,
        originalPrice,
        created_at: e.created_at,
        updated_at: e.updated_at,
      };
    });

    return NextResponse.json({ success: true, ebooks: formattedEbooks, data: formattedEbooks });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Không tải được danh sách Ebook." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;
  return saveEbook(request, false);
}

export async function PATCH(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;
  return saveEbook(request, true);
}

async function saveEbook(request: Request, updating: boolean) {
  try {
    const item = await request.json();
    const db = getAdminSupabase();

    const title = item.title?.trim();
    const slug = (item.slug || item.id || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (!title) {
      return NextResponse.json({ error: "Vui lòng nhập tiêu đề Ebook." }, { status: 400 });
    }

    const payload: any = {
      title,
      slug: slug || `ebook-${Date.now()}`,
      author: item.author?.trim() || "Huệ Nguyễn",
      description: item.description?.trim() || "",
      cover_url: item.thumbnail || item.cover_url || "/images/skill-char-video.jpg",
      download_url: item.pdfUrl || item.download_url || "https://drive.google.com",
      file_size: item.file_size || "15 MB",
      page_count: Number(item.pages || item.page_count || 100),
      category: item.category?.trim() || "Ebook AI",
      is_published: item.is_published !== false,
      updated_at: new Date().toISOString(),
    };

    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    let targetId = item.db_id || item.id;
    let existing: any = null;

    if (targetId && UUID_REGEX.test(targetId)) {
      const { data } = await (db.from("ebooks" as any) as any).select("id").eq("id", targetId).maybeSingle();
      existing = data;
    }
    if (!existing && payload.slug) {
      const { data } = await (db.from("ebooks" as any) as any).select("id").eq("slug", payload.slug).maybeSingle();
      existing = data;
    }
    if (!existing && targetId) {
      const { data } = await (db.from("ebooks" as any) as any).select("id").eq("slug", targetId).maybeSingle();
      existing = data;
    }

    let saved: any = null;
    if (existing) {
      const { data: updated, error: updErr } = await (db.from("ebooks" as any) as any)
        .update(payload)
        .eq("id", existing.id)
        .select()
        .single();
      if (updErr) throw updErr;
      saved = updated;
    } else {
      const { data: inserted, error: insErr } = await (db.from("ebooks" as any) as any)
        .insert([payload])
        .select()
        .single();
      if (insErr) throw insErr;
      saved = inserted;
    }

    revalidateEbookPaths(saved.slug);

    // Lưu giá bán lẻ & giá gốc vào site_settings (hỗ trợ cả 0đ)
    const newPrice = item.price !== undefined && item.price !== null ? Number(item.price) : 0;
    const newOrigPrice = item.originalPrice !== undefined && item.originalPrice !== null ? Number(item.originalPrice) : 299000;

    await saveEbookPriceMap(db, saved.slug, newPrice, newOrigPrice);
    if (saved.id && saved.id !== saved.slug) {
      await saveEbookPriceMap(db, saved.id, newPrice, newOrigPrice);
    }

    return NextResponse.json({
      success: true,
      ebook: {
        id: saved.slug || saved.id,
        db_id: saved.id,
        slug: saved.slug,
        title: saved.title,
        author: saved.author,
        category: saved.category,
        pages: saved.page_count,
        thumbnail: saved.cover_url,
        pdfUrl: saved.download_url,
        description: saved.description,
        is_published: saved.is_published,
        price: newPrice,
        originalPrice: newOrigPrice,
        created_at: saved.created_at,
        updated_at: saved.updated_at,
      },
    });
  } catch (err: unknown) {
    const e = err as any;
    const msg = e?.code === "23505" ? "Slug Ebook đã tồn tại." : e?.message || "Không lưu được Ebook.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Thiếu id Ebook." }, { status: 400 });

    const supabase = getAdminSupabase();
    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    let target: any = null;
    if (UUID_REGEX.test(id)) {
      const { data } = await (supabase.from("ebooks" as any) as any).select("id, slug, title").eq("id", id).maybeSingle();
      target = data;
    }
    if (!target) {
      const { data } = await (supabase.from("ebooks" as any) as any).select("id, slug, title").eq("slug", id).maybeSingle();
      target = data;
    }

    if (!target) {
      return NextResponse.json({ error: "Ebook không còn tồn tại trên hệ thống." }, { status: 404 });
    }

    const { error } = await (supabase.from("ebooks" as any) as any).delete().eq("id", (target as any).id);
    if (error) throw error;

    revalidateEbookPaths((target as any).slug);
    return NextResponse.json({
      success: true,
      message: `Đã xóa Ebook "${(target as any).title || id}" thành công!`,
    });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || String(err) }, { status: 500 });
  }
}
