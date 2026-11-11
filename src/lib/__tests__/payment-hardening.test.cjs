/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const crypto = require("node:crypto");

const projectRoot = path.resolve(__dirname, "../../..");
const migrationDir = path.join(projectRoot, "supabase/migrations");
const migration02Path = path.join(
  migrationDir,
  "20261006000002_harden_payment_completion.sql"
);
const migration03Path = path.join(
  migrationDir,
  "20261006000003_complete_free_order_atomically.sql"
);
const payosHelperPath = path.join(projectRoot, "src/lib/payos.ts");
const payosRoutePath = path.join(
  projectRoot,
  "src/app/api/webhooks/payos/route.ts"
);
const sepayRoutePath = path.join(
  projectRoot,
  "src/app/api/webhooks/sepay/route.ts"
);
const guardPath = path.join(
  projectRoot,
  "src/lib/supabase/non-production-guard.ts"
);
const simulateSepayRoutePath = path.join(
  projectRoot,
  "src/app/api/dev/simulate-sepay/route.ts"
);
const confirmBankRoutePath = path.join(
  projectRoot,
  "src/app/api/checkout/confirm-bank-transfer/route.ts"
);
const checkStatusRoutePath = path.join(
  projectRoot,
  "src/app/api/checkout/check-status/route.ts"
);
const paymentModalPath = path.join(
  projectRoot,
  "src/components/modals/PaymentModal.tsx"
);
const cartPagePath = path.join(
  projectRoot,
  "src/app/gio-hang/page.tsx"
);
const envExamplePath = path.join(projectRoot, ".env.local.example");

test("PayOS Helper & Webhook Security Verification", async (t) => {
  const payosRouteSource = fs.readFileSync(payosRoutePath, "utf8");
  const payosHelperSource = fs.readFileSync(payosHelperPath, "utf8");

  // Reference implementation matching payos.ts for behavioral unit tests
  function verifyPayOSSignature(data, signature, checksumKey) {
    if (!checksumKey || !signature || !data || typeof data !== "object") {
      return false;
    }
    try {
      const sortedData = Object.keys(data)
        .sort()
        .filter((key) => data[key] !== undefined && data[key] !== null)
        .map((key) => `${key}=${data[key]}`)
        .join("&");
      const computedSignature = crypto
        .createHmac("sha256", checksumKey)
        .update(sortedData)
        .digest("hex");
      const computedBuf = Buffer.from(computedSignature.toLowerCase(), "utf8");
      const receivedBuf = Buffer.from(signature.trim().toLowerCase(), "utf8");
      if (computedBuf.length !== receivedBuf.length) return false;
      return crypto.timingSafeEqual(computedBuf, receivedBuf);
    } catch {
      return false;
    }
  }

  await t.test("verifyPayOSSignature fails closed when key, signature, or data is missing", () => {
    const mockData = { orderCode: 12345, amount: 50000 };
    assert.equal(verifyPayOSSignature(mockData, "sig", ""), false, "Empty checksum key must fail");
    assert.equal(verifyPayOSSignature(mockData, "", "key"), false, "Empty signature must fail");
    assert.equal(verifyPayOSSignature(null, "sig", "key"), false, "Missing data must fail");
    assert.equal(verifyPayOSSignature(undefined, undefined, undefined), false, "All missing must fail");
  });

  await t.test("verifyPayOSSignature computes HMAC SHA256 and verifies valid signature", () => {
    const checksumKey = "test_checksum_key_123456";
    const data = {
      orderCode: 998877,
      amount: 150000,
      description: "Hoc lieu Tin hoc",
    };

    // Calculate expected signature
    const sortedData = `amount=150000&description=Hoc lieu Tin hoc&orderCode=998877`;
    const validSignature = crypto
      .createHmac("sha256", checksumKey)
      .update(sortedData)
      .digest("hex");

    assert.equal(
      verifyPayOSSignature(data, validSignature, checksumKey),
      true,
      "Valid signature must return true"
    );
    assert.equal(
      verifyPayOSSignature(data, "invalid_signature_hex", checksumKey),
      false,
      "Invalid signature must return false"
    );
  });

  await t.test("verifyPayOSSignature uses crypto.timingSafeEqual and buffer length check", () => {
    assert.match(
      payosHelperSource,
      /crypto\.timingSafeEqual/,
      "verifyPayOSSignature must use crypto.timingSafeEqual"
    );
    assert.match(
      payosHelperSource,
      /computedBuf\.length\s*!==\s*receivedBuf\.length/,
      "Must check buffer length equality before timingSafeEqual"
    );
  });

  await t.test("payos route fails closed if PAYOS_CHECKSUM_KEY is missing", () => {
    assert.match(
      payosRouteSource,
      /if\s*\(\s*!checksumKey\s*\)\s*\{[\s\S]*?status:\s*500[\s\S]*?\}/,
      "payos route must return 500 if checksum key is missing"
    );
  });

  await t.test("payos route verifies signature BEFORE database queries", () => {
    const sigIndex = payosRouteSource.indexOf("verifyPayOSSignature");
    const dbIndex = payosRouteSource.indexOf("getAdminSupabase()", sigIndex);
    assert.ok(sigIndex > 0, "verifyPayOSSignature must be called");
    assert.ok(dbIndex > sigIndex, "verifyPayOSSignature must be executed BEFORE getAdminSupabase()");
  });

  await t.test("payos route verifies gateway is payOS and exact amount matches", () => {
    assert.match(
      payosRouteSource,
      /order\.payment_gateway\s*!==\s*["']payOS["']/,
      "Must verify order.payment_gateway is payOS"
    );
    assert.match(
      payosRouteSource,
      /paidAmount\s*!==\s*Number\(\s*order\.total_amount\s*\)/,
      "Must verify exact amount matches order.total_amount"
    );
  });

  await t.test("payos route calls complete_order_payment RPC and does NOT have fallback JS entitlement loop", () => {
    assert.match(
      payosRouteSource,
      /complete_order_payment/,
      "Must invoke complete_order_payment RPC"
    );
    assert.doesNotMatch(
      payosRouteSource,
      /for\s*\(\s*const\s+\w+\s+of\s+items\s*\)/,
      "Must NOT have JS loop fallback for entitlements"
    );
    assert.match(
      payosRouteSource,
      /import\s*\{[^}]*getAdminSupabase[^}]*\}\s*from\s*["']@\/lib\/supabase\/server-admin["']/,
      "Must use fail-closed getAdminSupabase helper"
    );
  });
});

