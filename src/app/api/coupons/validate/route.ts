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

export async function POST(request: Request) {
  try {
    const { code, items, userId } = await request.json();

    if (!code || typeof code !== "string" || !code.trim()) {
      return NextResponse.json({ valid: false, message: "Vui lòng nhập mã ưu đãi." }, { status: 400 });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ valid: false, message: "Đơn hàng chưa có sản phẩm." }, { status: 400 });
    }

    const cleanCode = code.trim().toUpperCase();
    const supabase: any = getAdminSupabase();

    // 1. Query coupon definition
    const { data: coupon, error: couponErr } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", cleanCode)
      .maybeSingle();

    if (couponErr || !coupon) {
      return NextResponse.json({ valid: false, message: "Mã ưu đãi không tồn tại. Vui lòng kiểm tra lại." });
    }

    if (!coupon.is_active) {
      return NextResponse.json({ valid: false, message: "Mã ưu đãi này đã bị ngưng áp dụng." });
    }

    // 2. Check date window
    const now = new Date();
    if (coupon.start_date && new Date(coupon.start_date) > now) {
      return NextResponse.json({ valid: false, message: "Mã ưu đãi chưa đến thời gian áp dụng." });
    }

    if (coupon.end_date && new Date(coupon.end_date) < now) {
      return NextResponse.json({ valid: false, message: "Mã ưu đãi đã hết hạn sử dụng." });
    }

    // 3. Check overall usage limit
    if (coupon.max_uses !== null && coupon.max_uses !== undefined && coupon.used_count >= coupon.max_uses) {
      return NextResponse.json({ valid: false, message: "Mã ưu đãi đã hết lượt sử dụng." });
    }

    // 4. Check per-user limit
    if (userId && coupon.max_uses_per_user) {
      const { count: userUsageCount } = await supabase
        .from("coupon_usages")
        .select("id", { count: "exact", head: true })
        .eq("coupon_id", coupon.id)
        .eq("user_id", userId);

      if (userUsageCount !== null && userUsageCount >= coupon.max_uses_per_user) {
        return NextResponse.json({ valid: false, message: "Thầy/Cô đã dùng hết số lượt cho phép của mã này." });
      }
    }

    // 5. Calculate verified items price and scope matching
    let subtotal = 0;
    let scopeSubtotal = 0;
    const applicableCourseIds: string[] = coupon.applicable_course_ids || [];

    for (const item of items) {
      let price = 0;
      let courseIdOrSlug = item.product_id;

      if (item.product_type === "course") {
        const { data: c } = await supabase.from("courses").select("id, slug, price").or(`id.eq.${item.product_id},slug.eq.${item.product_id}`).maybeSingle();
        if (c) {
          price = Number(c.price || 0);
          courseIdOrSlug = c.id;
        }
      } else if (item.product_type === "resource") {
        const { data: r } = await supabase.from("resources").select("id, price").eq("id", item.product_id).maybeSingle();
        if (r) price = Number(r.price || 0);
      } else if (item.product_type === "ai_tool") {
        const { data: t } = await supabase.from("ai_tools").select("id, price").eq("id", item.product_id).maybeSingle();
        if (t) price = Number(t.price || 0);
      }

      subtotal += price;

      // Scope checking
      const inScope =
        coupon.scope_type === "all" ||
        (coupon.scope_type === "specific_courses" &&
          item.product_type === "course" &&
          (applicableCourseIds.includes(item.product_id) || applicableCourseIds.includes(courseIdOrSlug)));

      if (inScope) {
        scopeSubtotal += price;
      }
    }

    if (scopeSubtotal === 0) {
      return NextResponse.json({
        valid: false,
        message: "Mã ưu đãi không áp dụng cho sản phẩm trong đơn hàng này.",
      });
    }

    // 6. Calculate Discount Amount
    let discountAmount = 0;
    if (coupon.discount_type === "free") {
      discountAmount = scopeSubtotal;
    } else if (coupon.discount_type === "fixed") {
      discountAmount = Math.min(scopeSubtotal, Number(coupon.discount_value || 0));
    } else {
      const pct = Number(coupon.discount_percent || coupon.discount_value || 0);
      discountAmount = Math.round((scopeSubtotal * pct) / 100);
    }

    discountAmount = Math.min(subtotal, Math.max(0, discountAmount));
    const finalTotal = Math.max(0, subtotal - discountAmount);

    return NextResponse.json({
      valid: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        name: coupon.name,
        discount_type: coupon.discount_type,
        discount_percent: coupon.discount_percent,
        scope_type: coupon.scope_type,
      },
      subtotal,
      discountAmount,
      finalTotal,
      message:
        coupon.discount_type === "free"
          ? "Áp dụng mã miễn phí 100% thành công!"
          : `Áp dụng mã ${coupon.code} thành công: Giảm ${coupon.discount_percent}%!`,
    });
  } catch (err: any) {
    return NextResponse.json({ valid: false, message: err?.message || "Lỗi kiểm tra mã ưu đãi." }, { status: 500 });
  }
}
