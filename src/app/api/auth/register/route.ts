/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";

export const dynamic = "force-dynamic";

/**
 * POST /api/auth/register
 * Tạo tài khoản người dùng mới trên Supabase
 * Thiết lập quyền mặc định là Thành viên (member)
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, fullName, phone } = body;

    if (!email || !email.trim()) {
      return NextResponse.json(
        { success: false, error: "Vui lòng nhập Email hợp lệ." },
        { status: 400 }
      );
    }

    if (!password || password.length < 6) {
      return NextResponse.json(
        { success: false, error: "Mật khẩu phải có ít nhất 6 ký tự." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanName =
      fullName?.trim() ||
      cleanEmail.split("@")[0].charAt(0).toUpperCase() + cleanEmail.split("@")[0].slice(1);
    const cleanPhone = phone?.trim() || "";

    const adminSupabase = getAdminSupabase();

    // 1. Kiểm tra tài khoản đã tồn tại chưa
    const { data: existingProfile } = await (adminSupabase.from("profiles" as any) as any)
      .select("id, email")
      .ilike("email", cleanEmail)
      .maybeSingle();

    if (existingProfile) {
      return NextResponse.json(
        {
          success: false,
          error: "Tài khoản với Email này đã tồn tại trên hệ thống. Vui lòng chuyển sang Đăng nhập!",
        },
        { status: 400 }
      );
    }

    // 2. Tạo tài khoản trong auth.users với role: 'member'
    const { data: authData, error: authErr } = await adminSupabase.auth.admin.createUser({
      email: cleanEmail,
      password: password,
      email_confirm: true,
      user_metadata: {
        full_name: cleanName,
        phone: cleanPhone,
        role: "member",
        avatar_url: "/images/hue-nguyen-portrait.jpg",
      },
    });

    if (authErr) {
      if (authErr.message.includes("already registered") || authErr.message.includes("already exists")) {
        return NextResponse.json(
          {
            success: false,
            error: "Email này đã được đăng ký tài khoản. Vui lòng chuyển sang Đăng nhập!",
          },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { success: false, error: `Lỗi tạo tài khoản: ${authErr.message}` },
        { status: 500 }
      );
    }

    const userId = authData.user.id;

    // 3. Tạo profile trong bảng profiles (dùng role 'student' trong DB để thỏa mãn ràng buộc CHECK của CSDL)
    await (adminSupabase.from("profiles" as any) as any).upsert({
      id: userId,
      email: cleanEmail,
      full_name: cleanName,
      phone: cleanPhone,
      phone_number: cleanPhone,
      role: "student", // Maps to student in DB to pass CHECK constraint
      avatar_url: "/images/hue-nguyen-portrait.jpg",
    });

    const userPayload = {
      id: userId,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      role: "member",
      roleTitle: "Thành viên (member)",
      avatar: "/images/hue-nguyen-portrait.jpg",
    };

    return NextResponse.json({
      success: true,
      message: "Tạo tài khoản thành công! Quyền tài khoản: Thành viên (member).",
      user: userPayload,
    });
  } catch (err: any) {
    console.error("Lỗi đăng ký tài khoản:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Lỗi máy chủ khi đăng ký tài khoản." },
      { status: 500 }
    );
  }
}
