import { isRootSuperAdmin } from "@/lib/rbac/root-admin";
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * ==============================================================================
 * GVCN RBAC BACKEND AUTH ENGINE & PERMISSION HELPER
 * Nguồn phân quyền chính thức: user_roles, role_permissions, permissions
 * Phân quyền dựa trên: Role + Scoped Data Context (Class, Subject, Student)
 * ==============================================================================
 */

import { getAdminSupabase } from "@/lib/supabase/server-admin";

export const ALL_SUPER_ADMIN_PERMISSIONS: string[] = [
  "roles.manage",
  "users.view",
  "users.manage",
  "users.assign_roles",
  "audit.view",
  "system.settings",
  "content.review",
  "content.publish",
  "content.create",
  "content.edit_assigned",
  "content.import_excel",
  "classes.create",
  "classes.manage_assigned",
  "classes.manage_members",
  "assignments.create",
  "assignments.manage",
  "results.view_assigned",
  "results.grade_assigned",
  "results.view_own",
  "results.view_linked",
  "learning.practice",
  "learning.view_tasks",
  "learning.submit_task",
  "parent.link_child",
  "parent.view_progress",
  "posts.create",
  "posts.edit_own",
  "posts.publish",
];

export interface PermissionScope {
  classId?: string;
  subjectId?: string;
  studentId?: string;
  targetUserId?: string;
}

export interface UserRoleInfo {
  roleId: string;
  code: string;
  name: string;
}

// Bộ nhớ cache tạm thời theo user (TTL 30 giây để thu hồi quyền có hiệu lực nhanh)
const permissionCache = new Map<string, { permissions: Set<string>; roles: UserRoleInfo[]; expiresAt: number }>();

export function invalidateUserPermissionCache(userId: string) {
  permissionCache.delete(userId);
}

/**
 * Lấy danh sách các vai trò chính thức của người dùng từ bảng user_roles
 */
export async function getUserRoles(userId: string): Promise<UserRoleInfo[]> {
  if (!userId) return [];

  const cached = permissionCache.get(userId);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.roles;
  }

  const supabase = getAdminSupabase() as any;
  const { data, error } = await supabase
    .from("user_roles")
    .select("role_id, roles(id, code, name)")
    .eq("user_id", userId);

  if (error || !data) {
    return [];
  }

  const roles: UserRoleInfo[] = data
    .map((item: any) => {
      const r = Array.isArray(item.roles) ? item.roles[0] : item.roles;
      if (!r) return null;
      return {
        roleId: r.id,
        code: r.code,
        name: r.name,
      };
    })
    .filter(Boolean) as UserRoleInfo[];

  return roles;
}

/**
 * Lấy danh sách toàn bộ các mã quyền (permission codes) của người dùng từ role_permissions
 */
export async function getUserPermissions(userId: string): Promise<string[]> {
  if (!userId) return [];

  const cached = permissionCache.get(userId);
  if (cached && cached.expiresAt > Date.now()) {
    return Array.from(cached.permissions);
  }

  const roles = await getUserRoles(userId);
  if (roles.length === 0) {
    return [];
  }

  const roleIds = roles.map((r) => r.roleId);
  const supabase = getAdminSupabase() as any;

  const { data, error } = await supabase
    .from("role_permissions")
    .select("permission_id, permissions(code)")
    .in("role_id", roleIds);

  if (error || !data) {
    return [];
  }

  const permissionsSet = new Set<string>();
  data.forEach((item: any) => {
    const p = Array.isArray(item.permissions) ? item.permissions[0] : item.permissions;
    if (p?.code) {
      permissionsSet.add(p.code);
    }
  });

  permissionCache.set(userId, {
    permissions: permissionsSet,
    roles,
    expiresAt: Date.now() + 30 * 1000, // 30s TTL
  });

  return Array.from(permissionsSet);
}

/**
 * Kiểm tra phạm vi dữ liệu giáo viên đối với lớp / môn học
 */
export async function checkTeacherScope(
  userId: string,
  classId?: string,
  subjectId?: string
): Promise<boolean> {
  if (!userId) return false;
  const supabase = getAdminSupabase() as any;

  let query = supabase.from("class_teachers").select("id").eq("teacher_id", userId);

  if (classId) {
    query = query.eq("class_id", classId);
  }
  if (subjectId) {
    query = query.eq("subject_id", subjectId);
  }

  const { data, error } = await query.limit(1);
  return !error && !!data && data.length > 0;
}

