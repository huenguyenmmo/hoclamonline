/* eslint-disable @typescript-eslint/no-explicit-any */
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { LeadFormSettings, DEFAULT_LEAD_FORM_SETTINGS } from "@/types/form-settings";

const SETTINGS_KEY_LEAD_FORM = "lead_form_settings";

/**
 * Đọc cấu hình Form đăng ký từ Supabase
 */
export async function getLeadFormSettings(): Promise<LeadFormSettings> {
  try {
    const supabase = getAdminSupabase() as any;
    const { data: row } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", SETTINGS_KEY_LEAD_FORM)
      .maybeSingle();

    if (row && typeof row.value === "object" && row.value !== null) {
      // Merge với DEFAULT để đảm bảo các trường mới luôn tồn tại
      const rawFunnel = row.value.funnel || {};
      const sheetUrl =
        rawFunnel.googleDriveOrSheetUrl &&
        !rawFunnel.googleDriveOrSheetUrl.includes("1_HocLamOnline_Leads_Form_2026")
          ? rawFunnel.googleDriveOrSheetUrl
          : DEFAULT_LEAD_FORM_SETTINGS.funnel.googleDriveOrSheetUrl;

      return {
        ...DEFAULT_LEAD_FORM_SETTINGS,
        ...row.value,
        fields: {
          ...DEFAULT_LEAD_FORM_SETTINGS.fields,
          ...(row.value.fields || {}),
        },
        courses:
          Array.isArray(row.value.courses) && row.value.courses.length > 0
            ? row.value.courses
            : DEFAULT_LEAD_FORM_SETTINGS.courses,
        funnel: {
          ...DEFAULT_LEAD_FORM_SETTINGS.funnel,
          ...rawFunnel,
          googleDriveOrSheetUrl: sheetUrl,
          webhookUrl: rawFunnel.webhookUrl || "",
        },
        successState: {
          ...DEFAULT_LEAD_FORM_SETTINGS.successState,
          ...(row.value.successState || {}),
          title:
            !row.value.successState?.title ||
            row.value.successState.title.includes("Chúc Mừng")
              ? "Đăng Ký Thành Công!"
              : row.value.successState.title,
          zaloButtonText:
            !row.value.successState?.zaloButtonText ||
            row.value.successState.zaloButtonText.includes("👉")
              ? "Tham gia nhóm Zalo lớp học nhận thông báo"
              : row.value.successState.zaloButtonText,
          secondaryButtonText:
            !row.value.successState?.secondaryButtonText ||
            row.value.successState.secondaryButtonText === "Gửi Đăng Ký Khác"
              ? "Về Trang Chủ"
              : row.value.successState.secondaryButtonText,
        },
      };
    }

    // Nếu chưa có, khởi tạo giá trị mặc định vào DB
    await supabase.from("site_settings").upsert({
      key: SETTINGS_KEY_LEAD_FORM,
      value: DEFAULT_LEAD_FORM_SETTINGS,
      description: "Cấu hình hiển thị và phễu thu data cho Form Đăng Ký Khóa Học",
      updated_at: new Date().toISOString(),
    });

    return DEFAULT_LEAD_FORM_SETTINGS;
  } catch (err) {
    console.error("Lỗi getLeadFormSettings:", err);
    return DEFAULT_LEAD_FORM_SETTINGS;
  }
}

/**
 * Lưu cấu hình Form đăng ký vào Supabase
 */
export async function saveLeadFormSettings(settings: Partial<LeadFormSettings>): Promise<boolean> {
  try {
    const current = await getLeadFormSettings();
    const merged: LeadFormSettings = {
      ...current,
      ...settings,
      fields: {
        ...current.fields,
        ...(settings.fields || {}),
      },
      courses: settings.courses ? settings.courses : current.courses,
      funnel: {
        ...current.funnel,
        ...(settings.funnel || {}),
      },
      successState: {
        ...current.successState,
        ...(settings.successState || {}),
      },
      updatedAt: new Date().toISOString(),
    };

    const supabase = getAdminSupabase() as any;
    const { error } = await supabase.from("site_settings").upsert({
      key: SETTINGS_KEY_LEAD_FORM,
      value: merged,
      description: "Cấu hình hiển thị và phễu thu data cho Form Đăng Ký Khóa Học",
      updated_at: new Date().toISOString(),
    });

    if (error) {
      console.error("Lỗi saveLeadFormSettings:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Lỗi saveLeadFormSettings:", err);
    return false;
  }
}
