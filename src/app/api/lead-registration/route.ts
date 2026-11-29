import { NextResponse } from "next/server";
import { sendTelegramCourseLeadNotification } from "@/lib/telegram";
import { getStudentsList, saveStudentsList, StudentRecord } from "@/lib/students";
import { getAdminSupabase } from "@/lib/supabase/server-admin";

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

    if (!fullName || !phone || !email) {
      return NextResponse.json(
        { error: "Vui lòng nhập đầy đủ họ tên, số điện thoại và email." },
        { status: 400 }
      );
    }

    const cleanName = String(fullName).trim();
    const cleanPhone = String(phone).trim();
    const cleanEmail = String(email).trim().toLowerCase();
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

    // 3. Tùy chọn cập nhật profile nếu có
    try {
      const supabase: any = getAdminSupabase();
      await supabase.from("profiles").upsert(
        {
          full_name: cleanName,
          phone_number: cleanPhone,
          email: cleanEmail,
        },
        { onConflict: "email", ignoreDuplicates: true }
      );
    } catch {
      // Graceful fallback
    }

    return NextResponse.json({
      success: true,
      message: "Đăng ký thành công! Huệ Nguyễn sẽ liên hệ với bạn trong thời gian sớm nhất.",
      student: newStudent,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Có lỗi xảy ra khi gửi thông tin." },
      { status: 500 }
    );
  }
}
