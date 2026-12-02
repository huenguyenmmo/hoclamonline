/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { sendTelegramPaymentFailedNotification } from "@/lib/telegram";
import { reconcilePendingOrderWithSePayApi } from "@/lib/sepay-reconcile";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ORDER_CODE_REGEX = /^\d{6}$/;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderCodeStr = searchParams.get("orderCode");
    const orderId = searchParams.get("orderId");
    const isManualCheck = searchParams.get("manualCheck") === "true";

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
      const trimmedCode = orderCodeStr.trim().replace(/^#?(?:GVCN|HVCH|HLO)\s*/i, "");
      if (ORDER_CODE_REGEX.test(trimmedCode) || /^\d+$/.test(trimmedCode)) {
        parsedOrderCode = parseInt(trimmedCode, 10);
      }
    }

    const adminSupabase = getAdminSupabase();

    let query: any = adminSupabase
      .from("orders")
      .select("id, order_code, total_amount, payment_status, payment_gateway, user_id, paid_at, updated_at, buyer_email, buyer_name, buyer_phone, order_items(product_title)");

    if (parsedOrderCode !== null) {
      query = query.eq("order_code", parsedOrderCode);
    } else if (orderId && UUID_REGEX.test(orderId.trim())) {
      query = query.eq("id", orderId.trim());
    } else {
      return NextResponse.json(
        { error: "Mã đơn hàng không hợp lệ." },
        { status: 400 }
      );
    }

    const { data: order, error } = await query.maybeSingle();

    if (error || !order) {
      return NextResponse.json(
        { error: "Không tìm thấy đơn hàng trên hệ thống." },
        {
          status: 404,
          headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
        }
      );
    }

    // Nếu đơn còn pending, chủ động đối soát trực tiếp qua SePay API trước khi kết luận
    if (order.payment_status !== "paid") {
      const sepayCheck = await reconcilePendingOrderWithSePayApi(adminSupabase, order);
      if (sepayCheck.paid) {
        order.payment_status = "paid";
        order.paid_at = order.paid_at || new Date().toISOString();
      }
    }

    const isPaid = order.payment_status === "paid";

    // Nếu học viên chủ động bấm "Kiểm tra thanh toán" mà chưa thanh toán: Bắn thông báo Telegram cho Admin ngay
    if (isManualCheck && !isPaid) {
      try {
        const firstItemTitle = order.order_items?.[0]?.product_title || "Khóa học / Tài nguyên";
        await sendTelegramPaymentFailedNotification({
          orderCode: order.order_code,
          totalAmount: Number(order.total_amount || 0),
          buyerEmail: order.buyer_email || "Chưa cung cấp",
          buyerName: order.buyer_name,
          buyerPhone: order.buyer_phone,
          productTitle: firstItemTitle,
          reason: "Học viên vừa bấm 'Kiểm tra thanh toán' trên website nhưng hệ thống chưa ghi nhận tiền vào tài khoản BIDV.",
        });
      } catch (err) {
        console.warn("Failed to send telegram unpaid alert:", err);
      }
    }

    return NextResponse.json(
      {
        success: true,
        orderCode: order.order_code,
        status: order.payment_status,
        isPaid,
        paidAt: order.paid_at || null,
        updatedAt: order.updated_at || null,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Lỗi kiểm tra trạng thái đơn hàng." },
      {
        status: 500,
        headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
      }
    );
  }
}
