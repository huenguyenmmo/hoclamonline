/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const projectRoot = path.resolve(__dirname, "../../..");
const migrationDir = path.join(projectRoot, "supabase/migrations");
const migration03Path = path.join(
  migrationDir,
  "20261005000003_protect_sensitive_columns_resources_and_lessons.sql"
);
const dbTsPath = path.join(projectRoot, "src/lib/supabase/db.ts");
const hocLieuSlugPath = path.join(projectRoot, "src/app/hoc-lieu/[slug]/page.tsx");
const previewModalPath = path.join(
  projectRoot,
  "src/components/resources/DocumentPreviewModal.tsx"
);
const khoaHocSlugPath = path.join(projectRoot, "src/app/khoa-hoc/[slug]/page.tsx");
const khoaHocClassroomClientPath = path.join(
  projectRoot,
  "src/app/khoa-hoc/[slug]/hoc/page.tsx"
);
const previewLessonRoutePath = path.join(
  projectRoot,
  "src/app/api/courses/[slug]/preview-lesson/route.ts"
);
const classroomRoutePath = path.join(
  projectRoot,
  "src/app/api/courses/[slug]/classroom/route.ts"
);
const downloadRoutePath = path.join(
  projectRoot,
  "src/app/api/resources/download/route.ts"
);
const adminCoursesRoutePath = path.join(
  projectRoot,
  "src/app/api/admin/courses/route.ts"
);
const adminResourcesRoutePath = path.join(
  projectRoot,
  "src/app/api/admin/resources/route.ts"
);
const serverAdminPath = path.join(
  projectRoot,
  "src/lib/supabase/server-admin.ts"
);

test("Migration 20261005000003 Column Privileges Static Verification", async (t) => {
  await t.test("migration file exists and timestamp is strictly greater than 20261005000002", () => {
    assert.equal(fs.existsSync(migration03Path), true, "Migration 000003 must exist");

    const migrations = fs
      .readdirSync(migrationDir)
      .filter((file) => file.endsWith(".sql"))
      .sort();

    const fileName = path.basename(migration03Path);
    const migrationIndex = migrations.indexOf(fileName);
    assert.notEqual(migrationIndex, -1, "Migration 000003 must be found in migrations directory");
    const prevMigration = migrations[migrationIndex - 1];
    assert.equal(
      fileName > prevMigration,
      true,
      `Timestamp of ${fileName} must be strictly greater than ${prevMigration}`
    );
  });

  await t.test("migration revokes table-level and column-level SELECT for sensitive columns", () => {
    const sql = fs.readFileSync(migration03Path, "utf8");

    // 1. Transaction-safe
    assert.match(sql, /^BEGIN;/m, "Must start with BEGIN;");
    assert.match(sql, /^COMMIT;/m, "Must end with COMMIT;");

    // 2. REVOKE SELECT table-level
    assert.match(
      sql,
      /REVOKE\s+SELECT\s+ON\s+public\.resources\s+FROM\s+PUBLIC,\s*anon,\s*authenticated/i,
      "Must revoke table SELECT on resources"
    );
    assert.match(
      sql,
      /REVOKE\s+SELECT\s+ON\s+public\.course_lessons\s+FROM\s+PUBLIC,\s*anon,\s*authenticated/i,
      "Must revoke table SELECT on course_lessons"
    );

    // 3. Explicit column-level REVOKE against schema drift
    assert.match(
      sql,
      /REVOKE\s+SELECT\s*\(\s*file_url\s*\)\s*ON\s+public\.resources\s+FROM\s+PUBLIC,\s*anon,\s*authenticated/i,
      "Must explicitly revoke column SELECT on resources(file_url)"
    );
    assert.match(
      sql,
      /REVOKE\s+SELECT\s*\(\s*youtube_url\s*,\s*youtube_video_id\s*\)\s*ON\s+public\.course_lessons\s+FROM\s+PUBLIC,\s*anon,\s*authenticated/i,
      "Must explicitly revoke column SELECT on course_lessons(youtube_url, youtube_video_id)"
    );

    // 4. Safe dynamic SQL for attached_file_url checking information_schema
    assert.match(
      sql,
      /information_schema\.columns/i,
      "Must check information_schema.columns for dynamic column revoke"
    );
    assert.match(
      sql,
      /column_name\s*=\s*'attached_file_url'/i,
      "Must check for attached_file_url in dynamic SQL"
    );
    assert.match(
      sql,
      /REVOKE\s+SELECT\s*\(attached_file_url\)\s*ON\s+public\.course_lessons/i,
      "Must revoke attached_file_url in dynamic block"
    );

    // 5. resources: GRANT metadata columns ONLY
    assert.match(
      sql,
      /GRANT\s+SELECT\s*\([^)]*title[^)]*\)\s*ON\s+public\.resources\s+TO\s+anon,\s*authenticated/i,
      "Must grant column-level SELECT on resources"
    );
    assert.doesNotMatch(
      sql,
      /GRANT\s+SELECT\s*\([^)]*file_url[^)]*\)\s*ON\s+public\.resources\s+TO\s+anon/i,
      "Must NOT grant file_url to anon/authenticated"
    );

    // 6. course_lessons: GRANT metadata columns ONLY
    assert.match(
      sql,
      /GRANT\s+SELECT\s*\([^)]*duration_formatted[^)]*\)\s*ON\s+public\.course_lessons\s+TO\s+anon,\s*authenticated/i,
      "Must grant column-level SELECT on course_lessons"
    );
    assert.doesNotMatch(
      sql,
      /GRANT\s+SELECT\s*\([^)]*youtube_video_id[^)]*\)\s*ON\s+public\.course_lessons\s+TO\s+anon/i,
      "Must NOT grant youtube_video_id to anon/authenticated"
    );
    assert.doesNotMatch(
      sql,
      /GRANT\s+SELECT\s*\([^)]*youtube_url[^)]*\)\s*ON\s+public\.course_lessons\s+TO\s+anon/i,
      "Must NOT grant youtube_url to anon/authenticated"
    );
    assert.doesNotMatch(
      sql,
      /GRANT\s+SELECT\s*\([^)]*attached_file_url[^)]*\)\s*ON\s+public\.course_lessons\s+TO\s+anon/i,
      "Must NOT grant attached_file_url to anon/authenticated"
    );

    // 7. service_role must have full permissions
    assert.match(
      sql,
      /GRANT\s+ALL\s+ON\s+public\.resources\s+TO\s+service_role/i,
      "Must grant ALL on resources to service_role"
    );
    assert.match(
      sql,
      /GRANT\s+ALL\s+ON\s+public\.course_lessons\s+TO\s+service_role/i,
      "Must grant ALL on course_lessons to service_role"
    );

    // 8. RLS policy names updated to avoid misleading "viewable by everyone"
    assert.match(
      sql,
      /CREATE\s+POLICY\s+"Public metadata viewable on resources"/i,
      "Must create clear public metadata policy on resources"
    );
    assert.match(
      sql,
      /CREATE\s+POLICY\s+"Public metadata viewable on course_lessons"/i,
      "Must create clear public metadata policy on course_lessons"
    );
  });
});

