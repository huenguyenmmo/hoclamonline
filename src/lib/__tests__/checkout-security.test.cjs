/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const projectRoot = path.resolve(__dirname, "../../..");
const migrationDir = path.join(projectRoot, "supabase/migrations");
const migration01Path = path.join(
  migrationDir,
  "20261006000001_align_orders_payment_gateway.sql"
);
const dbTypesPath = path.join(projectRoot, "src/types/database.types.ts");
const createOrderRoutePath = path.join(
  projectRoot,
  "src/app/api/checkout/create-order/route.ts"
);
const freeGrantRoutePath = path.join(
  projectRoot,
  "src/app/api/checkout/free-grant/route.ts"
);
const paymentModalPath = path.join(
  projectRoot,
  "src/components/modals/PaymentModal.tsx"
);
const cartPagePath = path.join(
  projectRoot,
  "src/app/gio-hang/page.tsx"
);

test("Migration 20261006000001 Orders Payment Gateway Alignment Static Verification", async (t) => {
  await t.test("migration file exists and timestamp is strictly greater than 20261005000003", () => {
    assert.equal(fs.existsSync(migration01Path), true, "Migration 20261006000001 must exist");

    const migrations = fs
      .readdirSync(migrationDir)
      .filter((file) => file.endsWith(".sql"))
      .sort();

    const fileName = path.basename(migration01Path);
    const index = migrations.indexOf(fileName);
    assert.notEqual(index, -1, "Migration 20261006000001 must exist in migrations list");
    const prevMigration = migrations[index - 1];
    assert.equal(
      fileName > prevMigration,
      true,
      `Timestamp of ${fileName} must be strictly greater than ${prevMigration}`
    );
  });

  await t.test("migration runs in transaction and has strict fail-closed preflight check", () => {
    const sql = fs.readFileSync(migration01Path, "utf8");

    // 1. Transaction-safe
    assert.match(sql, /^BEGIN;/m, "Must start with BEGIN;");
    assert.match(sql, /^COMMIT;/m, "Must end with COMMIT;");

    // 2. Strict preflight check
    assert.match(
      sql,
      /payment_gateway\s+IS\s+NULL/i,
      "Preflight check must inspect for NULL payment_gateway"
    );
    assert.match(
      sql,
      /NOT\s+IN\s*\(\s*'payOS',\s*'bank_transfer',\s*'momo',\s*'free'\s*\)/i,
      "Preflight check must verify all 4 valid gateway options"
    );
    assert.match(
      sql,
      /RAISE\s+EXCEPTION/i,
      "Preflight check must RAISE EXCEPTION if invalid or NULL values exist"
    );

    // 3. Drop and recreate constraint
    assert.match(
      sql,
      /ALTER\s+TABLE\s+public\.orders\s+DROP\s+CONSTRAINT\s+IF\s+EXISTS\s+orders_payment_gateway_check/i,
      "Must safely drop existing constraint"
    );
    assert.match(
      sql,
      /ADD\s+CONSTRAINT\s+orders_payment_gateway_check\s+CHECK\s*\(\s*payment_gateway\s+IN\s*\(\s*'payOS',\s*'bank_transfer',\s*'momo',\s*'free'\s*\)\s*\)/i,
      "Must create constraint allowing exactly payOS, bank_transfer, momo, free"
    );

    // 4. Default configuration
    assert.match(
      sql,
      /ALTER\s+COLUMN\s+payment_gateway\s+SET\s+DEFAULT\s+'bank_transfer'/i,
      "Must set default payment_gateway to bank_transfer"
    );

    // 5. Does NOT mutate or delete data
    assert.doesNotMatch(
      sql,
      /UPDATE\s+public\.orders/i,
      "Migration must NOT mutate existing order data"
    );
    assert.doesNotMatch(
      sql,
      /DELETE\s+FROM\s+public\.orders/i,
      "Migration must NOT delete order data"
    );
  });

  await t.test("database.types.ts includes 'free' in payment_gateway union", () => {
    const typesSource = fs.readFileSync(dbTypesPath, "utf8");
    assert.match(
      typesSource,
      /payment_gateway:\s*"payOS"\s*\|\s*"bank_transfer"\s*\|\s*"momo"\s*\|\s*"free"/,
      "database.types.ts Row must include 'free' in payment_gateway union"
    );
    assert.match(
      typesSource,
      /payment_gateway\?:\s*"payOS"\s*\|\s*"bank_transfer"\s*\|\s*"momo"\s*\|\s*"free"/,
      "database.types.ts Insert/Update must include 'free' in payment_gateway union"
    );
  });
});

