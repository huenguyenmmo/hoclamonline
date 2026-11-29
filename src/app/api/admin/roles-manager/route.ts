/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";

export const dynamic = "force-dynamic";

export interface RoleInfo {
  code: "member" | "admin" | "writer" | "approver";
  name: string;
  badge: string;
  badgeColor: string;
  description: string;
  scope: string;
  permissions: string[];
  userCount?: number;
}

export const STANDARD_ROLES: RoleInfo[] = [
  {
    code: "member",
    name: "Thành viên (Member)",
    badge: "Thành viên",
    badgeColor: "bg-blue-100 text-blue-800 border-blue-300",
    description: "Thành viên đăng ký mua khóa học hoặc tài nguyên trên hệ thống.",
    scope: "Dành cho khách hàng, học viên học tập trực tuyến.",
    permissions: [
      "Xem bài học đã kích hoạt",
      "Tải tài nguyên & Ebook đã mua",
      "Thanh toán đơn hàng VietQR",
      "Bình luận & Tham gia cộng đồng",
    ],
  },
  {
    code: "admin",
    name: "Quản trị hệ thống (System Admin)",
    badge: "Quản trị hệ thống",
    badgeColor: "bg-rose-100 text-rose-800 border-rose-300",
    description: "Tài khoản quản trị hệ thống cao nhất có mọi tính năng trên trang quản trị.",
    scope: "Toàn quyền quản trị & điều hành toàn bộ nền tảng.",
    permissions: [
      "Xem Bảng Điều Khiển CMS & Doanh thu",
      "Quản lý Khóa học & Bài giảng",
      "Quản lý Kho SKILL & Công Cụ AI",
      "Quản lý Kho Ebook & Tài Liệu",
      "Quản lý Tin Tức & Blog AI",
      "Duyệt đơn hàng & Kích hoạt thủ công",
      "Quản lý Mã ưu đãi & Voucher",
      "Cấu hình Hệ thống & Danh mục",
      "Quản lý Vai trò & Phân quyền tài khoản",
      "Quản lý Kho Ảnh & Media",
    ],
  },
  {
    code: "writer",
    name: "Viết nội dung (Content Writer)",
    badge: "Viết nội dung",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    description: "Tài khoản này chỉ vào thấy được các chức năng đăng bài, không thấy các chức năng khác trên trang quản trị.",
    scope: "Dành cho cộng tác viên, tác giả soạn thảo bài viết.",
    permissions: [
      "Truy cập phân hệ Tin Tức & Blog AI",
      "Soạn thảo bài viết mới chuẩn SEO",
      "Lưu bài viết ở trạng thái Bản nháp (Draft)",
      "Chỉnh sửa nội dung bài viết của mình",
    ],
  },
  {
    code: "approver",
    name: "Phê duyệt nội dung (Content Approver)",
    badge: "Phê duyệt nội dung",
    badgeColor: "bg-purple-100 text-purple-800 border-purple-300",
    description: "Tài khoản này chỉ vào thấy được các chức năng đăng bài, phê duyệt bài viết và publish lên website, không thấy các chức năng khác trên trang quản trị.",
    scope: "Dành cho trưởng ban nội dung, kiểm duyệt bài trước khi phát hành.",
    permissions: [
      "Truy cập phân hệ Tin Tức & Blog AI",
      "Soạn thảo và biên tập mọi bài viết",
      "Kiểm duyệt chất lượng & Điểm SEO bài viết",
      "Phê duyệt & Xuất bản (Publish) bài viết lên website",
      "Gỡ bỏ hoặc chuyển bài viết về bản nháp",
    ],
  },
];

/**
 * GET /api/admin/roles-manager
 * Lấy danh sách 4 vai trò chuẩn và toàn bộ người dùng cùng vai trò tương ứng từ Supabase
 */
