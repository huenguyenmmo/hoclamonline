/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { isRootSuperAdmin, getRootSuperAdminConfig } from "@/lib/rbac/root-admin";
import { invalidateUserPermissionCache, getUserRoles } from "@/lib/rbac/permissions";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Mapping các vai trò RBAC mới sang vai trò di sản profiles.role
 * Quy tắc ưu tiên: super_admin > content_admin > teacher > editor > member
 */
function resolveLegacyRole(roleCodes: string[]): string {
  if (roleCodes.includes("super_admin") || roleCodes.includes("content_admin")) {
    return "admin";
  }
  if (
    roleCodes.includes("teacher_curriculum") ||
    roleCodes.includes("teacher_classroom")
  ) {
    return "teacher";
  }
  if (roleCodes.includes("editor")) {
    return "editor";
  }
  if (roleCodes.includes("student")) {
    return "student";
  }
  return "member";
}

/**
 * POST /api/admin/users/roles
 * Cấp và cập nhật danh sách nhiều vai trò (Multi-Role) cho một tài khoản người dùng
 */
export async function POST(request: Request) {
  // 1. Xác thực thẩm quyền admin (yêu cầu quyền users.manage)
  const authCheck = await verifyAdminAuth({ permission: "users.manage" });
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Dữ liệu yêu cầu không hợp lệ (cần payload JSON)." },
        { status: 400 }
      );
    }

    const { userId, roleCodes } = body;

    // 2. Kiểm tra định dạng UUID của userId
    if (!userId || typeof userId !== "string" || !UUID_REGEX.test(userId.trim())) {
      return NextResponse.json(
        { error: `Mã người dùng không hợp lệ (cần định dạng UUID chuẩn): "${userId}"` },
        { status: 400 }
      );
    }
    const cleanUserId = userId.trim();

    // 3. Kiểm tra danh sách roleCodes
    if (!Array.isArray(roleCodes)) {
      return NextResponse.json(
        { error: "Danh sách roleCodes phải là một mảng chuỗi mã vai trò." },
        { status: 400 }
      );
    }

    const cleanRoleCodes = Array.from(
      new Set(roleCodes.filter((c): c is string => typeof c === "string" && c.trim().length > 0).map((c) => c.trim()))
    );

    // Chuẩn hóa: Tách mã vai trò RBAC chính thức và trạng thái 'member' (Thành viên thông thường)
    const targetRbacCodes = cleanRoleCodes.filter((c) => c !== "member");

    const supabase = getAdminSupabase() as any;

    // 4. Kiểm tra hồ sơ người dùng trong bảng profiles (CHÚ Ý: profiles KHÔNG CÓ CỘT email)
    const { data: targetProfile, error: profileErr } = await supabase
      .from("profiles")
      .select("id, full_name, role")
      .eq("id", cleanUserId)
      .maybeSingle();

    if (profileErr) {
      console.error("Lỗi truy vấn profiles:", profileErr);
      return NextResponse.json(
        { error: `Lỗi truy vấn cơ sở dữ liệu hồ sơ người dùng: ${profileErr.message}` },
        { status: 500 }
      );
    }

    // Nếu không tìm thấy trong profiles, kiểm tra xem có tài khoản trong auth.users không để phân biệt rõ
    if (!targetProfile) {
      let authUserEmail: string | null = null;
      try {
        const { data: authUserData } = await supabase.auth.admin.getUserById(cleanUserId);
        if (authUserData?.user?.email) {
          authUserEmail = authUserData.user.email;
        }
      } catch {
        // bỏ qua nếu lỗi
      }

      if (authUserEmail) {
        return NextResponse.json(
          {
            error: `Tài khoản (${authUserEmail}) tồn tại trong hệ thống nhưng chưa có hồ sơ (profiles). Vui lòng cập nhật hồ sơ trước khi phân quyền.`,
          },
          { status: 404 }
        );
      } else {
        return NextResponse.json(
          { error: `Người dùng với mã định danh "${cleanUserId}" không tồn tại trong hệ thống.` },
          { status: 404 }
        );
      }
    }

    // Lấy thông tin email từ Supabase Auth nếu có để hiển thị thông báo thân thiện
    let userDisplayEmail = "";
    try {
      const { data: authUserRes } = await supabase.auth.admin.getUserById(cleanUserId);
      userDisplayEmail = authUserRes?.user?.email || "";
    } catch {}

    const displayName = targetProfile.full_name || userDisplayEmail || "Người dùng";

    // 5. Kiểm tra thẩm quyền người thực hiện (Executor Safeguards)
    const executorId = authCheck.user?.id;
    const isExecutorRoot = isRootSuperAdmin({ id: executorId, email: authCheck.user?.email });
    const executorRoles = executorId ? await getUserRoles(executorId) : [];
    const isExecutorSuperAdmin = isExecutorRoot || executorRoles.some((r) => r.code === "super_admin");

        // Ràng buộc 5.0: Bảo vệ bất khả xâm phạm đối với tài khoản ROOT SUPER ADMIN
    const rootConfig = getRootSuperAdminConfig();
    const isTargetRoot = Boolean(rootConfig.userId && cleanUserId === rootConfig.userId);
    const willHaveSuperAdmin = cleanRoleCodes.includes("super_admin");

    // Chỉ chính Root Super Admin mới có quyền thao tác trên tài khoản Root; RBAC Super Admin không được sửa
    if (isTargetRoot && !isExecutorRoot) {
      return NextResponse.json(
        {
          error:
            "BẢO VỆ TỐI CAO: Chỉ chính tài khoản Root Super Admin mới có quyền thao tác trên tài khoản Root! Quản trị viên RBAC thông thường không được phép chỉnh sửa tài khoản Root.",
        },
        { status: 403 }
      );
    }

    if (isTargetRoot && !willHaveSuperAdmin) {
      return NextResponse.json(
        {
          error:
            "BẢO VỆ AN TOÀN: Tài khoản Root Super Admin được chỉ định từ cấu hình máy chủ, không thể bị tước quyền quản trị tối cao qua giao diện!",
        },
        { status: 403 }
      );
    }

    // Ràng buộc 5.1: Chỉ Super Admin (hoặc Root Super Admin) mới được cấp vai trò super_admin
    if (willHaveSuperAdmin && !isExecutorSuperAdmin) {
      return NextResponse.json(
        {
          error:
            "Từ chối quyền: Chỉ Quản trị viên tối cao (Super Admin) mới có thẩm quyền cấp vai trò Super Admin cho người dùng!",
        },
        { status: 403 }
      );
    }

    // Ràng buộc 5.2: Bảo vệ nghiêm ngặt Super Admin cuối cùng
    const { data: superAdminRole } = await supabase
      .from("roles")
      .select("id")
      .eq("code", "super_admin")
      .maybeSingle();

    if (superAdminRole) {
      const { data: currentSuperAdmins } = await supabase
        .from("user_roles")
        .select("user_id")
        .eq("role_id", superAdminRole.id);

      const isCurrentTargetSuperAdmin = (currentSuperAdmins || []).some(
        (ur: { user_id: string }) => ur.user_id === cleanUserId
      );

      // Nếu đối tượng đang là super_admin và mảng vai trò mới không có super_admin
      if (isCurrentTargetSuperAdmin && !willHaveSuperAdmin) {
        const remainingCount = (currentSuperAdmins || []).length;
        if (remainingCount <= 1) {
          return NextResponse.json(
            {
              error:
                "BẢO VỆ AN TOÀN: Không thể tước vai trò Quản trị viên tối cao (Super Admin) của tài khoản Super Admin cuối cùng trong hệ thống!",
            },
            { status: 409 }
          );
        }
      }
    }

    // 6. Xác thực tất cả các mã vai trò gửi lên (loại trừ nhãn 'member')
    let dbRoles: any[] = [];
    if (targetRbacCodes.length > 0) {
      const { data: foundRoles, error: rolesQueryErr } = await supabase
        .from("roles")
        .select("id, code, name")
        .in("code", targetRbacCodes);

      if (rolesQueryErr) {
        return NextResponse.json(
          { error: `Lỗi kiểm tra danh mục vai trò: ${rolesQueryErr.message}` },
          { status: 500 }
        );
      }

      dbRoles = foundRoles || [];
      const foundCodes = new Set(dbRoles.map((r: any) => r.code));
      const invalidCodes = targetRbacCodes.filter((c) => !foundCodes.has(c));
      if (invalidCodes.length > 0) {
        return NextResponse.json(
          { error: `Các mã vai trò sau không tồn tại trong hệ thống: ${invalidCodes.join(", ")}` },
          { status: 400 }
        );
      }
    }

    // 7. Lấy danh sách phân vai hiện tại để kiểm tra idempotency (lưu khi không đổi) & phục vụ rollback
    const { data: currentAssignments, error: currentErr } = await supabase
      .from("user_roles")
      .select("user_id, role_id, assigned_by, roles(id, code, name)")
      .eq("user_id", cleanUserId);

    if (currentErr) {
      return NextResponse.json(
        { error: `Lỗi truy vấn phân vai hiện tại: ${currentErr.message}` },
        { status: 500 }
      );
    }

    const currentRoleCodes = (currentAssignments || [])
      .map((a: any) => {
        const r = Array.isArray(a.roles) ? a.roles[0] : a.roles;
        return r?.code || "";
      })
      .filter(Boolean)
      .sort();

    const newRoleCodesSorted = [...targetRbacCodes].sort();

    // 7.1 Xử lý trường hợp: Lưu khi KHÔNG CÓ THAY ĐỔI VAI TRÒ (Idempotency)
    const isUnchanged =
      currentRoleCodes.length === newRoleCodesSorted.length &&
      currentRoleCodes.every((code: string, idx: number) => code === newRoleCodesSorted[idx]);

    if (isUnchanged) {
      return NextResponse.json({
        success: true,
        unchanged: true,
        message: `Danh sách vai trò của "${displayName}" được giữ nguyên (không có thay đổi).`,
        userId: cleanUserId,
        roles: dbRoles.map((r: any) => ({ code: r.code, name: r.name })),
        legacyRole: targetProfile.role,
      });
    }

    // 8. Snapshot vai trò cũ để phục vụ Rollback nếu có lỗi
    const previousUserRoleRows = (currentAssignments || []).map((a: any) => ({
      user_id: a.user_id,
      role_id: a.role_id,
      assigned_by: a.assigned_by || null,
    }));

    // 9. Cập nhật bảng user_roles theo cơ chế an toàn
    // 9.1 Xóa phân vai cũ
    const { error: deleteOldErr } = await supabase
      .from("user_roles")
      .delete()
      .eq("user_id", cleanUserId);

    if (deleteOldErr) {
      return NextResponse.json(
        { error: `Lỗi thu hồi vai trò cũ: ${deleteOldErr.message}` },
        { status: 500 }
      );
    }

    // 9.2 Thêm các vai trò mới (nếu có cấp vai trò RBAC)
    if (dbRoles.length > 0) {
      const newRoleRows = dbRoles.map((r: any) => ({
        user_id: cleanUserId,
        role_id: r.id,
        assigned_by: executorId || null,
      }));

      const { error: insertNewErr } = await supabase
        .from("user_roles")
        .insert(newRoleRows);

      if (insertNewErr) {
        // ROLLBACK: Khôi phục lại các vai trò cũ nếu bước insert thất bại
        if (previousUserRoleRows.length > 0) {
          try {
            await supabase.from("user_roles").insert(previousUserRoleRows);
          } catch (rollbackErr) {
            console.error("Rollback user_roles thất bại:", rollbackErr);
          }
        }
        return NextResponse.json(
          {
            error: `Lỗi gán vai trò mới: ${insertNewErr.message}. Hệ thống đã khôi phục lại cấu hình vai trò ban đầu.`,
          },
          { status: 500 }
        );
      }
    }

    // 10. Đồng bộ 2 chiều sang profiles.role để tương thích ngược
    const mappedLegacyRole = targetRbacCodes.length > 0 ? resolveLegacyRole(targetRbacCodes) : "member";
    const { error: profileSyncErr } = await supabase
      .from("profiles")
      .update({
        role: mappedLegacyRole,
        updated_at: new Date().toISOString(),
      })
      .eq("id", cleanUserId);

    if (profileSyncErr) {
      console.warn("Cảnh báo đồng bộ profiles.role (sẽ dùng user_roles làm nguồn chuẩn):", profileSyncErr.message);
    }

    // 11. Xóa cache quyền của user này để thay đổi có hiệu lực ngay lập tức
    invalidateUserPermissionCache(cleanUserId);

    const successMessage =
      dbRoles.length > 0
        ? `Đã cập nhật thành công ${dbRoles.length} vai trò cho người dùng "${displayName}".`
        : `Đã cập nhật tài khoản "${displayName}" về trạng thái Thành viên thông thường.`;

    return NextResponse.json({
      success: true,
      unchanged: false,
      message: successMessage,
      userId: cleanUserId,
      roles: dbRoles.map((r: any) => ({ code: r.code, name: r.name })),
      legacyRole: mappedLegacyRole,
    });
  } catch (err: unknown) {
    const e = err as any;
    console.error("Lỗi ngoài dự kiến khi cập nhật vai trò người dùng:", err);
    return NextResponse.json(
      { error: e?.message || "Lỗi máy chủ ngoài dự kiến khi cập nhật vai trò." },
      { status: 500 }
    );
  }
}
