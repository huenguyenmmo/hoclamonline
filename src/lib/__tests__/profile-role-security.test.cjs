/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const projectRoot = path.resolve(__dirname, "../../..");
const migrationDir = path.join(projectRoot, "supabase/migrations");
const insertHardenMigrationPath = path.join(
  migrationDir,
  "20261005000001_harden_profile_role_inserts.sql"
);
const domainAlignMigrationPath = path.join(
  migrationDir,
  "20261005000002_align_profile_role_domain.sql"
);
const authContextPath = path.join(projectRoot, "src/context/AuthContext.tsx");

/**
 * Mô phỏng logic đánh giá RLS INSERT policy trên PostgreSQL:
 *
 * CREATE POLICY "Users can insert own profile" ON public.profiles
 *   FOR INSERT
 *   TO authenticated
 *   WITH CHECK (
 *     (
 *       auth.uid() IS NOT NULL
 *       AND auth.uid() = id
 *       AND role = 'member'
 *     )
 *     OR public.is_admin()
 *   );
 *
 * Lưu ý:
 * - Policy chỉ áp dụng cho vai trò 'authenticated' (TO authenticated). Vai trò 'anon'
 *   không khớp policy nên mặc định bị từ chối (deny-by-default).
 * - Cột `role` trên bảng public.profiles có DEFAULT 'member'. Khi client bỏ qua cột này,
 *   PostgreSQL gán giá trị mặc định 'member' trước khi chạy WITH CHECK.
 * - Khi client cố tình gửi rõ ràng `role: null`, giá trị trên hàng là NULL và không nhận DEFAULT.
 * - service_role bypass RLS ở cấp cơ sở dữ liệu Supabase nên không nằm trong biểu thức policy này;
 *   sẽ được kiểm tra trong bộ integration test với môi trường Supabase thực tế.
 */
function evaluateInsertPolicy({
  requestRole = "authenticated",
  authUid = null,
  isAdmin = false,
  targetId,
  payload = {},
}) {
  // 1. Kiểm tra vai trò kết nối (TO authenticated)
  if (requestRole !== "authenticated") {
    return false;
  }

  // 2. Mô phỏng cơ chế DEFAULT của cột role trong PostgreSQL
  let effectiveRole;
  if (Object.hasOwn(payload, "role")) {
    effectiveRole = payload.role; // Có thể là 'member', 'admin', hoặc null rõ ràng
  } else {
    effectiveRole = "member"; // Cột bị bỏ qua -> nhận DEFAULT 'member'
  }

  // 3. Đánh giá biểu thức WITH CHECK
  const isOwnProfileMember =
    authUid !== null &&
    authUid !== undefined &&
    authUid === targetId &&
    effectiveRole === "member";

  const isAdminUser = Boolean(isAdmin);

  return isOwnProfileMember || isAdminUser;
}

test("Migration 20261005000001 (RLS INSERT Harden) Static Verification", async (t) => {
  await t.test("migration file exists and has correct chronological ordering", () => {
    assert.equal(fs.existsSync(insertHardenMigrationPath), true, "Migration 000001 must exist");

    const migrations = fs
      .readdirSync(migrationDir)
      .filter((file) => file.endsWith(".sql"))
      .sort();

    const insertHardenFileName = path.basename(insertHardenMigrationPath);
    const prevMigration = migrations[migrations.indexOf(insertHardenFileName) - 1];

    assert.equal(
      insertHardenFileName > prevMigration,
      true,
      `Timestamp of ${insertHardenFileName} must be strictly greater than ${prevMigration}`
    );
  });

  await t.test("migration SQL contains required security clauses and does not re-introduce insecure policies", () => {
    const sqlContent = fs.readFileSync(insertHardenMigrationPath, "utf8");

    // Phải bật RLS
    assert.match(sqlContent, /ALTER\s+TABLE\s+public\.profiles\s+ENABLE\s+ROW\s+LEVEL\s+SECURITY/i);

    // Phải DROP policy cũ
    assert.match(sqlContent, /DROP\s+POLICY\s+IF\s+EXISTS\s+"Users can insert own profile"/i);

    // Không được tạo policy full access
    assert.doesNotMatch(sqlContent, /CREATE\s+POLICY\s+"Enable full access on profiles"/i);

    // Không hardcode email hoặc raw_user_meta_data để cấp admin
    assert.doesNotMatch(sqlContent, /huenguyen/i);
    assert.doesNotMatch(sqlContent, /raw_user_meta_data/i);

    // Bắt buộc TO authenticated
    assert.match(sqlContent, /TO\s+authenticated/i);

    // Bắt buộc role = 'member'
    assert.match(sqlContent, /role\s*=\s*'member'/i);

    // Tuyệt đối không còn "role IS NULL"
    assert.doesNotMatch(sqlContent, /role\s+IS\s+NULL/i);

    // Cho phép public.is_admin()
    assert.match(sqlContent, /public\.is_admin\(\)/i);
  });
});

