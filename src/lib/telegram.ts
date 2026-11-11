/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Send Admin Telegram Notification when payment is successfully confirmed
 */
export async function sendTelegramAdminNotification(orderData: {
  orderCode: number | string;
  totalAmount: number;
  buyerEmail: string;
  buyerName?: string | null;
  buyerPhone?: string | null;
  productTitle?: string;
  paidAt?: string;
}) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    console.log("Telegram Bot Token or Chat ID not configured. Skipping Admin Telegram Notification.");
    return { success: false, reason: "Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID" };
  }

  const formattedAmount = new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(orderData.totalAmount || 0);

  const formattedDate = orderData.paidAt
    ? new Date(orderData.paidAt).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })
    : new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });

  const messageText = `
🎉 <b>ĐƠN HÀNG THANH TOÁN THÀNH CÔNG!</b>

📦 <b>Mã đơn hàng:</b> #GVCN ${orderData.orderCode}
💰 <b>Số tiền:</b> ${formattedAmount}
📚 <b>Sản phẩm:</b> ${orderData.productTitle || "Khóa học / Tài nguyên"}
✉️ <b>Email nhận:</b> ${orderData.buyerEmail}
📞 <b>Số điện thoại:</b> ${orderData.buyerPhone || "Chưa cung cấp"}
👤 <b>Khách hàng:</b> ${orderData.buyerName || "Giáo viên"}
⏰ <b>Thời điểm xác nhận:</b> ${formattedDate}
✅ <b>Trạng thái cấp quyền:</b> Đã tự động kích hoạt

🌐 <a href="https://giaoviencongnghe.vercel.app/admin/don-hang">Xem chi tiết đơn hàng trong Quản trị</a>
  `.trim();

  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: messageText,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
    });

    const data = await res.json();
    return { success: res.ok, data };
  } catch (err: any) {
    console.error("Failed to send Telegram notification:", err);
    return { success: false, error: err?.message };
  }
}
