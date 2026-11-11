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

    const { orderCode } = await request.json();

    if (!orderCode) {
      return NextResponse.json({ error: "Thiếu mã đơn hàng." }, { status: 400 });
    }

    const numCode = parseInt(String(orderCode), 10);
    const supabase: any = getAdminSupabase();

    // 2. Fetch order to verify existence and amount
    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .select("id, order_code, total_amount, payment_status, payment_gateway, buyer_email, buyer_name, buyer_phone, order_items(product_title)")
      .eq("order_code", numCode)
      .maybeSingle();

    if (orderErr || !order) {
      return NextResponse.json({ error: `Không tìm thấy đơn hàng #${numCode}.` }, { status: 404 });
    }

    const actualAmount = Number(order.total_amount || 0);
    const mockTxId = `DEV_SIM_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    // 3. Complete payment atomically using complete_order_payment RPC
    const { data: rpcRes, error: rpcErr } = await supabase.rpc("complete_order_payment", {
      p_order_id: order.id,
      p_order_code: numCode,
      p_transaction_id: mockTxId,
      p_amount: actualAmount,
      p_payment_gateway: order.payment_gateway,
    });

    if (rpcErr) {
      return NextResponse.json(
        { error: `Lỗi xử lý hoàn tất thanh toán: ${rpcErr.message || "Unknown RPC error"}` },
        { status: 500 }
      );
    }

    // 4. Send Telegram Admin Alert only if explicit opt-in is enabled (disabled by default)
    if (process.env.ALLOW_SIMULATION_TELEGRAM_NOTIFY === "true") {
      try {
        const firstTitle = order.order_items?.[0]?.product_title || "Sản phẩm thử nghiệm";
        await sendTelegramAdminNotification({
          orderCode: order.order_code,
          totalAmount: actualAmount,
          buyerEmail: order.buyer_email,
          buyerName: order.buyer_name,
          buyerPhone: order.buyer_phone,
          productTitle: firstTitle,
          paidAt: new Date().toISOString(),
        });
      } catch {
        // Silently ignore telegram errors in simulation
      }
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
