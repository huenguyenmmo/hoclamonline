import { isRootSuperAdmin } from "@/lib/rbac/root-admin";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // Server-side Route Guard for all /admin routes
  if (request.nextUrl.pathname.startsWith("/admin")) {
    const pathname = request.nextUrl.pathname;

    if (process.env.NODE_ENV === "development") {
      const devRole =
        request.headers.get("x-dev-role") ||
        request.headers.get("x-admin-dev-bypass") ||
        request.cookies.get("dev-role")?.value ||
        request.cookies.get("x-dev-role")?.value ||
        "admin";
      if (
        devRole === "admin" ||
        devRole === "super_admin" ||
        devRole === "teacher" ||
        devRole === "teacher_curriculum" ||
        devRole === "teacher_classroom" ||
        devRole === "editor"
      ) {
        // Phân tầng bảo vệ các trang quản trị nhạy cảm (Cài đặt, Phân quyền, Bán hàng)
        const isStrictSuperAdminOnlyRoute =
          pathname.startsWith("/admin/phan-quyen") ||
          pathname.startsWith("/admin/cai-dat") ||
          pathname.startsWith("/admin/don-hang") ||
          pathname.startsWith("/admin/coupons");
        if (isStrictSuperAdminOnlyRoute && devRole !== "admin" && devRole !== "super_admin") {
          const url = request.nextUrl.clone();
          url.pathname = "/admin";
          url.searchParams.set("error", "UnauthorizedSuperAdminAccess");
          return NextResponse.redirect(url);
        }

        // Chặn editor khỏi khu vực học liệu & khóa học
        if (
          devRole === "editor" &&
          (pathname.startsWith("/admin/hoc-lieu") ||
            pathname.startsWith("/admin/ngan-hang-cau-hoi") ||
            pathname.startsWith("/admin/khoa-hoc"))
        ) {
          const url = request.nextUrl.clone();
          url.pathname = "/admin";
          url.searchParams.set("error", "UnauthorizedCurriculumAccess");
          return NextResponse.redirect(url);
        }

        return supabaseResponse;
      }
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/dang-nhap";
      url.searchParams.set("redirect", request.nextUrl.pathname);
      return NextResponse.redirect(url);
    }

    // 0. ĐẶC QUYỀN ROOT SUPER ADMIN (Khai báo qua biến môi trường server)
    if (isRootSuperAdmin({ id: user.id, email: user.email })) {
      return supabaseResponse;
    }

    // 1. Kiểm tra profiles (di sản) và user_roles (SSOT RBAC 2.0)
    // Sử dụng service_role key nếu có để tránh RLS chặn đọc quyền của chính phiên đăng nhập trong middleware
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const authQueryClient = serviceRoleKey
      ? createClient(supabaseUrl, serviceRoleKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        })
      : supabase;

    const [{ data: profile }, { data: userRolesData }] = await Promise.all([
      authQueryClient
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle(),
      authQueryClient
        .from("user_roles" as any)
        .select("role_id, roles(code)")
        .eq("user_id", user.id),
    ]);

    const isLegacyAdmin = profile?.role === "admin";
    const roleCodes: string[] = (userRolesData || [])
      .map((ur: any) => {
        const r = Array.isArray(ur.roles) ? ur.roles[0] : ur.roles;
        return r?.code;
      })
      .filter(Boolean);

    const isSuperAdmin = roleCodes.includes("super_admin");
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

    // Không có quyền vào khu vực quản trị/giảng dạy: Chuyển hướng về trang tài khoản cá nhân
    if (!canAccessAdmin) {
      const url = request.nextUrl.clone();
      url.pathname = "/tai-khoan";
      url.searchParams.set("error", "UnauthorizedAdminAccess");
      return NextResponse.redirect(url);
    }

    // Phân tầng bảo vệ các trang quản trị nhạy cảm (Cài đặt, Phân quyền, Bán hàng)
    const isStrictSuperAdminOnlyRoute =
      pathname.startsWith("/admin/phan-quyen") ||
      pathname.startsWith("/admin/cai-dat") ||
      pathname.startsWith("/admin/don-hang") ||
      pathname.startsWith("/admin/coupons");

    if (isStrictSuperAdminOnlyRoute && !isSuperAdmin) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin";
      url.searchParams.set("error", "UnauthorizedSuperAdminAccess");
      return NextResponse.redirect(url);
    }

    // Phân quyền chi tiết theo module chức năng:
    // 1. Kho học liệu & Ngân hàng câu hỏi
    if (pathname.startsWith("/admin/hoc-lieu") || pathname.startsWith("/admin/ngan-hang-cau-hoi")) {
      const canAccessCurriculum =
        isSuperAdmin ||
        roleCodes.includes("content_admin") ||
        roleCodes.includes("teacher_curriculum") ||
        roleCodes.includes("teacher_classroom");
      if (!canAccessCurriculum) {
        const url = request.nextUrl.clone();
        url.pathname = "/admin";
        url.searchParams.set("error", "UnauthorizedCurriculumAccess");
        return NextResponse.redirect(url);
      }
    }

    // 2. Khóa học & Đào tạo
    if (pathname.startsWith("/admin/khoa-hoc")) {
      const canAccessCourses = isSuperAdmin || roleCodes.includes("content_admin");
      if (!canAccessCourses) {
        const url = request.nextUrl.clone();
        url.pathname = "/admin";
        url.searchParams.set("error", "UnauthorizedCoursesAccess");
        return NextResponse.redirect(url);
      }
    }

    // 3. Blog & Bài viết tin tức
    if (pathname.startsWith("/admin/blog")) {
      const canAccessBlog = isSuperAdmin || roleCodes.includes("content_admin") || roleCodes.includes("editor");
      if (!canAccessBlog) {
        const url = request.nextUrl.clone();
        url.pathname = "/admin";
        url.searchParams.set("error", "UnauthorizedBlogAccess");
        return NextResponse.redirect(url);
      }
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/admin/:path*",
  ],
};
