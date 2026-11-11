import { isRootSuperAdmin } from "@/lib/rbac/root-admin";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { getUserRoles, getUserPermissions, ALL_SUPER_ADMIN_PERMISSIONS } from "@/lib/rbac/permissions";

export const dynamic = "force-dynamic";

function computeEffectiveRole(roleCodes: string[], fallbackRole?: string): string {
  if (roleCodes.includes("super_admin") || roleCodes.includes("content_admin") || fallbackRole === "admin") {
    return "admin";
  }
  if (
    roleCodes.includes("teacher_curriculum") ||
    roleCodes.includes("teacher_classroom") ||
    fallbackRole === "teacher"
  ) {
    return "teacher";
  }
  if (roleCodes.includes("editor") || fallbackRole === "editor") {
    return "editor";
  }
  if (roleCodes.includes("student") || fallbackRole === "student") {
    return "student";
  }
  if (roleCodes.includes("parent") || fallbackRole === "parent") {
    return "parent";
  }
  return "member";
}

function computeRoleDisplayName(roleCodes: string[], isSuperAdmin: boolean, fallbackRole?: string): string {
  if (isSuperAdmin) return "Quản Trị Viên Tối Cao (Super Admin)";
  if (roleCodes.includes("content_admin")) return "Quản Trị Nội Dung (Khảo thí)";
  if (roleCodes.includes("teacher_curriculum") && roleCodes.includes("teacher_classroom")) {
    return "Giáo Viên (Biên Soạn & Quản Lý Lớp)";
  }
  if (roleCodes.includes("teacher_curriculum")) return "Giáo Viên Biên Soạn (Nhập liệu)";
  if (roleCodes.includes("teacher_classroom")) return "Giáo Viên Quản Lý Lớp & Giảng Dạy";
  if (roleCodes.includes("editor")) return "Người Đăng Bài (Biên tập)";
  if (roleCodes.includes("parent")) return "Phụ Huynh Học Sinh";
  if (roleCodes.includes("student")) return "Học Sinh";
  if (fallbackRole === "admin") return "Quản Trị Viên (Admin)";
  if (fallbackRole === "teacher") return "Giáo Viên";
  return "Thành Viên";
}

/**
 * GET /api/auth/me/permissions
 * Cung cấp vai trò và danh sách mã quyền thực tế (RBAC 2.0) cho phiên đăng nhập hiện tại
 * Nguồn dữ liệu: user_roles và role_permissions (SSOT)
 */
export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    let authUser: any = null;

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    authUser = user;

    // Trong môi trường development, hỗ trợ dev-role bypass nếu có header x-dev-role
    if (!authUser && process.env.NODE_ENV === "development") {
      const devRole = request.headers.get("x-dev-role");
      if (devRole === "super_admin" || devRole === "admin") {
        authUser = {
          id: "7c4152ad-baec-4331-b7d5-d096029f3580",
          email: "admin@giaoviencongnghe.com",
          user_metadata: { full_name: "Quản Trị Viên Hệ Thống" },
        };
      } else if (devRole === "teacher" || devRole === "teacher_curriculum" || devRole === "teacher_classroom") {
        authUser = {
          id: "88bd128c-8118-4ead-b174-7464aba4caf3",
          email: "minhhoa0814@gmail.com",
          user_metadata: { full_name: "Hoa Minh" },
        };
      } else if (devRole === "member") {
        authUser = {
          id: "00000000-0000-0000-0000-000000000001",
          email: "member@giaoviencongnghe.com",
          user_metadata: { full_name: "Thành Viên Kiểm Thử" },
        };
      }
    }

    // Chưa đăng nhập: Áp dụng fail-closed
    if (!authUser) {
      return NextResponse.json({
        isLoggedIn: false,
        userId: null,
        email: null,
        roles: [],
        rolesInfo: [],
        permissions: [],
        isSuperAdmin: false,
        canAccessAdmin: false,
        effectiveRole: "member",
        roleDisplayName: "Chưa đăng nhập",
        profile: null,
      });
    }

    // Lấy thông tin profile phụ trợ và hỗ trợ tương thích ngược cho vai trò quản trị
    let profileData: any = null;
    try {
      const adminDb = getAdminSupabase() as any;
      const { data: p } = await adminDb
        .from("profiles")
        .select("id, full_name, role, school_name, phone_number, avatar_url, created_at")
        .eq("id", authUser.id)
        .maybeSingle();
      profileData = p;
    } catch {
      // Ignored
    }

    // ĐẶC QUYỀN ROOT SUPER ADMIN (Xác thực đồng thời UUID và Email từ biến môi trường máy chủ)
    const isRoot = isRootSuperAdmin({ id: authUser.id, email: authUser.email });

    const rawRolesInfo = await getUserRoles(authUser.id);
    let roleCodes = rawRolesInfo.map((r) => r.code);
    const rolesInfo = [...rawRolesInfo];

    // Nếu là Root Super Admin và chưa có bản ghi trong user_roles, tự động thêm huy hiệu hiển thị Root
    if (isRoot && !roleCodes.includes("super_admin")) {
      roleCodes.unshift("super_admin");
      rolesInfo.unshift({
        roleId: "root-super-admin",
        code: "super_admin",
        name: "Quản Trị Viên Tối Cao (Root)",
      });
    }

    const isSuperAdmin = isRoot || roleCodes.includes("super_admin");
    const permissions = isSuperAdmin ? ALL_SUPER_ADMIN_PERMISSIONS : await getUserPermissions(authUser.id);

    // Người dùng được vào khu vực nghiệp vụ /admin nếu là super_admin, content_admin, teacher hoặc editor
    const canAccessAdmin =
      isSuperAdmin ||
      roleCodes.some((code) =>
        [
          "content_admin",
          "teacher_curriculum",
          "teacher_classroom",
          "editor",
        ].includes(code)
      );


    const effectiveRole = computeEffectiveRole(roleCodes, profileData?.role);
    const roleDisplayName = computeRoleDisplayName(roleCodes, isSuperAdmin, profileData?.role);

    return NextResponse.json({
      isLoggedIn: true,
      userId: authUser.id,
      email: authUser.email,
      roles: roleCodes,
      rolesInfo,
      permissions,
      isSuperAdmin,
      isRootSuperAdmin: isRoot,
      canAccessAdmin,
      effectiveRole,
      roleDisplayName: isRoot ? "Quản Trị Viên Tối Cao (Root)" : roleDisplayName,
      profile: {
        id: authUser.id,
        full_name: profileData?.full_name || authUser.user_metadata?.full_name || authUser.email?.split("@")[0] || "Giáo viên",
        school: profileData?.school_name || "Giáo viên",
        phone: profileData?.phone_number || "",
        avatar_url: profileData?.avatar_url || "",
        created_at: profileData?.created_at || authUser.created_at,
      },
    });
  } catch (err: unknown) {
    console.error("Lỗi lấy danh sách quyền phiên đăng nhập:", err);
    // Nguyên tắc fail-closed: lỗi máy chủ thì không cấp quyền
    return NextResponse.json(
      {
        isLoggedIn: false,
        userId: null,
        email: null,
        roles: [],
        rolesInfo: [],
        permissions: [],
        isSuperAdmin: false,
        canAccessAdmin: false,
        effectiveRole: "member",
        roleDisplayName: "Lỗi kết nối",
        profile: null,
        error: "Lỗi kết nối cơ sở dữ liệu phân quyền.",
      },
      { status: 500 }
    );
  }
}
