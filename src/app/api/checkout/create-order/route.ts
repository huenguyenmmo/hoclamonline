/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { createClient } from "@/lib/supabase/server";
import { getVietQRUrl } from "@/lib/paymentConfig";
import { sendTelegramAdminNotification } from "@/lib/telegram";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/i;
const ALLOWED_PRODUCT_TYPES = ["course", "resource", "ai_tool"] as const;

export async function POST(request: Request) {
  try {
    // 1. Authenticate session via Supabase server client (IDOR prevention)
    const serverClient = await createClient();
    const { data: { user }, error: authError } = await serverClient.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập tài khoản để thực hiện thanh toán." },
        { status: 401 }
      );
    }

    const verifiedUserId = user.id;

    // 2. Parse request payload (strictly ignore any client-supplied userId)
    const body = await request.json();
    const { buyerEmail, buyerName, buyerPhone, items, paymentGateway, couponCode } = body;

    if (!buyerEmail || !buyerEmail.trim() || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Vui lòng nhập đầy đủ email và sản phẩm mua." }, { status: 400 });
    }

    const cleanEmail = buyerEmail.trim().toLowerCase();
    const cleanPhone = buyerPhone?.trim() || null;
    const cleanName = buyerName?.trim() || "Giáo viên";

    const allowedGateways = ["payOS", "bank_transfer", "momo", "free"];
    const validGateway = allowedGateways.includes(paymentGateway) ? paymentGateway : "bank_transfer";

    const supabase: any = getAdminSupabase();

    // 3. Update contact phone number ONLY in verified user's profile if currently empty
    if (cleanPhone) {
      const { data: prof } = await supabase
        .from("profiles")
        .select("phone_number")
        .eq("id", verifiedUserId)
        .maybeSingle();

      if (prof && !prof.phone_number) {
        await supabase
          .from("profiles")
          .update({ phone_number: cleanPhone })
          .eq("id", verifiedUserId);
      }
    }

    // 4. Strict product verification: resolve canonical product ID & price from DB (Fail-Closed)
    let subtotal = 0;
    const verifiedItems: {
      product_type: "course" | "resource" | "ai_tool";
      product_id: string;
      product_title: string;
      price: number;
    }[] = [];

    for (const item of items) {
      // 4.1 Validate product_type against strict whitelist
      if (!item || !ALLOWED_PRODUCT_TYPES.includes(item.product_type)) {
        return NextResponse.json(
          { error: `Loại sản phẩm không hợp lệ: "${item?.product_type}". Chỉ hỗ trợ course, resource, ai_tool.` },
          { status: 400 }
        );
      }

      const rawProductId = String(item.product_id || "").trim();
      if (!rawProductId) {
        return NextResponse.json({ error: "Thiếu mã định danh sản phẩm." }, { status: 400 });
      }

      let canonicalProductId: string | null = null;
      let canonicalTitle: string | null = null;
      let canonicalPrice: number | null = null;

      // 4.2 Query and resolve canonical data from database
      if (item.product_type === "course") {
        const isUuid = UUID_REGEX.test(rawProductId);
        let courseQuery = supabase.from("courses").select("id, title, price");

        if (isUuid) {
          courseQuery = courseQuery.eq("id", rawProductId);
        } else if (SLUG_REGEX.test(rawProductId)) {
          courseQuery = courseQuery.eq("slug", rawProductId);
        } else {
          return NextResponse.json({ error: `Định danh khóa học không hợp lệ: "${rawProductId}".` }, { status: 400 });
        }

        const { data: course, error: courseErr } = await courseQuery.maybeSingle();
        if (courseErr) {
          return NextResponse.json({ error: "Lỗi truy vấn thông tin khóa học từ cơ sở dữ liệu." }, { status: 500 });
        }
        if (!course) {
          return NextResponse.json({ error: `Không tìm thấy khóa học với mã "${rawProductId}".` }, { status: 404 });
        }

        canonicalProductId = course.id;
        canonicalTitle = course.title;
        canonicalPrice = Number(course.price ?? 0);
      } else if (item.product_type === "resource") {
        if (!UUID_REGEX.test(rawProductId)) {
          return NextResponse.json({ error: `Mã tài nguyên không hợp lệ: "${rawProductId}". Phải là UUID chuẩn.` }, { status: 400 });
        }

        const { data: resource, error: resErr } = await supabase
          .from("resources")
          .select("id, title, price, is_free")
          .eq("id", rawProductId)
          .maybeSingle();

        if (resErr) {
          return NextResponse.json({ error: "Lỗi truy vấn thông tin tài nguyên từ cơ sở dữ liệu." }, { status: 500 });
        }
        if (!resource) {
          return NextResponse.json({ error: `Không tìm thấy tài nguyên với mã "${rawProductId}".` }, { status: 404 });
        }

        canonicalProductId = resource.id;
        canonicalTitle = resource.title;
        canonicalPrice = resource.is_free ? 0 : Number(resource.price ?? 0);
      } else if (item.product_type === "ai_tool") {
        if (!UUID_REGEX.test(rawProductId)) {
          return NextResponse.json({ error: `Mã công cụ AI không hợp lệ: "${rawProductId}". Phải là UUID chuẩn.` }, { status: 400 });
        }

        const { data: tool, error: toolErr } = await supabase
          .from("ai_tools")
          .select("id, title, price, is_free")
          .eq("id", rawProductId)
          .maybeSingle();

        if (toolErr) {
          return NextResponse.json({ error: "Lỗi truy vấn thông tin công cụ AI từ cơ sở dữ liệu." }, { status: 500 });
        }
        if (!tool) {
          return NextResponse.json({ error: `Không tìm thấy công cụ AI với mã "${rawProductId}".` }, { status: 404 });
        }

        canonicalProductId = tool.id;
        canonicalTitle = tool.title;
        canonicalPrice = tool.is_free ? 0 : Number(tool.price ?? 0);
      }

      // 4.3 Fail-closed check: Ensure product was found and price resolved
      if (
        canonicalProductId === null ||
        canonicalTitle === null ||
        canonicalPrice === null ||
        isNaN(canonicalPrice) ||
        canonicalPrice < 0
      ) {
        return NextResponse.json({ error: "Không thể xác định thông tin hoặc giá của sản phẩm." }, { status: 500 });
      }

      // 4.4 Check user ownership using CANONICAL product ID
      const { data: entitlement, error: entErr } = await supabase
        .from("user_entitlements")
        .select("id")
        .eq("user_id", verifiedUserId)
        .eq("product_type", item.product_type)
        .eq("product_id", canonicalProductId)
        .maybeSingle();

      if (entErr) {
        return NextResponse.json({ error: "Lỗi kiểm tra quyền sở hữu sản phẩm." }, { status: 500 });
      }

      if (entitlement) {
        return NextResponse.json(
          { error: `Thầy/Cô đã sở hữu sản phẩm "${canonicalTitle}". Không cần mua lại.` },
          { status: 409 }
        );
      }

      verifiedItems.push({
        product_type: item.product_type,
        product_id: canonicalProductId,
        product_title: canonicalTitle,
        price: canonicalPrice,
      });

      subtotal += canonicalPrice;
    }

    // 5. Server-Side Coupon Validation
    let discountAmount = 0;
    let couponId: string | null = null;
    let validCouponCode: string | null = null;

    if (couponCode && typeof couponCode === "string" && couponCode.trim()) {
      const cleanCoupon = couponCode.trim().toUpperCase();
      const { data: coupon, error: couponErr } = await supabase
        .from("coupons")
        .select("*")
        .eq("code", cleanCoupon)
        .maybeSingle();

      if (!couponErr && coupon && coupon.is_active) {
        const now = new Date();
        const startValid = !coupon.start_date || new Date(coupon.start_date) <= now;
        const endValid = !coupon.end_date || new Date(coupon.end_date) >= now;
        const usesValid = coupon.max_uses === null || coupon.used_count < coupon.max_uses;

        if (startValid && endValid && usesValid) {
          couponId = coupon.id;
          validCouponCode = coupon.code;

          // Scope check
          let scopeSubtotal = 0;
          const applicableCourseIds: string[] = coupon.applicable_course_ids || [];

          for (const item of verifiedItems) {
            const inScope =
              coupon.scope_type === "all" ||
              (coupon.scope_type === "specific_courses" &&
                item.product_type === "course" &&
                applicableCourseIds.includes(item.product_id));
            if (inScope) {
              scopeSubtotal += item.price;
            }
          }

          if (scopeSubtotal > 0) {
            if (coupon.discount_type === "free") {
              discountAmount = scopeSubtotal;
            } else {
              const pct = Number(coupon.discount_percent || 0);
              discountAmount = Math.round((scopeSubtotal * pct) / 100);
            }
          }
        }
      }
    }

    discountAmount = Math.min(subtotal, Math.max(0, discountAmount));
    const finalAmount = Math.max(0, subtotal - discountAmount);
    const orderCode = Math.floor(100000 + Math.random() * 900000);
    const isFreeOrder = finalAmount === 0;

    const completionSource = isFreeOrder ? "coupon_free" : "payment";
    const finalGateway = isFreeOrder ? "free" : validGateway;

    // 6. Create Initial Order Record ALWAYS in 'pending' status (paid_at is NULL)
    const { data: order, error: orderErr } = await (supabase.from("orders") as any)
      .insert([
        {
          order_code: orderCode,
          buyer_email: cleanEmail,
          buyer_name: cleanName,
          buyer_phone: cleanPhone,
          subtotal,
          discount_amount: discountAmount,
          total_amount: finalAmount,
          coupon_id: couponId,
          coupon_code: validCouponCode,
          payment_status: "pending",
          payment_gateway: finalGateway,
          completion_source: completionSource,
          paid_at: null,
          user_id: verifiedUserId,
        },
      ])
      .select()
      .single();

    if (orderErr || !order) {
      return NextResponse.json({ error: "Không thể tạo bản ghi đơn hàng." }, { status: 500 });
    }

    // 7. Insert Order Items with strict error verification
    const itemsToInsert = verifiedItems.map((it) => ({
      order_id: order.id,
      product_type: it.product_type,
      product_id: it.product_id,
      product_title: it.product_title,
      price: it.price,
    }));

    const { error: itemsErr } = await (supabase.from("order_items") as any).insert(itemsToInsert);
    if (itemsErr) {
      return NextResponse.json(
        { error: "Lỗi lưu chi tiết đơn hàng. Vui lòng thử lại." },
        { status: 500 }
      );
    }

    // 8. Handle 0đ Free Order completion via atomic RPC complete_free_order
    if (isFreeOrder) {
      const { data: rpcRes, error: rpcErr } = await supabase.rpc("complete_free_order", {
        p_order_id: order.id,
      });

      if (rpcErr || !rpcRes?.success) {
        return NextResponse.json(
          { error: "Lỗi kích hoạt đơn hàng miễn phí qua hệ thống. Vui lòng liên hệ hỗ trợ." },
          { status: 500 }
        );
      }

      // Trigger Telegram notification for completed free order asynchronously
      try {
        await sendTelegramAdminNotification({
          orderCode,
          totalAmount: 0,
          buyerEmail: cleanEmail,
          buyerName: cleanName,
          buyerPhone: cleanPhone,
          productTitle: verifiedItems[0]?.product_title || "Sản phẩm miễn phí",
          paidAt: rpcRes.paid_at || new Date().toISOString(),
        });
      } catch {
        // Notification errors must not affect completed order
      }

      return NextResponse.json({
        success: true,
        isFree: true,
        order,
        orderCode,
        totalAmount: 0,
        message: "Nhận sản phẩm miễn phí thành công!",
      });
    }

    // 9. Return VietQR payment instructions for paid orders
    const qrUrl = getVietQRUrl(finalAmount, `GVCN ${orderCode}`);

    return NextResponse.json({
      success: true,
      isFree: false,
      order,
      orderCode,
      totalAmount: finalAmount,
      subtotal,
      discountAmount,
      qrUrl,
    });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Không thể khởi tạo đơn hàng." }, { status: 500 });
  }
}
