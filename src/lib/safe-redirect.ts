/**
 * Utility to validate and sanitize redirect URLs to prevent Open Redirect vulnerabilities.
 * Only relative paths starting with a single '/' are allowed.
 */
export function sanitizeRedirectUrl(url: string | null | undefined, fallback: string = "/tai-khoan"): string {
  if (!url || typeof url !== "string") return fallback;
  const trimmed = url.trim();

  // Allow relative URLs starting with '/' but not '//' (protocol-relative) or '\\'
  if (trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.startsWith("\\")) {
    return trimmed;
  }

  return fallback;
}
