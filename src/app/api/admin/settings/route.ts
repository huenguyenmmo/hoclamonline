/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getStoredSiteSettings, saveStoredSiteSettings } from "@/lib/site-settings";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { verifyAdminAuth } from "@/lib/admin-auth";

export async function GET() {
  try {
    let settings = getStoredSiteSettings();
    try {
      const db = getAdminSupabase();
      const { data, error } = await (db.from("site_settings" as any) as any).select("key, value");
      if (!error && data && data.length > 0) {
        const dbMap: Record<string, any> = {};
        for (const row of data) {
          dbMap[row.key] = row.value;
        }
        if (dbMap.site_settings_full) {
          settings = { ...settings, ...dbMap.site_settings_full };
        } else {
          if (dbMap.general_brand) settings.general = { ...settings.general, ...dbMap.general_brand };
          if (dbMap.bank_payment) settings.bank = { ...settings.bank, ...dbMap.bank_payment };
          if (dbMap.promo_popup) settings.promoPopup = { ...settings.promoPopup, ...dbMap.promo_popup };
          if (dbMap.hero_slides) settings.heroSlides = dbMap.hero_slides;
          if (dbMap.faqs) settings.faqs = dbMap.faqs;
          if (dbMap.audience_targets) settings.audiences = dbMap.audience_targets;
        }
      }
    } catch (dbErr) {
      console.warn("Could not load from Supabase site_settings, using fallback:", dbErr);
    }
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

    // Persist to Supabase site_settings table
    try {
      const db = getAdminSupabase();
      const now = new Date().toISOString();
      const upsertRows = [
        {
          key: "general_brand",
          value: updated.general,
          description: "Thông tin thương hiệu, hotline và các liên kết mạng xã hội",
          updated_at: now,
        },
        {
          key: "bank_payment",
          value: updated.bank,
          description: "Thông tin tài khoản ngân hàng và mã VietQR thanh toán tự động",
          updated_at: now,
        },
        {
          key: "promo_popup",
          value: updated.promoPopup,
          description: "Cấu hình popup khuyến mãi hiển thị khi khách truy cập",
          updated_at: now,
        },
        {
          key: "hero_slides",
          value: updated.heroSlides,
          description: "Danh sách các slide chạy trên Banner Hero trang chủ",
          updated_at: now,
        },
        {
          key: "faqs",
          value: updated.faqs,
          description: "Danh sách câu hỏi thường gặp FAQ",
          updated_at: now,
        },
        {
          key: "audience_targets",
          value: updated.audiences,
          description: "Nhóm đối tượng học viên mục tiêu",
          updated_at: now,
        },
        {
          key: "site_settings_full",
          value: updated,
          description: "Toàn bộ cấu hình website tổng hợp",
          updated_at: now,
        },
      ];

      await (db.from("site_settings" as any) as any).upsert(upsertRows, { onConflict: "key" });
    } catch (dbErr) {
      console.error("Lỗi lưu site_settings vào Supabase:", dbErr);
    }

    return NextResponse.json({ success: true, settings: updated });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Lỗi lưu cài đặt" }, { status: 500 });
  }
}
