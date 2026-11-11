/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Database } from "@/types/database.types";
import { verifyAdminAuth } from "@/lib/admin-auth";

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

// GET: List all coupons
export async function GET() {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const supabase: any = getAdminSupabase();
    const { data: coupons, error } = await supabase
      .from("coupons")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json({ coupons: coupons || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Lỗi tải danh sách mã ưu đãi." }, { status: 500 });
  }
}

// POST: Create new coupon
export async function POST(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const payload = await request.json();
    const {
      code,
      name,
      discount_type,
      discount_percent,
      scope_type,
      applicable_course_ids,
      start_date,
      end_date,
      max_uses,
      max_uses_per_user,
      is_active,
    } = payload;

    if (!code || !code.trim()) {
      return NextResponse.json({ error: "Mã ưu đãi là bắt buộc." }, { status: 400 });
    }

    const cleanCode = code.trim().toUpperCase();
    const pct = Number(discount_percent || 0);

    if (discount_type === "percentage" && (pct <= 0 || pct > 100)) {
      return NextResponse.json({ error: "Phần trăm giảm phải lớn hơn 0 và nhỏ hơn hoặc bằng 100%." }, { status: 400 });
    }

    const supabase: any = getAdminSupabase();

    const { data: newCoupon, error } = await supabase
      .from("coupons")
      .insert([
        {
          code: cleanCode,
          name: name?.trim() || null,
          discount_type: discount_type || "percentage",
          discount_percent: discount_type === "free" ? 100 : pct,
          scope_type: scope_type || "all",
          applicable_course_ids: Array.isArray(applicable_course_ids) ? applicable_course_ids : [],
          start_date: start_date ? new Date(start_date).toISOString() : null,
          end_date: end_date ? new Date(end_date).toISOString() : null,
          max_uses: max_uses ? Number(max_uses) : null,
          max_uses_per_user: max_uses_per_user ? Number(max_uses_per_user) : 1,
          is_active: is_active ?? true,
          used_count: 0,
        },
      ])
      .select()
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json({ error: `Mã ưu đãi "${cleanCode}" đã tồn tại trên hệ thống.` }, { status: 409 });
      }
      throw error;
    }

    return NextResponse.json({ success: true, coupon: newCoupon });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Lỗi tạo mới mã ưu đãi." }, { status: 500 });
  }
}

// PUT: Update existing coupon
export async function PUT(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const payload = await request.json();
    const { id, ...updateFields } = payload;

    if (!id) {
      return NextResponse.json({ error: "Thiếu ID mã ưu đãi cần cập nhật." }, { status: 400 });
    }

    if (updateFields.code) {
      updateFields.code = updateFields.code.trim().toUpperCase();
    }
    if (updateFields.discount_type === "free") {
      updateFields.discount_percent = 100;
    }

    const supabase: any = getAdminSupabase();
    const { data: updatedCoupon, error } = await supabase
      .from("coupons")
      .update({
        ...updateFields,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ success: true, coupon: updatedCoupon });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Lỗi cập nhật mã ưu đãi." }, { status: 500 });
  }
}

// DELETE: Delete coupon (or deactivate if used)
export async function DELETE(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Thiếu ID mã ưu đãi cần xóa." }, { status: 400 });
    }

    const supabase: any = getAdminSupabase();

    // Check usage history first
    const { data: coupon } = await supabase.from("coupons").select("used_count, code").eq("id", id).maybeSingle();

    if (coupon && coupon.used_count > 0) {
      // Deactivate instead of deleting
      await supabase.from("coupons").update({ is_active: false }).eq("id", id);
      return NextResponse.json({
        success: true,
        deactivated: true,
        message: `Mã "${coupon.code}" đã có lịch sử sử dụng nên hệ thống đã TẮT KÍCH HOẠT thay vì xóa cứng.`,
      });
    }

    const { error } = await supabase.from("coupons").delete().eq("id", id);
    if (error) throw error;

    return NextResponse.json({ success: true, message: "Đã xóa mã ưu đãi thành công." });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Lỗi xóa mã ưu đãi." }, { status: 500 });
  }
}
