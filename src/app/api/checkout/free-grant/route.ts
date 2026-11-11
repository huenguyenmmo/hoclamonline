/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    // 1. Authenticate session via Supabase server client (IDOR prevention)
    const serverClient = await createClient();
    const { data: { user }, error: authError } = await serverClient.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập tài khoản để nhận sản phẩm miễn phí." },
        { status: 401 }
      );
    }

    const verifiedUserId = user.id;

    // 2. Parse request payload (strictly ignore any client-supplied userId)
    const body = await request.json();
    const { productId, productType } = body;

    if (!productId || !productType) {
      return NextResponse.json({ error: "Thiếu thông tin sản phẩm cần nhận." }, { status: 400 });
    }

    const allowedProductTypes = ["course", "resource", "ai_tool"];
    if (!allowedProductTypes.includes(productType)) {
      return NextResponse.json({ error: "Loại sản phẩm không hợp lệ." }, { status: 400 });
    }

    const supabase: any = getAdminSupabase();

    // 3. Verify price from DB is truly 0
    let dbPrice = 1; // Default to non-zero
    let productTitle = "";

    if (productType === "course") {
      const { data } = await supabase.from("courses").select("price, title").eq("id", productId).maybeSingle();
      if (data) { dbPrice = Number(data.price || 0); productTitle = data.title; }
    } else if (productType === "resource") {
      const { data } = await supabase.from("resources").select("price, is_free, title").eq("id", productId).maybeSingle();
      if (data) { dbPrice = data.is_free ? 0 : Number(data.price || 0); productTitle = data.title; }
    } else if (productType === "ai_tool") {
      const { data } = await supabase.from("ai_tools").select("price, is_free, title").eq("id", productId).maybeSingle();
      if (data) { dbPrice = data.is_free ? 0 : Number(data.price || 0); productTitle = data.title; }
    }

    if (dbPrice > 0) {
      return NextResponse.json(
        { error: `Sản phẩm "${productTitle}" là sản phẩm trả phí (${dbPrice.toLocaleString("vi-VN")}đ). Không thể nhận miễn phí.` },
        { status: 403 }
      );
    }

    // 4. Grant entitlement atomically in DB for verified user.id
    let entitlement = null;
    const { data: firstData, error: firstError } = await supabase
      .from("user_entitlements")
      .upsert(
        {
          user_id: verifiedUserId,
          product_type: productType,
          product_id: productId,
          grant_reason: "Free product claim",
          created_at: new Date().toISOString(),
        },
        { onConflict: "user_id, product_type, product_id" }
      )
      .select()
      .single();

    if (firstError) {
      // Fallback: If grant_reason is missing from DB schema, retry without it
      const { data: retryData, error: retryError } = await supabase
        .from("user_entitlements")
        .upsert(
          {
            user_id: verifiedUserId,
            product_type: productType,
            product_id: productId,
            created_at: new Date().toISOString(),
          },
          { onConflict: "user_id, product_type, product_id" }
        )
        .select()
        .single();

      if (retryError) throw retryError;
      entitlement = retryData;
    } else {
      entitlement = firstData;
    }

    // 5. Clear from cart if present for verified user.id
    await supabase.from("cart_items").delete().eq("user_id", verifiedUserId).eq("product_id", productId);

    return NextResponse.json({
      success: true,
      message: `Đã kích hoạt quyền truy cập miễn phí cho "${productTitle}".`,
      entitlement,
    });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Không thể nhận sản phẩm miễn phí." }, { status: 500 });
  }
}
