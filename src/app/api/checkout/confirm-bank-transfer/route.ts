/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    // 1. Authenticate user session via Supabase server client (IDOR Prevention)
    const serverClient = await createClient();
    const {
      data: { user },
      error: authError,
    } = await serverClient.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để thực hiện thao tác này." },
        { status: 401 }
      );
    }

    const verifiedUserId = user.id;

    // 2. Parse request payload
    const { orderId, orderCode } = await request.json();
    if (!orderId && !orderCode) {
      return NextResponse.json({ error: "Thiếu thông tin đơn hàng." }, { status: 400 });
    }

    const supabase: any = getAdminSupabase();

    // 3. Strictly restrict query to orders belonging to verified user.id
    let query = supabase
      .from("orders")
      .select("id, order_code, total_amount, payment_status, payment_gateway, user_id, created_at")
      .eq("user_id", verifiedUserId);

    if (orderId) {
      query = query.eq("id", orderId);
    } else if (orderCode) {
      query = query.eq("order_code", orderCode);
    }

    const { data: order, error } = await query.maybeSingle();
    if (error || !order) {
      return NextResponse.json({ error: "Không tìm thấy đơn hàng của bạn." }, { status: 404 });
    }

    // 4. For paid orders, DO NOT allow client to mark as paid.
    // Bank transfer orders must wait for verified webhook (SePay/PayOS) or admin reconciliation.
    if (Number(order.total_amount) > 0) {
      return NextResponse.json({
        success: true,
        status: order.payment_status,
        message: "Đã ghi nhận thông báo chuyển khoản. Hệ thống và Admin sẽ đối soát và kích hoạt trong ít phút.",
      });
    }

    // 5. For 0đ free orders: create-order already completes free orders atomically.
    // If order is already paid, return status directly.
    return NextResponse.json({
      success: true,
      status: order.payment_status,
      message: order.payment_status === "paid"
        ? "Đơn hàng miễn phí đã được kích hoạt thành công!"
        : "Đơn hàng đang chờ xử lý.",
    });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Lỗi xử lý xác nhận chuyển khoản." }, { status: 500 });
  }
}
