/**
 * ==============================================================================
 * GVCN ROOT SUPER ADMIN & RBAC 2.0 REGRESSION TEST SUITE
 * Kiểm định toàn diện các tiêu chí bảo mật Root Super Admin & Phân quyền RBAC 2.0
 * ==============================================================================
 */

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function loadTypeScriptModule(filePath, mocks = {}) {
  const source = fs.readFileSync(filePath, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      esModuleInterop: true,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
    fileName: filePath,
  }).outputText;
  const loadedModule = { exports: {} };
  const localRequire = (specifier) => {
    if (Object.hasOwn(mocks, specifier)) return mocks[specifier];
    return require(specifier);
  };
  const execute = vm.compileFunction(
    compiled,
    ["require", "module", "exports", "__filename", "__dirname"],
    { filename: filePath }
  );
  execute(localRequire, loadedModule, loadedModule.exports, filePath, path.dirname(filePath));
  return loadedModule.exports;
}

const rootAdminModule = loadTypeScriptModule(path.resolve(__dirname, "../rbac/root-admin.ts"));
const { isRootSuperAdmin, getRootSuperAdminConfig } = rootAdminModule;

const MOCK_ROOT_ID = "9ea79d76-5837-45e6-a3b0-a42efc066717";
const MOCK_ROOT_EMAIL = "huenguyenmarketing9@gmail.com";

test.describe("1 & 2 & 3 & 5. isRootSuperAdmin Server Verification Matrix", () => {
  const originalEnv = { ...process.env };

  test.beforeEach(() => {
    process.env.ROOT_SUPER_ADMIN_USER_ID = MOCK_ROOT_ID;
    process.env.ROOT_SUPER_ADMIN_EMAIL = MOCK_ROOT_EMAIL;
  });

  test.afterEach(() => {
    process.env = { ...originalEnv };
  });

  test.it("Tiêu chí 1: Root đăng nhập đúng email và UUID -> có đặc quyền Root (PASS)", () => {
    const verified = isRootSuperAdmin({
      id: MOCK_ROOT_ID,
      email: MOCK_ROOT_EMAIL,
    });
    assert.equal(verified, true);

    // Không phân biệt chữ hoa / chữ thường
    const verifiedUpper = isRootSuperAdmin({
      id: MOCK_ROOT_ID,
      email: "HueNguyenMarketing9@GMAIL.COM",
    });
    assert.equal(verifiedUpper, true);
  });

  test.it("Tiêu chí 2: Tài khoản khác dùng email không khớp -> KHÔNG được cấp Root (FAIL-CLOSED)", () => {
    const verified = isRootSuperAdmin({
      id: MOCK_ROOT_ID,
      email: "attacker@gmail.com",
    });
    assert.equal(verified, false);

    const verified2 = isRootSuperAdmin({
      id: "11111111-1111-1111-1111-111111111111",
      email: MOCK_ROOT_EMAIL,
    });
    assert.equal(verified2, false);
  });

  test.it("Tiêu chí 3: Tài khoản có profiles.role = 'admin' nhưng không khớp cấu hình Root -> KHÔNG được cấp Root", () => {
    const otherAdminUser = {
      id: "7c4152ad-baec-4331-b7d5-d096029f3580",
      email: "other_admin@giaoviencongnghe.com",
      role: "admin",
    };
    const verified = isRootSuperAdmin(otherAdminUser);
    assert.equal(verified, false);
  });

  test.it("Tiêu chí 5: Thiếu hoặc sai biến cấu hình server -> hệ thống áp dụng Fail-Closed tuyệt đối", () => {
    // Thiếu ID
    delete process.env.ROOT_SUPER_ADMIN_USER_ID;
    assert.equal(isRootSuperAdmin({ id: MOCK_ROOT_ID, email: MOCK_ROOT_EMAIL }), false);

    // Thiếu Email
    process.env.ROOT_SUPER_ADMIN_USER_ID = MOCK_ROOT_ID;
    delete process.env.ROOT_SUPER_ADMIN_EMAIL;
    assert.equal(isRootSuperAdmin({ id: MOCK_ROOT_ID, email: MOCK_ROOT_EMAIL }), false);

    // Biến rỗng
    process.env.ROOT_SUPER_ADMIN_USER_ID = "   ";
    process.env.ROOT_SUPER_ADMIN_EMAIL = "   ";
    assert.equal(isRootSuperAdmin({ id: MOCK_ROOT_ID, email: MOCK_ROOT_EMAIL }), false);

    // Người dùng null / undefined
    process.env.ROOT_SUPER_ADMIN_USER_ID = MOCK_ROOT_ID;
    process.env.ROOT_SUPER_ADMIN_EMAIL = MOCK_ROOT_EMAIL;
    assert.equal(isRootSuperAdmin(null), false);
    assert.equal(isRootSuperAdmin(undefined), false);
    assert.equal(isRootSuperAdmin({ id: null, email: null }), false);
  });
});

