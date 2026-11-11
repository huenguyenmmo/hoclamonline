/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ORDER_CODE_REGEX = /^\d{6}$/;

export async function GET(request: Request) {
  try {
    // A. Xác thực người dùng qua Supabase server session
    const serverClient = await createClient();
    const {
      data: { user },
      error: authError,
    } = await serverClient.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để kiểm tra trạng thái đơn hàng." },
        {
          status: 401,
          headers: {
            "Cache-Control": "no-store, no-cache, must-revalidate",
          },
        }
      );
    }

    // C. Validate request parameters
    const { searchParams } = new URL(request.url);
    const orderCodeStr = searchParams.get("orderCode");
    const orderId = searchParams.get("orderId");

    if (!orderCodeStr && !orderId) {
      return NextResponse.json(
        { error: "Thiếu mã đơn hàng hoặc ID đơn hàng." },
        {
          status: 400,
          headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
        }
      );
    }

    let parsedOrderCode: number | null = null;
    if (orderCodeStr) {
      const trimmedCode = orderCodeStr.trim();
      if (!ORDER_CODE_REGEX.test(trimmedCode)) {
        return NextResponse.json(
          { error: "Định dạng mã đơn hàng không hợp lệ." },
          {
            status: 400,
            headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
          }
        );
      }
      parsedOrderCode = parseInt(trimmedCode, 10);
    }

    if (orderId && !UUID_REGEX.test(orderId.trim())) {
      return NextResponse.json(
        { error: "Định dạng ID đơn hàng không hợp lệ." },
        {
          status: 400,
          headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
        }
      );
    }

    // B. Admin client fail-closed (chỉ tạo sau khi xác thực session)
    const adminSupabase = getAdminSupabase();

    // D & E. Chống IDOR: Bắt buộc filter theo user_id = user.id và CHỈ select các trường tối thiểu
    let query: any = adminSupabase
      .from("orders")
      .select("id, order_code, payment_status, paid_at, updated_at")
      .eq("user_id", user.id);

    if (parsedOrderCode !== null) {
      query = query.eq("order_code", parsedOrderCode);
    } else if (orderId) {
      query = query.eq("id", orderId.trim());
    }

    const { data: order, error } = await query.maybeSingle();

    if (error || !order) {
      return NextResponse.json(
        { error: "Không tìm thấy đơn hàng thuộc tài khoản này." },
        {
          status: 404,
          headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
        }
      );
    }

    // G. Trạng thái: Chỉ coi là thanh toán thành công khi payment_status === 'paid'
    const isPaid = order.payment_status === "paid";

    // E & F. Response tối thiểu, không lộ PII hay object order, có no-store
    return NextResponse.json(
      {
        success: true,
        orderCode: order.order_code,
        status: order.payment_status,
        isPaid,
        paidAt: order.paid_at,
        updatedAt: order.updated_at,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Không thể kiểm tra trạng thái đơn hàng." },
      {
        status: 500,
        headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
      }
    );
  }
}
