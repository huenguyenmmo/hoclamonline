/* eslint-disable @typescript-eslint/no-explicit-any */
import { getAdminSupabase } from "@/lib/supabase/server-admin";

export interface StudentRecord {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  address?: string;
  courseId?: string;
  courseName: string;
  referrerName?: string;
  referrerPhone?: string;
  reason?: string;
  status: "New" | "Studying" | "Finish" | "Cancelled";
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

export interface CourseScheduleMeta {
  schedule?: string;
  location?: string;
  content?: string;
  updatedAt?: string;
}

const SETTINGS_KEY_STUDENTS = "students_list";
const SETTINGS_KEY_COURSE_SCHEDULES = "course_schedules";

// Mẫu dữ liệu học viên khởi tạo ban đầu để quản trị viên có sẵn dữ liệu trực quan
export const INITIAL_STUDENTS_DATA: StudentRecord[] = [
  {
    id: "std_1732867000101",
    fullName: "Nguyễn Thu Hà",
    phone: "0982345678",
    email: "thuha.marketing@gmail.com",
    address: "Cầu Giấy, Hà Nội",
    courseId: "dung-video-ai-capcut-tu-dong-1",
    courseName: "Dựng Video Ngắn AI & Edit CapCut Chuyên nghiệp",
    referrerName: "Trần Mai Anh",
    referrerPhone: "0971234567",
    reason: "Muốn tự động hóa sản xuất video bán hàng đa kênh tiết kiệm chi phí thuê ngoài",
    status: "New",
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
  },
  {
    id: "std_1732867000102",
    fullName: "Trần Đình Trọng",
    phone: "0918765432",
    email: "trong.tranai@gmail.com",
    address: "Quận 1, TP. Hồ Chí Minh",
    courseId: "pheu-ban-hang-tu-dong-vietqr",
    courseName: "Thiết Lập Phễu Bán Hàng Tự Động 24/7 & VietQR",
    referrerName: "",
    referrerPhone: "",
    reason: "Xây cỗ máy chuyển đổi số tự động thu hút học viên và chốt đơn 24/7",
    status: "Studying",
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
  },
  {
    id: "std_1732867000103",
    fullName: "Lê Hoàng Yến",
    phone: "0905123987",
    email: "hoangyen.media@gmail.com",
    address: "Hải Châu, Đà Nẵng",
    courseId: "xay-dung-doi-ngu-tro-ly-ai-agent",
    courseName: "Xây Dựng Đội Ngũ Trợ Lý AI Agent",
    referrerName: "Huệ Nguyễn",
    referrerPhone: "0975949538",
    reason: "Nhân bản quy trình 1 người vận hành sức mạnh tương đương 10 nhân sự",
    status: "Finish",
    createdAt: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
  },
];

/**
 * Đọc danh sách học viên từ Supabase
 */
export async function getStudentsList(): Promise<StudentRecord[]> {
  try {
    const supabase = getAdminSupabase() as any;
    const { data: row } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", SETTINGS_KEY_STUDENTS)
      .maybeSingle();

    if (row && Array.isArray((row as any).value) && (row as any).value.length > 0) {
      return (row as any).value;
    }

    // Nếu chưa có, khởi tạo với INITIAL_STUDENTS_DATA
    await supabase.from("site_settings").upsert({
      key: SETTINGS_KEY_STUDENTS,
      value: INITIAL_STUDENTS_DATA,
      description: "Danh sách học viên đăng ký các khóa học trên hệ thống",
      updated_at: new Date().toISOString(),
    });

    return INITIAL_STUDENTS_DATA;
  } catch (err) {
    console.error("Lỗi getStudentsList:", err);
    return INITIAL_STUDENTS_DATA;
  }
}

/**
 * Lưu danh sách học viên vào Supabase
 */
export async function saveStudentsList(students: StudentRecord[]): Promise<boolean> {
  try {
    const supabase = getAdminSupabase() as any;
    const { error } = await supabase.from("site_settings").upsert({
      key: SETTINGS_KEY_STUDENTS,
      value: students,
      description: "Danh sách học viên đăng ký các khóa học trên hệ thống",
      updated_at: new Date().toISOString(),
    });

    if (error) {
      console.error("Lỗi saveStudentsList:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Lỗi saveStudentsList:", err);
    return false;
  }
}

/**
 * Đọc metadata thời gian học & địa điểm của tất cả khóa học
 */
export async function getCourseSchedules(): Promise<Record<string, CourseScheduleMeta>> {
  try {
    const supabase = getAdminSupabase() as any;
    const { data: row } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", SETTINGS_KEY_COURSE_SCHEDULES)
      .maybeSingle();

    if (row && typeof (row as any).value === "object") {
      return (row as any).value as Record<string, CourseScheduleMeta>;
    }
    return {};
  } catch (err) {
    console.error("Lỗi getCourseSchedules:", err);
    return {};
  }
}

/**
 * Lưu metadata thời gian học & địa điểm cho 1 hoặc nhiều khóa học
 */
export async function saveCourseSchedule(
  courseIdentifier: string,
  meta: CourseScheduleMeta
): Promise<boolean> {
  try {
    const supabase = getAdminSupabase() as any;
    const current = await getCourseSchedules();
    const updated = {
      ...current,
      [courseIdentifier]: {
        ...(current[courseIdentifier] || {}),
        ...meta,
        updatedAt: new Date().toISOString(),
      },
    };

    const { error } = await supabase.from("site_settings").upsert({
      key: SETTINGS_KEY_COURSE_SCHEDULES,
      value: updated,
      description: "Thông tin thời gian học, địa điểm và nội dung chi tiết khóa học",
      updated_at: new Date().toISOString(),
    });

    return !error;
  } catch (err) {
    console.error("Lỗi saveCourseSchedule:", err);
    return false;
  }
}