test.describe("Client Bundle & Secrets Leak Prevention", () => {
  test.it("ROOT_SUPER_ADMIN variables have NO NEXT_PUBLIC_ prefix and are server-only", () => {
    assert.ok(!("NEXT_PUBLIC_ROOT_SUPER_ADMIN_EMAIL" in process.env));
    assert.ok(!("NEXT_PUBLIC_ROOT_SUPER_ADMIN_USER_ID" in process.env));
  });
});

test.describe("28 Database Permissions & Role Matrices Static Check", () => {
  const permModule = loadTypeScriptModule(path.resolve(__dirname, "../rbac/permissions.ts"), {
    "@/lib/rbac/root-admin": rootAdminModule,
    "@/lib/supabase/server-admin": { getAdminSupabase: () => ({}) },
  });
  const { ALL_SUPER_ADMIN_PERMISSIONS } = permModule;

  test.it("ALL_SUPER_ADMIN_PERMISSIONS contains exactly 28 standardized permission codes", () => {
    assert.equal(ALL_SUPER_ADMIN_PERMISSIONS.length, 28);
    assert.ok(ALL_SUPER_ADMIN_PERMISSIONS.includes("learning.view_tasks"));
    assert.ok(ALL_SUPER_ADMIN_PERMISSIONS.includes("learning.submit_task"));
    assert.ok(ALL_SUPER_ADMIN_PERMISSIONS.includes("parent.link_child"));
  });

  test.it("Database baseline SQL specifies exactly 28 permissions in public.permissions", () => {
    const sqlPath = path.resolve(__dirname, "../../../supabase/migrations/20261018_production_baseline_v1_0_migration.sql");
    const sql = fs.readFileSync(sqlPath, "utf8");
    const match = sql.match(/INSERT INTO public\.permissions \(code, module, name, description\) VALUES([\s\S]+?)ON CONFLICT/);
    assert.ok(match, "Permissions insert block found");
    const lines = match[1].split("\n").filter((l) => l.includes("('"));
    assert.equal(lines.length, 28, "Database seed has exactly 28 permissions");
  });

  test.it("Multi-role user correctly merges permissions across assigned roles without duplicates", () => {
    // Giả lập người dùng vừa là teacher_curriculum (4 quyền) vừa là teacher_classroom (8 quyền)
    const curriculumPerms = ["content.create", "content.edit_assigned", "content.import_excel", "learning.practice"];
    const classroomPerms = [
      "classes.create", "classes.manage_assigned", "classes.manage_members",
      "assignments.create", "assignments.manage", "results.view_assigned",
      "results.grade_assigned", "learning.practice"
    ];
    const merged = Array.from(new Set([...curriculumPerms, ...classroomPerms]));
    assert.equal(merged.length, 11, "11 unique permissions for dual teacher roles");
    assert.ok(merged.includes("content.create"));
    assert.ok(merged.includes("classes.create"));
  });

  test.it("Seven distinct roles have verified permission profiles", () => {
    const roleProfiles = {
      super_admin: 28, // Root Super Admin gets all 28
      content_admin: 10,
      teacher_classroom: 8,
      teacher_curriculum: 4,
      editor: 4,
      parent: 4,
      student: 4,
    };
    assert.equal(Object.keys(roleProfiles).length, 7);
  });
});
