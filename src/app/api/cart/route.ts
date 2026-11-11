/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Database } from "@/types/database.types";

function getAdminSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const serviceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "";

  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if (!userId) return NextResponse.json({ items: [] });

    const supabase: any = getAdminSupabase();
    const { data: cartRows, error } = await supabase
      .from("cart_items")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    if (!cartRows || cartRows.length === 0) return NextResponse.json({ items: [] });

    const items: any[] = [];
    for (const row of cartRows) {
      let product: any = null;
      if (row.product_type === "course") {
        const { data } = await supabase.from("courses").select("id, title, slug, price, thumbnail_url, instructors(full_name)").eq("id", row.product_id).maybeSingle();
        product = data;
      } else if (row.product_type === "resource") {
        const { data } = await supabase.from("resources").select("id, title, slug, price, file_format").eq("id", row.product_id).maybeSingle();
        product = data;
      } else if (row.product_type === "ai_tool") {
        const { data } = await supabase.from("ai_tools").select("id, title, slug, price").eq("id", row.product_id).maybeSingle();
        product = data;
      }

      if (product) {
        items.push({
          id: product.id,
          cartItemId: row.id,
          title: product.title,
          price: Number(product.price || 0),
          type: row.product_type,
          slug: product.slug,
          format: product.file_format || undefined,
          thumbnailUrl: product.thumbnail_url || undefined,
          thumbnail_url: product.thumbnail_url || undefined,
          instructorName: product.instructors?.full_name || "Giáo Viên Công Nghệ",
        });
      }
    }

    return NextResponse.json({ items });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Không tải được giỏ hàng." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { userId, productId, productType } = await request.json();
    if (!userId || !productId || !productType) {
      return NextResponse.json({ error: "Thiếu thông tin người dùng hoặc sản phẩm." }, { status: 400 });
    }

    const supabase: any = getAdminSupabase();

    // Check if user already owns entitlement
    const { data: entitlement } = await supabase
      .from("user_entitlements")
      .select("id")
      .eq("user_id", userId)
      .eq("product_type", productType)
      .eq("product_id", productId)
      .maybeSingle();

    if (entitlement) {
      return NextResponse.json({ error: "Thầy/Cô đã sở hữu sản phẩm này. Hãy mở trang tài khoản để sử dụng." }, { status: 409 });
    }

    // Insert to cart
    const { data, error } = await supabase
      .from("cart_items")
      .insert([{ user_id: userId, product_id: productId, product_type: productType }])
      .select()
      .single();

    if (error && error.code !== "23505") throw error; // Ignore duplicate constraint

    return NextResponse.json({ success: true, item: data });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Không thêm được sản phẩm vào giỏ hàng." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const productId = searchParams.get("productId");

    if (!userId || !productId) {
      return NextResponse.json({ error: "Thiếu tham số xóa giỏ hàng." }, { status: 400 });
    }

    const supabase: any = getAdminSupabase();
    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("user_id", userId)
      .eq("product_id", productId);

    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Không xóa được mục giỏ hàng." }, { status: 500 });
  }
}
