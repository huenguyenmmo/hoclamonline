/* eslint-disable @typescript-eslint/no-explicit-any */
import crypto from "crypto";
import { getAdminSupabase } from "@/lib/supabase/server-admin";

const MAX_PIN_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

/**
 * Băm mã PIN học sinh an toàn bằng scrypt với salt ngẫu nhiên 16 bytes
 */
export function hashPin(pin: string): string {
  if (!pin || pin.length < 4) {
    throw new Error("Mã PIN phải có tối thiểu 4 chữ số.");
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(pin, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

/**
 * Kiểm tra mã PIN với chuỗi băm lưu trữ sử dụng timingSafeEqual để chống timing-attack
 */
export function verifyPin(pin: string, storedHash: string): boolean {
  if (!pin || !storedHash || !storedHash.includes(":")) {
    return false;
  }
  const [salt, originalHash] = storedHash.split(":");
  if (!salt || !originalHash) return false;

  try {
    const computedHash = crypto.scryptSync(pin, salt, 32).toString("hex");
    const a = Buffer.from(computedHash, "hex");
    const b = Buffer.from(originalHash, "hex");
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export interface StudentAuthResult {
  success: boolean;
  error?: string;
  lockedUntil?: string;
  attemptsRemaining?: number;
  student?: {
    id: string;
    studentCode: string;
    fullName: string;
    userId?: string;
    schoolName?: string;
    gradeId?: string;
  };
}

/**
 * Xác thực học sinh bằng Mã học sinh và Mã PIN (với cơ chế chống brute-force)
 * Tuyệt đối không trả về pin_hash
 */
export async function authenticateStudentPin(
  studentCode: string,
  pin: string
): Promise<StudentAuthResult> {
  if (!studentCode || !pin) {
    return { success: false, error: "Vui lòng nhập đầy đủ Mã học sinh và Mã PIN." };
  }

  const supabase = getAdminSupabase() as any;

  // 1. Tìm hồ sơ học sinh theo mã
  const { data: student, error } = await supabase
    .from("students")
    .select("id, student_code, full_name, user_id, school_name, current_grade_id, pin_hash, pin_attempts, pin_locked_until")
    .ilike("student_code", studentCode.trim())
    .maybeSingle();

  if (error || !student) {
    return { success: false, error: "Mã học sinh hoặc mã PIN không chính xác." };
  }

  // 2. Kiểm tra tài khoản có đang bị khóa tạm thời không
  const now = new Date();
  if (student.pin_locked_until) {
    const lockedUntil = new Date(student.pin_locked_until);
    if (lockedUntil > now) {
      const remainingMinutes = Math.ceil((lockedUntil.getTime() - now.getTime()) / (60 * 1000));
      return {
        success: false,
        error: `Tài khoản học sinh tạm thời bị khóa do nhập sai mã PIN quá ${MAX_PIN_ATTEMPTS} lần. Vui lòng thử lại sau ${remainingMinutes} phút hoặc liên hệ giáo viên để đặt lại PIN.`,
        lockedUntil: lockedUntil.toISOString(),
      };
    }
  }

  // 3. Nếu chưa thiết lập PIN
  if (!student.pin_hash) {
    return {
      success: false,
      error: "Học sinh chưa được kích hoạt mã PIN. Vui lòng liên hệ giáo viên chủ nhiệm.",
    };
  }

  // 4. Kiểm tra mã PIN
  const isValid = verifyPin(pin.trim(), student.pin_hash);

  if (!isValid) {
    const currentAttempts = (student.pin_attempts || 0) + 1;
    const lockUpdate: { pin_attempts: number; pin_locked_until?: string } = { pin_attempts: currentAttempts };

    if (currentAttempts >= MAX_PIN_ATTEMPTS) {
      const lockTime = new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000);
      lockUpdate.pin_locked_until = lockTime.toISOString();
      await supabase.from("students").update(lockUpdate).eq("id", student.id);

      return {
        success: false,
        error: `Bạn đã nhập sai mã PIN ${currentAttempts} lần. Tài khoản bị tạm khóa ${LOCKOUT_MINUTES} phút để bảo vệ thông tin.`,
        lockedUntil: lockUpdate.pin_locked_until,
      };
    } else {
      await supabase.from("students").update(lockUpdate).eq("id", student.id);
      const remaining = MAX_PIN_ATTEMPTS - currentAttempts;

      return {
        success: false,
        error: `Mã PIN không đúng. Bạn còn ${remaining} lần thử trước khi tài khoản bị khóa tạm thời.`,
        attemptsRemaining: remaining,
      };
    }
  }

  // 5. Nếu PIN đúng: Reset số lần thử sai và mở khóa
  await supabase
    .from("students")
    .update({
      pin_attempts: 0,
      pin_locked_until: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", student.id);

  // 6. Trả về kết quả thành công (tuyệt đối không chứa pin_hash)
  return {
    success: true,
    student: {
      id: student.id,
      studentCode: student.student_code,
      fullName: student.full_name,
      userId: student.user_id,
      schoolName: student.school_name,
      gradeId: student.current_grade_id,
    },
  };
}

/**
 * Đặt lại mã PIN cho học sinh (Dành cho Giáo viên / Admin)
 */
export async function resetStudentPin(
  studentId: string,
  newPin: string,
  operatorUserId?: string
): Promise<{ success: boolean; error?: string }> {
  if (!newPin || newPin.length < 4) {
    return { success: false, error: "Mã PIN mới phải có tối thiểu 4 chữ số." };
  }

  // Ghi nhận operatorUserId phục vụ kiểm toán bảo mật nếu có
  if (operatorUserId) {
    console.info(`[PIN_RESET] Student ${studentId} reset by operator ${operatorUserId}`);
  }

  const supabase = getAdminSupabase() as any;
  const newHash = hashPin(newPin.trim());

  const { error } = await supabase
    .from("students")
    .update({
      pin_hash: newHash,
      pin_attempts: 0,
      pin_locked_until: null,
      pin_updated_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", studentId);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}
