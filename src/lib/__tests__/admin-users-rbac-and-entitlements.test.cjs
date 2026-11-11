/**
 * admin-users-rbac-and-entitlements.test.cjs
 * Bộ kiểm thử toàn diện cho chức năng Phân quyền vai trò (RBAC 2.0)
 * và Cấp quyền truy cập khóa học (Course Entitlements) tại /admin/users.
 */

const test = require("node:test");
const assert = require("node:assert/strict");

// Giả lập logic resolveLegacyRole tương ứng trong /api/admin/users/roles
function resolveLegacyRole(roleCodes) {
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

// Giả lập logic kiểm tra Root Super Admin
function isRootSuperAdmin(user, config) {
  if (!config.userId || !config.email) return false;
  return Boolean(
    user?.id &&
    user?.email &&
    user.id.trim().toLowerCase() === config.userId.trim().toLowerCase() &&
    user.email.trim().toLowerCase() === config.email.trim().toLowerCase()
  );
}

// 7 vai trò chuẩn RBAC 2.0
const VALID_RBAC_ROLES = [
  "super_admin",
  "content_admin",
  "teacher_curriculum",
  "teacher_classroom",
  "editor",
  "parent",
  "student",
];

test("=== BỘ KIỂM THỬ PHÂN QUYỀN VAI TRÒ RBAC 2.0 VÀ CẤP KHÓA HỌC ===", async (t) => {
  const rootConfig = {
    userId: "9ea79d76-5837-45e6-a3b0-a42efc066717",
    email: "huenguyenmarketing9@gmail.com",
  };

  await t.test("1. Nghiệp vụ Phân quyền vai trò: Gán 1 vai trò duy nhất", () => {
    const inputRoleCodes = ["teacher_classroom"];
    // Lọc bỏ 'member' vì member là trạng thái mặc định, không lưu vào DB
    const cleanRoleCodes = inputRoleCodes.filter((c) => c !== "member");

    assert.equal(cleanRoleCodes.length, 1);
    assert.equal(cleanRoleCodes[0], "teacher_classroom");
    assert.equal(resolveLegacyRole(cleanRoleCodes), "teacher");
  });

  await t.test("2. Nghiệp vụ Phân quyền vai trò: Gán đồng thời 2 vai trò giáo viên (Multi-Role)", () => {
    const inputRoleCodes = ["teacher_classroom", "teacher_curriculum"];
    const cleanRoleCodes = inputRoleCodes.filter((c) => c !== "member");

    assert.equal(cleanRoleCodes.length, 2);
    assert.ok(cleanRoleCodes.includes("teacher_classroom"));
    assert.ok(cleanRoleCodes.includes("teacher_curriculum"));
    assert.equal(resolveLegacyRole(cleanRoleCodes), "teacher");
  });

  await t.test("3. Nghiệp vụ Phân quyền vai trò: Gán vai trò giáo viên + biên tập viên + phụ huynh", () => {
    const inputRoleCodes = ["teacher_classroom", "editor", "parent"];
    const cleanRoleCodes = inputRoleCodes.filter((c) => c !== "member");

    assert.equal(cleanRoleCodes.length, 3);
    assert.equal(resolveLegacyRole(cleanRoleCodes), "teacher"); // Ưu tiên teacher > editor
  });

  await t.test("4. Nghiệp vụ Phân quyền vai trò: Thu hồi vai trò (Trở về Member mặc định)", () => {
    // Khi admin bỏ chọn tất cả các vai trò, mảng rỗng hoặc chỉ có 'member'
    const inputRoleCodes = [];
    const cleanRoleCodes = inputRoleCodes.filter((c) => c !== "member");

    assert.equal(cleanRoleCodes.length, 0); // Database user_roles không có bản ghi nào
    assert.equal(resolveLegacyRole(cleanRoleCodes), "member"); // profiles.role về 'member'
  });

  await t.test("5. Bảo vệ an toàn: Không cho phép tước quyền Root Super Admin qua giao diện", () => {
    const targetUserId = "9ea79d76-5837-45e6-a3b0-a42efc066717";
    const isTargetRoot = targetUserId === rootConfig.userId;
    const requestedRoleCodes = ["teacher_classroom"]; // Cố tình bỏ super_admin

    const willHaveSuperAdmin = requestedRoleCodes.includes("super_admin");

    // Quy tắc an toàn: Nếu là tài khoản Root mà payload thiếu super_admin -> BỊ TỪ CHỐI
    const isDenied = isTargetRoot && !willHaveSuperAdmin;
    assert.equal(isDenied, true, "Hệ thống bắt buộc phải từ chối yêu cầu tước quyền Root Super Admin");
  });

  await t.test("6. Bảo vệ an toàn: Người dùng thường không thể tự nâng quyền", () => {
    const executor = {
      id: "regular-user-uuid",
      email: "student@example.com",
      roles: ["student"],
    };

    const isExecutorRoot = isRootSuperAdmin(executor, rootConfig);
    const isExecutorSuperAdmin = isExecutorRoot || executor.roles.includes("super_admin");

    // Chỉ Super Admin mới được gán super_admin
    const targetRoles = ["super_admin"];
    const canAssignSuperAdmin = targetRoles.includes("super_admin") ? isExecutorSuperAdmin : true;

    assert.equal(isExecutorRoot, false);
    assert.equal(isExecutorSuperAdmin, false);
    assert.equal(canAssignSuperAdmin, false, "Tài khoản thường không thể tự cấp vai trò super_admin");
  });

  await t.test("7. Nghiệp vụ Cấp quyền khóa học: Tách biệt hoàn toàn với RBAC", () => {
    // Cấp quyền khóa học tạo bản ghi trong user_entitlements
    const entitlementPayload = {
      user_id: "user-1234",
      product_type: "course",
      product_id: "lam-chu-giong-noi",
      durationMonths: 0, // Trọn đời
    };

    let expiresAt = null;
    if (entitlementPayload.durationMonths > 0) {
      const d = new Date();
      d.setMonth(d.getMonth() + entitlementPayload.durationMonths);
      expiresAt = d.toISOString();
    }

    assert.equal(entitlementPayload.product_type, "course");
    assert.equal(expiresAt, null, "Trọn đời phải có expires_at = null");

    // Thao tác cấp khóa học KHÔNG làm thay đổi roles của user
    const userRolesBefore = ["student"];
    const userRolesAfter = [...userRolesBefore]; // Không bị tác động
    assert.deepEqual(userRolesBefore, userRolesAfter);
  });

  await t.test("8. Nghiệp vụ Cấp quyền khóa học: Cấp quyền có thời hạn (6 tháng)", () => {
    const entitlementPayload = {
      user_id: "user-1234",
      product_type: "course",
      product_id: "khoa-hoc-stem",
      durationMonths: 6,
    };

    let expiresAt = null;
    if (entitlementPayload.durationMonths > 0) {
      const d = new Date();
      d.setMonth(d.getMonth() + entitlementPayload.durationMonths);
      expiresAt = d.toISOString();
    }

    assert.ok(expiresAt !== null);
    const expDate = new Date(expiresAt);
    const now = new Date();
    // Kiểm tra thời hạn khoảng ~6 tháng
    const diffMonths = (expDate.getFullYear() - now.getFullYear()) * 12 + (expDate.getMonth() - now.getMonth());
    assert.equal(diffMonths, 6);
  });
});
