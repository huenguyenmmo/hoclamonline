/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

const projectRoot = path.resolve(__dirname, "../../..");
const routePath = path.join(projectRoot, "src/app/api/admin/curriculum/save/route.ts");
const studioPath = path.join(projectRoot, "src/components/admin/curriculum/CurriculumIngestionStudio.tsx");

function jsonResponse(body, init = {}) {
  return new Response(JSON.stringify(body), {
    ...init,
    headers: { "content-type": "application/json", ...init.headers },
  });
}

function loadRoute({ authResult, getAdminSupabase }) {
  const source = fs.readFileSync(routePath, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      esModuleInterop: true,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
    fileName: routePath,
  }).outputText;

  const loadedModule = { exports: {} };
  const mocks = {
    "next/server": { NextResponse: { json: jsonResponse } },
    "@/lib/admin-auth": { verifyAdminAuth: async () => authResult },
    "@/lib/supabase/server-admin": { getAdminSupabase },
  };
  const localRequire = (specifier) => Object.hasOwn(mocks, specifier) ? mocks[specifier] : require(specifier);
  const execute = vm.compileFunction(
    compiled,
    ["require", "module", "exports", "__filename", "__dirname", "File", "FormData", "Request", "Response", "URL", "Buffer"],
    { filename: routePath }
  );
  execute(
    localRequire,
    loadedModule,
    loadedModule.exports,
    routePath,
    path.dirname(routePath),
    File,
    FormData,
    Request,
    Response,
    URL,
    Buffer
  );
  return loadedModule.exports;
}

const authorized = {
  authorized: true,
  user: { id: "admin-1", email: "admin@example.com" },
  profile: { role: "admin", full_name: "Admin" },
};

function denied(status) {
  return { authorized: false, errorResponse: jsonResponse({ error: "denied" }, { status }) };
}

function validFormData() {
  const data = new FormData();
  data.set("file", new File([Buffer.from("%PDF test")], "SGK Tieng Anh 7.pdf", { type: "application/pdf" }));
  data.set("subject", "Tiếng Anh");
  data.set("grade", "Lớp 7");
  data.set("edition", "Kết Nối Tri Thức");
  data.set("docType", "SGK");
  return data;
}

