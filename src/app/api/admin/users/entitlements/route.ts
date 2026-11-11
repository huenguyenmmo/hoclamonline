/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { verifyAdminAuth } from "@/lib/admin-auth";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * GET /api/admin/users/entitlements?userId=...
 * Lấy danh sách sản phẩm / khóa học đã cấp cho người dùng
 */
export async function GET(request: Request) {
  const authCheck = await verifyAdminAuth({ permission: "users.view" });
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId")?.trim();

    if (!userId || !UUID_REGEX.test(userId)) {
      return NextResponse.json(
        { error: "Mã người dùng (userId) không hợp lệ." },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabase() as any;

    const { data: entitlements, error } = await supabase
      .from("user_entitlements")
      .select("id, user_id, product_type, product_id, order_id, expires_at, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    // Nạp thêm tiêu đề khóa học từ bảng courses nếu có
    const courseIds = (entitlements || [])
      .filter((e: any) => e.product_type === "course")
      .map((e: any) => e.product_id);

    let courseMap: Record<string, { title: string; slug: string }> = {};
    if (courseIds.length > 0) {
      const { data: coursesData } = await supabase
        .from("courses")
        .select("id, title, slug")
        .in("id", courseIds);

      (coursesData || []).forEach((c: any) => {
        courseMap[c.id] = { title: c.title, slug: c.slug };
      });
    }

    const formatted = (entitlements || []).map((e: any) => ({
      ...e,
      product_title: courseMap[e.product_id]?.title || e.product_id,
      product_slug: courseMap[e.product_id]?.slug || null,
      is_lifetime: e.expires_at === null,
      is_expired: e.expires_at ? new Date(e.expires_at).getTime() < Date.now() : false,
    }));

    return NextResponse.json({ entitlements: formatted });
  } catch (err: any) {
    console.error("Lỗi lấy danh sách entitlements:", err);
    return NextResponse.json(
      { error: err?.message || "Không thể tải danh sách quyền sở hữu sản phẩm." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/users/entitlements
 * Cấp quyền truy cập khóa học / sản phẩm có thời hạn hoặc trọn đời
 */
export async function POST(request: Request) {
  const authCheck = await verifyAdminAuth({ permission: "users.manage" });
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Dữ liệu yêu cầu không hợp lệ." },
        { status: 400 }
      );
    }

    const { userId, productId, productType = "course", durationMonths } = body;

    if (!userId || !UUID_REGEX.test(userId.trim())) {
      return NextResponse.json(
        { error: "Mã người dùng (userId) không đúng định dạng UUID." },
        { status: 400 }
      );
    }

    if (!productId || typeof productId !== "string" || !productId.trim()) {
      return NextResponse.json(
        { error: "Vui lòng chọn sản phẩm / khóa học cần cấp quyền." },
        { status: 400 }
      );
    }

    const cleanUserId = userId.trim();
    const cleanProductId = productId.trim();
    const cleanProductType = productType || "course";

    // Tính thời gian hết hạn
    let expiresAt: string | null = null;
    const months = Number(durationMonths);
    if (months && months > 0) {
      const expDate = new Date();
      expDate.setMonth(expDate.getMonth() + months);
      expiresAt = expDate.toISOString();
    }

    const supabase = getAdminSupabase() as any;

    // 1. Kiểm tra tài khoản tồn tại trong profiles
    const { data: profile, error: profileErr } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .eq("id", cleanUserId)
      .maybeSingle();

    if (profileErr || !profile) {
      return NextResponse.json(
        { error: "Không tìm thấy hồ sơ người dùng trong hệ thống." },
        { status: 404 }
      );
    }

    // 2. Kiểm tra sản phẩm có tồn tại nếu là khóa học
    let productTitle = cleanProductId;
    if (cleanProductType === "course") {
      const isUuid = UUID_REGEX.test(cleanProductId);
      const courseQuery = supabase.from("courses").select("id, title, slug");
      if (isUuid) {
        courseQuery.eq("id", cleanProductId);
      } else {
        courseQuery.eq("slug", cleanProductId);
      }
      const { data: courseData } = await courseQuery.maybeSingle();
      if (courseData) {
        productTitle = courseData.title;
      }
    }

    // 3. Thực hiện UPSERT vào user_entitlements
    const payload = {
      user_id: cleanUserId,
      product_type: cleanProductType,
      product_id: cleanProductId,
      expires_at: expiresAt,
      created_at: new Date().toISOString(),
    };

    const { data: upsertData, error: upsertErr } = await supabase
      .from("user_entitlements")
      .upsert([payload], { onConflict: "user_id,product_type,product_id" })
      .select()
      .maybeSingle();

    if (upsertErr) {
      console.error("Lỗi cấp quyền sở hữu user_entitlements:", upsertErr);
      return NextResponse.json(
        { error: `Không thể lưu quyền sản phẩm: ${upsertErr.message}` },
        { status: 500 }
      );
    }

    const durationText = expiresAt
      ? `thời hạn ${months} tháng (đến ${new Date(expiresAt).toLocaleDateString("vi-VN")})`
      : "quyền trọn đời (Vĩnh viễn)";

    return NextResponse.json({
      success: true,
      message: `Đã cấp quyền truy cập khóa học "${productTitle}" (${durationText}) cho học viên thành công!`,
      entitlement: {
        ...upsertData,
        product_title: productTitle,
      },
    });
  } catch (err: any) {
    console.error("Lỗi POST /api/admin/users/entitlements:", err);
    return NextResponse.json(
      { error: err?.message || "Lỗi xử lý cấp quyền khóa học." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/users/entitlements?id=...
 * Thu hồi quyền truy cập khóa học đã cấp
 */
export async function DELETE(request: Request) {
  const authCheck = await verifyAdminAuth({ permission: "users.manage" });
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const entitlementId = searchParams.get("id")?.trim();

    if (!entitlementId) {
      return NextResponse.json(
        { error: "Thiếu mã quyền (id) cần thu hồi." },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabase() as any;

    const { error } = await supabase
      .from("user_entitlements")
      .delete()
      .eq("id", entitlementId);

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      message: "Đã thu hồi quyền truy cập khóa học của học viên thành công.",
    });
  } catch (err: any) {
    console.error("Lỗi DELETE /api/admin/users/entitlements:", err);
    return NextResponse.json(
      { error: err?.message || "Không thể thu hồi quyền sản phẩm." },
      { status: 500 }
    );
  }
}
