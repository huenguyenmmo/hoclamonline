/* eslint-disable @typescript-eslint/no-explicit-any */
import { BANK_INFO } from "@/lib/paymentConfig";
import { resolveOrCreateOrderUserId } from "@/lib/order-user-resolver";
import { sendTelegramAdminNotification } from "@/lib/telegram";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function extractOrderCodeFromContent(text: string): number | null {
  const clean = (text || "").trim();
  if (!clean) return null;
  const match = clean.match(/(?:^|[^a-zA-Z0-9])(?:HLO|GVCN)\s*(\d{6})(?=$|[^a-zA-Z0-9])/i);
  if (!match || !match[1]) return null;
  const parsed = parseInt(match[1], 10);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Queries SePay REST API (/userapi/transactions/list) as an active reconciliation fallback
 * when an order is still pending. Completes the order atomically ONLY if SePay returns
 * an incoming transfer matching both exact amount and orderCode.
 */
export async function reconcilePendingOrderWithSePayApi(
  supabase: any,
  order: {
    id: string;
    order_code: number;
    total_amount: number;
    payment_status: string;
    payment_gateway?: string | null;
    user_id?: string | null;
    buyer_email?: string | null;
    buyer_name?: string | null;
    buyer_phone?: string | null;
    order_items?: Array<{ product_title?: string | null }>;
  }
): Promise<{ paid: boolean; reason?: string }> {
  if (!order || order.payment_status === "paid") {
    return { paid: true };
  }
  if (order.payment_gateway && order.payment_gateway !== "bank_transfer") {
    return { paid: false, reason: "not_bank_transfer" };
  }

  const sepayToken = (
    process.env.SEPAY_USER_API_TOKEN ||
    process.env.SEPAY_API_KEY ||
    ""
  ).trim();

  if (!sepayToken) {
    return { paid: false, reason: "missing_sepay_api_token" };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const apiUrl = `https://my.sepay.vn/userapi/transactions/list?account_number=${encodeURIComponent(
      BANK_INFO.accountNumber
    )}&limit=25`;

    const res = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${sepayToken}`,
        Accept: "application/json",
        "User-Agent": "HoclamOnline/1.0",
      },
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) {
      console.warn(`[SePay API] Check failed with HTTP ${res.status} for order #${order.order_code}`);
      return { paid: false, reason: `sepay_http_${res.status}` };
    }

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      console.warn("[SePay API] Non-JSON response received");
      return { paid: false, reason: "sepay_non_json" };
    }

    const data = await res.json();
    const transactions: any[] = Array.isArray(data?.transactions) ? data.transactions : [];
    const expectedAmount = Number(order.total_amount || 0);
    const targetCode = Number(order.order_code);

    const matchingTx = transactions.find((tx) => {
      const amountIn = Number(tx?.amount_in || 0);
      if (amountIn <= 0 || amountIn !== expectedAmount) return false;
      const content = `${tx?.transaction_content || ""} ${tx?.content || ""} ${tx?.description || ""}`;
      const extractedCode = extractOrderCodeFromContent(content);
      return extractedCode === targetCode;
    });

    if (!matchingTx) {
      return { paid: false, reason: "no_matching_transaction" };
    }

    const rawTxId = String(matchingTx.id || matchingTx.reference_number || `SEPAY_${targetCode}`).trim();

    // Ensure user_id exists before RPC
    let userId = order.user_id || null;
    if (!userId && order.buyer_email) {
      userId = await resolveOrCreateOrderUserId(supabase, order.buyer_email, order.buyer_name);
      if (userId) {
        await supabase.from("orders").update({ user_id: userId }).eq("id", order.id);
      }
    }

    if (!userId) {
      return { paid: false, reason: "missing_user_id" };
    }

    // Normalize non-UUID 'course' order_items before SQL RPC ::uuid cast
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
          await supabase.from("order_items").update({ product_type: normalizedType }).eq("id", it.id);
        }
      }
    }

    const { error: rpcErr } = await supabase.rpc("complete_order_payment", {
      p_order_id: order.id,
      p_order_code: targetCode,
      p_transaction_id: rawTxId,
      p_amount: expectedAmount,
      p_payment_gateway: "bank_transfer",
    });

    if (rpcErr) {
      console.error("[SePay API] complete_order_payment RPC error:", rpcErr.message);
      return { paid: false, reason: "rpc_error" };
    }

    const { data: verifiedOrder } = await supabase
      .from("orders")
      .select("payment_status")
      .eq("id", order.id)
      .maybeSingle();

    if (verifiedOrder?.payment_status !== "paid") {
      return { paid: false, reason: "post_verify_failed" };
    }

    try {
      const firstTitle = order.order_items?.[0]?.product_title || "Sản phẩm trên Học Làm Online";
      await sendTelegramAdminNotification({
        orderCode: targetCode,
        totalAmount: expectedAmount,
        buyerEmail: order.buyer_email || "",
        buyerName: order.buyer_name,
        buyerPhone: order.buyer_phone,
        productTitle: firstTitle,
        paidAt: new Date().toISOString(),
      });
    } catch {
      // Non-fatal
    }

    return { paid: true };
  } catch (err: any) {
    console.warn("[SePay API] Exception during reconciliation:", err?.message || err);
    return { paid: false, reason: "exception" };
  }
}
