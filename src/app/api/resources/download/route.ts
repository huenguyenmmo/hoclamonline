/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const resourceId = searchParams.get("resourceId");

    if (!resourceId) {
      return NextResponse.json({ error: "Thiếu mã học liệu cần tải." }, { status: 400 });
    }

    const adminSupabase = getAdminSupabase();

    // Fetch resource details from DB
    const { data: resource, error } = await (adminSupabase
      .from("resources") as any)
      .select("id, title, is_free, price, file_url, file_format")
      .eq("id", resourceId)
      .maybeSingle();

    if (error || !resource) {
      return NextResponse.json({ error: "Không tìm thấy file học liệu." }, { status: 404 });
    }

    // Check if resource is free
    if (resource.is_free || Number(resource.price || 0) === 0) {
      return NextResponse.json({
        success: true,
        downloadUrl: resource.file_url || "#",
        title: resource.title,
        format: resource.file_format,
      });
    }

    // Paid resource: verify user authenticated via server session cookie (IDOR prevention)
    const serverClient = await createClient();
    const { data: { user }, error: authError } = await serverClient.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập tài khoản đã đăng ký để tải tệp học liệu này." },
        { status: 401 }
      );
    }

    // Check admin status or entitlement using verified user.id
    const { data: profile } = await (adminSupabase
      .from("profiles") as any)
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    const isAdmin = profile?.role === "admin";

    if (!isAdmin) {
      const { data: entitlement } = await (adminSupabase
        .from("user_entitlements") as any)
        .select("id")
        .eq("user_id", user.id)
        .eq("product_type", "resource")
        .eq("product_id", resourceId)
        .maybeSingle();

      if (!entitlement) {
        return NextResponse.json(
          { error: "Thầy/Cô chưa sở hữu học liệu này. Vui lòng thanh toán để mở khóa quyền tải." },
          { status: 403 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      downloadUrl: resource.file_url || "#",
      title: resource.title,
      format: resource.file_format,
    });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Lỗi kiểm tra quyền tải tệp." }, { status: 500 });
  }
}
