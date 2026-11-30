/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { sendTelegramCourseLeadNotification } from "@/lib/telegram";
import { getStudentsList, saveStudentsList, StudentRecord } from "@/lib/students";
import { getAdminSupabase } from "@/lib/supabase/server-admin";
import { getLeadFormSettings } from "@/lib/form-settings";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      fullName,
      phone,
      email,
      address,
      courseId,
      courseName,
      referrerName,
      referrerPhone,
      reason,
    } = body;

    // Đọc cấu hình Form từ DB
    const formSettings = await getLeadFormSettings();

    // Kiểm tra các trường bắt buộc theo cấu hình
    const reqName = formSettings.fields.fullName.enabled && formSettings.fields.fullName.required;
    const reqPhone = formSettings.fields.phone.enabled && formSettings.fields.phone.required;
    const reqEmail = formSettings.fields.email.enabled && formSettings.fields.email.required;

    if (reqName && !fullName) {
      return NextResponse.json(
        { error: "Vui lòng nhập Họ và Tên của bạn." },
        { status: 400 }
      );
    }
    if (reqPhone && !phone) {
      return NextResponse.json(
        { error: "Vui lòng nhập Số điện thoại." },
        { status: 400 }
      );
    }
    if (reqEmail && !email) {
      return NextResponse.json(
        { error: "Vui lòng nhập Email của bạn." },
        { status: 400 }
      );
    }

    const cleanName = String(fullName || "").trim();
    const cleanPhone = String(phone || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanAddress = address ? String(address).trim() : "";
    const cleanCourseName = courseName ? String(courseName).trim() : "Khóa học chung";
    const cleanReferrerName = referrerName ? String(referrerName).trim() : "";
    const cleanReferrerPhone = referrerPhone ? String(referrerPhone).trim() : "";
    const cleanReason = reason ? String(reason).trim() : "";

    // 1. Lưu bản ghi học viên vào CSDL (bảng học viên) với trạng thái mặc định "New"
    const currentStudents = await getStudentsList();
    const newStudent: StudentRecord = {
      id: `std_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      fullName: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      address: cleanAddress,
      courseId: courseId ? String(courseId).trim() : undefined,
      courseName: cleanCourseName,
      referrerName: cleanReferrerName,
      referrerPhone: cleanReferrerPhone,
      reason: cleanReason,
      status: "New",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await saveStudentsList([newStudent, ...currentStudents]);

    // 2. Gửi thông báo Telegram cho Chị Huệ
    try {
      await sendTelegramCourseLeadNotification({
        fullName: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        address: cleanAddress,
        courseName: cleanCourseName,
        referrerName: cleanReferrerName,
        referrerPhone: cleanReferrerPhone,
        reason: cleanReason,
      });
    } catch (teleErr) {
      console.warn("Lỗi gửi Telegram lead:", teleErr);
    }

    // 3. Tự động đồng bộ sang Google Sheet qua Webhook (Apps Script / Webhook Endpoint)
    const targetWebhook =
      (formSettings.funnel.webhookUrl || "").trim() ||
      (formSettings.funnel.googleDriveOrSheetUrl || "").trim();

    let googleSheetSyncSuccess = false;
    let googleSheetSyncResult = "";

    if (
      formSettings.funnel.autoSyncWebhook !== false &&
      targetWebhook &&
      (targetWebhook.includes("script.google.com") ||
        targetWebhook.includes("webhook") ||
        targetWebhook.includes("zapier") ||
        targetWebhook.includes("make.com") ||
        targetWebhook.includes("n8n"))
    ) {
      try {
        const payload = {
          timestamp: new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }),
          fullName: cleanName,
          name: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
          address: cleanAddress,
          courseName: cleanCourseName,
          course: cleanCourseName,
          referrerName: cleanReferrerName,
          referrerPhone: cleanReferrerPhone,
          reason: cleanReason,
          source: "Website hoclamonline.com",
        };

        // Bắt buộc phải await trên Serverless (Vercel) để tiến trình không bị ngắt trước khi dữ liệu được ghi vào Sheet
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 7000); // Cho tối đa 7s để Apps Script phản hồi

        try {
          const sheetRes = await fetch(targetWebhook, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(payload),
            redirect: "follow",
            signal: controller.signal,
          });

          googleSheetSyncResult = await sheetRes.text();
          googleSheetSyncSuccess = sheetRes.ok;
          console.log("Google Sheet Webhook response:", googleSheetSyncResult);
        } finally {
          clearTimeout(timeoutId);
        }
      } catch (webhookErr: any) {
        console.warn("Lỗi sync webhook Google Sheet:", webhookErr?.message || webhookErr);
        googleSheetSyncResult = webhookErr?.message || "Lỗi kết nối webhook";
      }
    }

    // 4. Cập nhật profile phụ trợ nếu có
    try {
      const supabase: any = getAdminSupabase();
      if (cleanEmail) {
        await supabase.from("profiles").upsert(
          {
            full_name: cleanName,
            phone_number: cleanPhone,
            email: cleanEmail,
          },
          { onConflict: "email", ignoreDuplicates: true }
        );
      }
    } catch {
      // Graceful fallback
    }

    return NextResponse.json({
      success: true,
      message: formSettings.successState.message || "Cảm ơn bạn đã đăng ký thông tin, vui lòng tham gia nhóm Zalo để nhận thông báo về lớp học.",
      student: newStudent,
      funnel: formSettings.funnel,
      successState: formSettings.successState,
      googleSheetSync: {
        success: googleSheetSyncSuccess,
        result: googleSheetSyncResult,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Có lỗi xảy ra khi gửi thông tin." },
      { status: 500 }
    );
  }
}