test("POST /api/checkout/create-order Security Hardening Static Verification", async (t) => {
  const routeSource = fs.readFileSync(createOrderRoutePath, "utf8");

  await t.test("create-order does NOT trust client-supplied userId and authenticates via server session", () => {
    // Must NOT destructure userId from request body
    assert.doesNotMatch(
      routeSource,
      /const\s*\{[^}]*userId[^}]*\}\s*=\s*(?:await\s+)?request\.json\(\)/,
      "create-order must NOT destructure userId from request body"
    );
    assert.doesNotMatch(
      routeSource,
      /const\s*\{[^}]*userId[^}]*\}\s*=\s*body/,
      "create-order must NOT extract userId from body object"
    );

    // Must import createClient from server auth
    assert.match(
      routeSource,
      /import\s*\{[^}]*createClient[^}]*\}\s*from\s*["']@\/lib\/supabase\/server["']/,
      "create-order must import createClient from @/lib/supabase/server"
    );

    // Must call auth.getUser()
    assert.match(
      routeSource,
      /auth\.getUser\(\)/,
      "create-order must call auth.getUser() to authenticate user session"
    );

    // Must reject unauthenticated requests with 401
    assert.match(
      routeSource,
      /if\s*\(\s*authError\s*\|\|\s*!user\s*\)\s*\{\s*return\s+NextResponse\.json\(\s*\{[^}]*error:[^}]*\}\s*,\s*\{\s*status:\s*401\s*\}\s*\)/,
      "create-order must return 401 if unauthenticated"
    );
  });

  await t.test("create-order strictly whitelists product_type and resolves prices fail-closed from database", () => {
    // Whitelist check
    assert.match(
      routeSource,
      /ALLOWED_PRODUCT_TYPES\s*=\s*\[\s*["']course["'],\s*["']resource["'],\s*["']ai_tool["']\s*\]/,
      "Must define whitelist of allowed product types"
    );
    assert.match(
      routeSource,
      /!ALLOWED_PRODUCT_TYPES\.includes\(\s*item\.product_type\s*\)/,
      "Must reject invalid product_type with 400"
    );

    // No default price = 0 fallback
    assert.doesNotMatch(
      routeSource,
      /let\s+price\s*=\s*0/,
      "Must NOT use fallback 'let price = 0'"
    );

    // Fail-closed checks for missing products (404) and DB errors (500)
    assert.match(
      routeSource,
      /if\s*\(\s*courseErr\s*\)\s*\{[\s\S]*?status:\s*500[\s\S]*?\}/,
      "Must return 500 on course query error"
    );
    assert.match(
      routeSource,
      /if\s*\(\s*!course\s*\)\s*\{[\s\S]*?status:\s*404[\s\S]*?\}/,
      "Must return 404 when course is not found"
    );
    assert.match(
      routeSource,
      /if\s*\(\s*resErr\s*\)\s*\{[\s\S]*?status:\s*500[\s\S]*?\}/,
      "Must return 500 on resource query error"
    );
    assert.match(
      routeSource,
      /if\s*\(\s*!resource\s*\)\s*\{[\s\S]*?status:\s*404[\s\S]*?\}/,
      "Must return 404 when resource is not found"
    );
    assert.match(
      routeSource,
      /if\s*\(\s*toolErr\s*\)\s*\{[\s\S]*?status:\s*500[\s\S]*?\}/,
      "Must return 500 on ai_tool query error"
    );
    assert.match(
      routeSource,
      /if\s*\(\s*!tool\s*\)\s*\{[\s\S]*?status:\s*404[\s\S]*?\}/,
      "Must return 404 when ai_tool is not found"
    );

    // UUID and slug validation
    assert.match(routeSource, /UUID_REGEX/, "Must define UUID validation regex");
    assert.match(routeSource, /SLUG_REGEX/, "Must define slug validation regex");
    assert.match(
      routeSource,
      /canonicalProductId\s*=\s*course\.id/,
      "Must resolve course slug to canonical course.id"
    );

    // Entitlement check using canonical product ID
    assert.match(
      routeSource,
      /\.eq\(["']product_id["'],\s*canonicalProductId\)/,
      "Entitlement check must use canonicalProductId"
    );
  });

  await t.test("create-order inserts initial order as pending and completes free orders atomically via RPC", () => {
    // Initial order is always pending with paid_at = null
    assert.match(
      routeSource,
      /payment_status:\s*["']pending["']/,
      "Initial order payment_status must be 'pending'"
    );
    assert.match(
      routeSource,
      /paid_at:\s*null/,
      "Initial order paid_at must be null"
    );

    // Strict error check on order_items insert
    assert.match(
      routeSource,
      /if\s*\(\s*itemsErr\s*\)\s*\{[\s\S]*?status:\s*500[\s\S]*?\}/,
      "Must check itemsErr on order_items insert and fail closed"
    );

    // Free orders must call complete_free_order RPC
    assert.match(
      routeSource,
      /complete_free_order/,
      "Must invoke complete_free_order RPC for 0đ orders"
    );

    // No JS loop for entitlements or manual coupon increments
    assert.doesNotMatch(
      routeSource,
      /for\s*\(\s*const\s+item\s+of\s+verifiedItems\s*\)\s*\{[\s\S]*?user_entitlements[\s\S]*?upsert/,
      "Must NOT use JavaScript loop to grant free entitlements"
    );
    assert.doesNotMatch(
      routeSource,
      /increment_coupon_used_count/,
      "Must NOT increment coupon count via manual JS in route"
    );
  });

  await t.test("create-order does NOT lookup or reassign account based on client-provided email", () => {
    // Must NOT look up profile by email to assign active user ID
    assert.doesNotMatch(
      routeSource,
      /\.from\(["']profiles["']\)\.select\([^)]*\)\.eq\(["']email["'],\s*cleanEmail\)/,
      "create-order must NOT lookup profiles by client-supplied email"
    );
  });

  await t.test("create-order uses fail-closed getAdminSupabase helper without anon fallback", () => {
    assert.match(
      routeSource,
      /import\s*\{[^}]*getAdminSupabase[^}]*\}\s*from\s*["']@\/lib\/supabase\/server-admin["']/,
      "create-order must import getAdminSupabase from server-admin"
    );
    assert.doesNotMatch(
      routeSource,
      /NEXT_PUBLIC_SUPABASE_ANON_KEY/,
      "create-order must NOT reference anon key"
    );
  });
});

test("POST /api/checkout/free-grant Security Hardening Static Verification", async (t) => {
  const routeSource = fs.readFileSync(freeGrantRoutePath, "utf8");

  await t.test("free-grant does NOT trust client-supplied userId and authenticates via server session", () => {
    // Must NOT destructure userId from request body
    assert.doesNotMatch(
      routeSource,
      /const\s*\{[^}]*userId[^}]*\}\s*=\s*(?:await\s+)?request\.json\(\)/,
      "free-grant must NOT destructure userId from request body"
    );
    assert.doesNotMatch(
      routeSource,
      /const\s*\{[^}]*userId[^}]*\}\s*=\s*body/,
      "free-grant must NOT extract userId from body object"
    );

    // Must import createClient from server auth
    assert.match(
      routeSource,
      /import\s*\{[^}]*createClient[^}]*\}\s*from\s*["']@\/lib\/supabase\/server["']/,
      "free-grant must import createClient from @/lib/supabase/server"
    );

    // Must call auth.getUser()
    assert.match(
      routeSource,
      /auth\.getUser\(\)/,
      "free-grant must call auth.getUser() to authenticate user session"
    );

    // Must reject unauthenticated requests with 401
    assert.match(
      routeSource,
      /if\s*\(\s*authError\s*\|\|\s*!user\s*\)\s*\{\s*return\s+NextResponse\.json\(\s*\{[^}]*error:[^}]*\}\s*,\s*\{\s*status:\s*401\s*\}\s*\)/,
      "free-grant must return 401 if unauthenticated"
    );
  });

  await t.test("free-grant grants entitlement strictly to verified user.id", () => {
    assert.match(
      routeSource,
      /user_id:\s*verifiedUserId/,
      "Entitlement must be granted to verifiedUserId"
    );
    assert.match(
      routeSource,
      /\.from\(["']cart_items["']\)[\s\S]*?\.delete\(\)[\s\S]*?\.eq\(["']user_id["'],\s*verifiedUserId\)/,
      "Cart clearing must use verifiedUserId"
    );
  });

  await t.test("free-grant validates productType and rejects paid products with 403", () => {
    assert.match(
      routeSource,
      /allowedProductTypes\s*=\s*\[\s*["']course["'],\s*["']resource["'],\s*["']ai_tool["']\s*\]/,
      "Must define whitelist of allowed product types"
    );
    assert.match(
      routeSource,
      /if\s*\(!allowedProductTypes\.includes\(productType\)\)/,
      "Must validate productType against whitelist"
    );
    assert.match(
      routeSource,
      /if\s*\(\s*dbPrice\s*>\s*0\s*\)\s*\{[\s\S]*?status:\s*403[\s\S]*?\}/,
      "Must reject paid products (dbPrice > 0) with 403"
    );
  });

  await t.test("free-grant uses fail-closed getAdminSupabase helper without anon fallback", () => {
    assert.match(
      routeSource,
      /import\s*\{[^}]*getAdminSupabase[^}]*\}\s*from\s*["']@\/lib\/supabase\/server-admin["']/,
      "free-grant must import getAdminSupabase from server-admin"
    );
    assert.doesNotMatch(
      routeSource,
      /NEXT_PUBLIC_SUPABASE_ANON_KEY/,
      "free-grant must NOT reference anon key"
    );
  });
});

test("Client Checkout Compatibility Verification", async (t) => {
  await t.test("PaymentModal does NOT send userId in create-order payload", () => {
    const modalSource = fs.readFileSync(paymentModalPath, "utf8");
    assert.doesNotMatch(
      modalSource,
      /fetch\(["']\/api\/checkout\/create-order["'][\s\S]*?body:\s*JSON\.stringify\(\{\s*userId:/,
      "PaymentModal must NOT send userId in create-order body"
    );
  });

  await t.test("Cart page does NOT send userId in create-order payload", () => {
    const cartSource = fs.readFileSync(cartPagePath, "utf8");
    assert.doesNotMatch(
      cartSource,
      /fetch\(["']\/api\/checkout\/create-order["'][\s\S]*?body:\s*JSON\.stringify\(\{\s*userId:/,
      "Cart page must NOT send userId in create-order body"
    );
  });
});
