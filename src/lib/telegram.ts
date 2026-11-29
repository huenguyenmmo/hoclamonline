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

📦 <b>Mã đơn hàng:</b> #HLO ${orderData.orderCode}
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

/**
 * Gửi thông báo Telegram khi học viên bấm kiểm tra mà ngân hàng chưa nhận được tiền
 */
export async function sendTelegramPaymentFailedNotification(orderData: {
  orderCode: number | string;
  totalAmount: number;
  buyerEmail: string;
  buyerName?: string | null;
  buyerPhone?: string | null;
  productTitle?: string;
  reason?: string;
}) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    return { success: false, reason: "Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID" };
  }

  const formattedAmount = new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(orderData.totalAmount || 0);

  const formattedDate = new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });

  const messageText = `
⚠️ <b>CẢNH BÁO: ĐỐI SOÁT CHƯA GHI NHẬN TIỀN</b>

📦 <b>Mã đơn hàng:</b> #HLO ${orderData.orderCode}
💰 <b>Số tiền cần thanh toán:</b> ${formattedAmount}
📚 <b>Sản phẩm:</b> ${orderData.productTitle || "Khóa học / Tài nguyên"}
✉️ <b>Email học viên:</b> ${orderData.buyerEmail}
📞 <b>Số điện thoại:</b> ${orderData.buyerPhone || "Chưa cung cấp"}
👤 <b>Khách hàng:</b> ${orderData.buyerName || "Học viên"}
⏰ <b>Thời điểm kiểm tra:</b> ${formattedDate}
❌ <b>Chi tiết:</b> ${orderData.reason || "Học viên đã bấm kiểm tra thanh toán nhưng hệ thống chưa ghi nhận tiền vào tài khoản BIDV."}

💡 <i>Chị vui lòng kiểm tra app ngân hàng BIDV xem tiền đã vào chưa nhé!</i>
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
    console.error("Failed to send Telegram failed notification:", err);
    return { success: false, error: err?.message };
  }
}

/**
 * Gửi thông báo Telegram ngay khi học viên tạo đơn hàng mới chờ thanh toán
 */
export async function sendTelegramNewOrderNotification(orderData: {
  orderCode: number | string;
  totalAmount: number;
  buyerEmail: string;
  buyerName?: string | null;
  buyerPhone?: string | null;
  productTitle?: string;
}) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    return { success: false, reason: "Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID" };
  }

  const formattedAmount = new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(orderData.totalAmount || 0);

  const formattedDate = new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });

  const messageText = `
🔔 <b>CÓ ĐƠN HÀNG MỚI (CHỜ THANH TOÁN)</b>

📦 <b>Mã đơn hàng:</b> #HLO ${orderData.orderCode}
💰 <b>Số tiền:</b> ${formattedAmount}
📚 <b>Sản phẩm:</b> ${orderData.productTitle || "Khóa học / Tài nguyên"}
✉️ <b>Email:</b> ${orderData.buyerEmail}
📞 <b>Số điện thoại:</b> ${orderData.buyerPhone || "Chưa cung cấp"}
👤 <b>Khách hàng:</b> ${orderData.buyerName || "Học viên"}
⏰ <b>Thời điểm tạo đơn:</b> ${formattedDate}
📱 <b>Trạng thái:</b> Đang hiển thị mã VietQR chờ học viên chuyển khoản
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
    return { success: false, error: err?.message };
  }
}

/**
 * Gửi thông báo Telegram khi có học viên gửi form đăng ký tư vấn / khóa học
 */
export async function sendTelegramCourseLeadNotification(leadData: {
  fullName: string;
  phone: string;
  email: string;
  address?: string;
  courseName: string;
  referrerName?: string;
  referrerPhone?: string;
  reason?: string;
}) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    return { success: false, reason: "Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID" };
  }

  const formattedDate = new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });

  const messageText = `
🎯 <b>CÓ HỌC VIÊN ĐĂNG KÝ KHÓA HỌC MỚI!</b>

👤 <b>Họ và tên:</b> ${leadData.fullName}
📞 <b>Số điện thoại:</b> ${leadData.phone}
✉️ <b>Email:</b> ${leadData.email}
📍 <b>Địa chỉ:</b> ${leadData.address || "Chưa cung cấp"}
📚 <b>Khóa học quan tâm:</b> ${leadData.courseName}
👥 <b>Người giới thiệu:</b> ${leadData.referrerName || "Không có"} ${leadData.referrerPhone ? `(${leadData.referrerPhone})` : ""}
❓ <b>Lý do tham gia:</b> ${leadData.reason || "Chưa nhập"}
⏰ <b>Thời điểm đăng ký:</b> ${formattedDate}

💡 <i>Chị Huệ hãy kết nối Zalo với học viên để tư vấn ngay nhé!</i>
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
    return { success: false, error: err?.message };
  }
}