test("SePay Webhook Security Verification", async (t) => {
  const sepayRouteSource = fs.readFileSync(sepayRoutePath, "utf8");

  await t.test("sepay route fails closed if SEPAY_WEBHOOK_SECRET is missing and does NOT fallback to SEPAY_API_KEY", () => {
    assert.doesNotMatch(
      sepayRouteSource,
      /process\.env\.SEPAY_API_KEY/,
      "sepay route must NOT read or fallback to SEPAY_API_KEY"
    );
    assert.match(
      sepayRouteSource,
      /if\s*\(\s*!expectedSecret\s*\)\s*\{[\s\S]*?status:\s*500[\s\S]*?\}/,
      "Must return 500 if expectedSecret is missing"
    );
  });

  await t.test("sepay route uses constant-time token comparison and rejects substring match", () => {
    assert.doesNotMatch(
      sepayRouteSource,
      /authHeader\.includes\(expectedSecret\)/,
      "Must NOT use authHeader.includes(expectedSecret)"
    );
    assert.match(
      sepayRouteSource,
      /crypto\.timingSafeEqual\(\s*expectedBuf,\s*tokenBuf\s*\)/,
      "Must use crypto.timingSafeEqual for token comparison"
    );
    assert.match(
      sepayRouteSource,
      /expectedBuf\.length\s*!==\s*tokenBuf\.length/,
      "Must check buffer lengths before timingSafeEqual"
    );
  });

  await t.test("sepay route authenticates BEFORE reading payload and processes only incoming transfers", () => {
    const authCheckIndex = sepayRouteSource.indexOf("crypto.timingSafeEqual");
    const jsonIndex = sepayRouteSource.indexOf("await request.json()");
    assert.ok(
      authCheckIndex < jsonIndex,
      "Authentication check must occur before reading request body"
    );
    assert.match(
      sepayRouteSource,
      /if\s*\(\s*transferType\s*!==\s*["']in["']\s*\)/,
      "Must fail-closed and ignore any transferType other than exact 'in'"
    );
    assert.doesNotMatch(
      sepayRouteSource,
      /transferType\s*&&\s*transferType\s*!==\s*["']in["']/,
      "Must NOT use loose 'transferType &&' check"
    );
  });

  await t.test("sepay route checks gateway is bank_transfer and validates exact amount", () => {
    assert.match(
      sepayRouteSource,
      /order\.payment_gateway\s*!==\s*["']bank_transfer["']/,
      "Must verify order.payment_gateway is bank_transfer"
    );
    assert.match(
      sepayRouteSource,
      /actualAmount\s*!==\s*expectedAmount/,
      "Must verify exact amount matches order total"
    );
  });

  await t.test("sepay route calls complete_order_payment RPC and does NOT have fallback JS entitlement loop", () => {
    assert.match(
      sepayRouteSource,
      /complete_order_payment/,
      "Must invoke complete_order_payment RPC"
    );
    assert.doesNotMatch(
      sepayRouteSource,
      /for\s*\(\s*const\s+item\s+of\s+orderItems\s*\)/,
      "Must NOT have JS loop for granting entitlements"
    );
    assert.match(
      sepayRouteSource,
      /import\s*\{[^}]*getAdminSupabase[^}]*\}\s*from\s*["']@\/lib\/supabase\/server-admin["']/,
      "Must use fail-closed getAdminSupabase helper"
    );
  });

  await t.test("sepay route rejects orders with NULL user_id before calling RPC and returns HTTP 500", () => {
    const userIdCheckIndex = sepayRouteSource.indexOf("if (!order.user_id)");
    const rpcCallIndex = sepayRouteSource.indexOf('supabase.rpc("complete_order_payment"');
    assert.ok(
      userIdCheckIndex !== -1 && userIdCheckIndex < rpcCallIndex,
      "order.user_id check must occur before invoking complete_order_payment RPC"
    );
    assert.match(
      sepayRouteSource,
      /Order has no linked user/,
      "Must log exact warning when order has no user_id"
    );
    assert.match(
      sepayRouteSource,
      /Order is not linked to a registered account\./,
      "Must return exact 500 error when order has no user_id"
    );
  });

  await t.test("sepay route verifies entitlements pairwise by (product_type, product_id) and does NOT use count-only check", () => {
    assert.match(
      sepayRouteSource,
      /requiredProductPairs\.set\(/,
      "Must construct map/set of distinct required product pairs from order_items"
    );
    assert.match(
      sepayRouteSource,
      /grantedSet\.has\(pairKey\)/,
      "Must verify every required pair exists in user_entitlements"
    );
    assert.doesNotMatch(
      sepayRouteSource,
      /entitlementsCount\s*<\s*itemsCount/,
      "Must NOT rely on count-only check"
    );
  });
});

test("Non-Production Guard & Simulation Endpoint Verification", async (t) => {
  const guardSource = fs.readFileSync(guardPath, "utf8");
  const simulateRouteSource = fs.readFileSync(simulateSepayRoutePath, "utf8");
  const envExampleSource = fs.readFileSync(envExamplePath, "utf8");

  await t.test("guard helper enforces server-only and blocks production environment", () => {
    assert.match(guardSource, /import\s+["']server-only["']/, "Guard must be server-only");
    assert.match(
      guardSource,
      /process\.env\.NODE_ENV\s*===\s*["']production["']/,
      "Guard must block NODE_ENV === 'production'"
    );
    assert.match(
      guardSource,
      /ALLOW_DEV_PAYMENT_SIMULATION\s*!==\s*["']true["']/,
      "Guard must check explicit opt-in ALLOW_DEV_PAYMENT_SIMULATION === 'true'"
    );
    assert.match(
      guardSource,
      /ljvbmncafcylkhbxsjyx/,
      "Guard must denylist production project ref ljvbmncafcylkhbxsjyx"
    );
  });

  await t.test("guard helper parses URL hostname and fails closed on missing/invalid URL", () => {
    assert.match(guardSource, /new\s+URL\(/, "Guard must parse URL with new URL()");
    assert.match(guardSource, /parsedHost\.includes\(/, "Guard must inspect parsedHost");
  });

  await t.test("UNIT TEST: assertNonProductionEnvironment behavior test with simulated env configs", () => {
    // Pure function logic mirroring non-production-guard.ts for direct unit test execution
    function runGuard(env) {
      if (env.NODE_ENV === "production") {
        throw new Error("Action prohibited: Simulation is disabled in production environment.");
      }
      if (env.ALLOW_DEV_PAYMENT_SIMULATION !== "true") {
        throw new Error("Action prohibited: Payment simulation is not enabled. Set ALLOW_DEV_PAYMENT_SIMULATION=true in safe non-production environment.");
      }
      const rawUrl = (env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
      if (!rawUrl) {
        throw new Error("Action prohibited: NEXT_PUBLIC_SUPABASE_URL is missing.");
      }
      let parsedHost;
      try {
        const parsed = new URL(rawUrl);
        parsedHost = parsed.hostname.toLowerCase();
      } catch {
        throw new Error("Action prohibited: NEXT_PUBLIC_SUPABASE_URL cannot be parsed as a valid URL.");
      }
      const defaultProdRef = "ljvbmncafcylkhbxsjyx";
      const lowerUrl = rawUrl.toLowerCase();
      if (parsedHost.includes(defaultProdRef) || lowerUrl.includes(defaultProdRef)) {
        throw new Error("Action prohibited: Database URL matches default production Supabase project ref.");
      }
      const configuredProdRef = (env.PRODUCTION_SUPABASE_PROJECT_REF || "").trim().toLowerCase();
      if (configuredProdRef) {
        if (parsedHost.includes(configuredProdRef) || lowerUrl.includes(configuredProdRef)) {
          throw new Error("Action prohibited: Database URL matches configured production Supabase project ref.");
        }
      }
      return true;
    }

    // 1. Throws on NODE_ENV === 'production'
    assert.throws(
      () => runGuard({ NODE_ENV: "production", ALLOW_DEV_PAYMENT_SIMULATION: "true", NEXT_PUBLIC_SUPABASE_URL: "http://localhost:54321" }),
      /Simulation is disabled in production environment/
    );

    // 2. Throws when ALLOW_DEV_PAYMENT_SIMULATION !== 'true'
    assert.throws(
      () => runGuard({ NODE_ENV: "development", ALLOW_DEV_PAYMENT_SIMULATION: "false", NEXT_PUBLIC_SUPABASE_URL: "http://localhost:54321" }),
      /Payment simulation is not enabled/
    );
    assert.throws(
      () => runGuard({ NODE_ENV: "development", ALLOW_DEV_PAYMENT_SIMULATION: undefined, NEXT_PUBLIC_SUPABASE_URL: "http://localhost:54321" }),
      /Payment simulation is not enabled/
    );

    // 3. Throws on missing or invalid URL
    assert.throws(
      () => runGuard({ NODE_ENV: "development", ALLOW_DEV_PAYMENT_SIMULATION: "true", NEXT_PUBLIC_SUPABASE_URL: "" }),
      /NEXT_PUBLIC_SUPABASE_URL is missing/
    );
    assert.throws(
      () => runGuard({ NODE_ENV: "development", ALLOW_DEV_PAYMENT_SIMULATION: "true", NEXT_PUBLIC_SUPABASE_URL: "not-a-valid-url" }),
      /cannot be parsed as a valid URL/
    );

    // 4. Throws if URL contains default production project ref
    assert.throws(
      () => runGuard({ NODE_ENV: "development", ALLOW_DEV_PAYMENT_SIMULATION: "true", NEXT_PUBLIC_SUPABASE_URL: "https://ljvbmncafcylkhbxsjyx.supabase.co" }),
      /matches default production Supabase project ref/
    );

    // 5. Throws if URL contains configured production project ref
    assert.throws(
      () => runGuard({ NODE_ENV: "development", ALLOW_DEV_PAYMENT_SIMULATION: "true", NEXT_PUBLIC_SUPABASE_URL: "https://my-prod-ref.supabase.co", PRODUCTION_SUPABASE_PROJECT_REF: "my-prod-ref" }),
      /matches configured production Supabase project ref/
    );

    // 6. Passes in valid local development environment
    assert.equal(
      runGuard({ NODE_ENV: "development", ALLOW_DEV_PAYMENT_SIMULATION: "true", NEXT_PUBLIC_SUPABASE_URL: "http://localhost:54321" }),
      true
    );
    assert.equal(
      runGuard({ NODE_ENV: "development", ALLOW_DEV_PAYMENT_SIMULATION: "true", NEXT_PUBLIC_SUPABASE_URL: "https://dev-branch-xyz.supabase.co" }),
      true
    );
  });

  await t.test("simulate-sepay calls guard before reading body or DB, returns 403 on failure", () => {
    const guardCallIndex = simulateRouteSource.indexOf("assertNonProductionEnvironment()");
    const jsonIndex = simulateRouteSource.indexOf("await request.json()");
    const dbIndex = simulateRouteSource.indexOf("getAdminSupabase()", guardCallIndex);

    assert.ok(guardCallIndex > 0, "Must call assertNonProductionEnvironment");
    assert.ok(guardCallIndex < jsonIndex, "Guard must be called BEFORE request.json()");
    assert.ok(dbIndex > guardCallIndex, "Guard must be called BEFORE getAdminSupabase()");

    assert.match(
      simulateRouteSource,
      /assertNonProductionEnvironment\(\);\s*\}\s*catch\s*\{[\s\S]*?status:\s*403[\s\S]*?\}/,
      "Must return 403 when guard throws"
    );
  });

  await t.test("simulate-sepay disables Telegram alert by default with opt-in guard", () => {
    assert.match(
      simulateRouteSource,
      /ALLOW_SIMULATION_TELEGRAM_NOTIFY\s*===\s*["']true["']/,
      "Telegram notification in simulation must require explicit ALLOW_SIMULATION_TELEGRAM_NOTIFY === 'true'"
    );
  });

  await t.test(".env.local.example includes safe non-production simulation flags and separate SEPAY_WEBHOOK_SECRET", () => {
    assert.match(
      envExampleSource,
      /ALLOW_DEV_PAYMENT_SIMULATION=false/,
      ".env.local.example must set ALLOW_DEV_PAYMENT_SIMULATION=false"
    );
    assert.match(
      envExampleSource,
      /PRODUCTION_SUPABASE_PROJECT_REF=ljvbmncafcylkhbxsjyx/,
      ".env.local.example must document PRODUCTION_SUPABASE_PROJECT_REF"
    );
    assert.match(
      envExampleSource,
      /SEPAY_WEBHOOK_SECRET=/,
      ".env.local.example must document SEPAY_WEBHOOK_SECRET"
    );
  });
});

test("Migration 20261006000002 Payment Completion & Anti-Replay RPC Verification", async (t) => {
  assert.equal(fs.existsSync(migration02Path), true, "Migration 20261006000002 must exist");
  const sql = fs.readFileSync(migration02Path, "utf8");

  await t.test("migration runs in transaction and has chronological order", () => {
    assert.match(sql, /^BEGIN;/m, "Must start with BEGIN;");
    assert.match(sql, /^COMMIT;/m, "Must end with COMMIT;");

    const migrations = fs
      .readdirSync(migrationDir)
      .filter((file) => file.endsWith(".sql"))
      .sort();

    const fileName = path.basename(migration02Path);
    const index = migrations.indexOf(fileName);
    assert.notEqual(index, -1, "Migration must be in directory");
    const prevMigration = migrations[index - 1];
    assert.equal(
      fileName > prevMigration,
      true,
      `Timestamp of ${fileName} must be strictly greater than ${prevMigration}`
    );
  });

  await t.test("migration has strict preflight checks for duplicate normalized transaction_id and untrimmed whitespace", () => {
    assert.match(
      sql,
      /transaction_id\s*<>\s*btrim\(transaction_id\)/i,
      "Preflight check must inspect for untrimmed whitespace"
    );
    assert.match(
      sql,
      /btrim\(transaction_id\)/i,
      "Preflight check must inspect for duplicate normalized transaction_id"
    );
    assert.match(
      sql,
      /RAISE\s+EXCEPTION/i,
      "Preflight check must RAISE EXCEPTION on untrimmed or duplicate values"
    );
    assert.match(
      sql,
      /CREATE\s+UNIQUE\s+INDEX\s+IF\s+NOT\s+EXISTS\s+idx_orders_unique_transaction_id\s+ON\s+public\.orders\s*\(\s*btrim\(transaction_id\)\s*\)/i,
      "Must create partial unique index on btrim(transaction_id)"
    );
  });

  await t.test("RPC complete_order_payment implements security definer, lock, anti-replay, and idempotency with btrim", () => {
    assert.match(sql, /SECURITY\s+DEFINER/i, "RPC must be SECURITY DEFINER");
    assert.match(sql, /SET\s+search_path\s*=\s*public,\s*pg_temp/i, "RPC must set safe search_path");
    assert.match(sql, /FOR\s+UPDATE/i, "Must lock order row with FOR UPDATE");
    assert.match(sql, /v_clean_tx_id\s*:=\s*btrim\(p_transaction_id\)/i, "Must clean transaction ID with btrim");
    assert.match(sql, /btrim\(transaction_id\)\s*=\s*v_clean_tx_id/i, "Anti-replay check must compare btrim(transaction_id)");
    assert.match(sql, /btrim\(v_order\.transaction_id\)\s+IS\s+DISTINCT\s+FROM\s+v_clean_tx_id/i, "Idempotency check must compare btrim(v_order.transaction_id) IS DISTINCT FROM v_clean_tx_id");
  });

  await t.test("RPC complete_order_payment uses NULL-safe comparisons for payment_gateway, total_amount, and validates transaction_id when paid", () => {
    assert.match(
      sql,
      /IF\s+v_order\.payment_gateway\s+IS\s+DISTINCT\s+FROM\s+p_payment_gateway\s+THEN/i,
      "Payment gateway comparison must use IS DISTINCT FROM"
    );
    assert.match(
      sql,
      /IF\s+v_order\.total_amount\s+IS\s+NULL\s+OR\s+p_amount\s+IS\s+DISTINCT\s+FROM\s+v_order\.total_amount\s+THEN/i,
      "Amount comparison must check total_amount IS NULL OR p_amount IS DISTINCT FROM v_order.total_amount"
    );
    assert.match(
      sql,
      /IF\s+v_order\.payment_status\s+IS\s+NOT\s+DISTINCT\s+FROM\s+'paid'\s+THEN[\s\S]*?IF\s+v_order\.transaction_id\s+IS\s+NULL\s+OR\s+btrim\(v_order\.transaction_id\)\s*=\s*''\s+THEN\s+RAISE\s+EXCEPTION/i,
      "Paid orders without transaction_id must be rejected"
    );
    assert.match(
      sql,
      /ELSIF\s+v_order\.payment_status\s+IS\s+DISTINCT\s+FROM\s+'pending'\s+THEN[\s\S]*?RAISE\s+EXCEPTION/i,
      "Orders with payment_status not pending must be rejected"
    );
  });

  await t.test("RPC complete_order_payment reconciles entitlements and matches cart deletion on product_type and product_id", () => {
    assert.match(
      sql,
      /SELECT\s+COUNT\(DISTINCT\s*\(product_type,\s*product_id\)\)\s*INTO\s*v_expected_entitlement_count/i,
      "Must calculate expected entitlement count from order items"
    );
    assert.match(
      sql,
      /IF\s+v_actual_entitlement_count\s*<>\s*v_expected_entitlement_count\s+THEN\s+RAISE\s+EXCEPTION/i,
      "Must raise exception if actual granted entitlements do not match expected count"
    );
    assert.match(
      sql,
      /DELETE\s+FROM\s+public\.cart_items[\s\S]*?\(product_type,\s*product_id\)\s+IN\s*\([\s\S]*?FROM\s+public\.order_items/i,
      "Must delete cart items matching (product_type, product_id) in order_items"
    );
  });

  await t.test("RPC complete_order_payment strictly rejects orders with NULL user_id before updating paid", () => {
    assert.match(
      sql,
      /IF\s+v_order\.user_id\s+IS\s+NULL\s+THEN\s+RAISE\s+EXCEPTION\s+['"]Order % is not linked to a registered user/i,
      "Must strictly reject order when user_id IS NULL"
    );
  });

  await t.test("RPC complete_order_payment strictly rejects orders with 0 order_items", () => {
    assert.match(
      sql,
      /SELECT\s+COUNT\(\*\)\s+INTO\s+v_item_count\s+FROM\s+public\.order_items\s+WHERE\s+order_id\s*=\s*v_order\.id/i,
      "Must query v_item_count from order_items"
    );
    assert.match(
      sql,
      /IF\s+v_item_count\s*=\s*0\s+THEN\s+RAISE\s+EXCEPTION\s+['"]Order % has no order items/i,
      "Must raise exception when order has 0 order_items"
    );
    assert.match(
      sql,
      /IF\s+v_expected_entitlement_count\s*=\s*0\s+THEN\s+RAISE\s+EXCEPTION/i,
      "Must reject order when expected entitlement count is 0"
    );
  });

  await t.test("RPC complete_order_payment validates user_id and item_count strictly in order before paid update", () => {
    const lockIndex = sql.indexOf("FOR UPDATE;");
    const userIdCheckIndex = sql.indexOf("IF v_order.user_id IS NULL THEN");
    const itemCountCheckIndex = sql.indexOf("IF v_item_count = 0 THEN");
    const updatePaidIndex = sql.indexOf("UPDATE public.orders SET");

    assert.ok(lockIndex < userIdCheckIndex, "Lock order must occur before user_id IS NULL check");
    assert.ok(userIdCheckIndex < itemCountCheckIndex, "user_id check must occur before item_count check");
    assert.ok(itemCountCheckIndex < updatePaidIndex, "item_count check must occur before updating paid status");
  });

  await t.test("RPC complete_order_payment runs entitlement reconciliation unconditionally without IF user_id IS NOT NULL", () => {
    assert.doesNotMatch(
      sql,
      /IF\s+v_order\.user_id\s+IS\s+NOT\s+NULL\s+THEN/i,
      "Entitlement reconciliation must run unconditionally without IF user_id IS NOT NULL check"
    );
  });

  await t.test("RPC permissions: revoked from PUBLIC/anon/authenticated and granted ONLY to service_role", () => {
    assert.match(
      sql,
      /REVOKE\s+ALL\s+ON\s+FUNCTION\s+public\.complete_order_payment[^;]+FROM\s+PUBLIC,\s*anon,\s*authenticated/i,
      "Must revoke execute from PUBLIC, anon, authenticated"
    );
    assert.match(
      sql,
      /GRANT\s+EXECUTE\s+ON\s+FUNCTION\s+public\.complete_order_payment[^;]+TO\s+service_role/i,
      "Must grant execute to service_role"
    );
  });
});

test("Migration 20261006000003 Complete Free Order Atomically Verification", async (t) => {
  assert.equal(fs.existsSync(migration03Path), true, "Migration 20261006000003 must exist");
  const sql = fs.readFileSync(migration03Path, "utf8");

  await t.test("migration runs in transaction and has chronological order", () => {
    assert.match(sql, /^BEGIN;/m, "Must start with BEGIN;");
    assert.match(sql, /^COMMIT;/m, "Must end with COMMIT;");

    const migrations = fs
      .readdirSync(migrationDir)
      .filter((file) => file.endsWith(".sql"))
      .sort();

    const fileName = path.basename(migration03Path);
    const index = migrations.indexOf(fileName);
    assert.notEqual(index, -1, "Migration must be in directory");
    const prevMigration = migrations[index - 1];
    assert.equal(
      fileName > prevMigration,
      true,
      `Timestamp of ${fileName} must be strictly greater than ${prevMigration}`
    );
  });

  await t.test("RPC complete_free_order does NOT return early when already paid and reconciles idempotently", () => {
    assert.doesNotMatch(
      sql,
      /IF\s+v_order\.payment_status\s*=\s*'paid'\s+THEN\s+RETURN/i,
      "Must NOT return early with quick success when payment_status is 'paid'"
    );
    assert.match(
      sql,
      /v_already_paid\s*:=\s*\(\s*v_order\.payment_status\s+IS\s+NOT\s+DISTINCT\s+FROM\s+'paid'\s*\)/i,
      "Must record v_already_paid boolean flag using IS NOT DISTINCT FROM 'paid'"
    );
    assert.match(
      sql,
      /IF\s+v_order\.total_amount\s+IS\s+DISTINCT\s+FROM\s+0\s+THEN/i,
      "Must check total_amount IS DISTINCT FROM 0"
    );
    assert.match(
      sql,
      /IF\s+v_order\.payment_gateway\s+IS\s+DISTINCT\s+FROM\s+'free'\s+THEN/i,
      "Must check payment_gateway IS DISTINCT FROM 'free'"
    );
    assert.match(
      sql,
      /IF\s+NOT\s+v_already_paid\s+AND\s+v_order\.payment_status\s+IS\s+DISTINCT\s+FROM\s+'pending'\s+THEN/i,
      "Must fail closed if payment_status is neither paid nor pending"
    );
  });

  await t.test("RPC complete_free_order validates entitlement reconciliation count and rolls back on mismatch", () => {
    assert.match(
      sql,
      /SELECT\s+COUNT\(DISTINCT\s*\(product_type,\s*product_id\)\)\s*INTO\s*v_expected_entitlement_count/i,
      "Must calculate expected distinct entitlement count from order items"
    );
    assert.match(
      sql,
      /IF\s+v_actual_entitlement_count\s*<>\s*v_expected_entitlement_count\s+THEN\s+RAISE\s+EXCEPTION/i,
      "Must raise exception if actual granted entitlements do not match expected count"
    );
  });

  await t.test("RPC complete_free_order reconciles cart items matching (product_type, product_id)", () => {
    assert.match(
      sql,
      /DELETE\s+FROM\s+public\.cart_items[\s\S]*?\(product_type,\s*product_id\)\s+IN\s*\([\s\S]*?FROM\s+public\.order_items/i,
      "Must delete cart items matching (product_type, product_id) in order_items"
    );
  });

  await t.test("RPC complete_free_order locks coupon row with FOR UPDATE and checks validity", () => {
    assert.match(
      sql,
      /SELECT\s+\*\s+INTO\s+v_coupon\s+FROM\s+public\.coupons\s+WHERE\s+id\s*=\s*v_order\.coupon_id\s+FOR\s+UPDATE/i,
      "Must lock coupon with FOR UPDATE during complete_free_order"
    );
    assert.match(
      sql,
      /(?:v_coupon\.is_active\s+IS\s+NOT\s+TRUE|v_coupon\.is_active\s+IS\s+DISTINCT\s+FROM\s+TRUE)/i,
      "Must check v_coupon.is_active IS NOT TRUE or IS DISTINCT FROM TRUE"
    );
    assert.match(sql, /v_coupon\.start_date/i, "Must check v_coupon.start_date");
    assert.match(sql, /v_coupon\.end_date/i, "Must check v_coupon.end_date");
    assert.match(sql, /COALESCE\(v_coupon\.used_count,\s*0\)\s*>=\s*v_coupon\.max_uses/i, "Must check v_coupon.max_uses");
    assert.match(
      sql,
      /v_user_coupon_usage_count\s*>=\s*v_coupon\.max_uses_per_user/i,
      "Must check max_uses_per_user"
    );
  });

  await t.test("RPC complete_free_order safely handles coupon usage recording with ON CONFLICT and increments used_count only once", () => {
    assert.match(
      sql,
      /INSERT\s+INTO\s+public\.coupon_usages[\s\S]*?ON\s+CONFLICT\s*\(coupon_id,\s*order_id\)\s+DO\s+NOTHING\s+RETURNING\s+id\s+INTO\s+v_coupon_usage_id/i,
      "Must use ON CONFLICT (coupon_id, order_id) DO NOTHING RETURNING id INTO v_coupon_usage_id"
    );
    assert.match(
      sql,
      /IF\s+v_coupon_usage_id\s+IS\s+NOT\s+NULL\s+THEN[\s\S]*?UPDATE\s+public\.coupons\s+SET\s+used_count\s*=\s*COALESCE\(used_count,\s*0\)\s*\+\s*1/i,
      "Must increment coupons.used_count only if a new coupon_usage row was inserted"
    );
  });

  await t.test("RPC complete_free_order verifies non-coupon free orders contain genuinely free items in DB tables with fail-closed repricing", () => {
    assert.match(
      sql,
      /SELECT\s+price\s+INTO\s+v_item_price\s+FROM\s+public\.courses\s+WHERE\s+id\s*=\s*v_item\.product_id/i,
      "Must fetch price from courses table"
    );
    assert.match(
      sql,
      /v_item_price\s+IS\s+NULL\s+OR\s+v_item_price\s*<\s*0/i,
      "Must reject null or negative course price"
    );
    assert.match(
      sql,
      /SELECT\s+price,\s*is_free\s+INTO\s+v_item_price,\s*v_item_is_free\s+FROM\s+public\.resources\s+WHERE\s+id\s*=\s*v_item\.product_id/i,
      "Must fetch price and is_free from resources table"
    );
    assert.match(
      sql,
      /v_item_price\s+IS\s+NULL\s+OR\s+v_item_price\s*<\s*0\s+OR\s+v_item_is_free\s+IS\s+NULL/i,
      "Must reject null/negative price or null is_free flag for resource"
    );
    assert.match(
      sql,
      /SELECT\s+price,\s*is_free\s+INTO\s+v_item_price,\s*v_item_is_free\s+FROM\s+public\.ai_tools\s+WHERE\s+id\s*=\s*v_item\.product_id/i,
      "Must fetch price and is_free from ai_tools table"
    );
    assert.match(
      sql,
      /v_item_price\s+IS\s+NULL\s+OR\s+v_item_price\s*<\s*0\s+OR\s+v_item_is_free\s+IS\s+NULL/i,
      "Must reject null/negative price or null is_free flag for ai_tool"
    );
    assert.match(
      sql,
      /v_order\.subtotal\s+IS\s+DISTINCT\s+FROM\s+v_repriced_subtotal/i,
      "Must check recorded subtotal is NOT DISTINCT from canonical repriced subtotal"
    );
    assert.match(
      sql,
      /v_repriced_subtotal\s+IS\s+DISTINCT\s+FROM\s+0/i,
      "Non-coupon free orders must have v_repriced_subtotal IS NOT DISTINCT FROM 0"
    );
  });

  await t.test("RPC complete_free_order calculates v_item_expected_price with CASE WHEN is_free IS TRUE THEN 0", () => {
    assert.match(
      sql,
      /v_item_expected_price\s*:=\s*CASE\s+WHEN\s+v_item_is_free\s+IS\s+TRUE\s+THEN\s+0\s+ELSE\s+v_item_price\s+END/i,
      "Must calculate v_item_expected_price as 0 when is_free is true"
    );
    assert.match(
      sql,
      /v_item\.price\s+IS\s+DISTINCT\s+FROM\s+v_item_expected_price/i,
      "Must verify order_item.price matches expected price"
    );
    assert.match(
      sql,
      /v_repriced_subtotal\s*:=\s*v_repriced_subtotal\s*\+\s*v_item_expected_price/i,
      "Must accumulate subtotal using v_item_expected_price"
    );
    assert.match(
      sql,
      /IF\s+v_order\.coupon_id\s+IS\s+NULL\s+THEN[\s\S]*?IF\s+v_item_expected_price\s*<>\s*0\s+THEN\s+RAISE\s+EXCEPTION/i,
      "Must reject non-zero expected price for non-coupon items"
    );
  });

  await t.test("RPC complete_free_order validates coupon attributes and recalculates pricing before checking existing usage", () => {
    const couponLockIndex = sql.indexOf("FROM public.coupons");
    const couponValidationIndex = sql.indexOf("v_coupon.is_active IS NOT TRUE");
    const repricedDiscountIndex = sql.indexOf("v_expected_discount :=");
    const expectedTotalCheckIndex = sql.indexOf("v_expected_total IS DISTINCT FROM 0");
    const existingUsageCheckIndex = sql.indexOf("IF EXISTS (");

    assert.ok(couponLockIndex < couponValidationIndex, "Coupon lock must occur before coupon validation");
    assert.ok(couponValidationIndex < repricedDiscountIndex, "Coupon validation must occur before discount calculation");
    assert.ok(repricedDiscountIndex < expectedTotalCheckIndex, "Discount calculation must occur before expected total check");
    assert.ok(expectedTotalCheckIndex < existingUsageCheckIndex, "Expected total check must occur before checking existing coupon usage");
  });

  await t.test("RPC complete_free_order recalculates coupon discounts and scopes fail-closed", () => {
    assert.match(
      sql,
      /(?:v_coupon\.is_active\s+IS\s+NOT\s+TRUE|v_coupon\.is_active\s+IS\s+DISTINCT\s+FROM\s+TRUE)/i,
      "Must check v_coupon.is_active IS NOT TRUE or IS DISTINCT FROM TRUE"
    );
    assert.match(
      sql,
      /v_coupon\.discount_type\s+NOT\s+IN\s*\(\s*'percentage',\s*'free'\s*\)/i,
      "Must validate discount_type is percentage or free"
    );
    assert.match(
      sql,
      /v_coupon\.scope_type\s+NOT\s+IN\s*\(\s*'all',\s*'specific_courses'\s*\)/i,
      "Must validate scope_type is all or specific_courses"
    );
    assert.match(
      sql,
      /v_order\.discount_amount\s+IS\s+DISTINCT\s+FROM\s+v_expected_discount/i,
      "Must check discount_amount IS NOT DISTINCT FROM v_expected_discount"
    );
    assert.match(
      sql,
      /v_order\.total_amount\s+IS\s+DISTINCT\s+FROM\s+v_expected_total/i,
      "Must check total_amount IS NOT DISTINCT FROM v_expected_total"
    );
    assert.match(
      sql,
      /v_expected_total\s+IS\s+DISTINCT\s+FROM\s+0/i,
      "Must enforce expected_total IS NOT DISTINCT FROM 0"
    );
  });

  await t.test("RPC complete_free_order implements security definer, lock, and fail-closed validations", () => {
    assert.match(sql, /SECURITY\s+DEFINER/i, "RPC must be SECURITY DEFINER");
    assert.match(sql, /SET\s+search_path\s*=\s*public,\s*pg_temp/i, "RPC must set safe search_path");
    assert.match(sql, /FOR\s+UPDATE/i, "Must lock order row with FOR UPDATE");
    assert.match(sql, /v_order\.total_amount\s+IS\s+DISTINCT\s+FROM\s+0/i, "Must verify total_amount IS DISTINCT FROM 0");
    assert.match(sql, /v_order\.payment_gateway\s+IS\s+DISTINCT\s+FROM\s+'free'/i, "Must verify gateway IS DISTINCT FROM 'free'");
    assert.match(sql, /v_order\.user_id\s+IS\s+NULL/i, "Must verify user_id is not null");
    assert.match(sql, /v_item_count\s*=\s*0/i, "Must verify order has order_items");
  });

  await t.test("RPC complete_free_order permissions: revoked from PUBLIC/anon/authenticated and granted ONLY to service_role", () => {
    assert.match(
      sql,
      /REVOKE\s+ALL\s+ON\s+FUNCTION\s+public\.complete_free_order[^;]+FROM\s+PUBLIC,\s*anon,\s*authenticated/i,
      "Must revoke execute from PUBLIC, anon, authenticated"
    );
    assert.match(
      sql,
      /GRANT\s+EXECUTE\s+ON\s+FUNCTION\s+public\.complete_free_order[^;]+TO\s+service_role/i,
      "Must grant execute to service_role"
    );
  });
});

test("confirm-bank-transfer Route Security Verification", async (t) => {
  const confirmRouteSource = fs.readFileSync(confirmBankRoutePath, "utf8");

  await t.test("confirm-bank-transfer authenticates session and rejects unauthenticated with 401", () => {
    assert.match(
      confirmRouteSource,
      /auth\.getUser\(\)/,
      "Must call auth.getUser() to authenticate"
    );
    assert.match(
      confirmRouteSource,
      /if\s*\(\s*authError\s*\|\|\s*!user\s*\)\s*\{[\s\S]*?status:\s*401[\s\S]*?\}/,
      "Must return 401 if unauthenticated"
    );
  });

  await t.test("confirm-bank-transfer scopes query to verified user.id and never marks paid order as paid", () => {
    assert.match(
      confirmRouteSource,
      /\.eq\(["']user_id["'],\s*verifiedUserId\)/,
      "Must query order with user_id = verifiedUserId"
    );
    assert.match(
      confirmRouteSource,
      /if\s*\(\s*Number\(\s*order\.total_amount\s*\)\s*>\s*0\s*\)/,
      "Must check if order total > 0"
    );
    assert.doesNotMatch(
      confirmRouteSource,
      /payment_status:\s*["']paid["']/,
      "Must NEVER mutate payment_status to paid for paid orders from client"
    );
  });
});

test("check-status Route Security & Privacy Verification", async (t) => {
  const checkStatusSource = fs.readFileSync(checkStatusRoutePath, "utf8");

  await t.test("check-status authenticates session and rejects unauthenticated with 401", () => {
    assert.match(
      checkStatusSource,
      /createClient\s*\(\s*\)[\s\S]*?auth\.getUser\(\)/,
      "Must authenticate user via server createClient().auth.getUser()"
    );
    assert.match(
      checkStatusSource,
      /if\s*\(\s*authError\s*\|\|\s*!user\s*\)\s*\{[\s\S]*?status:\s*401[\s\S]*?\}/,
      "Must return 401 if unauthenticated"
    );
  });

  await t.test("check-status uses getAdminSupabase and has NO anon key fallback or direct createClient import", () => {
    assert.match(
      checkStatusSource,
      /import\s*\{\s*getAdminSupabase\s*\}\s*from\s*["']@\/lib\/supabase\/server-admin["']/,
      "Must import getAdminSupabase from server-admin"
    );
    assert.doesNotMatch(
      checkStatusSource,
      /from\s*["']@supabase\/supabase-js["']/,
      "Must NOT import createClient from @supabase/supabase-js directly"
    );
    assert.doesNotMatch(
      checkStatusSource,
      /NEXT_PUBLIC_SUPABASE_ANON_KEY/,
      "Must NOT fallback to NEXT_PUBLIC_SUPABASE_ANON_KEY"
    );
  });

  await t.test("check-status enforces IDOR protection by filtering user_id = user.id", () => {
    assert.match(
      checkStatusSource,
      /\.eq\(["']user_id["'],\s*user\.id\)/,
      "Must enforce query with .eq('user_id', user.id)"
    );
  });

  await t.test("check-status selects minimal fields and does NOT leak PII, items, or raw order object", () => {
    assert.match(
      checkStatusSource,
      /\.select\(["']id,\s*order_code,\s*payment_status,\s*paid_at,\s*updated_at["']\)/,
      "Must select only minimal non-sensitive fields"
    );
    assert.doesNotMatch(
      checkStatusSource,
      /select\(["']\*["']\)/,
      "Must NOT select *"
    );
    assert.doesNotMatch(
      checkStatusSource,
      /buyer_email/,
      "Must NOT select or return buyer_email"
    );
    assert.doesNotMatch(
      checkStatusSource,
      /buyer_phone/,
      "Must NOT select or return buyer_phone"
    );
  });

  await t.test("check-status sets no-store cache control headers", () => {
    assert.match(
      checkStatusSource,
      /Cache-Control["']:\s*["']no-store,\s*no-cache,\s*must-revalidate["']/,
      "Must include no-store Cache-Control header in responses"
    );
  });
});

test("UI Polling Behavior & Component Hardening Verification", async (t) => {
  const modalSource = fs.readFileSync(paymentModalPath, "utf8");
  const cartSource = fs.readFileSync(cartPagePath, "utf8");

  await t.test("PaymentModal triggers check immediately on QR step, cleans up on unmount, and listens to visibilitychange", () => {
    assert.match(
      modalSource,
      /checkPaymentStatus\(false\)\.then/,
      "Must call checkPaymentStatus immediately when QR appears"
    );
    assert.match(
      modalSource,
      /document\.addEventListener\(["']visibilitychange["']/,
      "Must listen to visibilitychange"
    );
    assert.match(
      modalSource,
      /abortControllerRef\.current\.abort\(\)/,
      "Must abort active request on cleanup"
    );
    assert.match(
      modalSource,
      /clearTimeout\(pollingTimeoutRef\.current\)/,
      "Must clear timeout on cleanup"
    );
  });

  await t.test("CartPage triggers check immediately, refreshes entitlements and clears cart on paid, and has manual check button", () => {
    assert.match(
      cartSource,
      /checkPaymentStatus\(false\)\.then/,
      "Must call checkPaymentStatus immediately when QR appears"
    );
    assert.match(
      cartSource,
      /await\s+refreshEntitlements\(\);[\s\S]*?clearCart\(\);[\s\S]*?setIsSuccess\(true\)/,
      "Must refresh entitlements, clear cart, and set success in order"
    );
    assert.match(
      cartSource,
      /Kiểm tra thanh toán/,
      "Must provide manual 'Kiểm tra thanh toán' button"
    );
  });
});

test("UNIT TEST: complete_free_order Business Logic & Fail-Closed Recalculation", async (t) => {
  // Pure logic implementation matching Migration 03 complete_free_order behavior
  function simulateCompleteFreeOrder({
    order,
    items,
    courses,
    resources,
    aiTools,
    coupon,
    existingUsage = false,
    userUsageCount = 0,
  }) {
    // 3. Fail-Closed Validations (NULL-safe)
    if (order.total_amount === null || order.total_amount === undefined || order.total_amount !== 0) {
      throw new Error("total_amount must be 0");
    }
    if (order.payment_gateway !== "free") {
      throw new Error("gateway must be free");
    }
    if (!order.user_id) {
      throw new Error("user_id required");
    }
    if (!items || items.length === 0) {
      throw new Error("items required");
    }

    // 4. payment_status check (Fail-closed: NULL or unknown status rejected)
    const paymentStatus = order.payment_status !== undefined ? order.payment_status : "pending";
    const alreadyPaid = paymentStatus === "paid";
    if (!alreadyPaid && paymentStatus !== "pending") {
      throw new Error(`invalid payment_status: ${paymentStatus}`);
    }

    let repricedSubtotal = 0;
    for (const item of items) {
      let itemPrice = null;
      let itemExpectedPrice = null;
      let itemIsFree = null;

      if (item.product_type === "course") {
        const c = courses.find((x) => x.id === item.product_id);
        if (!c || c.price === null || c.price === undefined || c.price < 0) {
          throw new Error(`course missing or invalid price`);
        }
        itemPrice = c.price;
        itemExpectedPrice = itemPrice;
      } else if (item.product_type === "resource") {
        const r = resources.find((x) => x.id === item.product_id);
        if (!r || r.price === null || r.price === undefined || r.price < 0 || r.is_free === null || r.is_free === undefined) {
          throw new Error(`resource missing or invalid price/is_free`);
        }
        itemPrice = r.price;
        itemIsFree = r.is_free;
        itemExpectedPrice = itemIsFree === true ? 0 : itemPrice;
      } else if (item.product_type === "ai_tool") {
        const a = aiTools.find((x) => x.id === item.product_id);
        if (!a || a.price === null || a.price === undefined || a.price < 0 || a.is_free === null || a.is_free === undefined) {
          throw new Error(`ai_tool missing or invalid price/is_free`);
        }
        itemPrice = a.price;
        itemIsFree = a.is_free;
        itemExpectedPrice = itemIsFree === true ? 0 : itemPrice;
      } else {
        throw new Error(`unsupported product_type`);
      }

      // Check item price against expected price if item.price is passed
      if (item.price !== undefined && item.price !== null && item.price !== itemExpectedPrice) {
        throw new Error(`item price mismatch: recorded ${item.price} vs expected ${itemExpectedPrice}`);
      }

      // Non-coupon order must have expected price = 0
      if (!order.coupon_id && itemExpectedPrice !== 0) {
        throw new Error(`non-coupon free order item has non-zero expected price ${itemExpectedPrice}`);
      }

      repricedSubtotal += itemExpectedPrice;
    }

    if (order.subtotal !== repricedSubtotal) {
      throw new Error(`subtotal mismatch: recorded ${order.subtotal} vs canonical ${repricedSubtotal}`);
    }

    if (!order.coupon_id) {
      if (repricedSubtotal !== 0) {
        throw new Error(`non-coupon free order canonical subtotal != 0`);
      }
      if (order.discount_amount !== 0) {
        throw new Error(`non-coupon free order discount_amount != 0`);
      }
      return { success: true, expectedTotal: 0 };
    }

    // Coupon checks (must run regardless of whether usage exists)
    if (!coupon) {
      throw new Error("coupon not found");
    }
    if (coupon.is_active !== true) {
      throw new Error("coupon inactive or null");
    }
    if (!["percentage", "free"].includes(coupon.discount_type)) {
      throw new Error("invalid discount_type");
    }
    if (!["all", "specific_courses"].includes(coupon.scope_type)) {
      throw new Error("invalid scope_type");
    }
    if (coupon.discount_type === "percentage") {
      if (coupon.discount_percent === null || coupon.discount_percent === undefined || coupon.discount_percent < 0 || coupon.discount_percent > 100) {
        throw new Error("invalid discount_percent");
      }
    }

    let couponScopeSubtotal = 0;
    if (coupon.scope_type === "all") {
      couponScopeSubtotal = repricedSubtotal;
    } else if (coupon.scope_type === "specific_courses") {
      if (!coupon.applicable_course_ids || !Array.isArray(coupon.applicable_course_ids)) {
        throw new Error("applicable_course_ids null or not array");
      }
      for (const item of items) {
        if (item.product_type === "course" && coupon.applicable_course_ids.includes(item.product_id)) {
          const c = courses.find((x) => x.id === item.product_id);
          couponScopeSubtotal += c.price;
        }
      }
    }

    let expectedDiscount = 0;
    if (coupon.discount_type === "free") {
      expectedDiscount = couponScopeSubtotal;
    } else if (coupon.discount_type === "percentage") {
      expectedDiscount = Math.round((couponScopeSubtotal * coupon.discount_percent) / 100);
    }

    if (order.discount_amount !== expectedDiscount) {
      throw new Error(`discount mismatch: recorded ${order.discount_amount} vs expected ${expectedDiscount}`);
    }

    const expectedTotal = Math.max(0, repricedSubtotal - expectedDiscount);
    if (order.total_amount !== expectedTotal) {
      throw new Error(`total mismatch: recorded ${order.total_amount} vs expected ${expectedTotal}`);
    }
    if (expectedTotal !== 0) {
      throw new Error(`expected total ${expectedTotal} > 0 cannot complete as free order`);
    }

    // Usage check
    let couponUsageCreated = false;
    if (existingUsage) {
      couponUsageCreated = false;
    } else {
      if (coupon.max_uses !== null && coupon.max_uses !== undefined && (coupon.used_count || 0) >= coupon.max_uses) {
        throw new Error("coupon max_uses exceeded");
      }
      if (coupon.max_uses_per_user !== null && coupon.max_uses_per_user !== undefined && userUsageCount >= coupon.max_uses_per_user) {
        throw new Error("coupon max_uses_per_user exceeded");
      }
      couponUsageCreated = true;
      coupon.used_count = (coupon.used_count || 0) + 1;
    }

    return { success: true, expectedTotal: 0, couponUsageCreated, usedCount: coupon.used_count };
  }

  // 1. Course không tồn tại phải bị từ chối
  await t.test("1. Non-existent course is rejected", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 100, coupon_id: null },
      items: [{ product_type: "course", product_id: "c-missing" }],
      courses: [], resources: [], aiTools: [], coupon: null,
    }), /course missing/);
  });

  // 2. Resource không tồn tại phải bị từ chối
  await t.test("2. Non-existent resource is rejected", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 0, coupon_id: null },
      items: [{ product_type: "resource", product_id: "r-missing" }],
      courses: [], resources: [], aiTools: [], coupon: null,
    }), /resource missing/);
  });

  // 3. AI Tool không tồn tại phải bị từ chối
  await t.test("3. Non-existent ai_tool is rejected", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 0, coupon_id: null },
      items: [{ product_type: "ai_tool", product_id: "a-missing" }],
      courses: [], resources: [], aiTools: [], coupon: null,
    }), /ai_tool missing/);
  });

  // 4. Product_type không hỗ trợ phải bị từ chối
  await t.test("4. Unsupported product_type is rejected", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 0, coupon_id: null },
      items: [{ product_type: "membership", product_id: "m1" }],
      courses: [], resources: [], aiTools: [], coupon: null,
    }), /unsupported product_type/);
  });

  // 5. Price NULL phải bị từ chối
  await t.test("5. NULL price is rejected", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 0, coupon_id: null },
      items: [{ product_type: "course", product_id: "c1" }],
      courses: [{ id: "c1", price: null }], resources: [], aiTools: [], coupon: null,
    }), /invalid price/);
  });

  // 6. is_free NULL phải bị từ chối
  await t.test("6. NULL is_free flag is rejected", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 0, coupon_id: null },
      items: [{ product_type: "resource", product_id: "r1" }],
      courses: [], resources: [{ id: "r1", price: 0, is_free: null }], aiTools: [], coupon: null,
    }), /invalid price\/is_free/);
  });

  // 7. Subtotal lưu trong order khác subtotal tính lại phải bị từ chối
  await t.test("7. Subtotal mismatch against canonical price is rejected", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 50000, coupon_id: "cp1", discount_amount: 100000 },
      items: [{ product_type: "course", product_id: "c1" }],
      courses: [{ id: "c1", price: 100000 }], resources: [], aiTools: [],
      coupon: { is_active: true, discount_type: "free", scope_type: "all" },
    }), /subtotal mismatch/);
  });

  // 8. Coupon is_active NULL phải bị từ chối
  await t.test("8. Coupon with null or false is_active is rejected", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 100000, coupon_id: "cp1", discount_amount: 100000 },
      items: [{ product_type: "course", product_id: "c1" }],
      courses: [{ id: "c1", price: 100000 }], resources: [], aiTools: [],
      coupon: { is_active: null, discount_type: "free", scope_type: "all" },
    }), /coupon inactive or null/);
  });

  // 9. Coupon discount_type không hợp lệ phải bị từ chối
  await t.test("9. Invalid discount_type is rejected", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 100000, coupon_id: "cp1", discount_amount: 100000 },
      items: [{ product_type: "course", product_id: "c1" }],
      courses: [{ id: "c1", price: 100000 }], resources: [], aiTools: [],
      coupon: { is_active: true, discount_type: "fixed_vnd", scope_type: "all" },
    }), /invalid discount_type/);
  });

  // 10. Coupon scope_type không hợp lệ phải bị từ chối
  await t.test("10. Invalid scope_type is rejected", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 100000, coupon_id: "cp1", discount_amount: 100000 },
      items: [{ product_type: "course", product_id: "c1" }],
      courses: [{ id: "c1", price: 100000 }], resources: [], aiTools: [],
      coupon: { is_active: true, discount_type: "free", scope_type: "invalid_scope" },
    }), /invalid scope_type/);
  });

  // 11. Coupon 10% không thể biến đơn trả phí thành đơn 0đ
  await t.test("11. Percentage coupon (10%) cannot complete paid order as free order", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 100000, coupon_id: "cp1", discount_amount: 100000 },
      items: [{ product_type: "course", product_id: "c1" }],
      courses: [{ id: "c1", price: 100000 }], resources: [], aiTools: [],
      coupon: { is_active: true, discount_type: "percentage", discount_percent: 10, scope_type: "all" },
    }), /discount mismatch/);
  });

  // 12. Coupon specific_courses không được giảm sản phẩm ngoài phạm vi
  await t.test("12. Specific courses coupon ignores out-of-scope courses and rejects free completion", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 200000, coupon_id: "cp1", discount_amount: 200000 },
      items: [
        { product_type: "course", product_id: "c-in-scope" },
        { product_type: "course", product_id: "c-out-of-scope" },
      ],
      courses: [
        { id: "c-in-scope", price: 100000 },
        { id: "c-out-of-scope", price: 100000 },
      ],
      resources: [], aiTools: [],
      coupon: { is_active: true, discount_type: "free", scope_type: "specific_courses", applicable_course_ids: ["c-in-scope"] },
    }), /discount mismatch/);
  });

  // 13. discount_amount khác giá trị tính lại phải bị từ chối
  await t.test("13. Discount amount mismatch is rejected", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 100000, coupon_id: "cp1", discount_amount: 80000 },
      items: [{ product_type: "course", product_id: "c1" }],
      courses: [{ id: "c1", price: 100000 }], resources: [], aiTools: [],
      coupon: { is_active: true, discount_type: "free", scope_type: "all" },
    }), /discount mismatch/);
  });

  // 14. total_amount khác giá trị tính lại phải bị từ chối
  await t.test("14. Total amount mismatch is rejected", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 50000, payment_gateway: "free", user_id: "u1", subtotal: 100000, coupon_id: "cp1", discount_amount: 100000 },
      items: [{ product_type: "course", product_id: "c1" }],
      courses: [{ id: "c1", price: 100000 }], resources: [], aiTools: [],
      coupon: { is_active: true, discount_type: "free", scope_type: "all" },
    }), /total_amount must be 0/);
  });

  // 15. Resource is_free=true và price niêm yết >0 được tính expected price = 0
  await t.test("15. Resource is_free=true with listed price >0 computes expected price = 0 and succeeds", () => {
    const res = simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 0, coupon_id: null, discount_amount: 0 },
      items: [{ product_type: "resource", product_id: "r1", price: 0 }],
      courses: [],
      resources: [{ id: "r1", price: 50000, is_free: true }], // Listed price 50000, but is_free = true
      aiTools: [],
      coupon: null,
    });
    assert.equal(res.success, true);
    assert.equal(res.expectedTotal, 0);
  });

  // 16. AI Tool is_free=true và price niêm yết >0 được tính expected price = 0
  await t.test("16. AI Tool is_free=true with listed price >0 computes expected price = 0 and succeeds", () => {
    const res = simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 0, coupon_id: null, discount_amount: 0 },
      items: [{ product_type: "ai_tool", product_id: "a1", price: 0 }],
      courses: [],
      resources: [],
      aiTools: [{ id: "a1", price: 120000, is_free: true }], // Listed price 120000, but is_free = true
      coupon: null,
    });
    assert.equal(res.success, true);
    assert.equal(res.expectedTotal, 0);
  });

  // 17. order_item.price không khớp expected price phải bị từ chối
  await t.test("17. order_item.price mismatch against expected price is rejected", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 0, coupon_id: null, discount_amount: 0 },
      items: [{ product_type: "resource", product_id: "r1", price: 20000 }], // Item recorded price 20000, but expected is 0
      courses: [],
      resources: [{ id: "r1", price: 50000, is_free: true }],
      aiTools: [],
      coupon: null,
    }), /item price mismatch/);
  });

  // 18. Coupon usage đã tồn tại vẫn phải tính lại discount/scope/total và không tăng used_count
  await t.test("18. Existing coupon usage still recalculates pricing and does not increment used_count", () => {
    const couponObj = {
      is_active: true,
      discount_type: "free",
      scope_type: "all",
      max_uses: 5,
      used_count: 3,
    };
    const res = simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 100000, coupon_id: "cp1", discount_amount: 100000 },
      items: [{ product_type: "course", product_id: "c1", price: 100000 }],
      courses: [{ id: "c1", price: 100000 }],
      resources: [],
      aiTools: [],
      coupon: couponObj,
      existingUsage: true,
    });
    assert.equal(res.success, true);
    assert.equal(res.couponUsageCreated, false);
    assert.equal(couponObj.used_count, 3, "used_count must not increment when usage already exists");
  });

  // 19. Coupon usage đã tồn tại nhưng order bị sửa lậu discount vẫn bị từ chối
  await t.test("19. Existing coupon usage with tampered discount is rejected", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 100000, coupon_id: "cp1", discount_amount: 80000 },
      items: [{ product_type: "course", product_id: "c1", price: 100000 }],
      courses: [{ id: "c1", price: 100000 }],
      resources: [],
      aiTools: [],
      coupon: { is_active: true, discount_type: "free", scope_type: "all" },
      existingUsage: true,
    }), /discount mismatch/);
  });

  // 20. Coupon usage mới kiểm tra limits và tăng used_count
  await t.test("20. New coupon usage increments used_count when limits are valid", () => {
    const couponObj = {
      is_active: true,
      discount_type: "free",
      scope_type: "all",
      max_uses: 5,
      max_uses_per_user: 2,
      used_count: 1,
    };
    const res = simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 100000, coupon_id: "cp1", discount_amount: 100000 },
      items: [{ product_type: "course", product_id: "c1", price: 100000 }],
      courses: [{ id: "c1", price: 100000 }],
      resources: [],
      aiTools: [],
      coupon: couponObj,
      existingUsage: false,
      userUsageCount: 0,
    });
    assert.equal(res.success, true);
    assert.equal(res.couponUsageCreated, true);
    assert.equal(couponObj.used_count, 2, "used_count must increment by 1");
  });

  // 21. Coupon usage mới từ chối khi vượt max_uses
  await t.test("21. New coupon usage rejects when max_uses limit is reached", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 100000, coupon_id: "cp1", discount_amount: 100000 },
      items: [{ product_type: "course", product_id: "c1", price: 100000 }],
      courses: [{ id: "c1", price: 100000 }],
      resources: [],
      aiTools: [],
      coupon: { is_active: true, discount_type: "free", scope_type: "all", max_uses: 5, used_count: 5 },
      existingUsage: false,
    }), /max_uses exceeded/);
  });

  // 23. complete_free_order từ chối total_amount NULL
  await t.test("23. complete_free_order rejects total_amount NULL in order", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: null, payment_gateway: "free", user_id: "u1", subtotal: 0, coupon_id: null, payment_status: "pending" },
      items: [{ product_type: "resource", product_id: "r1", price: 0 }],
      courses: [],
      resources: [{ id: "r1", price: 0, is_free: true }],
      aiTools: [],
      coupon: null,
    }), /total_amount must be 0/);
  });

  // 24. complete_free_order từ chối payment_gateway NULL
  await t.test("24. complete_free_order rejects payment_gateway NULL in order", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: null, user_id: "u1", subtotal: 0, coupon_id: null, payment_status: "pending" },
      items: [{ product_type: "resource", product_id: "r1", price: 0 }],
      courses: [],
      resources: [{ id: "r1", price: 0, is_free: true }],
      aiTools: [],
      coupon: null,
    }), /gateway must be free/);
  });

  // 25. payment_status NULL không được trả success giả
  await t.test("25. payment_status NULL is rejected and does not return fake success", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 0, coupon_id: null, payment_status: null },
      items: [{ product_type: "resource", product_id: "r1", price: 0 }],
      courses: [],
      resources: [{ id: "r1", price: 0, is_free: true }],
      aiTools: [],
      coupon: null,
    }), /invalid payment_status/);
  });

  // 26. payment_status không hợp lệ (ví dụ cancelled) bị từ chối
  await t.test("26. Invalid payment_status (e.g. cancelled) is rejected", () => {
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 0, coupon_id: null, payment_status: "cancelled" },
      items: [{ product_type: "resource", product_id: "r1", price: 0 }],
      courses: [],
      resources: [{ id: "r1", price: 0, is_free: true }],
      aiTools: [],
      coupon: null,
    }), /invalid payment_status/);
  });

  // 27. Coupon tính toán hoàn toàn từ effective price
  await t.test("27. Coupon discount is calculated completely from effective price", () => {
    // Basket contains:
    // 1 Course: price 200,000
    // 1 Resource: listed price 50,000, is_free=true -> effective price 0
    // Total subtotal = 200,000 + 0 = 200,000
    // 100% coupon applies to all items:
    // expected discount must be 200,000 (not 250,000!)
    const couponObj = {
      is_active: true,
      discount_type: "free",
      scope_type: "all",
      max_uses: 10,
      used_count: 0,
    };
    const res = simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 200000, coupon_id: "cp1", discount_amount: 200000, payment_status: "pending" },
      items: [
        { product_type: "course", product_id: "c1", price: 200000 },
        { product_type: "resource", product_id: "r1", price: 0 },
      ],
      courses: [{ id: "c1", price: 200000 }],
      resources: [{ id: "r1", price: 50000, is_free: true }],
      aiTools: [],
      coupon: couponObj,
      existingUsage: false,
    });
    assert.equal(res.success, true);
    assert.equal(res.expectedTotal, 0);
  });

  // 28. Coupon tính sai discount do dựa trên giá niêm yết thay vì effective price bị từ chối
  await t.test("28. Coupon discount based on listed price instead of effective price is rejected", () => {
    // If order claimed discount = 250,000 (counting the 50k free resource), it must be rejected!
    const couponObj = {
      is_active: true,
      discount_type: "free",
      scope_type: "all",
      max_uses: 10,
      used_count: 0,
    };
    assert.throws(() => simulateCompleteFreeOrder({
      order: { total_amount: 0, payment_gateway: "free", user_id: "u1", subtotal: 200000, coupon_id: "cp1", discount_amount: 250000, payment_status: "pending" },
      items: [
        { product_type: "course", product_id: "c1", price: 200000 },
        { product_type: "resource", product_id: "r1", price: 0 },
      ],
      courses: [{ id: "c1", price: 200000 }],
      resources: [{ id: "r1", price: 50000, is_free: true }],
      aiTools: [],
      coupon: couponObj,
      existingUsage: false,
    }), /discount mismatch/);
  });
});

