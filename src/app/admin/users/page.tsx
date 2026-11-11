"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Users,
  Plus,
  ShieldCheck,
  ShieldAlert,
  User,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  Search,
  Award,
  BookOpen,
  GraduationCap,
  FileEdit,
  Sparkles,
  Loader2,
  Check,
  RefreshCw,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDeleteModal } from "@/components/admin/ConfirmDeleteModal";

// Định nghĩa giao diện người dùng hiển thị
export interface AdminUser {
  id: string;
  full_name: string;
  email: string;
  role: string;
  roles?: { id?: string; code: string; name: string }[];
  role_codes?: string[];
  is_root?: boolean;
  school?: string;
  phone?: string;
  created_at?: string;
}

export interface RoleItem {
  id?: string;
  code: string;
  name: string;
  description?: string;
}

export interface CourseOption {
  id: string;
  title: string;
  slug: string;
  price?: number;
}

export interface UserEntitlementItem {
  id: string;
  user_id: string;
  product_type: string;
  product_id: string;
  product_title?: string;
  expires_at: string | null;
  created_at: string;
  is_lifetime?: boolean;
  is_expired?: boolean;
}

// 7 vai trò chuẩn RBAC 2.0
const DEFAULT_ROLES: RoleItem[] = [
  {
    id: "super_admin",
    code: "super_admin",
    name: "Quản Trị Viên Tối Cao (Super Admin)",
    description: "Toàn quyền hệ thống, quản lý cấu hình bảo mật và nhân sự cấp cao.",
  },
  {
    id: "content_admin",
    code: "content_admin",
    name: "Quản Trị Nội Dung (Content Admin)",
    description: "Toàn quyền quản lý khóa học, tài nguyên, đề thi và nội dung website.",
  },
  {
    id: "teacher_curriculum",
    code: "teacher_curriculum",
    name: "Giáo Viên Biên Soạn (Curriculum)",
    description: "Biên soạn giáo án điện tử, ngân hàng câu hỏi, ma trận đề thi.",
  },
  {
    id: "teacher_classroom",
    code: "teacher_classroom",
    name: "Giáo Viên Quản Lý Lớp (Classroom)",
    description: "Quản lý học sinh, danh sách lớp, chấm bài tập và theo dõi tiến độ.",
  },
  {
    id: "editor",
    code: "editor",
    name: "Người Đăng Bài / Biên Tập (Editor)",
    description: "Soạn thảo bài viết, tin tức chuyên môn và tài liệu học tập.",
  },
  {
    id: "parent",
    code: "parent",
    name: "Phụ Huynh (Parent)",
    description: "Theo dõi tiến độ học tập, bài tập và kết quả của con.",
  },
  {
    id: "student",
    code: "student",
    name: "Học Sinh (Student)",
    description: "Tham gia khóa học trực tuyến, làm bài tập và thi trắc nghiệm.",
  },
];

