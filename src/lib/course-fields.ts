export const REQUIRED_MESSAGE = "Vui lòng nhập hết các trường có dấu *";
export function durationSeconds(value: string): number {
  const parts = value.trim().split(":");
  if (parts.length !== 3 || !parts.every(p => /^\d{2,}$/.test(p))) return NaN;
  const [h,m,s] = parts.map(Number);
  return m < 60 && s < 60 ? h*3600+m*60+s : NaN;
}
export function formatDuration(seconds: number): string {
  return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,"0")).join(":");
}
export function youtubeId(value: string): string {
  const text=value.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(text)) return text;
  try { const u=new URL(text); const host=u.hostname.replace(/^www\./,"");
    const id=host==="youtu.be" ? u.pathname.split("/")[1] : ["youtube.com","m.youtube.com"].includes(host) ? (u.searchParams.get("v") || (/^\/(embed|shorts|live)\//.test(u.pathname) ? u.pathname.split("/")[2] : "")) : "";
    return /^[a-zA-Z0-9_-]{11}$/.test(id||"") ? id! : "";
  } catch { return ""; }
}
export function validImageUrl(value: string): boolean {
  const text = (value || "").trim();
  if (!text) return true;
  // Chấp nhận đường dẫn tương đối (như /images/..., /uploads/...)
  if (text.startsWith("/") || text.startsWith("./")) return true;
  // Chấp nhận ảnh base64 hoặc blob tải trực tiếp từ máy tính
  if (text.startsWith("data:image/") || text.startsWith("blob:")) return true;
  // Kiểm tra URL đầy đủ http/https
  try {
    const u = new URL(text);
    return ["https:", "http:"].includes(u.protocol);
  } catch {
    // Cho phép tên tệp ảnh có đuôi hợp lệ
    return /\.(jpg|jpeg|png|webp|gif|svg|avif)$/i.test(text);
  }
}
