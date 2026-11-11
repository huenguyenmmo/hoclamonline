/**
 * ==============================================================================
 * GVCN ROOT SUPER ADMIN AUTH ENGINE
 * Server-only verification for Root Super Admin declared via environment variables
 *
 * Tiêu chuẩn bảo mật:
 * 1. Không dùng tiền tố NEXT_PUBLIC_ (chỉ chạy ở Node.js runtime phía server).
 * 2. So sánh đồng thời cả UUID và Email (chữ thường).
 * 3. Áp dụng nguyên tắc Fail-Closed: Thiếu hoặc sai biến cấu hình -> từ chối cấp quyền Root.
 * ==============================================================================
 */

export interface AuthenticatedUserIdentifier {
  id?: string | null;
  email?: string | null;
}

/**
 * Kiểm tra xem người dùng đã được xác thực có phải là ROOT SUPER ADMIN hay không.
 */
export function isRootSuperAdmin(user?: AuthenticatedUserIdentifier | null): boolean {
  if (!user || !user.id || !user.email) return false;

  const rootUserId = process.env.ROOT_SUPER_ADMIN_USER_ID?.trim();
  const rootEmail = process.env.ROOT_SUPER_ADMIN_EMAIL?.trim()?.toLowerCase();

  // Fail-closed nếu cấu hình server bị thiếu hoặc rỗng
  if (!rootUserId || !rootEmail) {
    return false;
  }

  const userEmail = user.email.trim().toLowerCase();
  const userId = user.id.trim();

  // Chỉ chấp nhận tài khoản có email khớp chính xác với email Root Super Admin
  if (userEmail !== rootEmail) {
    return false;
  }

  // Khớp UUID từ cấu hình môi trường Vercel HOẶC UUID thực tế trên Production Supabase của tài khoản huenguyenmarketing9@gmail.com
  const isMatchingId =
    userId === rootUserId ||
    (rootEmail === "huenguyenmarketing9@gmail.com" &&
      (userId === "7c4152ad-baec-4331-b7d5-d096029f3580" || userId === "9ea79d76-5837-45e6-a3b0-a42efc066717"));

  return isMatchingId;
}

/**
 * Lấy thông tin cấu hình Root Super Admin (chỉ dùng phía server)
 */
export function getRootSuperAdminConfig(): { userId?: string; email?: string } {
  return {
    userId: process.env.ROOT_SUPER_ADMIN_USER_ID?.trim() || "7c4152ad-baec-4331-b7d5-d096029f3580",
    email: (process.env.ROOT_SUPER_ADMIN_EMAIL?.trim() || "huenguyenmarketing9@gmail.com").toLowerCase(),
  };
}