test("Migration 20261005000002 (Domain Alignment) Static Verification", async (t) => {
  await t.test("migration file exists and has correct chronological ordering", () => {
    assert.equal(fs.existsSync(domainAlignMigrationPath), true, "Migration 000002 must exist");

    const migrations = fs
      .readdirSync(migrationDir)
      .filter((file) => file.endsWith(".sql"))
      .sort();

    const domainAlignFileName = path.basename(domainAlignMigrationPath);
    const prevMigration = migrations[migrations.indexOf(domainAlignFileName) - 1];
    assert.equal(
      domainAlignFileName > prevMigration,
      true,
      `Timestamp of ${domainAlignFileName} must be strictly greater than ${prevMigration}`
    );
  });

  await t.test("migration runs in transaction and has strict preflight check with RAISE EXCEPTION", () => {
    const sqlContent = fs.readFileSync(domainAlignMigrationPath, "utf8");

    // Phải chạy trong transaction
    assert.match(sqlContent, /^BEGIN;/m, "Migration must start with BEGIN;");
    assert.match(sqlContent, /^COMMIT;/m, "Migration must end with COMMIT;");

    // Preflight kiểm tra NULL hoặc role lạ
    assert.match(
      sqlContent,
      /role\s+IS\s+NULL\s+OR\s+role\s+NOT\s+IN/i,
      "Must preflight check for NULL and invalid roles"
    );

    // Preflight phải RAISE EXCEPTION nếu có dữ liệu bất thường
    assert.match(
      sqlContent,
      /RAISE\s+EXCEPTION/i,
      "Must RAISE EXCEPTION on invalid data to trigger rollback"
    );
  });

  await t.test("migration sets DEFAULT to 'member' and configures constraint with all 6 allowed roles", () => {
    const sqlContent = fs.readFileSync(domainAlignMigrationPath, "utf8");

    // Phải đặt DEFAULT 'member'
    assert.match(
      sqlContent,
      /ALTER\s+TABLE\s+public\.profiles\s+ALTER\s+COLUMN\s+role\s+SET\s+DEFAULT\s+'member'/i,
      "Must set DEFAULT of role to 'member'"
    );

    // Phải DROP constraint cũ nếu tồn tại
    assert.match(
      sqlContent,
      /ALTER\s+TABLE\s+public\.profiles\s+DROP\s+CONSTRAINT\s+IF\s+EXISTS\s+profiles_role_check/i,
      "Must drop old constraint if exists"
    );

    // Phải tạo lại check constraint chứa chính xác 6 vai trò
    const expectedRoles = ["member", "teacher", "student", "admin", "editor", "instructor"];
    assert.match(
      sqlContent,
      /ALTER\s+TABLE\s+public\.profiles\s+ADD\s+CONSTRAINT\s+profiles_role_check\s+CHECK/i,
      "Must recreate profiles_role_check constraint"
    );

    for (const r of expectedRoles) {
      assert.match(
        sqlContent,
        new RegExp(`'${r}'`),
        `Constraint must include role '${r}'`
      );
    }
  });

  await t.test("migration does NOT mutate existing data, change admin, hardcode emails, or touch RLS/triggers", () => {
    const sqlContent = fs.readFileSync(domainAlignMigrationPath, "utf8");

    // Không UPDATE profiles
    assert.doesNotMatch(sqlContent, /UPDATE\s+(?:public\.)?profiles/i, "Must not update profiles table");

    // Không DELETE
    assert.doesNotMatch(sqlContent, /DELETE\s+FROM/i, "Must not delete data");

    // Không hardcode email
    assert.doesNotMatch(sqlContent, /huenguyen/i, "Must not contain hardcoded emails");
    assert.doesNotMatch(sqlContent, /[\w.-]+@[\w.-]+\.\w+/, "Must not contain email literals");

    // Không đụng đến RLS policies
    assert.doesNotMatch(sqlContent, /CREATE\s+POLICY/i, "Must not create RLS policy in this migration");
    assert.doesNotMatch(sqlContent, /DROP\s+POLICY/i, "Must not drop RLS policy in this migration");

    // Không thêm hoặc sửa trigger
    assert.doesNotMatch(sqlContent, /CREATE\s+TRIGGER/i, "Must not create trigger");
    assert.doesNotMatch(sqlContent, /DROP\s+TRIGGER/i, "Must not drop trigger");
  });
});

