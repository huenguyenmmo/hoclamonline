/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getStoredSiteSettings, saveStoredSiteSettings } from "@/lib/site-settings";
import { verifyAdminAuth } from "@/lib/admin-auth";

export async function GET() {
  try {
    const settings = getStoredSiteSettings();
    return NextResponse.json({ success: true, settings });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Lỗi tải cài đặt" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const body = await request.json();
    const updated = saveStoredSiteSettings(body);
    return NextResponse.json({ success: true, settings: updated });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Lỗi lưu cài đặt" }, { status: 500 });
  }
}
