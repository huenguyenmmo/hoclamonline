import { createClient } from "@supabase/supabase-js";

export function paymentDatabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Máy chủ thiếu cấu hình Supabase dành cho xử lý thanh toán.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function readOrder(db: ReturnType<typeof paymentDatabase>, id: string) {
  const { data, error } = await db.from("orders").select("*, order_items(*)").eq("id", id).maybeSingle();
  if (error) throw new Error(`Không đọc được đơn hàng (${error.code}).`);
  return data;
}

export async function checkEntitlementStatus(db: ReturnType<typeof paymentDatabase>, order: any): Promise<"granted" | "missing" | "unlinked_user"> {
  let userId = order.user_id;

  // Attempt auto-linking by email if user_id is missing
  if (!userId && order.buyer_email) {
    const { data: prof } = await db
      .from("profiles")
      .select("id")
      .ilike("email", order.buyer_email.trim())
      .maybeSingle();

    if (prof?.id) {
      userId = prof.id;
      await db.from("orders").update({ user_id: userId }).eq("id", order.id);
      order.user_id = userId;
    }
  }

  if (!userId) return "unlinked_user";
  if (!order.order_items || order.order_items.length === 0) return "granted";

  const items = order.order_items as { product_id: string; product_type: string }[];
  const unique = [...new Map(items.map((i) => [`${i.product_type}:${i.product_id}`, i])).values()];

  const { data: rights, error } = await db
    .from("user_entitlements")
    .select("product_id, product_type, expires_at")
    .eq("user_id", userId)
    .in("product_id", unique.map((i) => i.product_id));

  if (error || !rights) return "missing";

  const allGranted = unique.every((i) =>
    rights.some(
      (r) =>
        r.product_id === i.product_id &&
        r.product_type === i.product_type &&
        (!r.expires_at || Date.parse(r.expires_at) > Date.now())
    )
  );

  return allGranted ? "granted" : "missing";
}

// Payment is persisted first. Failed delivery remains paid and can be safely retried.
export async function deliverPaidOrder(db: ReturnType<typeof paymentDatabase>, id: string) {
  let order = await readOrder(db, id);
  if (!order || order.payment_status !== "paid") {
    throw new Error("Chỉ cấp quyền cho đơn đã thanh toán.");
  }

  // Attempt auto-linking user_id by email if missing
  if (!order.user_id && order.buyer_email) {
    const { data: prof } = await db
      .from("profiles")
      .select("id")
      .ilike("email", order.buyer_email.trim())
      .maybeSingle();

    if (prof?.id) {
      await db.from("orders").update({ user_id: prof.id }).eq("id", id);
      order = await readOrder(db, id);
    }
  }

  if (!order.user_id) {
    throw new Error("Đơn chưa gắn với tài khoản học viên. Không xác định được user_id người mua.");
  }

  if (!order.order_items?.length) {
    return { order, cartWarning: false };
  }

  const items = order.order_items as { product_id: string; product_type: string }[];
  const unique = [...new Map(items.map((i) => [`${i.product_type}:${i.product_id}`, i])).values()];

  // UPSERT ONLY VALID COLUMNS THAT EXIST IN user_entitlements SCHEMA
  const upsertPayload = unique.map((i) => ({
    user_id: order.user_id,
    product_type: i.product_type,
    product_id: i.product_id,
    order_id: id,
    expires_at: null,
  }));

  const { error } = await db
    .from("user_entitlements")
    .upsert(upsertPayload, { onConflict: "user_id,product_type,product_id" });

  if (error) {
    throw new Error(`Không lưu được quyền sản phẩm trong DB (${error.message || error.code}).`);
  }

  // Read-back verification
  const { data: rights, error: checkError } = await db
    .from("user_entitlements")
    .select("product_id, product_type, expires_at")
    .eq("user_id", order.user_id)
    .in("product_id", unique.map((i) => i.product_id));

  if (
    checkError ||
    unique.some(
      (i) =>
        !rights?.some(
          (r) =>
            r.product_id === i.product_id &&
            r.product_type === i.product_type &&
            (!r.expires_at || Date.parse(r.expires_at) > Date.now())
        )
    )
  ) {
    throw new Error("Chưa xác minh được đầy đủ quyền sản phẩm đã lưu.");
  }

  // Clear items from cart
  let cartWarning = false;
  for (const item of unique) {
    const { error: cartError } = await db
      .from("cart_items")
      .delete()
      .eq("user_id", order.user_id)
      .eq("product_id", item.product_id)
      .eq("product_type", item.product_type);

    if (cartError) cartWarning = true;
  }

  const verified = await readOrder(db, id);
  if (verified?.payment_status !== "paid") {
    throw new Error("Trạng thái đơn đã thay đổi trong lúc cấp quyền; cần đối soát.");
  }

  return { order: verified, cartWarning };
}
