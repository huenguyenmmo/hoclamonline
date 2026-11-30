/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { getLeadFormSettings, saveLeadFormSettings } from "@/lib/form-settings";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await getLeadFormSettings();
    return NextResponse.json({ success: true, settings });
  } catch (error: any) {
    console.error("Lỗi GET /api/admin/lead-form-settings:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Lỗi đọc cấu hình form" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Dữ liệu cấu hình không hợp lệ" },
        { status: 400 }
      );
    }

    const ok = await saveLeadFormSettings(body);
    if (!ok) {
      return NextResponse.json(
        { success: false, error: "Không thể lưu cấu hình form vào cơ sở dữ liệu" },
        { status: 500 }
      );
    }

    const updated = await getLeadFormSettings();
    return NextResponse.json({
      success: true,
      message: "Đã lưu cấu hình Form Đăng Ký thành công!",
      settings: updated,
    });
  } catch (error: any) {
    console.error("Lỗi PUT /api/admin/lead-form-settings:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Lỗi cập nhật cấu hình form" },
      { status: 500 }
    );
  }
}