// Cấu hình nhãn & biểu tượng cho từng vai trò
const ROLE_CONFIG: Record<
  string,
  { label: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  super_admin: {
    label: "Super Admin",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-300",
    icon: ShieldAlert,
  },
  content_admin: {
    label: "Quản Trị Nội Dung",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
    icon: Award,
  },
  teacher_curriculum: {
    label: "GV Biên Soạn",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-300",
    icon: BookOpen,
  },
  teacher_classroom: {
    label: "GV Quản Lý Lớp",
    badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-300",
    icon: GraduationCap,
  },
  editor: {
    label: "Người Đăng Bài",
    badgeClass: "bg-purple-100 text-purple-800 border-purple-300",
    icon: FileEdit,
  },
  parent: {
    label: "Phụ Huynh",
    badgeClass: "bg-teal-100 text-teal-800 border-teal-300",
    icon: Users,
  },
  student: {
    label: "Học Sinh",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300",
    icon: Sparkles,
  },
  admin: {
    label: "Quản Trị Viên (Admin)",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-300",
    icon: ShieldAlert,
  },
  teacher: {
    label: "Giáo Viên",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-300",
    icon: GraduationCap,
  },
  member: {
    label: "Học Viên / Thành Viên",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-300",
    icon: User,
  },
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [availableRoles, setAvailableRoles] = useState<RoleItem[]>(DEFAULT_ROLES);
  const [availableCourses, setAvailableCourses] = useState<CourseOption[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState("all");

  // State Modal Thêm User Mới
  const [isNewUserModalOpen, setIsNewUserModalOpen] = useState(false);
  const [newFullName, setNewFullName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState("student");
  const [newSchool, setNewSchool] = useState("");
  const [isSubmittingNewUser, setIsSubmittingNewUser] = useState(false);

  // State Modal Phân Quyền Vai Trò (RBAC 2.0 Multi-Role)
  const [selectedUserForRoles, setSelectedUserForRoles] = useState<AdminUser | null>(null);
  const [tempRoleCodes, setTempRoleCodes] = useState<string[]>([]);
  const [isSavingRoles, setIsSavingRoles] = useState(false);

  // State Modal Cấp Quyền Truy Cập Khóa Học (Course Entitlements)
  const [selectedUserForCourses, setSelectedUserForCourses] = useState<AdminUser | null>(null);
  const [userEntitlements, setUserEntitlements] = useState<UserEntitlementItem[]>([]);
  const [isLoadingEntitlements, setIsLoadingEntitlements] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [durationMonths, setDurationMonths] = useState<number>(0); // 0 = Trọn đời
  const [isGrantingCourse, setIsGrantingCourse] = useState(false);
  const [revokingEntitlementId, setRevokingEntitlementId] = useState<string | null>(null);

  // State Modal Xóa User
  const [userToDelete, setUserToDelete] = useState<AdminUser | null>(null);
  const [isDeletingUser, setIsDeletingUser] = useState(false);

  // Feedback Notification
  const [feedbackMessage, setFeedbackMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // 1. Tải danh sách người dùng từ API
  const fetchUsers = useCallback(async () => {
    try {
      setIsLoadingUsers(true);
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const data = await res.json();
        if (data.users && Array.isArray(data.users)) {
          setUsers(data.users);
        }
      }
    } catch (err) {
      console.warn("Lỗi tải danh sách người dùng:", err);
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  // 2. Tải danh mục vai trò từ API
  const fetchRoles = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/roles");
      if (res.ok) {
        const data = await res.json();
        if (data.roles && Array.isArray(data.roles) && data.roles.length > 0) {
          setAvailableRoles(data.roles);
        }
      }
    } catch (err) {
      console.warn("Lỗi tải danh mục vai trò:", err);
    }
  }, []);

  // 3. Tải danh mục khóa học phục vụ cấp quyền
  const fetchCourses = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/courses");
      if (res.ok) {
        const data = await res.json();
        if (data.courses && Array.isArray(data.courses)) {
          setAvailableCourses(data.courses);
        }
      }
    } catch (err) {
      console.warn("Lỗi tải danh mục khóa học:", err);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
    fetchRoles();
    fetchCourses();
  }, [fetchUsers, fetchRoles, fetchCourses]);

  // Bộ lọc tìm kiếm & vai trò
  const filteredUsers = users.filter((u) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      query === "" ||
      u.full_name.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      (u.school && u.school.toLowerCase().includes(query));

    if (!matchesSearch) return false;
    if (filterRole === "all") return true;

    const roleCodes = u.role_codes || (u.roles ? u.roles.map((r) => r.code) : [u.role || "member"]);

    if (filterRole === "member") {
      return (
        roleCodes.length === 0 ||
        roleCodes.includes("member") ||
        u.role === "member"
      );
    }

    if (filterRole === "super_admin") {
      return (
        roleCodes.includes("super_admin") ||
        roleCodes.includes("admin") ||
        u.role === "admin" ||
        u.is_root
      );
    }

    return roleCodes.includes(filterRole) || u.role === filterRole;
  });

  // --- LOGIC PHÂN QUYỀN VAI TRÒ (RBAC 2.0) ---
  const openAssignRolesModal = (user: AdminUser) => {
    setSelectedUserForRoles(user);
    const existingCodes = (user.role_codes || (user.roles ? user.roles.map((r) => r.code) : [user.role || "member"]))
      .filter((c): c is string => Boolean(c) && c !== "member");

    if (user.is_root && !existingCodes.includes("super_admin")) {
      existingCodes.unshift("super_admin");
    }

    setTempRoleCodes(existingCodes);
  };

  const handleToggleRoleInModal = (roleCode: string) => {
    if (selectedUserForRoles?.is_root && roleCode === "super_admin") {
      return;
    }

    setTempRoleCodes((prev) => {
      if (prev.includes(roleCode)) {
        return prev.filter((c) => c !== roleCode);
      } else {
        return [...prev, roleCode];
      }
    });
  };

  const handleSaveUserRoles = async () => {
    if (!selectedUserForRoles) return;

    try {
      setIsSavingRoles(true);
      const res = await fetch("/api/admin/users/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUserForRoles.id,
          roleCodes: tempRoleCodes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể cập nhật vai trò người dùng.");
      }

      setFeedbackMessage({
        type: "success",
        text: data.message || `Đã cập nhật vai trò cho tài khoản ${selectedUserForRoles.email} thành công!`,
      });
      setTimeout(() => setFeedbackMessage(null), 4000);

      const updatedRoles = data.roles || [];
      const updatedRoleCodes = updatedRoles.map((r: any) => r.code) || tempRoleCodes;

      setUsers((prev) =>
        prev.map((u) =>
          u.id === selectedUserForRoles.id
            ? {
                ...u,
                roles: updatedRoles,
                role_codes: updatedRoleCodes,
                role: data.legacyRole || u.role,
              }
            : u
        )
      );

      setSelectedUserForRoles(null);
      await fetchUsers();
    } catch (err: any) {
      setFeedbackMessage({
        type: "error",
        text: err.message || "Lỗi thao tác lưu vai trò người dùng.",
      });
      setTimeout(() => setFeedbackMessage(null), 5000);
    } finally {
      setIsSavingRoles(false);
    }
  };

  // --- LOGIC CẤP QUYỀN TRUY CẬP KHÓA HỌC (COURSE ENTITLEMENTS) ---
  const openCourseEntitlementsModal = async (user: AdminUser) => {
    setSelectedUserForCourses(user);
    setSelectedCourseId(availableCourses[0]?.id || "");
    setDurationMonths(0);
    setIsLoadingEntitlements(true);

    try {
      const res = await fetch(`/api/admin/users/entitlements?userId=${encodeURIComponent(user.id)}`);
      if (res.ok) {
        const data = await res.json();
        setUserEntitlements(data.entitlements || []);
      }
    } catch (err) {
      console.warn("Lỗi tải danh sách khóa học của học viên:", err);
    } finally {
      setIsLoadingEntitlements(false);
    }
  };

  const handleGrantCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForCourses || !selectedCourseId) return;

    try {
      setIsGrantingCourse(true);
      const res = await fetch("/api/admin/users/entitlements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUserForCourses.id,
          productId: selectedCourseId,
          productType: "course",
          durationMonths: durationMonths,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể cấp quyền khóa học.");
      }

      setFeedbackMessage({
        type: "success",
        text: data.message || `Đã cấp quyền truy cập khóa học thành công cho ${selectedUserForCourses.email}!`,
      });
      setTimeout(() => setFeedbackMessage(null), 4500);

      // Nạp lại danh sách quyền sở hữu của user
      const entRes = await fetch(`/api/admin/users/entitlements?userId=${encodeURIComponent(selectedUserForCourses.id)}`);
      if (entRes.ok) {
        const entData = await entRes.json();
        setUserEntitlements(entData.entitlements || []);
      }
    } catch (err: any) {
      setFeedbackMessage({ type: "error", text: err.message || "Lỗi cấp quyền khóa học." });
      setTimeout(() => setFeedbackMessage(null), 5000);
    } finally {
      setIsGrantingCourse(false);
    }
  };

  const handleRevokeEntitlement = async (entitlementId: string, courseTitle?: string) => {
    if (!window.confirm(`Thầy/Cô có chắc chắn muốn thu hồi quyền truy cập khóa học "${courseTitle || "này"}"?`)) {
      return;
    }

    try {
      setRevokingEntitlementId(entitlementId);
      const res = await fetch(`/api/admin/users/entitlements?id=${encodeURIComponent(entitlementId)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể thu hồi quyền khóa học.");
      }

      setUserEntitlements((prev) => prev.filter((e) => e.id !== entitlementId));
      setFeedbackMessage({
        type: "success",
        text: data.message || "Đã thu hồi quyền truy cập khóa học thành công.",
      });
      setTimeout(() => setFeedbackMessage(null), 3500);
    } catch (err: any) {
      setFeedbackMessage({ type: "error", text: err.message || "Lỗi thu hồi quyền khóa học." });
      setTimeout(() => setFeedbackMessage(null), 4500);
    } finally {
      setRevokingEntitlementId(null);
    }
  };

  // --- LOGIC THÊM USER MỚI ---
  const handleAddUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) return;

    try {
      setIsSubmittingNewUser(true);
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: newFullName.trim() || newEmail.split("@")[0],
          email: newEmail.trim().toLowerCase(),
          school: newSchool.trim() || "Giáo viên",
          role:
            newRole === "super_admin" || newRole === "content_admin"
              ? "admin"
              : newRole.startsWith("teacher")
              ? "teacher"
              : newRole,
          roleCodes: [newRole],
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || "Không thể tạo tài khoản mới.");
      }

      setIsNewUserModalOpen(false);
      setNewFullName("");
      setNewEmail("");
      setNewRole("student");
      setNewSchool("");

      const successMsg = result.data?.tempPassword
        ? `Đã tạo tài khoản "${result.data.email}" thành công! Mật khẩu khởi tạo: ${result.data.tempPassword}`
        : "Đã thêm người dùng mới thành công!";
      setFeedbackMessage({ type: "success", text: successMsg });
      setTimeout(() => setFeedbackMessage(null), 5000);

      await fetchUsers();
    } catch (err: any) {
      setFeedbackMessage({ type: "error", text: err.message || "Lỗi thêm người dùng mới." });
      setTimeout(() => setFeedbackMessage(null), 5000);
    } finally {
      setIsSubmittingNewUser(false);
    }
  };

  // --- LOGIC XÓA USER ---
  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    setIsDeletingUser(true);
    try {
      const res = await fetch(`/api/admin/users?id=${encodeURIComponent(userToDelete.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể xóa người dùng.");
      }
      setFeedbackMessage({
        type: "success",
        text: `Đã xóa tài khoản "${userToDelete.email}" và dọn sạch dữ liệu liên quan!`,
      });
      setUserToDelete(null);
      setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id));
    } catch (err: any) {
      setFeedbackMessage({ type: "error", text: err.message || "Lỗi xóa người dùng." });
    } finally {
      setIsDeletingUser(false);
      setTimeout(() => setFeedbackMessage(null), 4000);
    }
  };

  // Render danh sách huy hiệu vai trò
  const renderUserRoleBadges = (u: AdminUser) => {
    if (u.is_root) {
      return (
        <span className="bg-rose-100 text-rose-800 border border-rose-300 px-3 py-1 rounded-full font-extrabold uppercase text-[10px] inline-flex items-center gap-1 shadow-2xs">
          <ShieldAlert className="w-3 h-3 text-rose-600" />
          Root Super Admin
        </span>
      );
    }

    const assignedRoles = u.roles && u.roles.length > 0
      ? u.roles
      : (u.role_codes || []).map((code) => ({ code, name: ROLE_CONFIG[code]?.label || code }));

    const visibleRoles = assignedRoles.filter((r) => r.code !== "member");

    if (visibleRoles.length === 0) {
      return (
        <span className="bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-full font-bold text-[10px] inline-flex items-center gap-1">
          <User className="w-3 h-3 text-slate-500" />
          Học viên / Thành viên
        </span>
      );
    }

    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {visibleRoles.map((r) => {
          const cfg = ROLE_CONFIG[r.code] || ROLE_CONFIG.member;
          const IconComp = cfg.icon;
          return (
            <span
              key={r.code}
              className={`${cfg.badgeClass} border px-2.5 py-0.5 rounded-full font-bold text-[10px] inline-flex items-center gap-1 shadow-2xs`}
              title={`Mã vai trò: ${r.code}`}
            >
              <IconComp className="w-3 h-3" />
              <span>{r.name || cfg.label}</span>
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6 font-sans">
      {/* PAGE TITLE BAR */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#D9E8F8] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-bold text-[#1261FF] uppercase tracking-wider bg-[#EAF5FF] px-3 py-1 rounded-full border border-[#D9E8F8]">
            Quản trị Người Dùng &amp; Phân Quyền RBAC 2.0
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10234A] flex items-center gap-2">
            <Users className="w-8 h-8 text-blue-600" />
            <span>Danh Sách Người Dùng ({users.length})</span>
          </h1>
          <p className="text-xs text-[#526987]">
            Tách biệt hoàn toàn: Phân quyền vai trò hệ thống (RBAC 2.0) và Cấp quyền truy cập khóa học / sản phẩm thương mại.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchUsers}
            disabled={isLoadingUsers}
            className="p-2.5 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
            title="Làm mới danh sách"
          >
            <RefreshCw className={`w-4 h-4 ${isLoadingUsers ? "animate-spin text-blue-600" : ""}`} />
          </button>
          <Button
            onClick={() => setIsNewUserModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl px-5 py-2.5 text-xs gap-1.5 shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm User Mới</span>
          </Button>
        </div>
      </div>

      {/* FEEDBACK ALERT MESSAGE */}
      {feedbackMessage && (
        <div
          className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2 border ${
            feedbackMessage.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {feedbackMessage.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{feedbackMessage.text}</span>
        </div>
      )}

      {/* FILTER & SEARCH BAR */}
      <div className="bg-white p-4 rounded-2xl border border-[#D9E8F8] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm theo họ tên, email hoặc trường đơn vị..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-semibold text-slate-500">Lọc theo vai trò:</span>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-900 cursor-pointer"
          >
            <option value="all">Tất cả vai trò</option>
            <option value="super_admin">Quản Trị Viên (Super Admin / Admin)</option>
            <option value="content_admin">Quản Trị Nội Dung (Content Admin)</option>
            <option value="teacher_classroom">GV Quản Lý Lớp &amp; Giảng Dạy</option>
            <option value="teacher_curriculum">GV Biên Soạn Đề Thi / Học Liệu</option>
            <option value="editor">Người Đăng Bài / Biên Tập (Editor)</option>
            <option value="parent">Phụ Huynh (Parent)</option>
            <option value="student">Học Sinh (Student)</option>
            <option value="member">Học Viên / Thành Viên (Member)</option>
          </select>
        </div>
      </div>

      {/* USERS TABLE */}
      <div className="bg-white rounded-3xl border border-[#D9E8F8] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5FAFF] border-b border-[#D9E8F8] text-[#526987] uppercase font-extrabold">
              <tr>
                <th className="py-4 px-6">Họ &amp; Tên / Email</th>
                <th className="py-4 px-6">Trường / Đơn vị</th>
                <th className="py-4 px-6">Vai trò (Role)</th>
                <th className="py-4 px-6">Ngày tham gia</th>
                <th className="py-4 px-6 text-right">Thao tác Quản trị</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAF5FF]">
              {isLoadingUsers ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600 mb-2" />
                    <span>Đang tải danh sách người dùng...</span>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    Không tìm thấy người dùng nào phù hợp với bộ lọc.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u: AdminUser) => (
                  <tr key={u.id} className="hover:bg-[#F5FAFF]/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#10234A] text-sm">{u.full_name}</span>
                        {u.is_root && (
                          <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 border border-rose-200">
                            ROOT
                          </span>
                        )}
                      </div>
                      <div className="text-[#526987] font-mono text-[11px]">{u.email}</div>
                    </td>

                    <td className="py-4 px-6 text-[#526987]">{u.school || "Giáo viên"}</td>

                    <td className="py-4 px-6">{renderUserRoleBadges(u)}</td>

                    <td className="py-4 px-6 text-[#526987]">{u.created_at || "23/09/2026"}</td>

                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2 flex-wrap">
                        {/* NÚT 1: PHÂN QUYỀN VAI TRÒ (RBAC 2.0) */}
                        <button
                          onClick={() => openAssignRolesModal(u)}
                          className="px-2.5 py-1.5 rounded-xl bg-blue-50 text-[#1261FF] hover:bg-blue-100 text-[11px] font-bold border border-blue-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs hover:shadow-xs"
                          title="Cấp quyền & lựa chọn vai trò (Admin, Giáo viên, Editor,...)"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Phân vai trò</span>
                        </button>

                        {/* NÚT 2: CẤP QUYỀN TRUY CẬP KHÓA HỌC (ENTITLEMENTS) */}
                        <button
                          onClick={() => openCourseEntitlementsModal(u)}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-bold border border-emerald-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs hover:shadow-xs"
                          title="Cấp quyền sở hữu và truy cập khóa học"
                        >
                          <GraduationCap className="w-3.5 h-3.5" />
                          <span>Cấp khóa học</span>
                        </button>

                        {/* NÚT 3: XÓA NGƯỜI DÙNG */}
                        <button
                          onClick={() => setUserToDelete(u)}
                          disabled={u.is_root}
                          className="p-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                          title={u.is_root ? "Không thể xóa tài khoản Root Super Admin" : "Xóa người dùng"}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: PHÂN QUYỀN VAI TRÒ RBAC 2.0 (MULTI-ROLE SELECTOR) */}
      {selectedUserForRoles && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#1261FF]" />
                  <span>Phân Quyền Vai Trò Hệ Thống (RBAC 2.0)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Tài khoản: <strong className="text-slate-800">{selectedUserForRoles.full_name}</strong>{" "}
                  <span className="font-mono text-[11px] text-slate-600">({selectedUserForRoles.email})</span>
                </p>
              </div>
              <button
                onClick={() => setSelectedUserForRoles(null)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
              <div className="text-xs text-slate-600 bg-blue-50 border border-blue-200 p-3.5 rounded-2xl leading-relaxed">
                💡 <strong>Phân quyền đa vai trò (Multi-Role):</strong> Một tài khoản có thể sở hữu cùng lúc nhiều vai trò (ví dụ: vừa là <strong>Giáo viên Quản Lý Lớp</strong>, vừa là <strong>GV Biên Soạn</strong> hoặc <strong>Quản Trị Viên</strong>). Hệ thống sẽ tự động cộng gộp toàn bộ các quyền tương ứng.
              </div>

              {selectedUserForRoles.is_root && (
                <div className="text-xs text-amber-800 bg-amber-50 border border-amber-300 p-3.5 rounded-2xl flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Tài khoản Root Super Admin:</strong> Vai trò Quản trị viên tối cao được bảo vệ cố định bởi biến máy chủ và không thể bị hủy kích hoạt.
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                {availableRoles.map((r) => {
                  const isChecked = tempRoleCodes.includes(r.code);
                  const isRootLocked = selectedUserForRoles.is_root && r.code === "super_admin";
                  const cfg = ROLE_CONFIG[r.code] || ROLE_CONFIG.member;
                  const IconComp = cfg.icon;

                  return (
                    <label
                      key={r.id || r.code}
                      onClick={() => {
                        if (isRootLocked) return;
                        handleToggleRoleInModal(r.code);
                      }}
                      className={`flex items-start gap-3.5 p-3.5 rounded-2xl border transition-all select-none ${
                        isRootLocked
                          ? "bg-slate-100 border-slate-300 cursor-not-allowed opacity-90"
                          : isChecked
                          ? "bg-blue-50/60 border-[#1261FF] shadow-xs cursor-pointer"
                          : "bg-white border-slate-200 hover:bg-slate-50 cursor-pointer"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        disabled={isRootLocked}
                        onChange={() => {}}
                        className="mt-1 w-4 h-4 text-[#1261FF] rounded-md focus:ring-0 cursor-pointer disabled:cursor-not-allowed"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <IconComp className="w-4 h-4 text-[#1261FF] shrink-0" />
                          <span className="font-extrabold text-xs text-slate-900">{r.name}</span>
                          <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                            {r.code}
                          </span>
                          {isRootLocked && (
                            <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                              Cố định Root
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                          {r.description || "Quyền hạn chuẩn theo phân quyền hệ thống."}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
              <div className="text-[11px] text-slate-500 font-medium">
                {tempRoleCodes.length === 0 ? (
                  <span className="text-slate-400">Chưa chọn vai trò (mặc định là Học viên / Thành viên)</span>
                ) : (
                  <span>
                    Đã chọn: <strong className="text-slate-800">{tempRoleCodes.length}</strong> vai trò
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedUserForRoles(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Hủy Bỏ
                </button>
                <button
                  type="button"
                  disabled={isSavingRoles}
                  onClick={handleSaveUserRoles}
                  className="px-5 py-2 rounded-xl bg-[#1261FF] hover:bg-blue-600 text-white text-xs font-extrabold flex items-center gap-2 shadow-md shadow-blue-500/20 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSavingRoles ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang lưu...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Lưu Phân Quyền Vai Trò</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: CẤP QUYỀN TRUY CẬP KHÓA HỌC (COURSE ENTITLEMENTS) */}
      {selectedUserForCourses && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-emerald-600" />
                  <span>Cấp Quyền Truy Cập Khóa Học</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Người nhận: <strong className="text-slate-800">{selectedUserForCourses.full_name}</strong>{" "}
                  <span className="font-mono text-[11px] text-slate-600">({selectedUserForCourses.email})</span>
                </p>
              </div>
              <button
                onClick={() => setSelectedUserForCourses(null)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
              {/* DANH SÁCH KHÓA HỌC ĐANG SỞ HỮU */}
              <div>
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-emerald-600" />
                  <span>Khóa học học viên đang sở hữu ({userEntitlements.length})</span>
                </h4>

                {isLoadingEntitlements ? (
                  <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl">
                    <Loader2 className="w-4 h-4 animate-spin mx-auto text-emerald-600 mb-1" />
                    Đang nạp danh sách quyền sở hữu...
                  </div>
                ) : userEntitlements.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    Học viên chưa được cấp quyền sở hữu khóa học nào.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {userEntitlements.map((ent) => (
                      <div
                        key={ent.id}
                        className="p-3 rounded-2xl border border-slate-200 bg-slate-50/50 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-slate-900 truncate">
                            {ent.product_title || ent.product_id}
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                            {ent.is_lifetime ? (
                              <span className="text-emerald-700 bg-emerald-100 font-bold px-2 py-0.5 rounded-full">
                                Quyền Trọn Đời
                              </span>
                            ) : ent.is_expired ? (
                              <span className="text-rose-700 bg-rose-100 font-bold px-2 py-0.5 rounded-full">
                                Đã Hết Hạn ({new Date(ent.expires_at!).toLocaleDateString("vi-VN")})
                              </span>
                            ) : (
                              <span className="text-blue-700 bg-blue-100 font-medium px-2 py-0.5 rounded-full flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                Hạn: {new Date(ent.expires_at!).toLocaleDateString("vi-VN")}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={revokingEntitlementId === ent.id}
                          onClick={() => handleRevokeEntitlement(ent.id, ent.product_title)}
                          className="px-2.5 py-1 text-[11px] font-bold text-rose-600 hover:text-rose-800 hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors cursor-pointer shrink-0"
                        >
                          {revokingEntitlementId === ent.id ? "Đang thu hồi..." : "Thu hồi"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* FORM CẤP QUYỀN KHÓA HỌC MỚI */}
              <form onSubmit={handleGrantCourseSubmit} className="pt-4 border-t border-slate-200 space-y-4">
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                  Cấp quyền truy cập khóa học mới
                </h4>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Chọn khóa học cần cấp quyền *
                  </label>
                  <select
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-900 focus:outline-none focus:border-emerald-600"
                  >
                    {availableCourses.length === 0 ? (
                      <option value="">Không có khóa học nào</option>
                    ) : (
                      availableCourses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Thời hạn quyền truy cập *
                  </label>
                  <select
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-900 focus:outline-none focus:border-emerald-600"
                  >
                    <option value={0}>Quyền Trọn Đời (Vĩnh viễn - Không giới hạn)</option>
                    <option value={12}>12 tháng (1 năm)</option>
                    <option value={6}>6 tháng</option>
                    <option value={3}>3 tháng</option>
                    <option value={1}>1 tháng (30 ngày)</option>
                  </select>
                </div>

                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-[11px] text-emerald-800">
                  🛡️ <strong>Lưu ý nghiệp vụ:</strong> Cấp quyền truy cập khóa học sẽ ghi nhận trực tiếp vào bảng <code>user_entitlements</code>. Thao tác này hoàn toàn độc lập với phân quyền vai trò quản trị (RBAC).
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedUserForCourses(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    disabled={isGrantingCourse || !selectedCourseId}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-2 shadow-md shadow-emerald-600/20 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isGrantingCourse ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang cấp quyền...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Xác Nhận Cấp Quyền Khóa Học</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: THÊM USER MỚI */}
      {isNewUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-lg">Thêm User / Học Viên Mới</h3>
              <button
                onClick={() => setIsNewUserModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddUserSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Họ và tên</label>
                <input
                  type="text"
                  required
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 font-medium text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Địa chỉ Email</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="user@gmail.com"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 font-medium text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Vai trò khởi tạo (Role)</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-900 cursor-pointer"
                >
                  <option value="student">Học Sinh / Thành viên (student)</option>
                  <option value="teacher_classroom">Giáo Viên Quản Lý Lớp &amp; Giảng Dạy (teacher_classroom)</option>
                  <option value="teacher_curriculum">Giáo Viên Biên Soạn Đề Thi / Học Liệu (teacher_curriculum)</option>
                  <option value="editor">Người Đăng Bài / Biên Tập (editor)</option>
                  <option value="content_admin">Quản Trị Nội Dung (content_admin)</option>
                  <option value="super_admin">Quản Trị Viên Tối Cao (super_admin)</option>
                  <option value="parent">Phụ Huynh (parent)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Trường công tác</label>
                <input
                  type="text"
                  value={newSchool}
                  onChange={(e) => setNewSchool(e.target.value)}
                  placeholder="Trường THCS / THPT..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-900"
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmittingNewUser}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs cursor-pointer disabled:opacity-50"
              >
                {isSubmittingNewUser ? "Đang xử lý..." : "Lưu User Mới"}
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: CONFIRM DELETE USER */}
      <ConfirmDeleteModal
        isOpen={!!userToDelete}
        onClose={() => setUserToDelete(null)}
        onConfirm={confirmDeleteUser}
        isDeleting={isDeletingUser}
        title="Xác nhận xóa tài khoản người dùng"
        itemName={userToDelete?.full_name || userToDelete?.email || "Người dùng"}
        itemType="Tài khoản"
        description="Bạn có chắc chắn muốn xóa tài khoản này khỏi hệ thống? Thao tác này sẽ dọn dẹp sạch toàn bộ dữ liệu phụ thuộc để bảo vệ tính toàn vẹn và triệt tiêu hoàn toàn dữ liệu mồ côi (orphan data)."
        cascadeItems={[
          "Tài khoản đăng nhập Auth và hồ sơ người dùng (Profiles)",
          "Toàn bộ giỏ hàng và danh mục đang chờ thanh toán",
          "Lịch sử và tiến trình học tập của các khóa học (Course Progress)",
          "Quyền ghi danh và chứng chỉ đã cấp (Course Enrollments)",
        ]}
      />
    </div>
  );
}