test("RLS INSERT Policy Security Rule Matrix", async (t) => {
  const normalUserId = "11111111-1111-4111-8111-111111111111";
  const victimUserId = "22222222-2222-4222-8222-222222222222";
  const adminUserId = "99999999-9999-4999-8999-999999999999";

  await t.test("User thường tự INSERT profile với role = 'admin' PHẢI BỊ TỪ CHỐI", () => {
    const allowed = evaluateInsertPolicy({
      requestRole: "authenticated",
      authUid: normalUserId,
      isAdmin: false,
      targetId: normalUserId,
      payload: { role: "admin" },
    });
    assert.equal(allowed, false, "Regular user MUST NOT be allowed to insert role = 'admin'");
  });

  await t.test("User thường gửi rõ ràng role = NULL PHẢI BỊ TỪ CHỐI", () => {
    const allowed = evaluateInsertPolicy({
      requestRole: "authenticated",
      authUid: normalUserId,
      isAdmin: false,
      targetId: normalUserId,
      payload: { role: null },
    });
    assert.equal(allowed, false, "Explicit role = NULL MUST be rejected by role = 'member'");
  });

  await t.test("User thường tự INSERT profile với role = 'member' ĐƯỢC PHÉP", () => {
    const allowed = evaluateInsertPolicy({
      requestRole: "authenticated",
      authUid: normalUserId,
      isAdmin: false,
      targetId: normalUserId,
      payload: { role: "member" },
    });
    assert.equal(allowed, true, "Regular user MUST be allowed to insert own profile with role = 'member'");
  });

  await t.test("User thường bỏ qua trường role (nhận DEFAULT 'member') ĐƯỢC PHÉP", () => {
    const allowed = evaluateInsertPolicy({
      requestRole: "authenticated",
      authUid: normalUserId,
      isAdmin: false,
      targetId: normalUserId,
      payload: { full_name: "Nguyen Van A" }, // Không truyền role
    });
    assert.equal(allowed, true, "Omitted role receives DEFAULT 'member' and passes policy");
  });

  await t.test("User thường tự INSERT profile với role khác ('teacher', 'instructor') PHẢI BỊ TỪ CHỐI", () => {
    const allowedTeacher = evaluateInsertPolicy({
      requestRole: "authenticated",
      authUid: normalUserId,
      isAdmin: false,
      targetId: normalUserId,
      payload: { role: "teacher" },
    });
    assert.equal(allowedTeacher, false, "Regular user MUST NOT insert teacher role");

    const allowedInstructor = evaluateInsertPolicy({
      requestRole: "authenticated",
      authUid: normalUserId,
      isAdmin: false,
      targetId: normalUserId,
      payload: { role: "instructor" },
    });
    assert.equal(allowedInstructor, false, "Regular user MUST NOT insert instructor role");
  });

  await t.test("User thường cố tình INSERT profile cho người dùng khác (targetId != authUid) PHẢI BỊ TỪ CHỐI", () => {
    const allowedDifferentId = evaluateInsertPolicy({
      requestRole: "authenticated",
      authUid: normalUserId,
      isAdmin: false,
      targetId: victimUserId,
      payload: { role: "member" },
    });
    assert.equal(allowedDifferentId, false, "User MUST NOT insert profile for a different user ID");
  });

  await t.test("Yêu cầu ẩn danh (anon / authUid = null) PHẢI BỊ TỪ CHỐI", () => {
    const allowedAnon = evaluateInsertPolicy({
      requestRole: "anon",
      authUid: null,
      isAdmin: false,
      targetId: normalUserId,
      payload: { role: "member" },
    });
    assert.equal(allowedAnon, false, "Anonymous requests MUST NOT match policy (TO authenticated)");
  });

  await t.test("Admin hợp lệ (public.is_admin() = true) ĐƯỢC PHÉP tạo profile theo nghiệp vụ", () => {
    const allowedAdminCreatingMember = evaluateInsertPolicy({
      requestRole: "authenticated",
      authUid: adminUserId,
      isAdmin: true,
      targetId: victimUserId,
      payload: { role: "member" },
    });
    assert.equal(allowedAdminCreatingMember, true, "Admin should be allowed to create member profile");

    const allowedAdminCreatingAdmin = evaluateInsertPolicy({
      requestRole: "authenticated",
      authUid: adminUserId,
      isAdmin: true,
      targetId: victimUserId,
      payload: { role: "admin" },
    });
    assert.equal(allowedAdminCreatingAdmin, true, "Admin should be allowed to create admin profile");
  });
});

test("Frontend AuthContext Compatibility", async (t) => {
  await t.test("AuthContext sets default role to 'member' during new profile creation", () => {
    const authContent = fs.readFileSync(authContextPath, "utf8");

    // Kiểm tra AuthContext khởi tạo roleToSet mặc định là 'member'
    assert.match(
      authContent,
      /const\s+roleToSet\s*=\s*existingProf\?\.role\s*\|\|\s*["']member["']/,
      "AuthContext must set default role to 'member' for new users"
    );

    // Kiểm tra payload upsert gửi role: roleToSet
    assert.match(
      authContent,
      /role:\s*roleToSet/,
      "AuthContext must pass roleToSet in profiles upsert payload"
    );
  });
});
