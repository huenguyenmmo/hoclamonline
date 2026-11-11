import "server-only";
import { createClient } from "@supabase/supabase-js";
import { Database } from "@/types/database.types";

/**
 * Shared server-only Supabase client with service_role privileges.
 *
 * SECURITY:
 * - Fail-closed: Throws a generic server error if NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing.
 * - NEVER falls back to anon key to prevent bypass of RLS or privilege spoofing.
 * - Prevents execution in browser/client environment via "server-only".
 */
export function getAdminSupabase() {
  if (typeof window !== "undefined") {
    throw new Error("Không thể khởi tạo admin client từ phía trình duyệt.");
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Lỗi cấu hình hệ thống máy chủ.");
  }

  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
