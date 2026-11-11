import "server-only";

const DEFAULT_PRODUCTION_PROJECT_REF = "ljvbmncafcylkhbxsjyx";

/**
 * Guard to prevent test/simulation operations against production environments.
 * Enforces defense-in-depth:
 * 1. NODE_ENV must NOT be "production".
 * 2. Explicit opt-in flag ALLOW_DEV_PAYMENT_SIMULATION must be "true".
 * 3. Supabase URL must be present and valid, and parsed hostname must NOT contain production project reference.
 * 4. DEFAULT_PRODUCTION_PROJECT_REF is always enforced even if PRODUCTION_SUPABASE_PROJECT_REF is empty.
 *
 * Fails closed if any condition fails.
 */
export function assertNonProductionEnvironment(): void {
  // 1. NODE_ENV check
  if (process.env.NODE_ENV === "production") {
    throw new Error("Action prohibited: Simulation is disabled in production environment.");
  }

  // 2. Explicit opt-in variable check
  if (process.env.ALLOW_DEV_PAYMENT_SIMULATION !== "true") {
    throw new Error("Action prohibited: Payment simulation is not enabled. Set ALLOW_DEV_PAYMENT_SIMULATION=true in safe non-production environment.");
  }

  // 3. Supabase URL validation and hostname parsing
  const rawUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  if (!rawUrl) {
    throw new Error("Action prohibited: NEXT_PUBLIC_SUPABASE_URL is missing.");
  }

  let parsedHost: string;
  try {
    const parsed = new URL(rawUrl);
    parsedHost = parsed.hostname.toLowerCase();
  } catch {
    throw new Error("Action prohibited: NEXT_PUBLIC_SUPABASE_URL cannot be parsed as a valid URL.");
  }

  // 4. Denylist checks against default production project ref
  const lowerUrl = rawUrl.toLowerCase();
  if (parsedHost.includes(DEFAULT_PRODUCTION_PROJECT_REF) || lowerUrl.includes(DEFAULT_PRODUCTION_PROJECT_REF)) {
    throw new Error("Action prohibited: Database URL matches default production Supabase project ref.");
  }

  // 5. Denylist checks against configured production project ref if provided
  const configuredProdRef = (process.env.PRODUCTION_SUPABASE_PROJECT_REF || "").trim().toLowerCase();
  if (configuredProdRef) {
    if (parsedHost.includes(configuredProdRef) || lowerUrl.includes(configuredProdRef)) {
      throw new Error("Action prohibited: Database URL matches configured production Supabase project ref.");
    }
  }
}