test("Fail-Closed Server Admin Helper Verification", async (t) => {
  await t.test("server-admin.ts helper exists and implements fail-closed without anon fallback", () => {
    assert.equal(fs.existsSync(serverAdminPath), true, "server-admin.ts must exist");
    const source = fs.readFileSync(serverAdminPath, "utf8");

    // Must check SUPABASE_SERVICE_ROLE_KEY
    assert.match(
      source,
      /process\.env\.SUPABASE_SERVICE_ROLE_KEY/,
      "Must read SUPABASE_SERVICE_ROLE_KEY"
    );

    // Must throw generic error if missing
    assert.match(
      source,
      /throw\s+new\s+Error\(\s*["']Lỗi cấu hình hệ thống máy chủ\.["']\s*\)/,
      "Must throw generic error 'Lỗi cấu hình hệ thống máy chủ.' when service role key is missing"
    );

    // Must NOT fallback to NEXT_PUBLIC_SUPABASE_ANON_KEY
    assert.doesNotMatch(
      source,
      /NEXT_PUBLIC_SUPABASE_ANON_KEY/,
      "server-admin.ts must NOT fallback to NEXT_PUBLIC_SUPABASE_ANON_KEY"
    );

    // Must configure persistSession: false, autoRefreshToken: false
    assert.match(
      source,
      /persistSession:\s*false/,
      "Must set persistSession: false"
    );
    assert.match(
      source,
      /autoRefreshToken:\s*false/,
      "Must set autoRefreshToken: false"
    );
  });

  await t.test("all 5 server endpoints import and use getAdminSupabase from server-admin", () => {
    const endpoints = [
      { name: "preview-lesson", path: previewLessonRoutePath },
      { name: "classroom", path: classroomRoutePath },
      { name: "download", path: downloadRoutePath },
      { name: "admin courses", path: adminCoursesRoutePath },
      { name: "admin resources", path: adminResourcesRoutePath },
    ];

    for (const ep of endpoints) {
      const source = fs.readFileSync(ep.path, "utf8");
      assert.match(
        source,
        /import\s*\{[^}]*getAdminSupabase[^}]*\}\s*from\s*["']@\/lib\/supabase\/server-admin["']/,
        `${ep.name} must import getAdminSupabase from @/lib/supabase/server-admin`
      );
      assert.doesNotMatch(
        source,
        /process\.env\.NEXT_PUBLIC_SUPABASE_ANON_KEY/,
        `${ep.name} must NOT have anon fallback for admin client`
      );
    }
  });
});

test("IDOR Prevention and Server Session Authentication Verification", async (t) => {
  await t.test("/api/resources/download route does NOT trust userId parameter and authenticates via session", () => {
    const source = fs.readFileSync(downloadRoutePath, "utf8");

    // Must NOT read userId from query params
    assert.doesNotMatch(
      source,
      /searchParams\.get\(["']userId["']\)/,
      "Download route must NOT read userId from searchParams"
    );

    // Must import createClient from server auth
    assert.match(
      source,
      /import\s*\{[^}]*createClient[^}]*\}\s*from\s*["']@\/lib\/supabase\/server["']/,
      "Download route must import createClient from @/lib/supabase/server"
    );

    // Must call auth.getUser()
    assert.match(
      source,
      /auth\.getUser\(\)/,
      "Download route must call auth.getUser() to authenticate server session"
    );

    // Must return 401 if unauthenticated
    assert.match(
      source,
      /if\s*\(\s*authError\s*\|\|\s*!user\s*\)\s*\{\s*return\s+NextResponse\.json\(\s*\{[^}]*error:[^}]*\}\s*,\s*\{\s*status:\s*401\s*\}\s*\)/,
      "Download route must return 401 for unauthenticated paid requests"
    );

    // Must verify entitlement / admin using verified user.id
    assert.match(
      source,
      /\.eq\(["']id["'],\s*user\.id\)/,
      "Must check admin role using user.id from session"
    );
    assert.match(
      source,
      /\.eq\(["']user_id["'],\s*user\.id\)/,
      "Must check entitlement using user.id from session"
    );
  });

  await t.test("/api/courses/[slug]/classroom route does NOT trust userId parameter and authenticates via session", () => {
    const source = fs.readFileSync(classroomRoutePath, "utf8");

    // Must NOT read userId from query params
    assert.doesNotMatch(
      source,
      /searchParams\.get\(["']userId["']\)/,
      "Classroom route must NOT read userId from searchParams"
    );

    // Must import createClient from server auth
    assert.match(
      source,
      /import\s*\{[^}]*createClient[^}]*\}\s*from\s*["']@\/lib\/supabase\/server["']/,
      "Classroom route must import createClient from @/lib/supabase/server"
    );

    // Must call auth.getUser()
    assert.match(
      source,
      /auth\.getUser\(\)/,
      "Classroom route must call auth.getUser() to authenticate server session"
    );

    // Must protect video URL and ID for non-preview lessons when not owned
    assert.match(
      source,
      /canAccessVideo\s*\?\s*les\.youtube_video_id\s*\|\|\s*""\s*:\s*""/,
      "Classroom route must mask youtubeVideoId when user is not authorized"
    );
    assert.match(
      source,
      /canAccessVideo\s*\?\s*les\.youtube_url\s*\|\|\s*""\s*:\s*""/,
      "Classroom route must mask youtubeUrl when user is not authorized"
    );
  });

  await t.test("client callers do NOT pass userId query parameter", () => {
    // Resource detail client page
    const hocLieuSource = fs.readFileSync(hocLieuSlugPath, "utf8");
    assert.doesNotMatch(
      hocLieuSource,
      /\/api\/resources\/download\?[^`"]*userId=/,
      "hoc-lieu page must NOT pass userId in download query string"
    );

    // Classroom client page
    const classroomClientSource = fs.readFileSync(khoaHocClassroomClientPath, "utf8");
    assert.doesNotMatch(
      classroomClientSource,
      /\/api\/courses\/[^`"]*\/classroom\?[^`"]*userId=/,
      "classroom page must NOT pass userId in classroom query string"
    );
  });
});

test("Browser Query Code Static Verification", async (t) => {
  await t.test("src/lib/supabase/db.ts does not use select('*') on resources or course_lessons", () => {
    const dbSource = fs.readFileSync(dbTsPath, "utf8");

    // resources fetch does not use select("*")
    assert.doesNotMatch(
      dbSource,
      /from\("resources"\)\.select\("\*"\)/i,
      "fetchResourcesFromSupabase must NOT select('*')"
    );

    // resources fetch does not select file_url
    assert.doesNotMatch(
      dbSource,
      /from\("resources"\)\.select\([^)]*file_url[^)]*\)/i,
      "fetchResourcesFromSupabase must NOT select file_url"
    );

    // courses fetch does not select course_lessons(*) or youtube_video_id
    assert.doesNotMatch(
      dbSource,
      /course_lessons\(\*\)/i,
      "fetchCoursesFromSupabase must NOT select course_lessons(*)"
    );
    assert.doesNotMatch(
      dbSource,
      /course_lessons\([^)]*youtube_video_id[^)]*\)/i,
      "fetchCoursesFromSupabase must NOT select youtube_video_id"
    );
    assert.doesNotMatch(
      dbSource,
      /course_lessons\([^)]*youtube_url[^)]*\)/i,
      "fetchCoursesFromSupabase must NOT select youtube_url"
    );

    // Must still select safe metadata
    assert.match(
      dbSource,
      /course_lessons\(id,\s*course_id,\s*section_id,\s*title,\s*slug,\s*duration_seconds,\s*duration_formatted,\s*order_index,\s*is_preview,\s*created_at\)/,
      "Must explicitly select safe course_lessons metadata"
    );
  });

  await t.test("Resource detail page and modal do not fallback to raw file_url", () => {
    const hocLieuSource = fs.readFileSync(hocLieuSlugPath, "utf8");

    // Does not define rawFileUrl from resource.file_url
    assert.doesNotMatch(
      hocLieuSource,
      /rawFileUrl/i,
      "Must not have rawFileUrl fallback in resource detail page"
    );
    assert.doesNotMatch(
      hocLieuSource,
      /resource\.file_url/i,
      "Must not read resource.file_url on client"
    );

    const modalSource = fs.readFileSync(previewModalPath, "utf8");
    // embedViewerUrl must not use fileUrl as fallback
    assert.doesNotMatch(
      modalSource,
      /fileUrl\s*\|\|\s*["']https:\/\/www\.w3\.org/i,
      "DocumentPreviewModal must not embed fileUrl directly"
    );
  });

  await t.test("Course sales page does not expose youtube_video_id in public state", () => {
    const khoaHocSource = fs.readFileSync(khoaHocSlugPath, "utf8");

    // In loadCourseFromDb mapping, youtubeVideoId is set to empty string
    assert.match(
      khoaHocSource,
      /youtubeVideoId:\s*""/,
      "youtubeVideoId must default to empty string in public sales page"
    );
    assert.doesNotMatch(
      khoaHocSource,
      /youtubeVideoId:\s*les\.youtube_video_id/,
      "Must not assign les.youtube_video_id in public sales page"
    );

    // handleOpenPreviewModal fetches on-demand via preview-lesson endpoint
    assert.match(
      khoaHocSource,
      /\/api\/courses\/[^`]*\/preview-lesson\?lessonId=/,
      "Must fetch preview video on-demand via server API"
    );
  });

  await t.test("Preview modal prioritizes loading state before error/empty video ID check and retries via API", () => {
    const khoaHocSource = fs.readFileSync(khoaHocSlugPath, "utf8");

    // Must check previewLoading before error/missing ID branch in modal render
    const loadingIndex = khoaHocSource.indexOf("if (previewLoading)");
    const errorBranchIndex = khoaHocSource.indexOf("if (previewError || !previewYoutubeId)");

    assert.equal(loadingIndex !== -1, true, "Modal must check if (previewLoading)");
    assert.equal(errorBranchIndex !== -1, true, "Modal must check if (previewError || !previewYoutubeId)");
    assert.equal(
      loadingIndex < errorBranchIndex,
      true,
      "previewLoading branch must be evaluated before previewError / missing video ID branch to avoid flicker"
    );

    // Retry button must call handleOpenPreviewModal with current lesson
    assert.match(
      khoaHocSource,
      /onClick=\{\(\)\s*=>\s*handleOpenPreviewModal\(previewLesson\)\}/,
      "Retry button must invoke handleOpenPreviewModal(previewLesson) to actually re-call API"
    );
  });
});

test("Server API Security Verification", async (t) => {
  await t.test("preview-lesson API strictly protects non-preview lessons", () => {
    const routeSource = fs.readFileSync(previewLessonRoutePath, "utf8");

    // Must check is_preview and return 403 if false
    assert.match(
      routeSource,
      /if\s*\(!lesson\.is_preview\)\s*\{\s*return\s+NextResponse\.json\(\s*\{\s*error:/i,
      "preview-lesson API must return 403 when is_preview is false"
    );
    assert.match(
      routeSource,
      /status:\s*403/,
      "Must return HTTP status 403 for non-preview lessons"
    );
  });

  await t.test("admin courses and resources GET routes require admin authentication", () => {
    const adminCoursesSource = fs.readFileSync(adminCoursesRoutePath, "utf8");
    assert.match(
      adminCoursesSource,
      /export\s+async\s+function\s+GET\(\)\s*\{[\s\S]*?verifyAdminAuth\(\)/,
      "GET /api/admin/courses must require verifyAdminAuth"
    );

    const adminResourcesSource = fs.readFileSync(adminResourcesRoutePath, "utf8");
    assert.match(
      adminResourcesSource,
      /export\s+async\s+function\s+GET\(\)\s*\{[\s\S]*?verifyAdminAuth\(\)/,
      "GET /api/admin/resources must require verifyAdminAuth"
    );
  });
});
