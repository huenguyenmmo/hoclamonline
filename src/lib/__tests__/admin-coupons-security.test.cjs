/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

const projectRoot = path.resolve(__dirname, "../../..");
const adminAuthPath = path.join(projectRoot, "src/lib/admin-auth.ts");
const couponsRoutePath = path.join(projectRoot, "src/app/api/admin/coupons/route.ts");

function jsonResponse(body, init = {}) {
  return new Response(JSON.stringify(body), {
    ...init,
    headers: { "content-type": "application/json", ...init.headers },
  });
}

const nextServerMock = {
  NextResponse: {
    json: jsonResponse,
  },
};

function loadTypeScriptModule(filePath, mocks) {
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

function createAuthClient({ user, authError = null, profile = null, profileError = null }) {
  let profileQueries = 0;

  return {
    client: {
      auth: {
        getUser: async () => ({ data: { user }, error: authError }),
      },
      from(table) {
        profileQueries += 1;
        assert.equal(table, "profiles");
        return {
          select(columns) {
            assert.equal(columns, "role, full_name");
            return {
              eq(column, id) {
                assert.equal(column, "id");
                assert.equal(id, user.id);
                return {
                  maybeSingle: async () => ({ data: profile, error: profileError }),
                };
              },
            };
          },
        };
      },
    },
    getProfileQueries: () => profileQueries,
  };
}

function loadAdminAuth(client) {
  return loadTypeScriptModule(adminAuthPath, {
    "@/lib/supabase/server": { createClient: async () => client },
    "@/lib/rbac/root-admin": { isRootSuperAdmin: () => false, getRootSuperAdminConfig: () => ({ userId: "", email: "" }) },
    "@/lib/rbac/permissions": {
      hasPermission: async () => false,
      getUserRoles: async () => [],
      getUserPermissions: async () => [],
    },
    "next/server": nextServerMock,
  });
}

test.describe("verifyAdminAuth", () => {
  test.it("returns 401 when there is no verified Supabase user", async () => {
    const authClient = createAuthClient({ user: null });
    const { verifyAdminAuth } = loadAdminAuth(authClient.client);

    const result = await verifyAdminAuth();

    assert.equal(result.authorized, false);
    assert.equal(result.errorResponse.status, 401);
    assert.equal(authClient.getProfileQueries(), 0);
  });

  test.it("returns 403 for an authenticated non-admin", async () => {
    const authClient = createAuthClient({
      user: { id: "member-1", email: "member@example.com" },
      profile: { role: "member", full_name: "Member" },
    });
    const { verifyAdminAuth } = loadAdminAuth(authClient.client);

    const result = await verifyAdminAuth();

    assert.equal(result.authorized, false);
    assert.equal(result.errorResponse.status, 403);
  });

  test.it("allows a verified user whose profile role is admin", async () => {
    const authClient = createAuthClient({
      user: { id: "admin-1", email: "admin@example.com" },
      profile: { role: "admin", full_name: "Admin" },
    });
    const { verifyAdminAuth } = loadAdminAuth(authClient.client);

    const result = await verifyAdminAuth();

    assert.equal(result.authorized, true);
    assert.equal(result.profile.role, "admin");
  });

  test.it("returns 403 for the owner email when the profile is not admin", async () => {
    const authClient = createAuthClient({
      user: { id: "owner-1", email: "huenguyenvideoai@gmail.com" },
      profile: { role: "member", full_name: "Owner" },
    });
    const { verifyAdminAuth } = loadAdminAuth(authClient.client);

    const result = await verifyAdminAuth();

    assert.equal(result.authorized, false);
    assert.equal(result.errorResponse.status, 403);
  });

  test.it("fails closed when the profile is missing", async () => {
    const authClient = createAuthClient({
      user: { id: "missing-profile", email: "user@example.com" },
      profile: null,
    });
    const { verifyAdminAuth } = loadAdminAuth(authClient.client);

    const result = await verifyAdminAuth();

    assert.equal(result.authorized, false);
    assert.equal(result.errorResponse.status, 403);
  });

  test.it("fails closed without exposing details when the profile query fails", async () => {
    const authClient = createAuthClient({
      user: { id: "admin-2", email: "admin@example.com" },
      profileError: { message: "sensitive database connection detail" },
    });
    const { verifyAdminAuth } = loadAdminAuth(authClient.client);

    const result = await verifyAdminAuth();
    const body = await result.errorResponse.json();

    assert.equal(result.authorized, false);
    assert.equal(result.errorResponse.status, 500);
    assert.equal(body.error, "Không thể xác minh quyền quản trị.");
    assert.doesNotMatch(body.error, /database|connection|sensitive/i);
  });
});

function createCouponDatabase() {
  return {
    from(table) {
      assert.equal(table, "coupons");
      let operation = "select";
      const query = {
        select() {
          return query;
        },
        order() {
          return query;
        },
        insert() {
          operation = "insert";
          return query;
        },
        update() {
          operation = "update";
          return query;
        },
        delete() {
          operation = "delete";
          return query;
        },
        eq() {
          return query;
        },
        async single() {
          return { data: { id: "coupon-1" }, error: null };
        },
        async maybeSingle() {
          return { data: null, error: null };
        },
        then(resolve, reject) {
          const data = operation === "select" ? [] : null;
          return Promise.resolve({ data, error: null }).then(resolve, reject);
        },
      };
      return query;
    },
  };
}

function loadCouponsRoute(authResult) {
  let authCalls = 0;
  let serviceClientCalls = 0;
  const database = createCouponDatabase();
  const route = loadTypeScriptModule(couponsRoutePath, {
    "@/lib/admin-auth": {
      verifyAdminAuth: async () => {
        authCalls += 1;
        return authResult;
      },
    },
    "@supabase/supabase-js": {
      createClient: () => {
        serviceClientCalls += 1;
        return database;
      },
    },
    "@/types/database.types": {},
    "next/server": nextServerMock,
  });

  return {
    route,
    getAuthCalls: () => authCalls,
    getServiceClientCalls: () => serviceClientCalls,
  };
}

function guardedRequest(method, onRead) {
  if (method === "DELETE") {
    return {
      get url() {
        onRead();
        throw new Error("DELETE URL must not be read before authorization");
      },
    };
  }

  return {
    async json() {
      onRead();
      throw new Error(`${method} body must not be read before authorization`);
    },
  };
}

function authorizedRequest(method) {
  if (method === "POST") {
    return new Request("https://example.test/api/admin/coupons", {
      method,
      body: JSON.stringify({
        code: "SAVE10",
        discount_type: "percentage",
        discount_percent: 10,
      }),
    });
  }
  if (method === "PUT") {
    return new Request("https://example.test/api/admin/coupons", {
      method,
      body: JSON.stringify({ id: "coupon-1", name: "Updated" }),
    });
  }
  if (method === "DELETE") {
    return new Request("https://example.test/api/admin/coupons?id=coupon-1", { method });
  }
  return undefined;
}

test.describe("admin coupons authorization", () => {
  for (const method of ["GET", "POST", "PUT", "DELETE"]) {
    test.it(`${method} authenticates before reading the request or creating a service client`, async () => {
      const deniedResponse = jsonResponse({ error: "Forbidden" }, { status: 403 });
      const loaded = loadCouponsRoute({
        authorized: false,
        user: { id: "member-1" },
        profile: { role: "member" },
        errorResponse: deniedResponse,
      });
      let requestReads = 0;
      const request = method === "GET" ? undefined : guardedRequest(method, () => { requestReads += 1; });

      const response = await loaded.route[method](request);

      assert.equal(response, deniedResponse);
      assert.equal(loaded.getAuthCalls(), 1);
      assert.equal(loaded.getServiceClientCalls(), 0);
      assert.equal(requestReads, 0);
    });

    test.it(`${method} continues coupon processing for a verified admin`, async () => {
      const loaded = loadCouponsRoute({
        authorized: true,
        user: { id: "admin-1" },
        profile: { role: "admin" },
        errorResponse: null,
      });
      const request = authorizedRequest(method);

      const response = await loaded.route[method](request);

      assert.equal(response.status, 200);
      assert.equal(loaded.getAuthCalls(), 1);
      assert.equal(loaded.getServiceClientCalls(), 1);
    });
  }
});
