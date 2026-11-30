import { NextResponse } from "next/server";
import { getLeadFormSettings } from "@/lib/form-settings";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await getLeadFormSettings();
    return NextResponse.json({ success: true, settings });
  } catch (error: any) {
    console.error("Lỗi GET /api/lead-form-settings:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Lỗi đọc cấu hình form" },
      { status: 500 }
    );
  }
}