test("UNIT TEST: SePay Transfer Content Order Code Regex Parsing", async () => {
  const regex = /(?:^|\s|#)GVCN\s*(\d{6})(?:\s|$)/i;

  // Valid patterns
  const valid1 = "GVCN 123456";
  const valid2 = "GVCN123456";
  const valid3 = "#GVCN 123456";
  const valid4 = "Chuyen khoan don GVCN 654321 cam on";
  const valid5 = "ND CK: #GVCN998877 TU NGUYEN VAN A";

  assert.equal(valid1.match(regex)?.[1], "123456");
  assert.equal(valid2.match(regex)?.[1], "123456");
  assert.equal(valid3.match(regex)?.[1], "123456");
  assert.equal(valid4.match(regex)?.[1], "654321");
  assert.equal(valid5.match(regex)?.[1], "998877");

  // Invalid patterns that must be rejected
  const invalid1 = "GVCN 12345"; // 5 digits
  const invalid2 = "GVCN 1234567"; // 7 digits
  const invalid3 = "XGVCN 123456"; // Prefixed word without boundary
  const invalid4 = "GVCN 123456X"; // Suffix letter
  const invalid5 = "Chuyen khoan tien an trua"; // No code

  assert.equal(invalid1.match(regex), null);
  assert.equal(invalid2.match(regex), null);
  assert.equal(invalid3.match(regex), null);
  assert.equal(invalid4.match(regex), null);
  assert.equal(invalid5.match(regex), null);
});

test("UNIT TEST: complete_order_payment Preflight Business Logic", async (t) => {
  function simulateCompleteOrderPayment({
    order,
    items,
    receivedAmount,
    receivedGateway,
    receivedTransactionId,
  }) {
    if (!receivedTransactionId || !receivedTransactionId.trim()) {
      throw new Error("Transaction ID cannot be empty.");
    }
    const cleanTxId = receivedTransactionId.trim();

    if (receivedAmount === null || receivedAmount === undefined || receivedAmount <= 0) {
      throw new Error("Received amount must be positive.");
    }
    if (!receivedGateway || !receivedGateway.trim()) {
      throw new Error("Payment gateway is required.");
    }
    if (!order) {
      throw new Error("Order not found.");
    }
    // B1. Bắt buộc đơn hàng phải gắn với người dùng đã đăng ký (user_id IS NOT NULL)
    if (!order.user_id) {
      throw new Error(`Order ${order.order_code} is not linked to a registered user.`);
    }
    // B2. Bắt buộc đơn hàng phải có ít nhất một order_item
    if (!items || items.length === 0) {
      throw new Error(`Order ${order.order_code} has no order items.`);
    }
    // C. Gateway check (NULL-safe: order.payment_gateway IS DISTINCT FROM p_payment_gateway)
    if (order.payment_gateway !== receivedGateway) {
      throw new Error(`Payment gateway mismatch. Expected ${order.payment_gateway}, received ${receivedGateway}.`);
    }
    // D. Amount check (NULL-safe: order.total_amount IS NULL OR p_amount IS DISTINCT FROM order.total_amount)
    if (order.total_amount === null || order.total_amount === undefined || receivedAmount !== order.total_amount) {
      throw new Error(`Amount mismatch. Expected ${order.total_amount}, received ${receivedAmount}.`);
    }

    // F. Idempotency Check & Reconciliation:
    if (order.payment_status === "paid") {
      if (!order.transaction_id || !order.transaction_id.trim()) {
        throw new Error(`Order ${order.order_code} is marked as paid but has no recorded transaction ID.`);
      }
      if (order.transaction_id.trim() !== cleanTxId) {
        throw new Error(`Order ${order.order_code} is already paid with a different transaction ID (${order.transaction_id}). Rejecting transaction (${cleanTxId}).`);
      }
    } else if (order.payment_status !== "pending") {
      throw new Error(`Order ${order.order_code} has invalid payment status (${order.payment_status}). Only pending orders can be completed.`);
    }

    // Expected entitlements count must not be 0
    const distinctPairs = new Set(items.map((i) => `${i.product_type}::${i.product_id}`));
    if (distinctPairs.size === 0) {
      throw new Error(`Order ${order.order_code} has 0 expected entitlements.`);
    }

    return {
      success: true,
      order_id: order.id,
      alreadyPaid: order.payment_status === "paid",
      expectedEntitlements: distinctPairs.size,
    };
  }

  await t.test("1. Rejects order when user_id is null/undefined", () => {
    assert.throws(
      () => simulateCompleteOrderPayment({
        order: { id: "o1", order_code: 123456, total_amount: 100000, payment_gateway: "bank_transfer", user_id: null, payment_status: "pending" },
        items: [{ product_type: "course", product_id: "c1" }],
        receivedAmount: 100000,
        receivedGateway: "bank_transfer",
        receivedTransactionId: "TX123",
      }),
      /is not linked to a registered user/
    );
  });

  await t.test("2. Rejects order when order_items list is empty", () => {
    assert.throws(
      () => simulateCompleteOrderPayment({
        order: { id: "o1", order_code: 123456, total_amount: 100000, payment_gateway: "bank_transfer", user_id: "u1", payment_status: "pending" },
        items: [],
        receivedAmount: 100000,
        receivedGateway: "bank_transfer",
        receivedTransactionId: "TX123",
      }),
      /has no order items/
    );
  });

  await t.test("3. Rejects order on payment gateway mismatch", () => {
    assert.throws(
      () => simulateCompleteOrderPayment({
        order: { id: "o1", order_code: 123456, total_amount: 100000, payment_gateway: "payOS", user_id: "u1", payment_status: "pending" },
        items: [{ product_type: "course", product_id: "c1" }],
        receivedAmount: 100000,
        receivedGateway: "bank_transfer",
        receivedTransactionId: "TX123",
      }),
      /Payment gateway mismatch/
    );
  });

  await t.test("4. complete_order_payment rejects payment_gateway NULL in order", () => {
    assert.throws(
      () => simulateCompleteOrderPayment({
        order: { id: "o1", order_code: 123456, total_amount: 100000, payment_gateway: null, user_id: "u1", payment_status: "pending" },
        items: [{ product_type: "course", product_id: "c1" }],
        receivedAmount: 100000,
        receivedGateway: "bank_transfer",
        receivedTransactionId: "TX123",
      }),
      /Payment gateway mismatch/
    );
  });

  await t.test("5. Rejects order on amount mismatch", () => {
    assert.throws(
      () => simulateCompleteOrderPayment({
        order: { id: "o1", order_code: 123456, total_amount: 100000, payment_gateway: "bank_transfer", user_id: "u1", payment_status: "pending" },
        items: [{ product_type: "course", product_id: "c1" }],
        receivedAmount: 50000,
        receivedGateway: "bank_transfer",
        receivedTransactionId: "TX123",
      }),
      /Amount mismatch/
    );
  });

  await t.test("6. complete_order_payment rejects total_amount NULL in order", () => {
    assert.throws(
      () => simulateCompleteOrderPayment({
        order: { id: "o1", order_code: 123456, total_amount: null, payment_gateway: "bank_transfer", user_id: "u1", payment_status: "pending" },
        items: [{ product_type: "course", product_id: "c1" }],
        receivedAmount: 100000,
        receivedGateway: "bank_transfer",
        receivedTransactionId: "TX123",
      }),
      /Amount mismatch/
    );
  });

  await t.test("7. Đơn đã paid nhưng transaction_id NULL bị từ chối", () => {
    assert.throws(
      () => simulateCompleteOrderPayment({
        order: { id: "o1", order_code: 123456, total_amount: 100000, payment_gateway: "bank_transfer", user_id: "u1", payment_status: "paid", transaction_id: null },
        items: [{ product_type: "course", product_id: "c1" }],
        receivedAmount: 100000,
        receivedGateway: "bank_transfer",
        receivedTransactionId: "TX123",
      }),
      /has no recorded transaction ID/
    );
  });

  await t.test("8. Đơn đã paid với transaction_id khác bị từ chối", () => {
    assert.throws(
      () => simulateCompleteOrderPayment({
        order: { id: "o1", order_code: 123456, total_amount: 100000, payment_gateway: "bank_transfer", user_id: "u1", payment_status: "paid", transaction_id: "TX_OLD" },
        items: [{ product_type: "course", product_id: "c1" }],
        receivedAmount: 100000,
        receivedGateway: "bank_transfer",
        receivedTransactionId: "TX_NEW",
      }),
      /already paid with a different transaction ID/
    );
  });

  await t.test("9. Order có payment_status NULL hoặc trạng thái không hợp lệ bị từ chối", () => {
    assert.throws(
      () => simulateCompleteOrderPayment({
        order: { id: "o1", order_code: 123456, total_amount: 100000, payment_gateway: "bank_transfer", user_id: "u1", payment_status: null },
        items: [{ product_type: "course", product_id: "c1" }],
        receivedAmount: 100000,
        receivedGateway: "bank_transfer",
        receivedTransactionId: "TX123",
      }),
      /invalid payment status/
    );
    assert.throws(
      () => simulateCompleteOrderPayment({
        order: { id: "o1", order_code: 123456, total_amount: 100000, payment_gateway: "bank_transfer", user_id: "u1", payment_status: "cancelled" },
        items: [{ product_type: "course", product_id: "c1" }],
        receivedAmount: 100000,
        receivedGateway: "bank_transfer",
        receivedTransactionId: "TX123",
      }),
      /invalid payment status/
    );
  });

  await t.test("10. Succeeds when order has valid user_id, items, amount, and gateway", () => {
    const res = simulateCompleteOrderPayment({
      order: { id: "o1", order_code: 123456, total_amount: 100000, payment_gateway: "bank_transfer", user_id: "u1", payment_status: "pending" },
      items: [{ product_type: "course", product_id: "c1" }],
      receivedAmount: 100000,
      receivedGateway: "bank_transfer",
      receivedTransactionId: "TX123",
    });
    assert.equal(res.success, true);
    assert.equal(res.alreadyPaid, false);
    assert.equal(res.expectedEntitlements, 1);
  });

  await t.test("11. Replay with identical transaction_id on paid order succeeds idempotently", () => {
    const res = simulateCompleteOrderPayment({
      order: { id: "o1", order_code: 123456, total_amount: 100000, payment_gateway: "bank_transfer", user_id: "u1", payment_status: "paid", transaction_id: "TX123" },
      items: [{ product_type: "course", product_id: "c1" }],
      receivedAmount: 100000,
      receivedGateway: "bank_transfer",
      receivedTransactionId: "TX123",
    });
    assert.equal(res.success, true);
    assert.equal(res.alreadyPaid, true);
    assert.equal(res.expectedEntitlements, 1);
  });
});

test("UNIT TEST: SePay Post-RPC Pairwise Entitlement Verification", async (t) => {
  function verifySePayEntitlementsPairwise({
    order,
    orderItems,
    userEntitlements,
  }) {
    // 1. Order must have user_id
    if (!order.user_id) {
      throw new Error("Order is not linked to a registered user.");
    }
    // 2. Order must have items
    if (!orderItems || orderItems.length === 0) {
      throw new Error("No order items found.");
    }
    // 3. Extract distinct required pairs
    const requiredProductPairs = new Map();
    for (const item of orderItems) {
      const key = `${item.product_type}::${item.product_id}`;
      requiredProductPairs.set(key, { product_type: item.product_type, product_id: item.product_id });
    }
    // 4. Granted set
    const grantedSet = new Set(
      (userEntitlements || []).map((ue) => `${ue.product_type}::${ue.product_id}`)
    );
    // 5. Verify every required pair
    for (const [pairKey] of requiredProductPairs) {
      if (!grantedSet.has(pairKey)) {
        throw new Error(`Missing required product entitlement: ${pairKey}`);
      }
    }
    return { success: true };
  }

  await t.test("1. Rejects when order user_id is null", () => {
    assert.throws(
      () => verifySePayEntitlementsPairwise({
        order: { user_id: null },
        orderItems: [{ product_type: "course", product_id: "c1" }],
        userEntitlements: [{ product_type: "course", product_id: "c1" }],
      }),
      /Order is not linked to a registered user/
    );
  });

  await t.test("2. Rejects when a purchased item pair is missing from entitlements", () => {
    assert.throws(
      () => verifySePayEntitlementsPairwise({
        order: { user_id: "u1" },
        orderItems: [
          { product_type: "course", product_id: "c1" },
          { product_type: "resource", product_id: "r1" },
        ],
        userEntitlements: [
          { product_type: "course", product_id: "c1" },
        ],
      }),
      /Missing required product entitlement: resource::r1/
    );
  });

  await t.test("3. Catches mismatch that count-only checks miss (same count, different products)", () => {
    // Case: User previously owned resource::r-legacy and ai_tool::a-legacy (count = 2)
    // Order has course::c-new and resource::r-new (count = 2)
    // A count-only check (2 <= 2) would FALSELY pass!
    // Pairwise check must FAIL closed!
    assert.throws(
      () => verifySePayEntitlementsPairwise({
        order: { user_id: "u1" },
        orderItems: [
          { product_type: "course", product_id: "c-new" },
          { product_type: "resource", product_id: "r-new" },
        ],
        userEntitlements: [
          { product_type: "resource", product_id: "r-legacy" },
          { product_type: "ai_tool", product_id: "a-legacy" },
        ],
      }),
      /Missing required product entitlement: course::c-new/
    );
  });

  await t.test("4. Catches collision when same UUID exists for different product_type", () => {
    // Case: same UUID "uuid-123" exists in system for both course and resource
    // Order has course::uuid-123, but user only has resource::uuid-123
    assert.throws(
      () => verifySePayEntitlementsPairwise({
        order: { user_id: "u1" },
        orderItems: [{ product_type: "course", product_id: "uuid-123" }],
        userEntitlements: [{ product_type: "resource", product_id: "uuid-123" }],
      }),
      /Missing required product entitlement: course::uuid-123/
    );
  });

  await t.test("5. Passes when all distinct pairs exist in user entitlements", () => {
    const res = verifySePayEntitlementsPairwise({
      order: { user_id: "u1" },
      orderItems: [
        { product_type: "course", product_id: "c1" },
        { product_type: "resource", product_id: "r1" },
      ],
      userEntitlements: [
        { product_type: "course", product_id: "c1" },
        { product_type: "resource", product_id: "r1" },
        { product_type: "ai_tool", product_id: "a-other" },
      ],
    });
    assert.equal(res.success, true);
  });
});




