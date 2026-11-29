/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { DEFAULT_COMBOS, ComboDeal } from "@/types/combo";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase: any = getAdminSupabase();
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "combo_deals")
      .maybeSingle();

    if (error) {
      console.warn("Lỗi fetch combo_deals từ Supabase:", error);
      return NextResponse.json({ combos: DEFAULT_COMBOS });
    }

    if (data && Array.isArray(data.value) && data.value.length > 0) {
      return NextResponse.json({ combos: data.value });
    }

    // Seed data mặc định nếu chưa có
    try {
      await supabase.from("site_settings").upsert({
        key: "combo_deals",
        value: DEFAULT_COMBOS,
        description: "Danh sách các gói combo ưu đãi",
        updated_at: new Date().toISOString(),
      });
    } catch (seedErr) {
      console.warn("Không thể seed combo_deals:", seedErr);
    }

    return NextResponse.json({ combos: DEFAULT_COMBOS });
  } catch (err: unknown) {
    const e = err as any;
    console.warn("Lỗi API combos:", e);
    return NextResponse.json({ combos: DEFAULT_COMBOS });
  }
}
