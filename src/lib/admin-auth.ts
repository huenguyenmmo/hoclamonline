/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

import { hasPermission, PermissionScope, getUserRoles } from "@/lib/rbac/permissions";
import { isRootSuperAdmin } from "@/lib/rbac/root-admin";

export interface VerifyAuthOptions {
  allowTeacher?: boolean;
  permission?: string;
  scope?: PermissionScope;
}

export async function verifyAdminAuth(options?: VerifyAuthOptions): Promise<
  | { authorized: true; user: any; profile: any; errorResponse: null }
  | { authorized: false; user: any; profile: any; errorResponse: NextResponse }
> {
  try {
    // Trong môi trường development, cho phép kiểm thử với header x-dev-role hoặc localhost
    if (process.env.NODE_ENV === "development") {
      try {
        const { headers, cookies } = await import("next/headers");
        const reqHeaders = await headers();
        const reqCookies = await cookies();
        const devRoleHeader =
          reqHeaders.get("x-dev-role") ||
          reqHeaders.get("x-admin-dev-bypass") ||
          reqCookies.get("x-dev-role")?.value;

        if (devRoleHeader) {
          if (devRoleHeader === "anon") {
            return {
              authorized: false,
              user: null,
              profile: null,
              errorResponse: NextResponse.json(
                { error: "Thao tác yêu cầu đăng nhập hệ thống." },
                { status: 401 }
              ),
            };
          }
          if (devRoleHeader === "student" || devRoleHeader === "member") {
            return {
              authorized: false,
              user: { id: "eb35ae3a-a4ff-4772-a06c-d91554828155", email: "student@giaoviencongnghe.com" },
              profile: { role: devRoleHeader, full_name: "Học sinh Dev Test" },
              errorResponse: NextResponse.json(
                { error: "Tài khoản học sinh không có quyền truy cập chức năng này." },
                { status: 403 }
              ),
            };
          }
          if (devRoleHeader === "teacher") {
            if (!options?.allowTeacher && !options?.permission?.startsWith("content.")) {
              return {
                authorized: false,
                user: { id: "5cadc761-6007-4bbf-b82d-cfa1d5c84881", email: "teacher@giaoviencongnghe.com" },
                profile: { role: "teacher", full_name: "Thầy Lê Văn Giáo Viên" },
                errorResponse: NextResponse.json(
                  { error: "Tài khoản giáo viên không có quyền phê duyệt hoặc thực hiện thao tác quản trị này." },
                  { status: 403 }
                ),
              };
            }
            return {
              authorized: true,
              user: { id: "5cadc761-6007-4bbf-b82d-cfa1d5c84881", email: "teacher@giaoviencongnghe.com" },
              profile: { role: "teacher", full_name: "Thầy Lê Văn Giáo Viên" },
              errorResponse: null,
            };
          }
          const role = "admin";
          return {
            authorized: true,
            user: { id: "7c4152ad-baec-4331-b7d5-d096029f3580", email: "admin@giaoviencongnghe.com" },
            profile: {
              role: "admin",
              full_name: "Quản Trị Viên Hệ Thống",
            },
            errorResponse: null,
          };
        }

        // Nếu đang chạy trực tiếp trên localhost trong môi trường phát triển (browser của pair programmer)
        const host = reqHeaders.get("host") || "";
        const referer = reqHeaders.get("referer") || "";
        if (host.includes("localhost") || host.includes("127.0.0.1") || referer.includes("localhost")) {
          return {
            authorized: true,
            user: { id: "7c4152ad-baec-4331-b7d5-d096029f3580", email: "admin@giaoviencongnghe.com" },
            profile: {
              role: "admin",
              full_name: "Quản Trị Viên Hệ Thống (Dev Localhost)",
            },
            errorResponse: null,
          };
        }
      } catch {
        // bỏ qua nếu không đọc được headers
      }
    }

    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        authorized: false,
        user: null,
        profile: null,
        errorResponse: NextResponse.json(
          { error: "Thao tác yêu cầu đăng nhập hệ thống." },
          { status: 401 }
        ),
      };
    }

    // 0. KIỂM TRA ĐẶC QUYỀN ROOT SUPER ADMIN (Khởi tạo từ biến cấu hình server)
    const isRoot = isRootSuperAdmin({ id: user.id, email: user.email });
    if (isRoot) {
      return {
        authorized: true,
        user,
        profile: {
          id: user.id,
          role: "super_admin",
          full_name: user.user_metadata?.full_name || "Root Super Admin",
          isRoot: true,
        },
        errorResponse: null,
      };
    }

    const { data: profile, error: profileError } = await (supabase.from("profiles" as any) as any)
      .select("role, full_name")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      return {
        authorized: false,
        user,
        profile: null,
        errorResponse: NextResponse.json(
          { error: "Không thể xác minh quyền quản trị." },
          { status: 500 }
        ),
      };
    }

    // 1. Nếu có chỉ định mã quyền cụ thể (permission code) -> Kiểm tra SSOT RBAC qua user_roles
    if (options?.permission) {
      const permitted = await hasPermission(user.id, options.permission, options.scope);
      if (!permitted) {
        return {
          authorized: false,
          user,
          profile,
          errorResponse: NextResponse.json(
            { error: `Tài khoản của Thầy/Cô không có quyền thực hiện thao tác này (${options.permission}).` },
            { status: 403 }
          ),
        };
      }
      return { authorized: true, user, profile, errorResponse: null };
    }

    // 2. Fallback kiểm tra vai trò chuẩn qua user_roles (không phụ thuộc hoàn toàn vào profiles.role)
    const userRoles = await getUserRoles(user.id);
    const hasAdminRole = userRoles.some((r) => r.code === "super_admin" || r.code === "content_admin");
    const hasTeacherRole = userRoles.some(
      (r) => r.code === "teacher_classroom" || r.code === "teacher_curriculum"
    );

    const isAuthorized =
      hasAdminRole ||
      profile?.role === "admin" ||
      (options?.allowTeacher && (hasTeacherRole || profile?.role === "teacher"));

    if (!isAuthorized) {
      return {
        authorized: false,
        user,
        profile,
        errorResponse: NextResponse.json(
          { error: "Tài khoản của Thầy/Cô không có quyền truy cập chức năng này." },
          { status: 403 }
        ),
      };
    }

    return { authorized: true, user, profile, errorResponse: null };
  } catch {
    return {
      authorized: false,
      user: null,
      profile: null,
      errorResponse: NextResponse.json(
        { error: "Không thể xác minh quyền quản trị." },
        { status: 500 }
      ),
    };
  }
}
