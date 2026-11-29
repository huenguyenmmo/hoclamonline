/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { assertNonProductionEnvironment } from "@/lib/supabase/non-production-guard";
import { sendTelegramAdminNotification } from "@/lib/telegram";

/**
 * Dev/Localhost Simulation Endpoint (Strictly protected by NonProductionGuard)
 */
export async function POST(request: Request) {
  try {
    // 1. Enforce strict non-production barrier before reading body or initializing DB client
    try {
      assertNonProductionEnvironment();
    } catch {
      return NextResponse.json(
        { error: "Thao tác giả lập thanh toán bị vô hiệu hóa hoàn toàn trên môi trường này." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { orderCode, productTitle, amount, buyerEmail, buyerName, buyerPhone } = body;

    if (!orderCode) {
      return NextResponse.json({ error: "Thiếu mã đơn hàng." }, { status: 400 });
    }

    const numCode = parseInt(String(orderCode), 10);
    const supabase: any = getAdminSupabase();

    let actualAmount = Number(amount || 0);
    let titleToSend = productTitle || "Sản phẩm thực chiến";
    let emailToSend = buyerEmail || "hocvien@gmail.com";
    let nameToSend = buyerName || "Học viên";
    let phoneToSend = buyerPhone || "0975949538";
    let rpcRes: any = null;

    // 2. Fetch order to verify existence and amount (nếu có trong DB)
    const { data: order } = await supabase
      .from("orders")
      .select("id, order_code, total_amount, payment_status, payment_gateway, buyer_email, buyer_name, buyer_phone, order_items(product_title)")
      .eq("order_code", numCode)
      .maybeSingle();

    if (order) {
      actualAmount = Number(order.total_amount || actualAmount);
      titleToSend = order.order_items?.[0]?.product_title || titleToSend;
      emailToSend = order.buyer_email || emailToSend;
      nameToSend = order.buyer_name || nameToSend;
      phoneToSend = order.buyer_phone || phoneToSend;

      const mockTxId = `DEV_SIM_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

      // 3. Complete payment atomically using complete_order_payment RPC (hoặc direct update)
      try {
        const { data: resRpc, error: rpcErr } = await supabase.rpc("complete_order_payment", {
          p_order_id: order.id,
          p_order_code: numCode,
          p_transaction_id: mockTxId,
          p_amount: actualAmount,
          p_payment_gateway: order.payment_gateway,
        });
        if (!rpcErr) {
          rpcRes = resRpc;
        } else {
          // Direct fallback update
          await supabase
            .from("orders")
            .update({
              payment_status: "paid",
              paid_at: new Date().toISOString(),
              transaction_id: mockTxId,
            })
            .eq("id", order.id);
        }
      } catch {
        await supabase
          .from("orders")
          .update({
            payment_status: "paid",
            paid_at: new Date().toISOString(),
            transaction_id: mockTxId,
          })
          .eq("id", order.id);
      }
    }

    // 4. Luôn gửi thông báo Telegram cho Admin về đơn hàng thanh toán thành công
    try {
      await sendTelegramAdminNotification({
        orderCode: numCode,
        totalAmount: actualAmount,
        buyerEmail: emailToSend,
        buyerName: nameToSend,
        buyerPhone: phoneToSend,
        productTitle: titleToSend,
        paidAt: new Date().toISOString(),
      });
    } catch (telErr) {
      console.error("Lỗi gửi thông báo Telegram:", telErr);
    }

    return NextResponse.json({
      success: true,
      message: `Đã giả lập thanh toán thành công cho đơn #${numCode}!`,
      orderCode: numCode,
      rpcResult: rpcRes,
    });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Lỗi giả lập thanh toán." }, { status: 500 });
  }
}