test.describe("09A phase 1 curriculum source upload", () => {
  test.it("rejects unauthenticated requests before constructing the admin client", async () => {
    let adminCalls = 0;
    const route = loadRoute({ authResult: denied(401), getAdminSupabase: () => { adminCalls += 1; } });
    const response = await route.GET(new Request("http://localhost/api/admin/curriculum/save"));
    assert.equal(response.status, 401);
    assert.equal(adminCalls, 0);
  });

  test.it("rejects authenticated non-admin users before parsing or mutation", async () => {
    let adminCalls = 0;
    const route = loadRoute({ authResult: denied(403), getAdminSupabase: () => { adminCalls += 1; } });
    const response = await route.POST(new Request("http://localhost/api/admin/curriculum/save", {
      method: "POST",
      body: validFormData(),
    }));
    assert.equal(response.status, 403);
    assert.equal(adminCalls, 0);
  });

  test.it("fails closed without leaking service-role errors", async () => {
    const route = loadRoute({
      authResult: authorized,
      getAdminSupabase: () => { throw new Error("SUPABASE_SERVICE_ROLE_KEY=super-secret"); },
    });
    const response = await route.GET(new Request("http://localhost/api/admin/curriculum/save"));
    const body = await response.json();
    assert.equal(response.status, 500);
    assert.doesNotMatch(JSON.stringify(body), /super-secret|service_role_key/i);
  });

  test.it("rejects an invalid file before constructing the admin client", async () => {
    let adminCalls = 0;
    const data = validFormData();
    data.set("file", new File(["bad"], "payload.exe", { type: "application/octet-stream" }));
    const route = loadRoute({ authResult: authorized, getAdminSupabase: () => { adminCalls += 1; } });
    const response = await route.POST(new Request("http://localhost/api/admin/curriculum/save", {
      method: "POST",
      body: data,
    }));
    assert.equal(response.status, 400);
    assert.equal(adminCalls, 0);
  });

  test.it("rolls back the exact Storage object when the resources insert fails", async () => {
    const uploads = [];
    const removals = [];
    const payloads = [];
    const client = {
      storage: {
        from(bucket) {
          assert.equal(bucket, "knowledge-source-documents");
          return {
            async upload(objectPath, buffer, options) {
              uploads.push({ objectPath, buffer, options });
              return { error: null };
            },
            async remove(paths) {
              removals.push(paths);
              return { error: null };
            },
          };
        },
      },
      from(table) {
        assert.equal(table, "resources");
        return {
          insert(rows) {
            payloads.push(...rows);
            return { select: () => ({ single: async () => ({ data: null, error: { message: "private db detail" } }) }) };
          },
        };
      },
    };
    const route = loadRoute({ authResult: authorized, getAdminSupabase: () => client });
    const response = await route.POST(new Request("http://localhost/api/admin/curriculum/save", {
      method: "POST",
      body: validFormData(),
    }));
    const body = await response.json();
    assert.equal(response.status, 500);
    assert.equal(uploads.length, 1);
    assert.deepEqual(removals, [[uploads[0].objectPath]]);
    assert.match(uploads[0].objectPath, /^curriculum-materials\/[0-9a-f-]+\/sgk-tieng-anh-7\.pdf$/);
    assert.equal(payloads[0].category, "hoc-lieu");
    assert.equal(payloads[0].file_url, uploads[0].objectPath);
    assert.equal(payloads[0].price, 0);
    assert.equal(payloads[0].is_free, true);
    assert.doesNotMatch(JSON.stringify(body), /private db detail/i);
  });

  test.it("DELETE removes only the requested resource id and its exact Storage object", async () => {
    const resourceId = "22222222-2222-4222-8222-222222222222";
    const objectPath = `curriculum-materials/${resourceId}/book.pdf`;
    const removals = [];
    const deletedIds = [];
    const client = {
      storage: {
        from(bucket) {
          assert.equal(bucket, "knowledge-source-documents");
          return { remove: async (paths) => { removals.push(paths); return { error: null }; } };
        },
      },
      from(table) {
        assert.equal(table, "resources");
        const query = {
          mode: "read",
          select() { query.mode = "read"; return query; },
          delete() { query.mode = "delete"; return query; },
          eq(column, value) {
            if (query.mode === "delete" && column === "id") deletedIds.push(value);
            return query;
          },
          maybeSingle: async () => ({
            data: { id: resourceId, title: "Book", category: "hoc-lieu", file_url: objectPath, description: JSON.stringify({ storage_path: objectPath }) },
            error: null,
          }),
          then(resolve) { return Promise.resolve({ error: null }).then(resolve); },
        };
        return query;
      },
    };
    const route = loadRoute({ authResult: authorized, getAdminSupabase: () => client });
    const response = await route.DELETE(new Request(`http://localhost/api/admin/curriculum/save?id=${resourceId}`, { method: "DELETE" }));
    assert.equal(response.status, 200);
    assert.deepEqual(removals, [[objectPath]]);
    assert.deepEqual(deletedIds, [resourceId]);
  });

  test.it("rejects clearAll without constructing the admin client", async () => {
    let adminCalls = 0;
    const route = loadRoute({ authResult: authorized, getAdminSupabase: () => { adminCalls += 1; } });
    const response = await route.DELETE(new Request("http://localhost/api/admin/curriculum/save?clearAll=true", { method: "DELETE" }));
    assert.equal(response.status, 400);
    assert.equal(adminCalls, 0);
  });

  test.it("contains no phase-1 downstream writes, local JSON fallback, or sensitive key response", () => {
    const routeSource = fs.readFileSync(routePath, "utf8");
    const studioSource = fs.readFileSync(studioPath, "utf8");
    assert.doesNotMatch(routeSource, /curriculum_nodes|question_bank|unit1-sample|activeChapters|saved-books\.json/i);
    assert.doesNotMatch(routeSource, /SUPABASE_SERVICE_ROLE_KEY|NEXT_PUBLIC_SUPABASE_ANON_KEY/i);
    assert.doesNotMatch(studioSource, /\/api\/admin\/curriculum\/extract/i);
    assert.match(studioSource, /new FormData\(\)/);
    assert.match(studioSource, /Chuẩn bị cho Giai đoạn 2/);
  });
});
