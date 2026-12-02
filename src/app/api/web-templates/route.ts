/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { DEFAULT_WEB_TEMPLATES, WebTemplateItem } from "@/types/web-template";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase: any = getAdminSupabase();
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "web_templates")
      .maybeSingle();

    if (error) {
      console.warn("Lỗi fetch web_templates từ Supabase:", error);
      return NextResponse.json({ templates: DEFAULT_WEB_TEMPLATES });
    }

    if (data && Array.isArray(data.value) && data.value.length > 0) {
      const published = (data.value as WebTemplateItem[]).filter((t) => t.isPublished !== false);
      return NextResponse.json({ templates: published });
    }

    // Seed dữ liệu mặc định nếu chưa tồn tại trong site_settings
    try {
      await supabase.from("site_settings").upsert({
        key: "web_templates",
        value: DEFAULT_WEB_TEMPLATES,
        description: "Danh sách mẫu giao diện Thiết Kế Web & Landing Page",
        updated_at: new Date().toISOString(),
      });
    } catch (seedErr) {
      console.warn("Không thể seed web_templates:", seedErr);
    }

    return NextResponse.json({ templates: DEFAULT_WEB_TEMPLATES });
  } catch (err: any) {
    console.warn("Lỗi API web-templates:", err);
    return NextResponse.json({ templates: DEFAULT_WEB_TEMPLATES });
  }
}
