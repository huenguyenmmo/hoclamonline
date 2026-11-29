/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";
import { DEFAULT_COMBOS, ComboDeal } from "@/types/combo";

function revalidateComboPaths() {
  try {
    revalidatePath("/");
    revalidatePath("/admin");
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
      .eq("key", "combo_deals")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const combos: ComboDeal[] = (data && Array.isArray(data.value)) ? data.value : DEFAULT_COMBOS;
    return NextResponse.json({ combos });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e.message || "Lỗi server" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const auth = await verifyAdminAuth();
    if (!auth.authorized) {
      return auth.errorResponse || NextResponse.json({ error: "Chưa xác thực quyền quản trị viên." }, { status: 401 });
    }

    const body = await req.json();
    const supabase: any = getAdminSupabase();

    // 1. Trường hợp cập nhật danh sách toàn bộ
    if (body.combos && Array.isArray(body.combos)) {
      const { error } = await supabase.from("site_settings").upsert({
        key: "combo_deals",
        value: body.combos,
        description: "Danh sách các gói combo ưu đãi",
        updated_at: new Date().toISOString(),
      });

      if (error) {
        return NextResponse.json({ error: "Lỗi lưu danh sách combo: " + error.message }, { status: 500 });
      }

      revalidateComboPaths();
      return NextResponse.json({ success: true, combos: body.combos });
    }

    // 2. Trường hợp thêm mới hoặc cập nhật 1 combo đơn lẻ
    const combo: ComboDeal = body.combo || body;
    if (!combo.title || !combo.price) {
      return NextResponse.json({ error: "Vui lòng nhập tên combo và giá ưu đãi." }, { status: 400 });
    }

    // Lấy danh sách hiện tại
    const { data: existingData } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "combo_deals")
      .maybeSingle();

    let currentCombos: ComboDeal[] = (existingData && Array.isArray(existingData.value)) 
      ? existingData.value 
      : [...DEFAULT_COMBOS];

    const comboId = combo.id?.trim() || `combo-${Date.now()}`;
    const comboToSave: ComboDeal = {
      ...combo,
      id: comboId,
      category: combo.category || "Combo Khóa Học",
      thumbnail: combo.thumbnail || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
      description: combo.description || "",
      originalPrice: Number(combo.originalPrice || 0),
      price: Number(combo.price || 0),
      includedItems: Array.isArray(combo.includedItems) ? combo.includedItems : [],
      updatedAt: new Date().toISOString(),
      createdAt: combo.createdAt || new Date().toISOString(),
      isPublished: combo.isPublished !== false,
    };

    const existingIndex = currentCombos.findIndex((c) => c.id === comboId);
    if (existingIndex >= 0) {
      currentCombos[existingIndex] = comboToSave;
    } else {
      currentCombos = [comboToSave, ...currentCombos];
    }

    const { error } = await supabase.from("site_settings").upsert({
      key: "combo_deals",
      value: currentCombos,
      description: "Danh sách các gói combo ưu đãi",
      updated_at: new Date().toISOString(),
    });

    if (error) {
      return NextResponse.json({ error: "Lỗi lưu combo: " + error.message }, { status: 500 });
    }

    revalidateComboPaths();
    return NextResponse.json({ success: true, combo: comboToSave, combos: currentCombos });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e.message || "Lỗi server khi lưu combo" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const auth = await verifyAdminAuth();
    if (!auth.authorized) {
      return auth.errorResponse || NextResponse.json({ error: "Chưa xác thực quyền quản trị viên." }, { status: 401 });
    }

    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Thiếu id combo cần xóa." }, { status: 400 });
    }

    const supabase: any = getAdminSupabase();
    const { data: existingData } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "combo_deals")
      .maybeSingle();

    if (!existingData || !Array.isArray(existingData.value)) {
      return NextResponse.json({ success: true });
    }

    const updatedCombos = existingData.value.filter((c: any) => c.id !== id);

    const { error } = await supabase.from("site_settings").upsert({
      key: "combo_deals",
      value: updatedCombos,
      description: "Danh sách các gói combo ưu đãi",
      updated_at: new Date().toISOString(),
    });

    if (error) {
      return NextResponse.json({ error: "Lỗi khi xóa combo: " + error.message }, { status: 500 });
    }

    revalidateComboPaths();
    return NextResponse.json({ success: true, combos: updatedCombos });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e.message || "Lỗi server khi xóa combo" }, { status: 500 });
  }
}
