/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { paymentDatabase, readOrder, deliverPaidOrder, checkEntitlementStatus } from "@/lib/order-payment";

export async function GET(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query")?.trim() || "";
    const status = searchParams.get("status")?.trim() || "all";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const rawLimit = parseInt(searchParams.get("limit") || "10", 10);
    const limit = [10, 30, 50].includes(rawLimit) ? rawLimit : 10;

    const supabase = paymentDatabase();

    let dbQuery = supabase
      .from("orders")
      .select("*, order_items(*)", { count: "exact" });

    // Status filtering mapping
    if (status === "paid") {
      dbQuery = dbQuery.eq("payment_status", "paid");
    } else if (status === "pending") {
      dbQuery = dbQuery.eq("payment_status", "pending");
    } else if (status === "cancelled") {
      dbQuery = dbQuery.in("payment_status", ["cancelled", "failed", "expired"]);
    }

    // Search query filtering
    if (query) {
      if (/^\d+$/.test(query)) {
        dbQuery = dbQuery.eq("order_code", parseInt(query, 10));
      } else {
        dbQuery = dbQuery.or(`buyer_email.ilike.%${query}%,buyer_name.ilike.%${query}%`);
      }
    }

    // Order by newest first + tie-breaker id
    dbQuery = dbQuery.order("created_at", { ascending: false }).order("id", { ascending: false });

    // Pagination calculations
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    dbQuery = dbQuery.range(from, to);

    const { data: rawOrders, count, error } = await dbQuery;
    if (error) throw error;

    const total = count || 0;
    const totalPages = total > 0 ? Math.ceil(total / limit) : 1;

    // Attach entitlement status to each order for UI precision
    const orders = await Promise.all(
      (rawOrders || []).map(async (o: any) => {
        const entStatus = await checkEntitlementStatus(supabase, o);
        return {
          ...o,
          entitlement_status: entStatus,
        };
      })
    );

    return NextResponse.json({
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Không tải được danh sách đơn hàng." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const { orderId, action, reason } = await request.json();
    if (!orderId || !action) {
      return NextResponse.json({ error: "Thiếu mã đơn hàng hoặc thao tác." }, { status: 400 });
    }

    const supabase = paymentDatabase();
    const adminEmail = authCheck.user?.email || "admin";

    // 1. Fetch current order status from DB to ensure concurrent safety
    const targetOrder = await readOrder(supabase, orderId);

    if (!targetOrder) {
      return NextResponse.json({ error: "Không tìm thấy đơn hàng trong cơ sở dữ liệu." }, { status: 404 });
    }

    // -------------------------------------------------------------
    // ACTION: APPROVE (DUYỆT TIỀN / DUYỆT LẠI THANH TOÁN)
    // -------------------------------------------------------------
    if (action === "approve") {
      // If already paid, verify entitlements and return idempotent success
      if (targetOrder.payment_status === "paid") {
        try {
          const { order: deliveredOrder } = await deliverPaidOrder(supabase, orderId);
          return NextResponse.json({
            success: true,
            message: `Đơn hàng #GVCN-${targetOrder.order_code} đã ở trạng thái Đã thanh toán và được cấp quyền đầy đủ.`,
            already_paid: true,
            order: deliveredOrder,
          });
        } catch (deliveryErr: any) {
          return NextResponse.json(
            {
              success: false,
              partial: true,
              error: `Đã ghi nhận thanh toán nhưng chưa cấp được quyền sản phẩm: ${deliveryErr.message}. Vui lòng chọn Cấp lại quyền; khách hàng không cần thanh toán lại.`,
              order: targetOrder,
            },
            { status: 500 }
          );
        }
      }

      // Step 1: Update payment_status to 'paid' in DB first
      const { data: updatedOrders, error: updateErr } = await supabase
        .from("orders")
        .update({
          payment_status: "paid",
          paid_at: new Date().toISOString(),
        })
        .eq("id", orderId)
        .select();

      if (updateErr || !updatedOrders || updatedOrders.length === 0) {
        throw new Error("Lỗi cập nhật trạng thái đơn hàng trong DB: " + (updateErr?.message || "Không có bản ghi nào bị thay đổi."));
      }

      const paidOrder = updatedOrders[0];

      // Step 2: Grant entitlements
      try {
        const { order: finalVerifiedOrder } = await deliverPaidOrder(supabase, orderId);
        console.log(`[AUDIT LOG] Admin ${adminEmail} APPROVED order #GVCN-${targetOrder.order_code} (Reason: ${reason || "Manual Approval"})`);

        return NextResponse.json({
          success: true,
          message: `Đã duyệt thanh toán và cấp quyền truy cập thành công cho đơn hàng #GVCN-${targetOrder.order_code}!`,
          order: finalVerifiedOrder,
        });
      } catch (deliveryErr: any) {
        // PER REQUIREMENT 3: Keep paid status, alert admin to retry grant
        return NextResponse.json(
          {
            success: false,
            partial: true,
            error: `Đã ghi nhận thanh toán nhưng chưa cấp được quyền sản phẩm. Vui lòng chọn Cấp lại quyền; khách hàng không cần thanh toán lại. (Lỗi: ${deliveryErr.message})`,
            order: paidOrder,
          },
          { status: 500 }
        );
      }
    }

    // -------------------------------------------------------------
    // ACTION: CANCEL (HỦY ĐƠN HÀNG)
    // -------------------------------------------------------------
    else if (action === "cancel") {
      // PREVENT CANCELLING PAID ORDERS (REQUIREMENT 2.A & 5)
      if (targetOrder.payment_status === "paid") {
        return NextResponse.json(
          { error: `Không thể hủy đơn hàng #GVCN-${targetOrder.order_code} đã thanh toán. Thao tác hủy bị từ chối để bảo vệ quyền lợi của học viên.` },
          { status: 400 }
        );
      }

      // Conditional update: only cancel if status is currently pending or cancelled/failed
      const { data: updatedOrders, error: updateErr } = await supabase
        .from("orders")
        .update({
          payment_status: "cancelled",
        })
        .eq("id", orderId)
        .neq("payment_status", "paid")
        .select();

      if (updateErr || !updatedOrders || updatedOrders.length === 0) {
        throw new Error("Lỗi cập nhật trạng thái đơn hàng trong DB: Đơn có thể đã được duyệt từ trước.");
      }

      console.log(`[AUDIT LOG] Admin ${adminEmail} CANCELLED order #GVCN-${targetOrder.order_code}`);

      return NextResponse.json({
        success: true,
        message: `Đã chuyển đơn hàng #GVCN-${targetOrder.order_code} sang trạng thái Chưa thanh toán.`,
        order: updatedOrders[0],
      });
    }

    // -------------------------------------------------------------
    // ACTION: RETRY_GRANT (CẤP LẠI QUYỀN)
    // -------------------------------------------------------------
    else if (action === "retry_grant") {
      if (targetOrder.payment_status !== "paid") {
        return NextResponse.json({ error: "Chỉ thực hiện Cấp lại quyền cho đơn hàng đã thanh toán." }, { status: 400 });
      }

      try {
        const { order: deliveredOrder } = await deliverPaidOrder(supabase, orderId);
        return NextResponse.json({
          success: true,
          message: `Đã cấp thành công quyền truy cập sản phẩm cho đơn hàng #GVCN-${targetOrder.order_code}!`,
          order: deliveredOrder,
        });
      } catch (err: any) {
        return NextResponse.json({ error: `Cấp lại quyền thất bại: ${err.message}` }, { status: 500 });
      }
    }

    return NextResponse.json({ error: "Thao tác không hợp lệ." }, { status: 400 });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Không thể cập nhật đơn hàng." }, { status: 500 });
  }
}
