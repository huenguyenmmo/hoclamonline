import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { invalidateUserPermissionCache } from "@/lib/rbac/permissions";

/**
 * GET /api/admin/roles
 * Lấy danh sách 7 vai trò, 28 quyền và ma trận phân quyền role_permissions
 */
export async function GET() {
  const authCheck = await verifyAdminAuth({ permission: "roles.view" });
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const supabase = getAdminSupabase() as any;

    // 1. Lấy danh sách vai trò
    const { data: roles, error: rolesErr } = await supabase
      .from("roles")
      .select("id, code, name, description, is_system, created_at")
      .order("code", { ascending: true });

    if (rolesErr) throw rolesErr;

    // 2. Lấy danh sách quyền
    const { data: permissions, error: permsErr } = await supabase
      .from("permissions")
      .select("id, module, code, name, description")
      .order("module", { ascending: true })
      .order("code", { ascending: true });

    if (permsErr) throw permsErr;

    // 3. Lấy ma trận role_permissions
    const { data: rolePermissions, error: rpErr } = await supabase
      .from("role_permissions")
      .select("role_id, permission_id");

    if (rpErr) throw rpErr;

    // 4. Đếm số lượng user cho mỗi role
    const { data: userRoles, error: urErr } = await supabase
      .from("user_roles")
      .select("role_id");

    const userCountByRole: Record<string, number> = {};
    if (!urErr && userRoles) {
      userRoles.forEach((ur: { role_id: string }) => {
        userCountByRole[ur.role_id] = (userCountByRole[ur.role_id] || 0) + 1;
      });
    }

    const rolesWithStats = (roles || []).map((r: any) => ({
      ...r,
      user_count: userCountByRole[r.id] || 0,
    }));

    return NextResponse.json({
      success: true,
      roles: rolesWithStats,
      permissions: permissions || [],
      rolePermissions: rolePermissions || [],
    });
  } catch (err: any) {
    console.error("Lỗi lấy thông tin vai trò và quyền:", err);
    return NextResponse.json(
      { error: err?.message || "Không thể tải danh sách vai trò và quyền." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/roles
 * Bật hoặc tắt quyền cho một vai trò (Cấu hình Role Studio)
 */
export async function POST(request: Request) {
  const authCheck = await verifyAdminAuth({ permission: "roles.manage" });
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const body = await request.json();
    const { roleId, permissionId, isGranted } = body;

    if (!roleId || !permissionId || typeof isGranted !== "boolean") {
      return NextResponse.json(
        { error: "Tham số roleId, permissionId và isGranted (boolean) là bắt buộc." },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabase() as any;

    // 1. Kiểm tra vai trò và quyền
    const { data: role, error: roleErr } = await supabase
      .from("roles")
      .select("id, code, name, is_system")
      .eq("id", roleId)
      .maybeSingle();

    if (roleErr || !role) {
      return NextResponse.json({ error: "Không tìm thấy vai trò chỉ định." }, { status: 404 });
    }

    const { data: perm, error: permErr } = await supabase
      .from("permissions")
      .select("id, code, name")
      .eq("id", permissionId)
      .maybeSingle();

    if (permErr || !perm) {
      return NextResponse.json({ error: "Không tìm thấy mã quyền chỉ định." }, { status: 404 });
    }

    // 2. Ràng buộc an toàn: Không được gỡ quyền cốt lõi của super_admin
    const criticalSuperAdminPerms = [
      "system.settings",
      "roles.manage",
      "users.manage",
      "users.assign_roles",
    ];
    if (role.code === "super_admin" && !isGranted && criticalSuperAdminPerms.includes(perm.code)) {
      return NextResponse.json(
        {
          error: `Không thể tước quyền cốt lõi [${perm.code}] (${perm.name}) của Quản trị viên tối cao (super_admin).`,
        },
        { status: 403 }
      );
    }

    // 3. Thực hiện cấp hoặc thu hồi quyền
    if (isGranted) {
      const { error: insertErr } = await supabase
        .from("role_permissions")
        .upsert([{ role_id: roleId, permission_id: permissionId }], {
          onConflict: "role_id,permission_id",
        });

      if (insertErr) throw insertErr;
    } else {
      const { error: deleteErr } = await supabase
        .from("role_permissions")
        .delete()
        .eq("role_id", roleId)
        .eq("permission_id", permissionId);

      if (deleteErr) throw deleteErr;
    }

    // 4. Invalidate cache cho tất cả users đang có role này
    const { data: affectedUsers } = await supabase
      .from("user_roles")
      .select("user_id")
      .eq("role_id", roleId);

    if (affectedUsers && affectedUsers.length > 0) {
      affectedUsers.forEach((u: { user_id: string }) => {
        invalidateUserPermissionCache(u.user_id);
      });
    }

    return NextResponse.json({
      success: true,
      message: isGranted
        ? `Đã cấp quyền [${perm.code}] cho vai trò [${role.name}].`
        : `Đã thu hồi quyền [${perm.code}] khỏi vai trò [${role.name}].`,
      roleId,
      permissionId,
      isGranted,
    });
  } catch (err: any) {
    console.error("Lỗi cấu hình quyền vai trò:", err);
    return NextResponse.json(
      { error: err?.message || "Không thể cập nhật cấu hình quyền vai trò." },
      { status: 500 }
    );
  }
}
