/* eslint-disable @typescript-eslint/no-explicit-any */
import crypto from "crypto";
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { resolveOrCreateOrderUserId } from "@/lib/order-user-resolver";
import { sendTelegramAdminNotification } from "@/lib/telegram";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Official SePay Webhook Endpoint (Hardened & Fail-Closed)
 */
export async function POST(request: Request) {
  try {
    // 1. Fail-closed secret check: Webhook secret MUST be configured
    const expectedSecret = (process.env.SEPAY_WEBHOOK_SECRET || "").trim();

    if (!expectedSecret) {
      return NextResponse.json(
        { error: "Server configuration error: Missing webhook secret." },
        { status: 500 }
      );
    }

    // 2. Strict authentication verification BEFORE reading business payload
    const rawAuth = (
      request.headers.get("authorization") ||
      request.headers.get("x-sepay-api-key") ||
      request.headers.get("x-api-key") ||
      ""
    ).trim();

    if (!rawAuth) {
      return NextResponse.json({ error: "Unauthorized: Missing authentication header." }, { status: 401 });
    }

    // Normalize supported schemes: Bearer, Apikey, Api-Key, Token
    const strippedToken = rawAuth.replace(/^(Bearer|Apikey|Api-Key|Token)\s+/i, "").trim();

    // Constant-time token comparison (replaces substring match vulnerability)
    const expectedBuf = Buffer.from(expectedSecret, "utf8");
    const tokenBuf = Buffer.from(strippedToken, "utf8");

    if (expectedBuf.length !== tokenBuf.length || !crypto.timingSafeEqual(expectedBuf, tokenBuf)) {
      return NextResponse.json({ error: "Unauthorized: Invalid webhook secret token." }, { status: 401 });
    }

    // 3. Parse and validate business payload
    const payload = await request.json();
    const {
      id: transactionId,
      content = "",
      description = "",
      transferType,
      transferAmount = 0,
      referenceCode,
    } = payload;

    // Fail-closed transferType check: Only proceed if transferType is exactly "in"
    if (transferType !== "in") {
      return NextResponse.json({ success: true, message: "Ignored non-incoming transfer." });
    }

    const rawTxId = String(transactionId || referenceCode || "").trim();
    if (!rawTxId) {
      console.warn("[SePay Webhook] Rejected: Missing transaction reference ID");
      return NextResponse.json({ error: "Missing transaction reference ID." }, { status: 400 });
    }

    const fullContent = `${content} ${description}`.trim();
    if (!fullContent) {
      console.warn("[SePay Webhook] Rejected: Empty transfer content", { txId: rawTxId.slice(-4) });
      return NextResponse.json({ error: "Empty transfer content." }, { status: 400 });
    }

    // Extract Order Code matching pattern (e.g. HLO 123456, HLO123456, MBVCB.123.HLO 123456.CT, #GVCN 123456)
    const match = fullContent.match(/(?:^|[^a-zA-Z0-9])(?:HLO|GVCN)\s*(\d{6})(?=$|[^a-zA-Z0-9])/i);
    if (!match || !match[1]) {
      console.info("[SePay Webhook] Ignored non-HLO/GVCN transaction content", {
        txIdMasked: rawTxId.length > 4 ? `***${rawTxId.slice(-4)}` : "***",
      });
      return NextResponse.json({
        success: true,
        message: "No matching HLO/GVCN order code found in content.",
      });
    }

    const orderCode = parseInt(match[1], 10);
    const supabase: any = getAdminSupabase();

    // 4. Fetch Order and verify gateway and exact amount
    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .select("id, order_code, total_amount, payment_status, payment_gateway, notes, transaction_id, user_id, buyer_email, buyer_name, buyer_phone, order_items(product_title)")
      .eq("order_code", orderCode)
      .maybeSingle();

    if (orderErr || !order) {
      console.warn("[SePay Webhook] Order not found for orderCode", { orderCode });
      return NextResponse.json({
        success: false,
        message: "Order not found in database.",
      }, { status: 404 });
    }

    if (!order.user_id && order.buyer_email) {
      const resolvedUserId = await resolveOrCreateOrderUserId(
        supabase,
        order.buyer_email,
        order.buyer_name
      );
      if (resolvedUserId) {
        await supabase
          .from("orders")
          .update({ user_id: resolvedUserId })
          .eq("id", order.id);
        order.user_id = resolvedUserId;
      }
    }

    if (!order.user_id) {
      console.error("[SePay Webhook] Order has no linked user", {
        orderCode,
      });

      return NextResponse.json(
        { error: "Order is not linked to a registered account." },
        { status: 500 }
      );
    }

    // Normalize non-UUID 'course' order_items (e.g. combos like combo-vibe-coding-ai) before SQL RPC ::uuid cast
    try {
      const { data: preItems } = await supabase
        .from("order_items")
        .select("id, product_type, product_id, item_id")
        .eq("order_id", order.id);

      if (Array.isArray(preItems)) {
        for (const it of preItems) {
          if (
            it.product_type === "course" &&
            !it.item_id &&
            it.product_id &&
            !UUID_REGEX.test(String(it.product_id))
          ) {
            const normalizedType = String(it.product_id).startsWith("combo") ? "combo" : "resource";
            await supabase
              .from("order_items")
              .update({ product_type: normalizedType })
              .eq("id", it.id);
          }
        }
      }
    } catch (normErr) {
      console.warn("[SePay Webhook] Non-fatal item normalization warning:", (normErr as any)?.message);
    }

    if (order.payment_gateway !== "bank_transfer") {
      console.warn("[SePay Webhook] Gateway mismatch for orderCode", {
        orderCode,
        gateway: order.payment_gateway,
      });
      return NextResponse.json({
        success: false,
        message: "Invalid payment gateway for order.",
      }, { status: 400 });
    }

    const expectedAmount = Number(order.total_amount || 0);
    const actualAmount = Number(transferAmount || 0);

    // Exact amount check: mismatch flags audit note without granting entitlements
    if (actualAmount !== expectedAmount) {
      console.warn("[SePay Webhook] Amount mismatch for orderCode", {
        orderCode,
        expected: expectedAmount,
        received: actualAmount,
      });
      const auditNote = `[SEPAY MISMATCH] Received: ${actualAmount}đ, Expected: ${expectedAmount}đ, Ref: ${rawTxId}, Time: ${new Date().toISOString()}`;
      const updatedNotes = order.notes ? `${order.notes}\n${auditNote}` : auditNote;

      await supabase
        .from("orders")
        .update({ notes: updatedNotes })
        .eq("id", order.id);

      return NextResponse.json({
        success: false,
        message: "Transfer amount does not match order total. Flagged for audit.",
      }, { status: 400 });
    }

    // 5. Complete payment atomically via complete_order_payment RPC (Anti-replay & Idempotent)
    const { data: rpcResult, error: rpcErr } = await supabase.rpc("complete_order_payment", {
      p_order_id: order.id,
      p_order_code: orderCode,
      p_transaction_id: rawTxId,
      p_amount: actualAmount,
      p_payment_gateway: "bank_transfer",
    });

    if (rpcErr) {
      console.error("[SePay Webhook] RPC complete_order_payment error for orderCode", {
        orderCode,
        error: rpcErr.message,
      });
      return NextResponse.json(
        { error: "Failed to complete payment transaction." },
        { status: 500 }
      );
    }

    // 6. Post-RPC Database Verification: Confirm order is paid and entitlements are complete
    const { data: verifiedOrder, error: verifyErr } = await supabase
      .from("orders")
      .select("payment_status")
      .eq("id", order.id)
      .maybeSingle();

    if (verifyErr || verifiedOrder?.payment_status !== "paid") {
      console.error("[SePay Webhook] Post-RPC verification failed: Order is not paid", { orderCode });
      return NextResponse.json(
        { error: "Payment verification failed: Order not marked as paid." },
        { status: 500 }
      );
    }

    if (!order.user_id) {
      console.error("[SePay Webhook] Post-RPC verification failed: Missing user_id", { orderCode });
      return NextResponse.json(
        { error: "Payment verification failed: Order is not linked to a registered user." },
        { status: 500 }
      );
    }

    // 6a. Lấy danh sách DISTINCT (product_type, product_id) từ order_items của đơn hàng
    const { data: orderItems, error: itemsErr } = await supabase
      .from("order_items")
      .select("product_type, product_id")
      .eq("order_id", order.id);

    if (itemsErr || !orderItems || orderItems.length === 0) {
      console.error("[SePay Webhook] Post-RPC verification failed: No order items found", { orderCode });
      return NextResponse.json(
        { error: "Payment verification failed: No order items found." },
        { status: 500 }
      );
    }

    // Tập hợp các cặp (product_type, product_id) duy nhất mà đơn hàng yêu cầu
    const requiredProductPairs = new Map<string, { product_type: string; product_id: string }>();
    for (const orderItem of orderItems) {
      const key = `${orderItem.product_type}::${orderItem.product_id}`;
      requiredProductPairs.set(key, { product_type: orderItem.product_type, product_id: orderItem.product_id });
    }

    // 6b. Lấy toàn bộ entitlements của đúng user_id
    const { data: userEntitlements, error: entErr } = await supabase
      .from("user_entitlements")
      .select("product_type, product_id")
      .eq("user_id", order.user_id);

    if (entErr || !userEntitlements) {
      console.error("[SePay Webhook] Post-RPC verification failed: Could not query user entitlements", { orderCode });
      return NextResponse.json(
        { error: "Payment verification failed: Could not query user entitlements." },
        { status: 500 }
      );
    }

    const grantedSet = new Set(
      userEntitlements.map((ue: { product_type: string; product_id: string }) => `${ue.product_type}::${ue.product_id}`)
    );

    // 6c. Kiểm tra từng cặp (product_type, product_id) bắt buộc phải tồn tại trong user_entitlements
    for (const [pairKey] of requiredProductPairs) {
      if (!grantedSet.has(pairKey)) {
        console.error("[SePay Webhook] Post-RPC verification failed: Missing entitlement pair", {
          orderCode,
          missingPair: pairKey,
        });
        return NextResponse.json(
          { error: "Entitlement reconciliation incomplete: Missing required product entitlement. Returning 500 for retry." },
          { status: 500 }
        );
      }
    }

    console.info("[SePay Webhook] Payment processed and verified successfully", {
      orderCode,
      idempotent: Boolean(rpcResult?.idempotent),
    });

    // 7. Trigger Admin Telegram Notification asynchronously (Database already verified)
    try {
      const firstTitle = order.order_items?.[0]?.product_title || "Sản phẩm trên Học Làm Online";
      await sendTelegramAdminNotification({
        orderCode: order.order_code,
        totalAmount: actualAmount,
        buyerEmail: order.buyer_email,
        buyerName: order.buyer_name,
        buyerPhone: order.buyer_phone,
        productTitle: firstTitle,
        paidAt: new Date().toISOString(),
      });
    } catch (telegramErr) {
      // Non-blocking notification: log error safely without reverting payment
      console.warn("[SePay Webhook] Telegram alert error (non-fatal):", (telegramErr as any)?.message);
    }

    // Return sanitized response without leaking PII
    return NextResponse.json({
      success: true,
      message: "Payment processed successfully.",
    });
  } catch (err: any) {
    console.error("[SePay Webhook] Uncaught internal error:", err?.message || "Unknown error");
    return NextResponse.json(
      { error: "Internal server error processing SePay webhook." },
      { status: 500 }
    );
  }
}
