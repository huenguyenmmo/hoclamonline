/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { isRootSuperAdmin } from "@/lib/rbac/root-admin";
import { invalidateUserPermissionCache } from "@/lib/rbac/permissions";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function resolveLegacyRole(roleCodes: string[], fallbackRole?: string): string {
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
  return "member";
}

export async function GET() {
  const authCheck = await verifyAdminAuth({ permission: "users.view" });
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const supabase = getAdminSupabase();

    // Try fetching auth users map to enrich emails and phone numbers
    const authUsersMap: Record<string, any> = {};
    try {
      const { data: authData } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (authData?.users) {
        authData.users.forEach((u: any) => {
          authUsersMap[u.id] = u;
        });
      }
    } catch {
      // Service role key might not be present in local dev or limited permissions
    }

    // Lấy danh sách đa vai trò từ bảng user_roles join roles
    const { data: userRolesData } = await (supabase.from("user_roles" as any) as any)
      .select("user_id, role_id, roles(id, code, name)");

    const rolesByUser: Record<string, { id: string; code: string; name: string }[]> = {};
    (userRolesData || []).forEach((item: any) => {
      const r = Array.isArray(item.roles) ? item.roles[0] : item.roles;
      if (!r) return;
      if (!rolesByUser[item.user_id]) rolesByUser[item.user_id] = [];
      rolesByUser[item.user_id].push({ id: r.id, code: r.code, name: r.name });
    });

    const { data, error } = await (supabase.from("profiles" as any) as any)
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("Lỗi fetch profiles từ Supabase:", error);
      return NextResponse.json({ users: [] });
    }

    const users = (data || []).map((row: any) => {
      const authUser = authUsersMap[row.id];
      const userEmail = authUser?.email || row.email || "user@giaoviencongnghe.com";
      const isRoot = isRootSuperAdmin({ id: row.id, email: userEmail });
      let assignedRoles = [...(rolesByUser[row.id] || [])];

      if (isRoot && !assignedRoles.some((r) => r.code === "super_admin")) {
        assignedRoles.unshift({
          id: "root-super-admin",
          code: "super_admin",
          name: "Quản Trị Viên Tối Cao (Root)",
        });
      }

      return {
        id: row.id,
        full_name: isRoot
          ? row.full_name || authUser?.user_metadata?.full_name || "Root Super Admin"
          : row.full_name || authUser?.user_metadata?.full_name || "Giáo viên",
        email: userEmail,
        role: isRoot ? "admin" : (row.role || "member"),
        roles: assignedRoles,
        role_codes: assignedRoles.map((r) => r.code),
        is_root: isRoot,
        school: row.school_name || (isRoot ? "Ban Quản Trị Hệ Thống" : "Giáo viên"),
        phone: row.phone_number || authUser?.phone || "",
        created_at: row.created_at ? new Date(row.created_at).toLocaleDateString("vi-VN") : "23/09/2026",
      };
    });

    return NextResponse.json({ users });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || String(err) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authCheck = await verifyAdminAuth({ permission: "users.manage" });
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const userProfile = await request.json();
    const supabase = getAdminSupabase();

    if (!userProfile) {
      return NextResponse.json({ error: "Dữ liệu người dùng không hợp lệ." }, { status: 400 });
    }

    const rawId = typeof userProfile.id === "string" ? userProfile.id.trim() : "";
    const isNewUser =
      !rawId ||
      rawId.startsWith("u-") ||
      rawId.startsWith("new-") ||
      rawId.startsWith("user-") ||
      rawId.startsWith("usr-");

    let targetId = rawId;
    let tempPassword = "";

    // 1. Tạo tài khoản trong Supabase Auth nếu là người dùng mới
    if (isNewUser) {
      const email = (userProfile.email || "").trim().toLowerCase();
      if (!email || !email.includes("@")) {
        return NextResponse.json({ error: "Email hợp lệ là bắt buộc khi tạo người dùng mới." }, { status: 400 });
      }

      tempPassword =
        userProfile.password && userProfile.password.length >= 6
          ? userProfile.password
          : "Gvcn@" + Math.floor(100000 + Math.random() * 900000);

      const { data: newAuth, error: createAuthError } = await supabase.auth.admin.createUser({
        email,
        password: tempPassword,
        email_confirm: true,
        user_metadata: {
          full_name: userProfile.full_name || userProfile.name || "Giáo viên",
        },
      });

      if (createAuthError) {
        const errMsg = createAuthError.message || "";
        if (errMsg.toLowerCase().includes("already registered") || errMsg.toLowerCase().includes("email_exists")) {
          return NextResponse.json(
            { error: "Email này đã được đăng ký tài khoản trong hệ thống. Vui lòng chọn email khác hoặc phân vai trò cho tài khoản hiện có." },
            { status: 409 }
          );
        }
        if (errMsg.toLowerCase().includes("password")) {
          return NextResponse.json(
            { error: "Mật khẩu khởi tạo không đáp ứng tiêu chuẩn an toàn." },
            { status: 400 }
          );
        }
        return NextResponse.json(
          { error: `Lỗi tạo tài khoản Auth: ${errMsg}` },
          { status: 400 }
        );
      }

      if (!newAuth?.user?.id) {
        return NextResponse.json(
          { error: "Không thể lấy mã định danh UUID từ Supabase Auth." },
          { status: 500 }
        );
      }

      targetId = newAuth.user.id;
    } else {
      // Xác thực ID hiện tại phải là UUID chuẩn
      if (!UUID_REGEX.test(targetId)) {
        return NextResponse.json(
          { error: `Mã người dùng không hợp lệ (cần định dạng UUID chuẩn): "${targetId}"` },
          { status: 400 }
        );
      }
    }

    // 2. Safeguard: Check if target user is currently admin and role is being demoted to non-admin
    if (!isNewUser) {
      const { data: currentTarget } = await (supabase.from("profiles" as any) as any)
        .select("role")
        .eq("id", targetId)
        .maybeSingle();

      if (currentTarget?.role === "admin" && userProfile.role && userProfile.role !== "admin") {
        const { count: adminCount } = await (supabase.from("profiles" as any) as any)
          .select("id", { count: "exact", head: true })
          .eq("role", "admin");

        if (adminCount !== null && adminCount <= 1) {
          return NextResponse.json(
            { error: "Không thể hạ quyền tài khoản Admin cuối cùng của hệ thống." },
            { status: 409 }
          );
        }
      }
    }

    // 3. Chuẩn hóa vai trò profiles.role và các mã vai trò RBAC
    const incomingRoleCodes: string[] = Array.isArray(userProfile.roleCodes)
      ? userProfile.roleCodes
      : Array.isArray(userProfile.roles)
      ? userProfile.roles.map((r: any) => (typeof r === "string" ? r : r.code))
      : [];

    const profileRole = resolveLegacyRole(incomingRoleCodes, userProfile.role);

    const payload: any = {
      id: targetId,
      full_name: userProfile.full_name || userProfile.name || "Giáo viên",
      school_name: userProfile.school || userProfile.school_name || "Giáo viên",
      role: profileRole,
      phone_number: userProfile.phone || userProfile.phone_number || null,
      updated_at: new Date().toISOString(),
    };

    // 4. Lưu hồ sơ vào bảng profiles
    let { error: profileError } = await (supabase.from("profiles" as any) as any)
      .upsert([payload], { onConflict: "id" });

    // Fallback bảo vệ: Nếu database có trigger chặn sửa role di sản, bảo đảm lưu profile và tiếp tục gán RBAC qua user_roles
    if (profileError && profileError.message?.includes("Người dùng không được phép tự thay đổi quyền hạn")) {
      const fallbackPayload = { ...payload };
      delete fallbackPayload.role;
      const retryResult = await (supabase.from("profiles" as any) as any)
        .upsert([fallbackPayload], { onConflict: "id" });
      profileError = retryResult.error;
    }

    if (profileError) {
      // Rollback: Xóa user auth nếu vừa tạo mới để tránh tài khoản mồ côi
      if (isNewUser) {
        try {
          await supabase.auth.admin.deleteUser(targetId);
        } catch (cleanupErr) {
          console.error("Rollback Supabase Auth user failed:", cleanupErr);
        }
      }
      return NextResponse.json(
        { error: `Lỗi lưu hồ sơ người dùng: ${profileError.message}` },
        { status: 500 }
      );
    }

    // 5. Gán vai trò RBAC vào bảng user_roles (nếu có cung cấp danh sách mã vai trò)
    if (incomingRoleCodes.length > 0) {
      const { data: dbRoles, error: rolesQueryErr } = await (supabase.from("roles" as any) as any)
        .select("id, code, name")
        .in("code", incomingRoleCodes);

      if (rolesQueryErr) {
        if (isNewUser) {
          try { await (supabase.from("profiles" as any) as any).delete().eq("id", targetId); } catch {}
          try { await supabase.auth.admin.deleteUser(targetId); } catch {}
        }
        return NextResponse.json(
          { error: `Lỗi kiểm tra vai trò RBAC: ${rolesQueryErr.message}` },
          { status: 500 }
        );
      }

      if (dbRoles && dbRoles.length > 0) {
        // Xóa các phân vai cũ nếu có
        await (supabase.from("user_roles" as any) as any)
          .delete()
          .eq("user_id", targetId);

        const newRoleRows = dbRoles.map((r: any) => ({
          user_id: targetId,
          role_id: r.id,
          assigned_by: authCheck.user.id || null,
        }));

        const { error: insertRolesErr } = await (supabase.from("user_roles" as any) as any)
          .insert(newRoleRows);

        if (insertRolesErr) {
          if (isNewUser) {
            try { await (supabase.from("profiles" as any) as any).delete().eq("id", targetId); } catch {}
            try { await supabase.auth.admin.deleteUser(targetId); } catch {}
          }
          return NextResponse.json(
            { error: `Lỗi gán vai trò RBAC: ${insertRolesErr.message}` },
            { status: 500 }
          );
        }
      }
    }

    // 6. Xóa cache quyền để thay đổi có hiệu lực ngay
    invalidateUserPermissionCache(targetId);

    return NextResponse.json({
      success: true,
      data: {
        id: targetId,
        full_name: payload.full_name,
        email: userProfile.email || "user@giaoviencongnghe.com",
        role: payload.role,
        school: payload.school_name,
        phone: payload.phone_number,
        tempPassword: isNewUser ? tempPassword : undefined,
        created_at: new Date().toLocaleDateString("vi-VN"),
      },
      message: isNewUser
        ? "Đã tạo tài khoản và thiết lập phân quyền thành công!"
        : "Đã cập nhật thông tin người dùng thành công!",
    });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || String(err) }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const authCheck = await verifyAdminAuth({ permission: "users.manage" });
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("id");
    if (!userId) {
      return NextResponse.json({ error: "Thiếu ID người dùng cần xóa." }, { status: 400 });
    }

    const supabase = getAdminSupabase();

    // Safeguard: Check if target user is admin and if last admin
    const { data: currentTarget } = await (supabase.from("profiles" as any) as any)
      .select("role")
      .eq("id", userId)
      .maybeSingle();

    if (currentTarget?.role === "admin") {
      const { count: adminCount } = await (supabase.from("profiles" as any) as any)
        .select("id", { count: "exact", head: true })
        .eq("role", "admin");

      if (adminCount !== null && adminCount <= 1) {
        return NextResponse.json(
          { error: "Không thể xóa tài khoản Admin cuối cùng của hệ thống." },
          { status: 409 }
        );
      }
    }

    // Cascade cleanup: Xóa giỏ hàng, tiến độ và ghi danh của người dùng
    try {
      await (supabase.from("cart_items" as any) as any).delete().eq("user_id", userId);
    } catch {}
    try {
      await (supabase.from("course_progress" as any) as any).delete().eq("user_id", userId);
    } catch {}
    try {
      await (supabase.from("course_enrollments" as any) as any).delete().eq("user_id", userId);
    } catch {}

    // Try deleting from auth.admin
    try {
      await supabase.auth.admin.deleteUser(userId);
    } catch {
      // Ignore if auth.admin not permitted
    }

    const { error } = await (supabase.from("profiles" as any) as any)
      .delete()
      .eq("id", userId);

    if (error) throw error;
    invalidateUserPermissionCache(userId);

    return NextResponse.json({
      success: true,
      message: "Đã xóa người dùng và toàn bộ dữ liệu giỏ hàng, tiến độ liên quan thành công!",
    });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || String(err) }, { status: 500 });
  }
}
