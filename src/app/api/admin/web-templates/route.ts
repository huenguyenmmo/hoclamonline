/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { DEFAULT_WEB_TEMPLATES, WebTemplateItem } from "@/types/web-template";

export const dynamic = "force-dynamic";

function revalidateWebTemplatePaths() {
  try {
    revalidatePath("/");
    revalidatePath("/thiet-ke-web");
    revalidatePath("/admin");
    revalidatePath("/admin/thiet-ke-web");
  } catch {
    // Ignore cache errors
  }
}

export async function GET() {
  try {
    const supabase: any = getAdminSupabase();
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "web_templates")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const templates: WebTemplateItem[] =
      data && Array.isArray(data.value) && data.value.length > 0
        ? data.value
        : DEFAULT_WEB_TEMPLATES;

    return NextResponse.json({ templates });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Lỗi server" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const auth = await verifyAdminAuth();
    if (!auth.authorized) {
      return (
        auth.errorResponse ||
        NextResponse.json({ error: "Chưa xác thực quyền quản trị viên." }, { status: 401 })
      );
    }

    const body = await req.json();
    const supabase: any = getAdminSupabase();

    // Hỗ trợ lưu toàn bộ danh sách nếu gửi mảng templates
    if (body.templates && Array.isArray(body.templates)) {
      const { error } = await supabase.from("site_settings").upsert({
        key: "web_templates",
        value: body.templates,
        description: "Danh sách mẫu giao diện Thiết Kế Web & Landing Page",
        updated_at: new Date().toISOString(),
      });

      if (error) {
        return NextResponse.json(
          { error: "Lỗi lưu danh sách mẫu web: " + error.message },
          { status: 500 }
        );
      }

      revalidateWebTemplatePaths();
      return NextResponse.json({ success: true, templates: body.templates });
    }

    const tpl: Partial<WebTemplateItem> = body.template || body;
    const cleanTitle = (tpl.title || "").trim();
    const cleanImage = (tpl.image || "").trim();
    const cleanHtmlLink = (tpl.htmlLink || "").trim();

    if (!cleanTitle) {
      return NextResponse.json({ error: "Vui lòng nhập tiêu đề mẫu web." }, { status: 400 });
    }
    if (!cleanImage && !cleanHtmlLink) {
      return NextResponse.json(
        { error: "Vui lòng cung cấp ảnh mẫu hoặc link HTML demo." },
        { status: 400 }
      );
    }

    const { data: existingData } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "web_templates")
      .maybeSingle();

    let currentTemplates: WebTemplateItem[] =
      existingData && Array.isArray(existingData.value) && existingData.value.length > 0
        ? existingData.value
        : [...DEFAULT_WEB_TEMPLATES];

    const category: 'landing' | 'website' = tpl.category === 'landing' ? 'landing' : 'website';
    const templateId = tpl.id?.trim() || `web-tpl-${Date.now()}`;
    const existingItem = currentTemplates.find((t) => t.id === templateId);

    const templateToSave: WebTemplateItem = {
      id: templateId,
      num:
        (tpl.num || "").trim() ||
        existingItem?.num ||
        `${category === 'landing' ? 'LP' : 'WEB'}-${String(currentTemplates.length + 1).padStart(2, '0')}`,
      category,
      categoryLabel:
        tpl.categoryLabel?.trim() ||
        (category === 'landing' ? 'Thiết Kế Landing Page' : 'Thiết Kế Website'),
      industry: (tpl.industry || "").trim() || "Đa ngành nghề",
      badge: (tpl.badge || "").trim() || (category === 'landing' ? 'LANDING PAGE' : 'WEBSITE MẪU'),
      title: cleanTitle,
      description: (tpl.description || "").trim(),
      image: cleanImage,
      htmlLink: cleanHtmlLink,
      price: Number.isFinite(Number(tpl.price)) ? Math.max(0, Number(tpl.price)) : 0,
      buttonText: (tpl.buttonText || "").trim() || "Xem mẫu",
      previewDomain: (tpl.previewDomain || "").trim() || cleanHtmlLink || "hoclamonline.com",
      idealFor: (tpl.idealFor || "").trim(),
      features: Array.isArray(tpl.features)
        ? tpl.features.map((f) => String(f).trim()).filter(Boolean)
        : [],
      isPublished: tpl.isPublished !== false,
      createdAt: tpl.createdAt || existingItem?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const existingIndex = currentTemplates.findIndex((t) => t.id === templateId);
    if (existingIndex >= 0) {
      currentTemplates[existingIndex] = templateToSave;
    } else {
      currentTemplates = [templateToSave, ...currentTemplates];
    }

    const { error } = await supabase.from("site_settings").upsert({
      key: "web_templates",
      value: currentTemplates,
      description: "Danh sách mẫu giao diện Thiết Kế Web & Landing Page",
      updated_at: new Date().toISOString(),
    });

    if (error) {
      return NextResponse.json(
        { error: "Lỗi lưu mẫu web: " + error.message },
        { status: 500 }
      );
    }

    revalidateWebTemplatePaths();
    return NextResponse.json({
      success: true,
      template: templateToSave,
      templates: currentTemplates,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Lỗi server khi lưu mẫu web" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const auth = await verifyAdminAuth();
    if (!auth.authorized) {
      return (
        auth.errorResponse ||
        NextResponse.json({ error: "Chưa xác thực quyền quản trị viên." }, { status: 401 })
      );
    }

    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Thiếu id mẫu web cần xóa." }, { status: 400 });
    }

    const supabase: any = getAdminSupabase();
    const { data: existingData } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "web_templates")
      .maybeSingle();

    const baseList: WebTemplateItem[] =
      existingData && Array.isArray(existingData.value)
        ? existingData.value
        : [...DEFAULT_WEB_TEMPLATES];

    const updatedTemplates = baseList.filter((t) => t.id !== id);

    const { error } = await supabase.from("site_settings").upsert({
      key: "web_templates",
      value: updatedTemplates,
      description: "Danh sách mẫu giao diện Thiết Kế Web & Landing Page",
      updated_at: new Date().toISOString(),
    });

    if (error) {
      return NextResponse.json(
        { error: "Lỗi khi xóa mẫu web: " + error.message },
        { status: 500 }
      );
    }

    revalidateWebTemplatePaths();
    return NextResponse.json({ success: true, templates: updatedTemplates });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Lỗi server khi xóa mẫu web" },
      { status: 500 }
    );
  }
}