export async function GET() {
  try {
    const adminSupabase = getAdminSupabase();

    // 1. Lấy danh sách users từ auth.admin
    let authUsers: any[] = [];
    try {
      const { data: authData } = await adminSupabase.auth.admin.listUsers({ perPage: 1000 });
      if (authData?.users) authUsers = authData.users;
    } catch (e) {
      console.warn("Could not list auth users:", e);
    }

    // 2. Lấy danh sách profiles
    const { data: profiles, error: profErr } = await (adminSupabase.from("profiles" as any) as any)
      .select("*")
      .order("created_at", { ascending: false });

    if (profErr) {
      console.warn("Error fetching profiles:", profErr);
    }

    // 3. Ghép danh sách người dùng
    const userMap: Record<string, any> = {};

    authUsers.forEach((u) => {
      const email = u.email?.toLowerCase() || "";
      const rawRole = (u.user_metadata?.role || "member").toLowerCase();
      const isAdminEmail = [
        "huenguyenvideoai@gmail.com",
        "huenguyenmarketing9@gmail.com",
        "admin@hoclamonline.com",
      ].includes(email);

      let effectiveRole = "member";
      if (isAdminEmail || rawRole === "admin" || rawRole === "super_admin") effectiveRole = "admin";
      else if (rawRole === "approver" || rawRole === "instructor") effectiveRole = "approver";
      else if (rawRole === "writer" || rawRole === "staff") effectiveRole = "writer";
      else effectiveRole = "member";

      userMap[u.id] = {
        id: u.id,
        email: u.email,
        name: u.user_metadata?.full_name || email.split("@")[0],
        phone: u.user_metadata?.phone || "",
        role: effectiveRole,
        avatar: u.user_metadata?.avatar_url || "/images/hue-nguyen-portrait.jpg",
        created_at: u.created_at ? new Date(u.created_at).toLocaleDateString("vi-VN") : "17/11/2026",
      };
    });

    (profiles || []).forEach((p: any) => {
      const email = p.email?.toLowerCase() || "";
      const isAdminEmail = [
        "huenguyenvideoai@gmail.com",
        "huenguyenmarketing9@gmail.com",
        "admin@hoclamonline.com",
      ].includes(email);

      let effectiveRole = "member";
      const rawRole = (p.role || "").toLowerCase();
      if (isAdminEmail || rawRole === "admin" || rawRole === "super_admin") effectiveRole = "admin";
      else if (rawRole === "approver" || rawRole === "instructor") effectiveRole = "approver";
      else if (rawRole === "writer" || rawRole === "staff") effectiveRole = "writer";
      else effectiveRole = "member";

      if (userMap[p.id]) {
        userMap[p.id].name = p.full_name || userMap[p.id].name;
        userMap[p.id].phone = p.phone || p.phone_number || userMap[p.id].phone;
        userMap[p.id].role = userMap[p.id].role || effectiveRole;
        userMap[p.id].avatar = p.avatar_url || userMap[p.id].avatar;
      } else {
        userMap[p.id] = {
          id: p.id,
          email: p.email,
          name: p.full_name || email.split("@")[0],
          phone: p.phone || p.phone_number || "",
          role: effectiveRole,
          avatar: p.avatar_url || "/images/hue-nguyen-portrait.jpg",
          created_at: p.created_at ? new Date(p.created_at).toLocaleDateString("vi-VN") : "17/11/2026",
        };
      }
    });

    const usersList = Object.values(userMap);

    // 4. Tính toán số lượng người dùng cho mỗi vai trò
    const roleCounts: Record<string, number> = {
      member: 0,
      admin: 0,
      writer: 0,
      approver: 0,
    };

    usersList.forEach((u: any) => {
      const r = u.role as keyof typeof roleCounts;
      if (roleCounts[r] !== undefined) {
        roleCounts[r]++;
      } else {
        roleCounts.member++;
      }
    });

    const rolesWithCounts = STANDARD_ROLES.map((r) => ({
      ...r,
      userCount: roleCounts[r.code] || 0,
    }));

    return NextResponse.json({
      success: true,
      roles: rolesWithCounts,
      users: usersList,
    });
  } catch (err: any) {
    console.error("Lỗi lấy danh sách vai trò & người dùng:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Không thể tải danh sách vai trò." },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/roles-manager
 * Cập nhật vai trò người dùng (Chuyển đổi giữa 4 vai trò)
 */
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { userId, newRole } = body;

    if (!userId || !newRole) {
      return NextResponse.json(
        { success: false, error: "Thiếu userId hoặc newRole hợp lệ." },
        { status: 400 }
      );
    }

    if (!["member", "admin", "writer", "approver"].includes(newRole)) {
      return NextResponse.json(
        { success: false, error: `Vai trò "${newRole}" không hợp lệ. Chỉ chấp nhận member, admin, writer, approver.` },
        { status: 400 }
      );
    }

    const adminSupabase = getAdminSupabase();

    // Ánh xạ vai trò phù hợp với ràng buộc CHECK của bảng profiles
    const dbRoleMap: Record<string, string> = {
      admin: "admin",
      writer: "staff",
      approver: "instructor",
      member: "student",
    };
    const dbRole = dbRoleMap[newRole] || "student";

    // 1. Cập nhật metadata trong auth.users
    try {
      await adminSupabase.auth.admin.updateUserById(userId, {
        user_metadata: { role: newRole },
      });
    } catch (authErr) {
      console.warn("Could not update auth user metadata:", authErr);
    }

    // 2. Cập nhật role trong profiles
    const { error: profErr } = await (adminSupabase.from("profiles" as any) as any)
      .update({ role: dbRole })
      .eq("id", userId);

    if (profErr) {
      console.error("Profile update error:", profErr);
    }

    return NextResponse.json({
      success: true,
      message: `Đã cập nhật vai trò người dùng sang: ${newRole}.`,
      userId,
      newRole,
    });
  } catch (err: any) {
    console.error("Lỗi cập nhật vai trò:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Không thể cập nhật vai trò." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/roles-manager
 * Tạo tài khoản người dùng mới và phân vai trò trực tiếp từ CMS
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, fullName, phone, role } = body;

    if (!email || !email.trim()) {
      return NextResponse.json({ success: false, error: "Vui lòng nhập Email." }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password || "HocLamOnline2026!";
    const assignedRole = ["member", "admin", "writer", "approver"].includes(role) ? role : "member";
    const cleanName = fullName?.trim() || cleanEmail.split("@")[0];
    const cleanPhone = phone?.trim() || "";

    const adminSupabase = getAdminSupabase();

    const dbRoleMap: Record<string, string> = {
      admin: "admin",
      writer: "staff",
      approver: "instructor",
      member: "student",
    };
    const dbRole = dbRoleMap[assignedRole] || "student";

    // 1. Tạo auth user
    const { data: authData, error: authErr } = await adminSupabase.auth.admin.createUser({
      email: cleanEmail,
      password: cleanPassword,
      email_confirm: true,
      user_metadata: {
        full_name: cleanName,
        phone: cleanPhone,
        role: assignedRole,
        avatar_url: "/images/hue-nguyen-portrait.jpg",
      },
    });

    if (authErr) {
      return NextResponse.json(
        { success: false, error: `Lỗi tạo tài khoản: ${authErr.message}` },
        { status: 400 }
      );
    }

    const userId = authData.user.id;

    // 2. Tạo profile
    await (adminSupabase.from("profiles" as any) as any).upsert({
      id: userId,
      email: cleanEmail,
      full_name: cleanName,
      phone: cleanPhone,
      phone_number: cleanPhone,
      role: dbRole,
      avatar_url: "/images/hue-nguyen-portrait.jpg",
    });

    return NextResponse.json({
      success: true,
      message: `Đã tạo tài khoản "${cleanEmail}" với vai trò [${assignedRole}] thành công!`,
      user: {
        id: userId,
        email: cleanEmail,
        name: cleanName,
        phone: cleanPhone,
        role: assignedRole,
      },
    });
  } catch (err: any) {
    console.error("Lỗi tạo tài khoản CMS:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Không thể tạo tài khoản." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/roles-manager
 * Xóa tài khoản người dùng
 */
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("id");

    if (!userId) {
      return NextResponse.json({ success: false, error: "Thiếu ID người dùng cần xóa." }, { status: 400 });
    }

    const adminSupabase = getAdminSupabase();

    // Không được xóa admin tối cao
    const { data: prof } = await (adminSupabase.from("profiles" as any) as any)
      .select("email, role")
      .eq("id", userId)
      .maybeSingle();

    if (prof?.email === "huenguyenvideoai@gmail.com") {
      return NextResponse.json(
        { success: false, error: "Không được phép xóa tài khoản Quản trị viên tối cao." },
        { status: 403 }
      );
    }

    try {
      await adminSupabase.auth.admin.deleteUser(userId);
    } catch {}

    await (adminSupabase.from("profiles" as any) as any).delete().eq("id", userId);

    return NextResponse.json({
      success: true,
      message: "Đã xóa người dùng thành công.",
      userId,
    });
  } catch (err: any) {
    console.error("Lỗi xóa người dùng:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Không thể xóa người dùng." },
      { status: 500 }
    );
  }
}
