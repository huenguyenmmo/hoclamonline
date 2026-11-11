/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { verifyPayOSSignature, PayOSWebhookPayload } from "@/lib/payos";

export async function POST(request: Request) {
  try {
    // 1. Fail-closed check: PAYOS_CHECKSUM_KEY must be configured on server
    const checksumKey = (process.env.PAYOS_CHECKSUM_KEY || "").trim();
    if (!checksumKey) {
      return NextResponse.json(
        { error: "Lỗi cấu hình máy chủ: Thiếu khóa xác thực PayOS." },
        { status: 500 }
      );
    }

    const payload: PayOSWebhookPayload = await request.json();

    if (!payload || !payload.signature || !payload.data || !payload.data.orderCode) {
      return NextResponse.json({ error: "Dữ liệu webhook không hợp lệ hoặc thiếu chữ ký." }, { status: 400 });
    }

    // 2. Cryptographic signature verification BEFORE any database operation
    const isValid = verifyPayOSSignature(payload.data, payload.signature, checksumKey);
    if (!isValid) {
      return NextResponse.json({ error: "Chữ ký webhook PayOS không hợp lệ." }, { status: 400 });
    }

    // 3. Check payment success code "00"
    if (payload.code !== "00" || !payload.success) {
      return NextResponse.json({ success: true, message: "Bỏ qua webhook không thành công." });
    }

    const orderCode = Number(payload.data.orderCode);
    const transactionId = String(payload.data.reference || payload.data.paymentLinkId || "").trim();
    const paidAmount = Number(payload.data.amount);

    if (!transactionId) {
      return NextResponse.json({ error: "Thiếu mã giao dịch tham chiếu PayOS." }, { status: 400 });
    }

    if (isNaN(paidAmount) || paidAmount <= 0) {
      return NextResponse.json({ error: "Số tiền giao dịch không hợp lệ." }, { status: 400 });
    }

    const supabase: any = getAdminSupabase();

    // 4. Fetch order and verify payment gateway and exact amount
    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .select("id, order_code, total_amount, payment_status, payment_gateway, transaction_id")
      .eq("order_code", orderCode)
      .maybeSingle();

    if (orderErr || !order) {
      return NextResponse.json({ error: "Không tìm thấy đơn hàng tương ứng." }, { status: 404 });
    }

    if (order.payment_gateway !== "payOS") {
      return NextResponse.json({ error: "Cổng thanh toán của đơn hàng không khớp với PayOS." }, { status: 400 });
    }

    // Exact amount verification: reject if mismatch
    if (paidAmount !== Number(order.total_amount)) {
      return NextResponse.json(
        { error: "Số tiền thanh toán không khớp chính xác với số tiền của đơn hàng." },
        { status: 400 }
      );
    }

    // 5. Complete payment atomically via complete_order_payment RPC (Anti-replay & Idempotent)
    const { data: rpcRes, error: rpcErr } = await supabase.rpc("complete_order_payment", {
      p_order_id: order.id,
      p_order_code: orderCode,
      p_transaction_id: transactionId,
      p_amount: paidAmount,
      p_payment_gateway: "payOS",
    });

    if (rpcErr) {
      // Fail-closed: Never fall back to JS loops or unverified status mutations
      return NextResponse.json(
        { error: "Lỗi hoàn tất giao dịch thanh toán trên hệ thống." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Xác nhận thanh toán PayOS thành công.",
      result: rpcRes,
    });
  } catch {
    return NextResponse.json({ error: "Lỗi xử lý webhook PayOS." }, { status: 500 });
  }
}
