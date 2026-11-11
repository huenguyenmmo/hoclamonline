/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Database } from "@/types/database.types";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";

function getAdminSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const serviceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "";

  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function revalidateAIToolPaths() {
  try {
    revalidatePath("/");
    revalidatePath("/cong-cu-ai");
    revalidatePath("/admin/tro-ly-ai");
  } catch {
    // Ignore cache errors in build
  }
}

export async function GET() {
  try {
    const supabase = getAdminSupabase();
    const { data, error } = await supabase
      .from("ai_tools")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Không tải được danh sách công cụ AI." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;
  return saveAITool(request, false);
}

export async function PATCH(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;
  return saveAITool(request, true);
}

async function saveAITool(request: Request, updating: boolean) {
  try {
    const tool = await request.json();
    const db = getAdminSupabase();

    if (!tool.title?.trim() || !tool.slug?.trim() || !tool.category) {
      return NextResponse.json({ error: "Vui lòng nhập tên công cụ, slug và danh mục." }, { status: 400 });
    }

    const payload = {
      title: tool.title.trim(),
      slug: tool.slug.trim(),
      description: tool.description?.trim() || "",
      category: tool.category,
      icon_name: tool.icon_name || "Sparkles",
      price: Number(tool.price || 0),
      is_free: Number(tool.price || 0) === 0,
      badge_text: tool.badge_text || null,
      prompt_template: tool.prompt_template || null,
    };

    const table = db.from("ai_tools") as any;
    const query = updating ? table.update(payload).eq("id", tool.id) : table.insert([payload]);
    const { data, error } = await query.select().single();

    if (error) throw error;

    revalidateAIToolPaths();
    return NextResponse.json({ success: true, data });
  } catch (err: unknown) {
    const e = err as any;
    const msg = e?.code === "23505" ? "Slug công cụ AI đã tồn tại." : e?.message || "Không lưu được công cụ AI.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Thiếu id công cụ AI." }, { status: 400 });

    const supabase = getAdminSupabase();
    const { error } = await supabase.from("ai_tools").delete().eq("id", id);
    if (error) throw error;

    revalidateAIToolPaths();
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || String(err) }, { status: 500 });
  }
}
