/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/layout/Container";
import { useAuth, UserEntitlement } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase/client";
import {
  User,
  Key,
  ShoppingBag,
  Download,
  PlayCircle,
  LogOut,
  FileText,
  Camera,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Layers,
  FileCheck2,
  Newspaper,
  ArrowRight,
  ShieldCheck,
  GraduationCap,
  Award,
  Clock,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface StudentLearningData {
  student: {
    id: string | null;
    student_code: string | null;
    full_name: string;
    school_name: string | null;
    current_grade_id?: string | null;
  };
  classes: Array<{
    id: string;
    name: string;
    class_code: string;
    school_year: string;
    is_active: boolean;
    membership_status?: string;
    joined_at?: string;
  }>;
  assignments: Array<{
    id: string;
    title: string;
    class_id: string;
    exam_id: string;
    start_time?: string;
    due_time?: string;
    duration_minutes?: number;
    is_published?: boolean;
  }>;
  submissions: Array<{
    id: string;
    exam_id: string;
    exam_title: string;
    exam_code?: string;
    subject?: string;
    grade?: string;
    total_score: number;
    max_score: number;
    correct_count: number;
    total_questions: number;
    status: string;
    teacher_name?: string;
    teacher_feedback?: string;
    submitted_at: string;
    duration_seconds?: number;
  }>;
  stats: {
    totalSubmissions: number;
    averageScore: number | null;
    classCount: number;
    pendingAssignments: number;
  };
}

export default function AccountPage() {
  const router = useRouter();
  const {
    user,
    entitlements,
    logout,
    updateUserProfile,
    isLoading: authLoading,
    userRoles,
    userRolesInfo,
    isSuperAdmin,
    isRootSuperAdmin,
    canAccessAdmin,
    isTeacher,
    isEditor,
    isStudent,
    roleDisplayName,
    hasPerm,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<"learning" | "results" | "classes" | "purchased" | "profile" | "password">("purchased");
  const [studentData, setStudentData] = useState<StudentLearningData | null>(null);
  const [isLoadingStudent, setIsLoadingStudent] = useState(false);

  // Profile Form States
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [gradeLevel, setGradeLevel] = useState("tieu-hoc");
  const [subject, setSubject] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [isSubmittingProfile, setIsSubmittingProfile] = useState(false);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState<string | null>(null);
  const [profileErrorMsg, setProfileErrorMsg] = useState<string | null>(null);

  // Avatar Upload State
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  // Password States
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Unauthenticated Guard Redirect
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/dang-nhap?redirect=/tai-khoan");
    }
  }, [authLoading, user, router]);

  // Load Full Profile Data from Supabase
  useEffect(() => {
    async function loadProfile() {
      if (!user?.id) return;
      try {
        const supabase = createClient();
        const { data: profile } = await (supabase.from("profiles" as any) as any)
          .select("*")
          .eq("id", user.id)
          .maybeSingle();

        if (profile) {
          setFullName(profile.full_name || user.full_name || "");
          setPhoneNumber(profile.phone_number || "");
          setSchoolName(profile.school_name || user.school || "");
          setGradeLevel(profile.grade_level || "tieu-hoc");
          setSubject(profile.subject || "");
          setAvatarUrl(profile.avatar_url || "");
        }
      } catch (err) {
        console.warn("Lỗi tải thông tin hồ sơ:", err);
      }
    }
    loadProfile();
  }, [user]);

  // Default tab to 'learning' for Student role
  useEffect(() => {
    if (isStudent) {
      setActiveTab((prev) => (prev === "purchased" ? "learning" : prev));
    }
  }, [isStudent]);

  // Load Student Learning Space Data (classes, submissions, assignments)
  useEffect(() => {
    async function loadStudentData() {
      if (!isStudent || !user?.id) return;
      setIsLoadingStudent(true);
      try {
        const res = await fetch("/api/student/learning");
        if (res.ok) {
          const json = await res.json();
          if (json.success && json.data) {
            setStudentData(json.data);
          }
        }
      } catch (err) {
        console.warn("Lỗi tải thông tin học tập của học sinh:", err);
      } finally {
        setIsLoadingStudent(false);
      }
    }
    loadStudentData();
  }, [isStudent, user?.id]);

  const handleLogout = async () => {
    await logout();
    router.push("/dang-nhap");
  };

  // Submit Profile Changes
  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;
    if (!fullName.trim()) {
      setProfileErrorMsg("Vui lòng nhập họ và tên hiển thị.");
      return;
    }

    setProfileSuccessMsg(null);
    setProfileErrorMsg(null);
    setIsSubmittingProfile(true);

    try {
      const supabase = createClient();
      const payload = {
        full_name: fullName.trim(),
        phone_number: phoneNumber.trim() || null,
        school_name: schoolName.trim() || null,
        grade_level: gradeLevel,
        subject: subject.trim() || null,
        updated_at: new Date().toISOString(),
      };

      const { error } = await (supabase.from("profiles" as any) as any)
        .update(payload)
        .eq("id", user.id);

      if (error) throw error;

      updateUserProfile({
        full_name: fullName.trim(),
        phone_number: phoneNumber.trim() || undefined,
        phone: phoneNumber.trim() || undefined,
        school: schoolName.trim() || undefined,
      });

      setProfileSuccessMsg("Đã cập nhật thông tin hồ sơ thành công!");
    } catch (err: unknown) {
      const e = err as Error;
      setProfileErrorMsg(e?.message || "Lỗi cập nhật hồ sơ, vui lòng thử lại.");
    } finally {
      setIsSubmittingProfile(false);
    }
  };

  // Avatar File Select & Upload
  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;

    // Validate image format
    const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setAvatarError("Định dạng ảnh không hợp lệ. Vui lòng chọn file PNG, JPG hoặc WEBP.");
      return;
    }

    // Validate max size 2MB
    if (file.size > 2 * 1024 * 1024) {
      setAvatarError("Kích thước file ảnh vượt quá 2MB. Vui lòng chọn ảnh nhỏ hơn.");
      return;
    }

    setAvatarError(null);
    setIsUploadingAvatar(true);

    try {
      const supabase = createClient();
      const fileExt = file.name.split(".").pop();
      const fileName = `avatar_${user.id}_${Date.now()}.${fileExt}`;

      // Try uploading to 'avatars' storage bucket
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(fileName, file, { upsert: true });

      let publicUrl = avatarUrl;
      if (!uploadError && uploadData) {
        const { data: publicUrlData } = supabase.storage.from("avatars").getPublicUrl(fileName);
        publicUrl = publicUrlData.publicUrl;
      } else {
        // Fallback: Create Object URL preview for local testing if bucket missing
        publicUrl = URL.createObjectURL(file);
      }

      setAvatarUrl(publicUrl);

      // Update avatar_url in profiles table
      await (supabase.from("profiles" as any) as any)
        .update({ avatar_url: publicUrl, updated_at: new Date().toISOString() })
        .eq("id", user.id);

      setProfileSuccessMsg("Đã tải và cập nhật ảnh đại diện mới thành công!");
    } catch (err: unknown) {
      const e = err as Error;
      setAvatarError("Lỗi tải ảnh: " + (e?.message || "Vui lòng thử lại."));
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  // Submit Password Change
  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordError("Mật khẩu mới không trùng khớp!");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("Mật khẩu phải chứa ít nhất 6 ký tự!");
      return;
    }

    setPasswordStatus(null);
    setPasswordError(null);
    setIsSubmittingPassword(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      setPasswordStatus("Đã đổi mật khẩu thành công!");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      const e = err as Error;
      setPasswordError(e?.message || "Không thể đổi mật khẩu. Vui lòng thử lại.");
    } finally {
      setIsSubmittingPassword(false);
    }
  };

  const coursesList = entitlements.filter((e) => e.product_type === "course");
  const resourcesList = entitlements.filter((e) => e.product_type === "resource");

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5FAFF]">
        <Header />
        <div className="flex-1 flex items-center justify-center text-slate-500 font-medium">
          Đang tải thông tin tài khoản và xác thực quyền hạn...
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5FAFF] text-[#10234A] font-sans">
      <Header />

      <main id="main-content" className="flex-1 py-8 sm:py-12">
        <Container className="space-y-8">
          {/* USER PROFILE HEADER CARD */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#D9E8F8] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 text-center sm:text-left">
              {/* Avatar with Upload Badge */}
              <div className="relative group">
                <div className="w-16 h-16 rounded-full bg-[#1261FF] text-white flex items-center justify-center font-extrabold text-2xl shadow-md border-2 border-white overflow-hidden shrink-0">
                  {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span>{user?.full_name ? user.full_name.charAt(0).toUpperCase() : "G"}</span>
                  )}
                </div>
                <label
                  htmlFor="avatar-file-input"
                  className="absolute bottom-0 right-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center cursor-pointer border border-white shadow-xs hover:bg-blue-700 transition-colors"
                  title="Thay đổi ảnh đại diện"
                >
                  <Camera className="w-3.5 h-3.5" />
                </label>
                <input
                  id="avatar-file-input"
                  type="file"
                  accept="image/png, image/jpeg, image/jpg, image/webp"
                  onChange={handleAvatarFileChange}
                  className="hidden"
                />
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                  <h1 className="text-xl font-extrabold text-[#10234A]">
                    {user?.full_name || "Giáo Viên Thành Viên"}
                  </h1>
                  {userRoles && userRoles.length > 0 ? (
                    userRoles.map((rCode) => {
                      const badgeConfig: Record<string, { label: string; color: string }> = {
                        super_admin: { label: "Super Admin", color: "bg-rose-100 text-rose-800 border-rose-300" },
                        content_admin: { label: "Quản Trị Nội Dung", color: "bg-amber-100 text-amber-800 border-amber-300" },
                        teacher_curriculum: { label: "GV Biên Soạn", color: "bg-blue-100 text-blue-800 border-blue-300" },
                        teacher_classroom: { label: "GV Quản Lý Lớp", color: "bg-indigo-100 text-indigo-800 border-indigo-300" },
                        editor: { label: "Người Đăng Bài", color: "bg-purple-100 text-purple-800 border-purple-300" },
                        student: { label: "Học Sinh", color: "bg-emerald-100 text-emerald-800 border-emerald-300" },
                        parent: { label: "Phụ Huynh", color: "bg-teal-100 text-teal-800 border-teal-300" },
                      };
                      const conf = badgeConfig[rCode] || { label: rCode, color: "bg-slate-100 text-slate-700 border-slate-300" };
                      return (
                        <span
                          key={rCode}
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border uppercase ${conf.color}`}
                        >
                          {conf.label}
                        </span>
                      );
                    })
                  ) : (
                    <span className="bg-slate-100 text-slate-700 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-slate-300 uppercase">
                      {roleDisplayName || (user?.role === "admin" ? "Quản trị viên" : user?.role === "teacher" ? "Giáo viên" : "Thành viên")}
                    </span>
                  )}
                </div>
                <div className="space-y-0.5 text-xs text-[#526987]">
                  <p>Email: <strong className="text-[#10234A] font-semibold">{user?.email}</strong></p>
                  <p>
                    {isStudent
                      ? studentData?.student?.school_name || schoolName || user?.school || "Học sinh"
                      : schoolName || user?.school || "Giáo viên"}
                  </p>
                  {isStudent && studentData?.student?.student_code && (
                    <p className="font-mono text-emerald-700 font-bold">
                      Mã định danh HS: {studentData.student.student_code}
                    </p>
                  )}
                </div>
                {avatarError && <p className="text-xs font-semibold text-rose-600">{avatarError}</p>}
                {isUploadingAvatar && <p className="text-xs font-semibold text-blue-600">Đang tải ảnh...</p>}
              </div>
            </div>

            {isStudent ? (
              <div className="flex items-center gap-3">
                <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-200 text-center min-w-[90px]">
                  <span className="text-[11px] font-bold text-emerald-700 block uppercase">Bài thi đã nộp</span>
                  <span className="text-lg font-extrabold text-emerald-950">
                    {studentData?.stats?.totalSubmissions ?? 0}
                  </span>
                </div>
                <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-200 text-center min-w-[90px]">
                  <span className="text-[11px] font-bold text-emerald-700 block uppercase">Điểm TB</span>
                  <span className="text-lg font-extrabold text-emerald-950">
                    {studentData?.stats?.averageScore != null ? `${studentData.stats.averageScore}/10` : "—"}
                  </span>
                </div>
                <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-200 text-center min-w-[90px] hidden sm:block">
                  <span className="text-[11px] font-bold text-emerald-700 block uppercase">Lớp tham gia</span>
                  <span className="text-lg font-extrabold text-emerald-950">
                    {studentData?.stats?.classCount ?? 0}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="bg-[#EAF5FF] p-3 rounded-2xl border border-[#D9E8F8] text-center">
                  <span className="text-[11px] font-bold text-[#1261FF] block uppercase">Khóa học đã mua</span>
                  <span className="text-lg font-extrabold text-[#10234A]">{coursesList.length}</span>
                </div>
                <div className="bg-[#EAF5FF] p-3 rounded-2xl border border-[#D9E8F8] text-center">
                  <span className="text-[11px] font-bold text-[#1261FF] block uppercase">Tài nguyên học liệu</span>
                  <span className="text-lg font-extrabold text-[#10234A]">{resourcesList.length}</span>
                </div>
              </div>
            )}
          </div>

          {/* STUDENT LEARNING WORKSPACE BANNER */}
          {isStudent && (
            <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-emerald-700/60">
              <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-emerald-300" />
                      Không Gian Học Tập Thông Minh
                    </span>
                    {studentData?.student?.student_code && (
                      <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-white/10 text-emerald-200 border border-white/20">
                        Mã HS: {studentData.student.student_code}
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    Chào mừng em, {user?.full_name || "Học sinh"}!
                  </h2>
                  <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
                    Hệ thống khảo thí thông minh hỗ trợ em tự do rèn luyện trắc nghiệm theo chương trình GDPT mới, làm bài tập thầy cô giao và theo dõi chi tiết điểm số, lời phê từng bài thi.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Link
                    href="/hoc-lieu/luyen-tap"
                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-2xl px-5 py-3 text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/25 transition-all active:scale-95 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-slate-950" />
                    <span>Vào Phòng Luyện Tập Tự Do →</span>
                  </Link>
                </div>
              </div>

              {/* 4 FEATURE ACTION CARDS FOR STUDENT */}
              <div className="mt-6 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs relative z-20">
                <Link
                  href="/hoc-lieu/luyen-tap"
                  className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 border border-white/10 transition-all flex items-center gap-3 cursor-pointer group"
                >
                  <div className="p-2 rounded-xl bg-emerald-400/20 text-emerald-300 group-hover:scale-110 transition-transform shrink-0">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-white text-xs group-hover:text-emerald-300 transition-colors">Luyện Tập Tự Do</p>
                    <p className="text-[10px] text-emerald-200/70">Thi thử &amp; luyện đề</p>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={() => setActiveTab("learning")}
                  className={`p-3.5 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer group text-left ${
                    activeTab === "learning"
                      ? "bg-white/25 border-emerald-400/50"
                      : "bg-white/10 hover:bg-white/20 border-white/10"
                  }`}
                >
                  <div className="p-2 rounded-xl bg-blue-400/20 text-blue-300 group-hover:scale-110 transition-transform shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-white text-xs group-hover:text-blue-300 transition-colors">Bài Tập Được Giao</p>
                    <p className="text-[10px] text-emerald-200/70">{studentData?.assignments?.length || 0} bài tập chờ</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("results")}
                  className={`p-3.5 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer group text-left ${
                    activeTab === "results"
                      ? "bg-white/25 border-emerald-400/50"
                      : "bg-white/10 hover:bg-white/20 border-white/10"
                  }`}
                >
                  <div className="p-2 rounded-xl bg-amber-400/20 text-amber-300 group-hover:scale-110 transition-transform shrink-0">
                    <FileCheck2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-white text-xs group-hover:text-amber-300 transition-colors">Kết Quả Học Tập</p>
                    <p className="text-[10px] text-emerald-200/70">{studentData?.submissions?.length || 0} bài đã chấm</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("classes")}
                  className={`p-3.5 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer group text-left ${
                    activeTab === "classes"
                      ? "bg-white/25 border-emerald-400/50"
                      : "bg-white/10 hover:bg-white/20 border-white/10"
                  }`}
                >
                  <div className="p-2 rounded-xl bg-purple-400/20 text-purple-300 group-hover:scale-110 transition-transform shrink-0">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-white text-xs group-hover:text-purple-300 transition-colors">Lớp Học Của Em</p>
                    <p className="text-[10px] text-emerald-200/70">{studentData?.classes?.length || 0} lớp tham gia</p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* ADMIN & ROOT SUPER ADMIN WORKSPACE BANNER */}
          {(canAccessAdmin || isSuperAdmin || isRootSuperAdmin || user?.role === "admin") && (
            <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-purple-500/40">
              <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="space-y-2 max-w-2xl">
                  <span className="text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-400/30 inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-purple-300" />
                    BÀN LÀM VIỆC QUẢN TRỊ VIÊN (ADMIN DASHBOARD)
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-white">
                    Trung Tâm Quản Trị Website Giáo Viên Công Nghệ
                  </h2>
                  <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed">
                    Bạn hiện đang ở trang hồ sơ cá nhân (/tai-khoan). Nhấn nút bên dưới để chuyển sang <strong>Khu vực Quản trị (/admin)</strong> với đầy đủ 7 nhóm tính năng: Thành viên, Phân quyền, Khóa học, Học liệu, Khảo thí, Đơn hàng và Cài đặt.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Link
                    href="/admin"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white text-purple-900 hover:bg-purple-50 font-black text-sm shadow-xl transition-all hover:scale-105 shrink-0"
                  >
                    <span>VÀO TRANG QUẢN TRỊ (/admin)</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* TEACHER / STAFF WORKSPACE BANNER */}
          {canAccessAdmin && (
            <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-blue-800/60">
              <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      Không Gian Làm Việc Chuyên Môn
                    </span>
                    <span className="text-[11px] font-bold text-slate-300">
                      Vai trò: <strong className="text-white">{roleDisplayName}</strong>
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    Chào mừng Thầy/Cô đến với Bàn làm việc Quản trị &amp; Học liệu
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Tài khoản của Thầy/Cô đã được phân quyền quản lý chuyên môn trên hệ thống Giáo Viên Công Nghệ. Thầy/Cô có thể truy cập ngay các công cụ nghiệp vụ được cấp quyền dưới đây:
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Link
                    href="/admin"
                    className="bg-[#1261FF] hover:bg-blue-600 text-white font-extrabold rounded-2xl px-5 py-3 text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-blue-500/25 transition-all"
                  >
                    <span>Vào Bàn Làm Việc</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* QUICK FUNCTION TILES */}
              <div className="mt-6 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs relative z-20">
                {(isSuperAdmin || userRoles.includes("teacher_curriculum") || userRoles.includes("content_admin") || hasPerm("content.create")) && (
                  <Link
                    href="/admin/hoc-lieu/nhap-lieu"
                    prefetch={false}
                    className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 border border-white/10 transition-all flex items-center gap-3 cursor-pointer group"
                  >
                    <div className="p-2 rounded-xl bg-amber-400/20 text-amber-300 group-hover:scale-110 transition-transform shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-white text-xs group-hover:text-amber-300 transition-colors">Bóc Tách SGK AI</p>
                      <p className="text-[10px] text-slate-300">Nhập kiến thức SGK mới</p>
                    </div>
                  </Link>
                )}

                {(isSuperAdmin || userRoles.includes("teacher_curriculum") || userRoles.includes("content_admin") || hasPerm("content.create") || hasPerm("content.review")) && (
                  <Link
                    href="/admin/hoc-lieu/kho-de"
                    prefetch={false}
                    className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 border border-white/10 transition-all flex items-center gap-3 cursor-pointer group"
                  >
                    <div className="p-2 rounded-xl bg-indigo-400/20 text-indigo-300 group-hover:scale-110 transition-transform shrink-0">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-white text-xs group-hover:text-indigo-300 transition-colors">Kho Đề &amp; Duyệt Đề</p>
                      <p className="text-[10px] text-slate-300">Ma trận đề &amp; bộ đề thi</p>
                    </div>
                  </Link>
                )}

                {(isSuperAdmin || userRoles.includes("teacher_classroom") || hasPerm("results.grade_assigned") || hasPerm("results.view_assigned")) && (
                  <Link
                    href="/admin/hoc-lieu/cham-bai"
                    prefetch={false}
                    className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 border border-white/10 transition-all flex items-center gap-3 cursor-pointer group"
                  >
                    <div className="p-2 rounded-xl bg-emerald-400/20 text-emerald-300 group-hover:scale-110 transition-transform shrink-0">
                      <FileCheck2 className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-white text-xs group-hover:text-emerald-300 transition-colors">Chấm Thi &amp; Đánh Giá</p>
                      <p className="text-[10px] text-slate-300">Quản lý lớp &amp; bài nộp</p>
                    </div>
                  </Link>
                )}

                {(isSuperAdmin || userRoles.includes("editor") || hasPerm("posts.create")) && (
                  <Link
                    href="/admin/blog"
                    prefetch={false}
                    className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 border border-white/10 transition-all flex items-center gap-3 cursor-pointer group"
                  >
                    <div className="p-2 rounded-xl bg-purple-400/20 text-purple-300 group-hover:scale-110 transition-transform shrink-0">
                      <Newspaper className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-white text-xs group-hover:text-purple-300 transition-colors">Soạn Thảo Bài Viết</p>
                      <p className="text-[10px] text-slate-300">Đăng tin tức &amp; bài giảng</p>
                    </div>
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* MAIN TABS NAVIGATION */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* LEFT 4 COLS: TAB MENU */}
            <div className="md:col-span-4 bg-white rounded-3xl p-4 border border-[#D9E8F8] shadow-xs space-y-2">
              {isStudent ? (
                <>
                  <button
                    onClick={() => setActiveTab("learning")}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer ${
                      activeTab === "learning"
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                        : "text-[#526987] hover:bg-emerald-50/60 hover:text-emerald-900"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <GraduationCap className="w-5 h-5 shrink-0" />
                      <span>Góc Học Tập &amp; Luyện Đề</span>
                    </div>
                    {studentData?.assignments && studentData.assignments.length > 0 && (
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          activeTab === "learning"
                            ? "bg-white text-emerald-700"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {studentData.assignments.length}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => setActiveTab("results")}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer ${
                      activeTab === "results"
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                        : "text-[#526987] hover:bg-emerald-50/60 hover:text-emerald-900"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <FileCheck2 className="w-5 h-5 shrink-0" />
                      <span>Lịch Sử &amp; Bảng Điểm</span>
                    </div>
                    {studentData?.submissions && studentData.submissions.length > 0 && (
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          activeTab === "results"
                            ? "bg-white text-emerald-700"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {studentData.submissions.length}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => setActiveTab("classes")}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer ${
                      activeTab === "classes"
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                        : "text-[#526987] hover:bg-emerald-50/60 hover:text-emerald-900"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Layers className="w-5 h-5 shrink-0" />
                      <span>Lớp Học Của Em</span>
                    </div>
                    {studentData?.classes && studentData.classes.length > 0 && (
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          activeTab === "classes"
                            ? "bg-white text-emerald-700"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {studentData.classes.length}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => setActiveTab("profile")}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer ${
                      activeTab === "profile"
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                        : "text-[#526987] hover:bg-emerald-50/60 hover:text-emerald-900"
                    }`}
                  >
                    <User className="w-5 h-5 shrink-0" />
                    <span>Thông Tin Cá Nhân</span>
                  </button>

                  <button
                    onClick={() => setActiveTab("password")}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer ${
                      activeTab === "password"
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                        : "text-[#526987] hover:bg-emerald-50/60 hover:text-emerald-900"
                    }`}
                  >
                    <Key className="w-5 h-5 shrink-0" />
                    <span>Đổi Mật Khẩu</span>
                  </button>

                  <button
                    onClick={() => setActiveTab("purchased")}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer ${
                      activeTab === "purchased"
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                        : "text-[#526987] hover:bg-emerald-50/60 hover:text-emerald-900"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <ShoppingBag className="w-5 h-5 shrink-0" />
                      <span>Sản Phẩm Đã Mua</span>
                    </div>
                    {entitlements.length > 0 && (
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          activeTab === "purchased"
                            ? "bg-white text-emerald-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {entitlements.length}
                      </span>
                    )}
                  </button>
                </>
              ) : (
                <>
                  {(canAccessAdmin || isSuperAdmin || isRootSuperAdmin || user?.role === "admin") && (
                    <Link
                      href="/admin"
                      className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl font-black text-sm bg-purple-700 text-white shadow-md shadow-purple-700/20 hover:bg-purple-800 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-2.5">
                        <ShieldCheck className="w-5 h-5 text-purple-200" />
                        <span>Trang Quản Trị (/admin)</span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-purple-200 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  )}

                  <button
                    onClick={() => setActiveTab("purchased")}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer ${
                      activeTab === "purchased"
                        ? "bg-[#1261FF] text-white shadow-md shadow-[#1261FF]/20"
                        : "text-[#526987] hover:bg-[#F5FAFF] hover:text-[#10234A]"
                    }`}
                  >
                    <ShoppingBag className="w-5 h-5" />
                    <span>Sản Phẩm Của Tôi ({entitlements.length})</span>
                  </button>

                  <button
                    onClick={() => setActiveTab("profile")}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer ${
                      activeTab === "profile"
                        ? "bg-[#1261FF] text-white shadow-md shadow-[#1261FF]/20"
                        : "text-[#526987] hover:bg-[#F5FAFF] hover:text-[#10234A]"
                    }`}
                  >
                    <User className="w-5 h-5" />
                    <span>Thông Tin Cá Nhân</span>
                  </button>

                  <button
                    onClick={() => setActiveTab("password")}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer ${
                      activeTab === "password"
                        ? "bg-[#1261FF] text-white shadow-md shadow-[#1261FF]/20"
                        : "text-[#526987] hover:bg-[#F5FAFF] hover:text-[#10234A]"
                    }`}
                  >
                    <Key className="w-5 h-5" />
                    <span>Đổi Mật Khẩu</span>
                  </button>
                </>
              )}
            </div>

            {/* RIGHT 8 COLS: TAB CONTENT */}
            <div className="md:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-[#D9E8F8] shadow-xs min-h-[400px]">
              
              {/* TAB: STUDENT LEARNING & PRACTICE */}
              {activeTab === "learning" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#10234A] flex items-center gap-2">
                      <GraduationCap className="w-5 h-5 text-emerald-600" />
                      <span>Góc Học Tập &amp; Luyện Đề Tự Do</span>
                    </h2>
                    <p className="text-xs text-[#526987]">
                      Em có thể tham gia luyện đề trực tuyến không giới hạn, làm bài tập được giao và xem giải thích chi tiết.
                    </p>
                  </div>

                  {/* PROMINENT PRACTICE ROOM CARD */}
                  <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-50 via-teal-50 to-blue-50 border border-emerald-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-2 max-w-xl">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-600 text-white">
                          Trực tuyến 24/7
                        </span>
                        <span className="text-xs text-emerald-800 font-bold">
                          Ngân hàng câu hỏi chuẩn GDPT mới
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-black text-slate-900">
                        Phòng Khảo Thí &amp; Luyện Tập Thông Minh
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Lựa chọn môn học (Tiếng Anh, Công nghệ...), chọn khối lớp và đề thi mong muốn để làm bài trực tiếp, nhận kết quả và lời giải tự động ngay sau khi nộp bài.
                      </p>
                    </div>

                    <Link href="/hoc-lieu/luyen-tap" className="shrink-0">
                      <Button className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-2xl text-xs sm:text-sm px-6 py-3 flex items-center gap-2 shadow-md shadow-emerald-600/20 active:scale-95 cursor-pointer">
                        <Sparkles className="w-4 h-4" />
                        <span>Vào Luyện Tập Ngay</span>
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>

                  {/* ASSIGNMENTS SECTION */}
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-blue-600" />
                        <span>Bài tập được giao ({studentData?.assignments?.length || 0})</span>
                      </h3>
                    </div>

                    {isLoadingStudent ? (
                      <div className="p-8 text-center text-xs text-slate-500 font-medium">
                        Đang đồng bộ danh sách bài tập từ lớp học...
                      </div>
                    ) : !studentData?.assignments || studentData.assignments.length === 0 ? (
                      <div className="p-8 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 text-center space-y-3">
                        <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                          <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-bold text-slate-800">
                            Hiện tại em không có bài tập nào cần nộp!
                          </p>
                          <p className="text-xs text-slate-500 max-w-md mx-auto">
                            Tất cả bài kiểm tra từ thầy cô sẽ tự động hiển thị tại đây khi được giao. Em hãy chủ động vào phòng luyện tập để rèn luyện thêm nhé.
                          </p>
                        </div>
                        <Link href="/hoc-lieu/luyen-tap" className="inline-block">
                          <Button variant="outline" className="border-emerald-300 text-emerald-800 hover:bg-emerald-50 font-bold rounded-xl text-xs px-4 py-2">
                            Luyện đề mở tự do →
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {studentData.assignments.map((item) => (
                          <div
                            key={item.id}
                            className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
                                  Hạn nộp: {item.due_time ? new Date(item.due_time).toLocaleDateString("vi-VN") : "Không giới hạn"}
                                </span>
                                {item.duration_minutes && (
                                  <span className="text-xs text-slate-500 flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {item.duration_minutes} phút
                                  </span>
                                )}
                              </div>
                              <h4 className="font-bold text-[#10234A] text-sm sm:text-base">
                                {item.title}
                              </h4>
                            </div>

                            <Link href="/hoc-lieu/luyen-tap">
                              <Button className="bg-[#1261FF] hover:bg-blue-700 text-white font-bold rounded-xl text-xs px-5 py-2.5 flex items-center gap-1.5 shadow-sm cursor-pointer">
                                <span>Làm Bài Ngay</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Button>
                            </Link>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB: STUDENT EXAM SUBMISSIONS & RESULTS */}
              {activeTab === "results" && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-extrabold text-[#10234A] flex items-center gap-2">
                        <FileCheck2 className="w-5 h-5 text-emerald-600" />
                        <span>Lịch Sử Làm Bài &amp; Bảng Điểm Đánh Giá</span>
                      </h2>
                      <p className="text-xs text-[#526987]">
                        Bảng điểm chi tiết, số câu trả lời chính xác và lời nhận xét đánh giá của thầy cô giáo.
                      </p>
                    </div>

                    {studentData?.stats?.averageScore != null && (
                      <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2 shrink-0">
                        <Award className="w-5 h-5 text-emerald-600" />
                        <div>
                          <p className="text-[10px] font-bold text-emerald-700 uppercase">Điểm trung bình</p>
                          <p className="text-base font-black text-emerald-950">{studentData.stats.averageScore} / 10</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {isLoadingStudent ? (
                    <div className="p-8 text-center text-xs text-slate-500 font-medium">
                      Đang đồng bộ kết quả làm bài của em...
                    </div>
                  ) : !studentData?.submissions || studentData.submissions.length === 0 ? (
                    <div className="p-8 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 text-center space-y-3">
                      <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                        <FileCheck2 className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-slate-800">
                          Em chưa có bài thi nào được ghi nhận
                        </p>
                        <p className="text-xs text-slate-500 max-w-md mx-auto">
                          Sau khi hoàn thành bài thi tại phòng luyện tập, điểm số và nhận xét sẽ được lưu tự động tại đây.
                        </p>
                      </div>
                      <Link href="/hoc-lieu/luyen-tap" className="inline-block">
                        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs px-5 py-2.5">
                          Vào làm bài ngay →
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {studentData.submissions.map((sub) => {
                        const isGraded = sub.status === "GRADED";
                        const formattedDate = sub.submitted_at
                          ? new Date(sub.submitted_at).toLocaleDateString("vi-VN", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "";

                        return (
                          <div
                            key={sub.id}
                            className="p-5 rounded-3xl border border-slate-200 bg-white hover:border-emerald-300 transition-all shadow-xs space-y-4"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                              <div className="space-y-1.5 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  {sub.subject && (
                                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                                      {sub.subject}
                                    </span>
                                  )}
                                  {sub.grade && (
                                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                                      {sub.grade}
                                    </span>
                                  )}
                                  <span
                                    className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded border ${
                                      isGraded
                                        ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                                        : "bg-amber-100 text-amber-800 border-amber-300"
                                    }`}
                                  >
                                    {isGraded ? "Đã chấm điểm" : "Chờ chấm"}
                                  </span>
                                  {formattedDate && (
                                    <span className="text-xs text-slate-400">
                                      Nộp lúc: {formattedDate}
                                    </span>
                                  )}
                                </div>

                                <h4 className="font-extrabold text-slate-900 text-base">
                                  {sub.exam_title || "Bài kiểm tra khảo sát năng lực"}
                                </h4>

                                <div className="flex items-center gap-4 text-xs text-slate-500 pt-0.5">
                                  <span>
                                    Số câu đúng: <strong className="text-emerald-700">{sub.correct_count}</strong>/{sub.total_questions} câu
                                  </span>
                                  {sub.duration_seconds ? (
                                    <span>
                                      Thời gian: <strong>{Math.round(sub.duration_seconds / 60)} phút</strong>
                                    </span>
                                  ) : null}
                                </div>
                              </div>

                              {/* SCORE BADGE */}
                              <div className="flex sm:flex-col items-baseline sm:items-end justify-between sm:justify-center p-3 sm:p-4 rounded-2xl bg-emerald-50 border border-emerald-200 shrink-0 min-w-[110px]">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                                  Điểm số
                                </span>
                                <div className="flex items-baseline gap-1">
                                  <span className="text-3xl font-black text-emerald-800">
                                    {sub.total_score}
                                  </span>
                                  <span className="text-xs font-bold text-emerald-600">
                                    /{sub.max_score || 10}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* TEACHER FEEDBACK */}
                            {sub.teacher_feedback && (
                              <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/90 text-xs space-y-1.5">
                                <div className="flex items-center gap-1.5 font-bold text-amber-900">
                                  <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                  <span>
                                    Lời phê của giáo viên {sub.teacher_name ? `(${sub.teacher_name})` : ""}:
                                  </span>
                                </div>
                                <p className="text-amber-950 font-medium italic pl-5 leading-relaxed">
                                  &ldquo;{sub.teacher_feedback}&rdquo;
                                </p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: STUDENT CLASSES */}
              {activeTab === "classes" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#10234A] flex items-center gap-2">
                      <Layers className="w-5 h-5 text-emerald-600" />
                      <span>Lớp Học &amp; Giáo Viên Phụ Trách</span>
                    </h2>
                    <p className="text-xs text-[#526987]">
                      Danh sách các lớp học chính thức mà em đã được tham gia trên hệ thống.
                    </p>
                  </div>

                  {isLoadingStudent ? (
                    <div className="p-8 text-center text-xs text-slate-500 font-medium">
                      Đang tải danh sách lớp học của em...
                    </div>
                  ) : !studentData?.classes || studentData.classes.length === 0 ? (
                    <div className="p-8 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 text-center space-y-3">
                      <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                        <Layers className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-slate-800">
                          Em chưa tham gia vào lớp học nào
                        </p>
                        <p className="text-xs text-slate-500 max-w-md mx-auto">
                          Thầy cô giáo bộ môn hoặc giáo viên chủ nhiệm sẽ thêm em vào danh sách lớp khi bắt đầu năm học hoặc các đợt khảo sát tập trung.
                        </p>
                        {studentData?.student?.student_code && (
                          <p className="text-xs font-mono font-bold text-emerald-700 pt-1">
                            Mã học sinh của em: {studentData.student.student_code}
                          </p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {studentData.classes.map((cls) => (
                        <div
                          key={cls.id}
                          className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200">
                              Mã lớp: {cls.class_code || "CHƯA CẬP NHẬT"}
                            </span>
                            <span className="text-xs text-emerald-600 font-bold">
                              {cls.membership_status === "active" ? "Đang học" : "Đã tham gia"}
                            </span>
                          </div>
                          <div>
                            <h4 className="font-extrabold text-[#10234A] text-base">
                              {cls.name}
                            </h4>
                            <p className="text-xs text-slate-500">
                              Niên khóa: {cls.school_year || "2025 - 2026"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 1: PURCHASED PRODUCTS */}
              {activeTab === "purchased" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#10234A] flex items-center gap-2">
                      <ShoppingBag className="w-5 h-5 text-[#1261FF]" />
                      <span>{isStudent ? "Kho Khóa Học &amp; Học Liệu Của Em" : "Kho Học Liệu &amp; Khóa Học Của Tôi"}</span>
                    </h2>
                    <p className="text-xs text-[#526987]">
                      {isStudent
                        ? "Tất cả các khóa học và học liệu em đã đăng ký sở hữu trên hệ thống."
                        : "Tất cả các khóa học, tài liệu và công cụ AI Thầy/Cô đã kích hoạt sở hữu trọn đời."}
                    </p>
                  </div>

                  {/* SECTION 1: KHÓA HỌC DÀNH CHO BẠN */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <PlayCircle className="w-4 h-4 text-emerald-600" />
                      <span>Khóa học đã đăng ký ({coursesList.length})</span>
                    </h3>

                    {coursesList.length === 0 ? (
                      <div className="p-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 text-center space-y-3">
                        <p className="text-xs text-slate-500 font-medium">
                          {isStudent
                            ? "Em chưa đăng ký khóa học nào. Hãy khám phá các khóa học để bắt đầu học tập ngay hôm nay!"
                            : "Thầy/Cô chưa đăng ký khóa học nào. Hãy khám phá các khóa học để bắt đầu học tập ngay hôm nay!"}
                        </p>
                        <Link href="/khoa-hoc" className="inline-block">
                          <Button className="bg-[#1261FF] hover:bg-[#0747C9] text-white font-bold rounded-xl text-xs px-4 py-2">
                            Khám phá khóa học ngay →
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {coursesList.map((item: UserEntitlement) => (
                          <div
                            key={item.id}
                            className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  Đã mở khóa
                                </span>
                                <span className="text-xs text-slate-500">
                                  Kích hoạt: {item.purchased_date}
                                </span>
                              </div>
                              <h4 className="font-bold text-[#10234A] text-base">
                                {item.product_title}
                              </h4>
                            </div>

                            <div className="flex items-center gap-2">
                              <Link href={`/khoa-hoc/${item.product_id}/hoc`}>
                                <Button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs px-5 py-2.5 flex items-center gap-1.5 shadow-sm cursor-pointer">
                                  <PlayCircle className="w-4 h-4" />
                                  <span>Vào Học Ngay</span>
                                </Button>
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* SECTION 2: TÀI NGUYÊN HỌC LIỆU */}
                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span>Kho Học liệu &amp; Tài nguyên ({resourcesList.length})</span>
                    </h3>

                    <div className="space-y-3">
                      {resourcesList.map((item: UserEntitlement) => (
                        <div
                          key={item.id}
                          className="p-4 rounded-2xl border border-blue-100 bg-blue-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
                                Sẵn sàng tải
                              </span>
                              <span className="text-xs text-slate-500">
                                {item.purchased_date}
                              </span>
                            </div>
                            <h4 className="font-bold text-[#10234A] text-sm">
                              {item.product_title}
                            </h4>
                          </div>

                          <Link href={`/hoc-lieu/${item.product_id}`}>
                            <Button variant="outline" className="border-blue-300 text-blue-700 hover:bg-blue-100 font-bold rounded-xl text-xs px-4 py-2 flex items-center gap-1.5 cursor-pointer">
                              <Download className="w-4 h-4" />
                              <span>Vào Xem / Tải về</span>
                            </Button>
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: PROFILE EDIT */}
              {activeTab === "profile" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#10234A]">Thông Tin Cá Nhân</h2>
                    <p className="text-xs text-[#526987]">
                      {isStudent
                        ? "Cập nhật tên hiển thị, thông tin trường lớp và số điện thoại liên hệ của em."
                        : "Cập nhật tên hiển thị, đơn vị công tác và thông tin giảng dạy của Thầy/Cô."}
                    </p>
                  </div>

                  {profileSuccessMsg && (
                    <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-700 flex items-center gap-2 font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{profileSuccessMsg}</span>
                    </div>
                  )}

                  {profileErrorMsg && (
                    <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-center gap-2 font-semibold">
                      <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>{profileErrorMsg}</span>
                    </div>
                  )}

                  <form onSubmit={handleProfileSubmit} className="space-y-4 max-w-md">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Họ và tên hiển thị</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Địa chỉ Email</label>
                      <input
                        type="email"
                        disabled
                        value={user?.email || ""}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-sm font-medium text-slate-500 cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Số điện thoại liên hệ</label>
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="0912 345 678"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {isStudent ? "Trường đang theo học" : "Trường / Đơn vị công tác"}
                      </label>
                      <input
                        type="text"
                        value={schoolName}
                        onChange={(e) => setSchoolName(e.target.value)}
                        placeholder={isStudent ? "Trường THCS..." : "Trường THCS Nguyễn Du"}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Cấp học</label>
                        <select
                          value={gradeLevel}
                          onChange={(e) => setGradeLevel(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="tieu-hoc">Tiểu học</option>
                          <option value="thcs">THCS</option>
                          <option value="thpt">THPT</option>
                          <option value="dai-hoc">Đại học / Khác</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {isStudent ? "Môn học quan tâm" : "Môn giảng dạy"}
                        </label>
                        <input
                          type="text"
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          placeholder={isStudent ? "Tiếng Anh, Tin học..." : "Toán, Tin học..."}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={isSubmittingProfile}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-6 py-2.5 text-xs cursor-pointer disabled:opacity-50"
                    >
                      {isSubmittingProfile ? "Đang lưu..." : "Lưu Thay Đổi Hồ Sơ"}
                    </Button>
                  </form>
                </div>
              )}

              {/* TAB 3: PASSWORD CHANGE */}
              {activeTab === "password" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#10234A]">Đổi Mật Khẩu Đăng Nhập</h2>
                    <p className="text-xs text-[#526987]">Vui lòng nhập mật khẩu mới ít nhất 6 ký tự để bảo mật tài khoản.</p>
                  </div>

                  {passwordStatus && (
                    <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-700 flex items-center gap-2 font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{passwordStatus}</span>
                    </div>
                  )}

                  {passwordError && (
                    <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-center gap-2 font-semibold">
                      <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>{passwordError}</span>
                    </div>
                  )}

                  <form onSubmit={handleChangePasswordSubmit} className="space-y-4 max-w-md">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Mật khẩu mới</label>
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Nhập lại mật khẩu mới</label>
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={isSubmittingPassword}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-6 py-2.5 text-xs cursor-pointer disabled:opacity-50"
                    >
                      {isSubmittingPassword ? "Đang đổi..." : "Cập Nhật Mật Khẩu Mới"}
                    </Button>
                  </form>
                </div>
              )}

            </div>
          </div>
        </Container>
      </main>

      <Footer />
    </div>
  );
}