/**
 * Kiểm tra phạm vi phụ huynh đối với học sinh (đã xác minh)
 */
export async function checkParentScope(userId: string, studentId?: string): Promise<boolean> {
  if (!userId || !studentId) return false;
  const supabase = getAdminSupabase() as any;

  const { data, error } = await supabase
    .from("parent_student_links")
    .select("id")
    .eq("parent_user_id", userId)
    .eq("student_id", studentId)
    .eq("status", "active")
    .limit(1);

  return !error && !!data && data.length > 0;
}

/**
 * Kiểm tra phạm vi học sinh đối với hồ sơ học sinh
 */
export async function checkStudentScope(userId: string, studentId?: string): Promise<boolean> {
  if (!userId || !studentId) return false;
  const supabase = getAdminSupabase() as any;

  const { data, error } = await supabase
    .from("students")
    .select("id")
    .eq("user_id", userId)
    .eq("id", studentId)
    .limit(1);

  return !error && !!data && data.length > 0;
}

/**
 * HÀM KIỂM TRA QUYỀN TRỌNG TÂM: hasPermission(userId, permissionCode, scope)
 * - Kiểm tra xem user có mã quyền hay không.
 * - Nếu là super_admin: Bỏ qua kiểm tra scope (trừ khi liên quan trực tiếp đến con/học sinh cụ thể).
 * - Nếu yêu cầu scope (class, subject, student): Kiểm tra đúng phạm vi được giao.
 */
export async function hasPermission(
  userId: string,
  permissionCode: string,
  scope?: PermissionScope
): Promise<boolean> {
  if (!userId || !permissionCode) return false;

  // 1. Kiểm tra đặc quyền ROOT SUPER ADMIN từ biến môi trường máy chủ
  const supabase = getAdminSupabase() as any;
  try {
    const { data: authUser } = await supabase.auth.admin.getUserById(userId);
    if (authUser?.user && isRootSuperAdmin({ id: authUser.user.id, email: authUser.user.email })) {
      return true;
    }
  } catch {
    // Ignored
  }

  // 2. Kiểm tra vai trò super_admin từ bảng user_roles (RBAC 2.0 SSOT)
  const roles = await getUserRoles(userId);
  const isSuperAdmin = roles.some((r) => r.code === "super_admin");

  // Super admin có quyền tối cao
  if (isSuperAdmin) {
    return true;
  }

  const permissions = await getUserPermissions(userId);
  if (!permissions.includes(permissionCode)) {
    return false;
  }

  // Nếu không yêu cầu kiểm tra phạm vi (scope-free) -> Chấp thuận
  if (!scope || Object.keys(scope).length === 0) {
    return true;
  }

  // Kiểm tra phạm vi môn học của Giáo viên biên soạn
  if (
    (permissionCode === "content.create" ||
      permissionCode === "content.edit_assigned" ||
      permissionCode === "content.import_excel") &&
    scope.subjectId
  ) {
    const isContentAdmin = roles.some((r) => r.code === "content_admin");
    if (isContentAdmin) return true;

    // Kiểm tra giáo viên có được phân công môn này không
    return await checkTeacherScope(userId, undefined, scope.subjectId);
  }

  // Kiểm tra phạm vi Lớp / Môn của Giáo viên quản lý lớp
  if (
    (permissionCode.startsWith("classes.") ||
      permissionCode.startsWith("assignments.") ||
      permissionCode.startsWith("results.view_assigned") ||
      permissionCode.startsWith("results.grade_assigned")) &&
    (scope.classId || scope.subjectId)
  ) {
    return await checkTeacherScope(userId, scope.classId, scope.subjectId);
  }

  // Kiểm tra phạm vi Phụ huynh theo dõi con
  if (
    (permissionCode === "results.view_linked" || permissionCode === "parent.view_progress") &&
    scope.studentId
  ) {
    return await checkParentScope(userId, scope.studentId);
  }

  // Kiểm tra phạm vi Học sinh truy cập dữ liệu chính mình
  if (
    (permissionCode === "results.view_own" ||
      permissionCode === "learning.view_tasks" ||
      permissionCode === "learning.submit_task") &&
    scope.studentId
  ) {
    return await checkStudentScope(userId, scope.studentId);
  }

  return true;
}
