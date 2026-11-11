"use client";

import React, { useState, useEffect, useMemo } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import {
  ShieldCheck,
  Users,
  UserPlus,
  Search,
  Filter,
  CheckCircle2,
  Trash2,
  X,
  GraduationCap,
  FileEdit,
  ShieldAlert,
  RefreshCw,
  Loader2,
  BookOpen,
  Award,
  Layers,
  Lock,
  Unlock,
  Check,
  AlertTriangle,
  Settings,
  UserCheck,
  School,
  Sparkles,
} from "lucide-react";
import { ConfirmDeleteModal } from "@/components/admin/ConfirmDeleteModal";
import { useAuth } from "@/context/AuthContext";

// Định nghĩa 7 vai trò chuẩn
export interface RoleDefinition {
  id: string;
  code: string;
  name: string;
  description?: string;
  is_system?: boolean;
  user_count?: number;
}

// Định nghĩa 28 quyền chuẩn
export interface PermissionDefinition {
  id: string;
  module: string;
  code: string;
  name: string;
  description?: string;
}

// User item hiển thị trong bảng
export interface UserItem {
  id: string;
  name: string;
  email: string;
  role: string; // di sản
  roles?: { id?: string; code: string; name: string }[];
  role_codes?: string[];
  status: "active" | "inactive";
  school?: string;
  phone?: string;
  created_at: string;
}

// Phân công giáo viên
export interface TeacherAssignment {
  id: string;
  class_id?: string;
  teacher_id?: string;
  subject_id?: string;
  role?: string;
  is_active?: boolean;
  created_at?: string;
  classes?: { id: string; name: string; grade_level?: number; academic_year?: string };
  subjects?: { id: string; name: string; code?: string };
  profiles?: { id: string; full_name?: string; email?: string; school_name?: string };
}

// Cấu hình màu sắc & icon cho 7 vai trò chuẩn
const ROLE_CONFIG: Record<
  string,
  { label: string; badgeClass: string; borderClass: string; bgSoft: string; icon: any }
> = {
  super_admin: {
    label: "Super Admin (Tối Cao)",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-300",
    borderClass: "border-rose-400",
    bgSoft: "bg-rose-50",
    icon: ShieldAlert,
  },
  content_admin: {
    label: "Quản Trị Nội Dung",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
    borderClass: "border-amber-400",
    bgSoft: "bg-amber-50",
    icon: Award,
  },
  teacher_curriculum: {
    label: "GV Biên Soạn",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-300",
    borderClass: "border-blue-400",
    bgSoft: "bg-blue-50",
    icon: BookOpen,
  },
  teacher_classroom: {
    label: "GV Quản Lý Lớp",
    badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-300",
    borderClass: "border-indigo-400",
    bgSoft: "bg-indigo-50",
    icon: GraduationCap,
  },
  editor: {
    label: "Người Đăng Bài",
    badgeClass: "bg-purple-100 text-purple-800 border-purple-300",
    borderClass: "border-purple-400",
    bgSoft: "bg-purple-50",
    icon: FileEdit,
  },
  parent: {
    label: "Phụ Huynh",
    badgeClass: "bg-teal-100 text-teal-800 border-teal-300",
    borderClass: "border-teal-400",
    bgSoft: "bg-teal-50",
    icon: Users,
  },
  student: {
    label: "Học Sinh",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300",
    borderClass: "border-emerald-400",
    bgSoft: "bg-emerald-50",
    icon: Sparkles,
  },
  admin: {
    label: "Quản Trị Viên (Admin)",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-300",
    borderClass: "border-rose-400",
    bgSoft: "bg-rose-50",
    icon: ShieldAlert,
  },
  teacher: {
    label: "Giáo Viên",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-300",
    borderClass: "border-blue-400",
    bgSoft: "bg-blue-50",
    icon: GraduationCap,
  },
  member: {
    label: "Thành Viên",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-300",
    borderClass: "border-slate-300",
    bgSoft: "bg-slate-50",
    icon: Users,
  },
};

// Phân nhóm hiển thị 5 module cho 28 mã quyền
const MODULE_GROUPS: Record<string, { label: string; icon: any; color: string }> = {
  system: { label: "1. Hệ Thống & Quản Trị Cốt Lõi (6 Quyền)", icon: Settings, color: "text-rose-600" },
  curriculum: { label: "2. Học Liệu & Đề Thi Khảo Thí (7 Quyền)", icon: BookOpen, color: "text-blue-600" },
  classes: { label: "3. Lớp Học & Giảng Dạy (7 Quyền)", icon: GraduationCap, color: "text-indigo-600" },
  student: { label: "4. Học Sinh & Học Tập (4 Quyền)", icon: Sparkles, color: "text-emerald-600" },
  parent: { label: "5. Phụ Huynh & Bài Viết (4 Quyền)", icon: Users, color: "text-teal-600" },
  articles: { label: "5. Phụ Huynh & Bài Viết (4 Quyền)", icon: FileEdit, color: "text-purple-600" },
};

export default function AdminPhanQuyenPage() {
  const { isSuperAdmin, hasPerm, isLoading: isAuthLoading } = useAuth();
  const canManageRbac = isSuperAdmin || hasPerm("roles.manage") || hasPerm("users.assign_roles");

  const [activeTab, setActiveTab] = useState<"users" | "matrix" | "scopes">("users");

  // State người dùng
  const [users, setUsers] = useState<UserItem[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");

  // State Role Studio & Permissions Matrix
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [permissions, setPermissions] = useState<PermissionDefinition[]>([]);
  const [rolePermMatrix, setRolePermMatrix] = useState<Set<string>>(new Set()); // Key: `${roleId}_${permissionId}`
  const [isLoadingMatrix, setIsLoadingMatrix] = useState(false);
  const [isUpdatingPerm, setIsUpdatingPerm] = useState<string | null>(null);

  // State Phân công giáo viên
  const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);
  const [classesList, setClassesList] = useState<any[]>([]);
  const [subjectsList, setSubjectsList] = useState<any[]>([]);
  const [isLoadingScopes, setIsLoadingScopes] = useState(false);

  // Alerts
  const [alertInfo, setAlertInfo] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Modal gán đa vai trò
  const [selectedUserForRoles, setSelectedUserForRoles] = useState<UserItem | null>(null);
  const [tempUserRoleCodes, setTempUserRoleCodes] = useState<string[]>([]);
  const [isSavingUserRoles, setIsSavingUserRoles] = useState(false);

  // Modal tạo người dùng mới
  const [isNewUserModalOpen, setIsNewUserModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newSchool, setNewSchool] = useState("");
  const [newRole, setNewRole] = useState<string>("member");
  const [isSubmittingNewUser, setIsSubmittingNewUser] = useState(false);

  // Modal xóa người dùng
  const [userToDelete, setUserToDelete] = useState<UserItem | null>(null);
  const [isDeletingUser, setIsDeletingUser] = useState(false);

  // 1. Tải danh sách người dùng
  const fetchUsers = async () => {
    try {
      setIsLoadingUsers(true);
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const data = await res.json();
        if (data.users && Array.isArray(data.users)) {
          setUsers(
            data.users.map((u: any) => ({
              id: u.id,
              name: u.full_name || "Chưa đặt tên",
              email: u.email || "user@giaoviencongnghe.com",
              role: u.role || "member",
              roles: u.roles || [],
              role_codes: u.role_codes || (u.roles ? u.roles.map((r: any) => r.code) : [u.role || "member"]),
              status: "active",
              school: u.school,
              phone: u.phone,
              created_at: u.created_at || new Date().toLocaleDateString("vi-VN"),
            }))
          );
        }
      }
    } catch (err) {
      console.warn("Lỗi tải danh sách người dùng:", err);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  // 2. Tải ma trận Role Studio
  const fetchRoleMatrix = async () => {
    try {
      setIsLoadingMatrix(true);
      const res = await fetch("/api/admin/roles");
      if (res.ok) {
        const data = await res.json();
        if (data.roles) setRoles(data.roles);
        if (data.permissions) setPermissions(data.permissions);

        if (data.rolePermissions && Array.isArray(data.rolePermissions)) {
          const matrixSet = new Set<string>();
          data.rolePermissions.forEach((rp: { role_id: string; permission_id: string }) => {
            matrixSet.add(`${rp.role_id}_${rp.permission_id}`);
          });
          setRolePermMatrix(matrixSet);
        }
      }
    } catch (err) {
      console.warn("Lỗi tải Role Studio Matrix:", err);
    } finally {
      setIsLoadingMatrix(false);
    }
  };

  // 3. Tải dữ liệu phạm vi giáo viên
  const fetchScopes = async () => {
    try {
      setIsLoadingScopes(true);
      const res = await fetch("/api/admin/teachers/assignments");
      if (res.ok) {
        const data = await res.json();
        setAssignments(data.assignments || []);
        setClassesList(data.classes || []);
        setSubjectsList(data.subjects || []);
      }
    } catch (err) {
      console.warn("Lỗi tải phân công giảng dạy:", err);
    } finally {
      setIsLoadingScopes(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchRoleMatrix();
  }, []);

  useEffect(() => {
    if (activeTab === "scopes" && assignments.length === 0) {
      fetchScopes();
    }
  }, [activeTab]);

  const showAlert = (type: "success" | "error", text: string) => {
    setAlertInfo({ type, text });
    setTimeout(() => setAlertInfo(null), 4500);
  };

  // Toggle bật/tắt quyền trong Role Studio
  const handleTogglePermission = async (role: RoleDefinition, perm: PermissionDefinition) => {
    const key = `${role.id}_${perm.id}`;
    const currentlyGranted = rolePermMatrix.has(key);
    const nextGranted = !currentlyGranted;

    // Ràng buộc bảo vệ quyền cốt lõi của super_admin
    if (
      role.code === "super_admin" &&
      !nextGranted &&
      ["system.settings", "roles.manage", "users.manage", "users.assign_roles"].includes(perm.code)
    ) {
      showAlert(
        "error",
        `Bảo vệ an toàn: Không thể tước quyền cốt lõi [${perm.code}] của Quản trị viên tối cao (Super Admin)!`
      );
      return;
    }

    // Cập nhật optimistic UI
    setIsUpdatingPerm(key);
    const updatedMatrix = new Set(rolePermMatrix);
    if (nextGranted) {
      updatedMatrix.add(key);
    } else {
      updatedMatrix.delete(key);
    }
    setRolePermMatrix(updatedMatrix);

    try {
      const res = await fetch("/api/admin/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roleId: role.id,
          permissionId: perm.id,
          isGranted: nextGranted,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        // Rollback nếu lỗi
        setRolePermMatrix(rolePermMatrix);
        throw new Error(data.error || "Không thể cập nhật quyền vai trò.");
      }

      showAlert(
        "success",
        nextGranted
          ? `Đã kích hoạt quyền [${perm.code}] cho vai trò [${role.name}]!`
          : `Đã thu hồi quyền [${perm.code}] khỏi vai trò [${role.name}]!`
      );
    } catch (err: any) {
      showAlert("error", err.message || "Lỗi cập nhật quyền.");
    } finally {
      setIsUpdatingPerm(null);
    }
  };

  // Mở modal gán vai trò cho User
  const openAssignRolesModal = (user: UserItem) => {
    setSelectedUserForRoles(user);
    // Chỉ nạp các mã vai trò RBAC chuẩn, loại bỏ 'member' vì member là nhãn trạng thái mặc định
    const currentCodes = (user.role_codes || []).filter((c) => c && c !== "member");
    setTempUserRoleCodes(currentCodes);
  };

  // Toggle chọn vai trò trong modal
  const handleToggleRoleInModal = (roleCode: string) => {
    setTempUserRoleCodes((prev) => {
      if (prev.includes(roleCode)) {
        return prev.filter((c) => c !== roleCode);
      } else {
        return [...prev, roleCode];
      }
    });
  };

  // Lưu danh sách đa vai trò cho người dùng
  const handleSaveUserRoles = async () => {
    if (!selectedUserForRoles) return;

    try {
      setIsSavingUserRoles(true);
      const res = await fetch("/api/admin/users/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUserForRoles.id,
          roleCodes: tempUserRoleCodes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể lưu phân vai trò.");
      }

      showAlert("success", data.message || "Đã cập nhật phân quyền người dùng thành công!");

      // Cập nhật ngay tức thì vào danh sách users tại frontend
      if (data.roles && Array.isArray(data.roles)) {
        setUsers((prev) =>
          prev.map((u) => {
            if (u.id === selectedUserForRoles.id) {
              return {
                ...u,
                roles: data.roles,
                role_codes: data.roles.map((r: any) => r.code),
                role: data.legacyRole || u.role,
              };
            }
            return u;
          })
        );
      }

      setSelectedUserForRoles(null);
      await fetchUsers();
      await fetchRoleMatrix();
    } catch (err: any) {
      showAlert("error", err.message || "Lỗi lưu vai trò người dùng.");
    } finally {
      setIsSavingUserRoles(false);
    }
  };

  // Thêm người dùng mới
  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;

    try {
      setIsSubmittingNewUser(true);
      const standardRole =
        newRole === "admin"
          ? "super_admin"
          : newRole === "teacher"
          ? "teacher_classroom"
          : newRole === "editor"
          ? "editor"
          : "student";

      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: newName.trim(),
          email: newEmail.trim().toLowerCase(),
          school: newSchool.trim(),
          role: newRole,
          roleCodes: [standardRole],
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || "Không thể tạo tài khoản mới.");
      }

      await fetchUsers();
      await fetchRoleMatrix();
      setIsNewUserModalOpen(false);
      setNewName("");
      setNewEmail("");
      setNewSchool("");
      setNewRole("member");

      const successMsg = result.data?.tempPassword
        ? `Đã tạo tài khoản "${result.data.email}" thành công! Mật khẩu khởi tạo: ${result.data.tempPassword}`
        : "Đã thêm người dùng mới và khởi tạo phân quyền RBAC thành công!";
      showAlert("success", successMsg);
    } catch (err: any) {
      showAlert("error", err.message || "Lỗi thêm người dùng.");
    } finally {
      setIsSubmittingNewUser(false);
    }
  };

  // Xóa người dùng (bảo vệ Super Admin)
  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    setIsDeletingUser(true);

    try {
      const res = await fetch(`/api/admin/users?id=${encodeURIComponent(userToDelete.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể xóa tài khoản người dùng.");
      }
      setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id));
      showAlert("success", `Đã xóa tài khoản "${userToDelete.email}" và dữ liệu liên quan thành công.`);
      setUserToDelete(null);
      await fetchRoleMatrix();
    } catch (err: any) {
      showAlert("error", err.message || "Lỗi xóa người dùng.");
    } finally {
      setIsDeletingUser(false);
    }
  };

  // Filter người dùng
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch =
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.school && u.school.toLowerCase().includes(searchTerm.toLowerCase()));

      let matchesRole = true;
      if (roleFilter !== "all") {
        matchesRole = Boolean(
          (u.role_codes && u.role_codes.includes(roleFilter)) ||
          u.role === roleFilter ||
          (roleFilter === "admin" && (u.role_codes?.includes("super_admin") || u.role_codes?.includes("content_admin"))) ||
          (roleFilter === "teacher" &&
            (u.role_codes?.includes("teacher_curriculum") || u.role_codes?.includes("teacher_classroom")))
        );
      }
      return matchesSearch && matchesRole;
    });
  }, [users, searchTerm, roleFilter]);

  // Nhóm permissions theo module
  const groupedPermissions = useMemo(() => {
    const groups: Record<string, PermissionDefinition[]> = {
      system: [],
      curriculum: [],
      classes: [],
      student: [],
      parent: [],
    };

    permissions.forEach((p) => {
      if (p.module === "system") groups.system.push(p);
      else if (p.module === "curriculum" || p.module === "questions") groups.curriculum.push(p);
      else if (p.module === "classes" || p.module === "assignments" || p.module === "submissions" || p.module === "students")
        groups.classes.push(p);
      else if (p.module === "student") groups.student.push(p);
      else groups.parent.push(p);
    });

    return groups;
  }, [permissions]);

  if (isAuthLoading) {
    return (
      <AdminLayout>
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-[#1261FF] animate-spin" />
          <p className="text-xs font-bold text-slate-500">Đang kiểm tra quyền truy cập hệ thống...</p>
        </div>
      </AdminLayout>
    );
  }

  if (!canManageRbac) {
    return (
      <AdminLayout>
        <div className="max-w-lg mx-auto my-12 bg-white rounded-3xl p-8 border border-slate-200 shadow-xl text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">Quyền Hạn Không Đủ</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Role Studio &amp; Phân Quyền Hệ Thống chỉ dành cho Quản trị viên cấp cao (Super Admin) hoặc tài khoản được cấp quyền roles.manage / users.assign_roles.
          </p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Title Bar & Quick Stats */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#D9E8F8] shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#1261FF] uppercase tracking-wider bg-[#EAF5FF] px-3 py-1 rounded-full border border-[#D9E8F8]">
                Lõi Phân Quyền Động (RBAC 2.0)
              </span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> 7 Vai Trò Chuẩn • 28 Mã Quyền
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10234A] flex items-center gap-2">
              <ShieldCheck className="w-8 h-8 text-[#1261FF]" />
              <span>Role Studio & Phân Quyền Hệ Thống</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#526987] max-w-3xl leading-relaxed">
              Quản lý danh sách người dùng, cấp đa vai trò (Multi-Role), kiểm soát ma trận 28 mã quyền Supabase và theo dõi phạm vi phân công giáo viên theo môn học và khối lớp.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => {
                fetchUsers();
                fetchRoleMatrix();
                if (activeTab === "scopes") fetchScopes();
              }}
              className="p-3 rounded-2xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors shadow-xs"
              title="Làm mới dữ liệu toàn hệ thống"
            >
              <RefreshCw className={`w-4 h-4 ${isLoadingUsers || isLoadingMatrix ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={() => setIsNewUserModalOpen(true)}
              className="bg-[#1261FF] hover:bg-blue-600 text-white font-extrabold rounded-2xl px-5 py-3 text-xs sm:text-sm flex items-center gap-2 shadow-md shadow-blue-500/20 transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Thêm Người Dùng Mới</span>
            </button>
          </div>
        </div>

        {/* Alert Notification */}
        {alertInfo && (
          <div
            className={`p-4 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm animate-in fade-in ${
              alertInfo.type === "success"
                ? "bg-emerald-50 border border-emerald-300 text-emerald-900"
                : "bg-rose-50 border border-rose-300 text-rose-900"
            }`}
          >
            {alertInfo.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{alertInfo.text}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab("users")}
            className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "users"
                ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Quản Lý Người Dùng & Đa Vai Trò ({users.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("matrix")}
            className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "matrix"
                ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Role Studio – Ma Trận Phân Quyền (7x28)</span>
          </button>
          <button
            onClick={() => setActiveTab("scopes")}
            className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "scopes"
                ? "bg-[#1261FF] text-white shadow-md shadow-blue-500/20"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Phạm Vi Giáo Viên & Lớp Học</span>
          </button>
        </div>

        {/* TAB 1: NGƯỜI DÙNG & ĐA VAI TRÒ */}
        {activeTab === "users" && (
          <div className="space-y-4">
            {/* Search & Filter Toolbar */}
            <div className="bg-white p-4 rounded-3xl border border-[#D9E8F8] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Tìm theo họ tên, email, trường học..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#1261FF] focus:bg-white transition-all"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <span className="text-xs font-semibold text-slate-500">Lọc vai trò:</span>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="px-3 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#1261FF]"
                >
                  <option value="all">Tất cả vai trò</option>
                  <option value="super_admin">Quản Trị Viên Tối Cao</option>
                  <option value="content_admin">Quản Trị Nội Dung</option>
                  <option value="teacher_curriculum">GV Biên Soạn</option>
                  <option value="teacher_classroom">GV Quản Lý Lớp</option>
                  <option value="editor">Người Đăng Bài</option>
                  <option value="parent">Phụ Huynh</option>
                  <option value="student">Học Sinh</option>
                </select>
              </div>
            </div>

            {/* Table Users */}
            <div className="bg-white rounded-3xl border border-[#D9E8F8] shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                      <th className="py-4 px-6">Người Dùng</th>
                      <th className="py-4 px-6">Các Vai Trò Được Cấp (Multi-Role)</th>
                      <th className="py-4 px-6">Trường / Đơn Vị</th>
                      <th className="py-4 px-6">Ngày Tạo</th>
                      <th className="py-4 px-6 text-right">Thao Tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {isLoadingUsers ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-400">
                          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#1261FF]" />
                          <span>Đang tải danh sách người dùng...</span>
                        </td>
                      </tr>
                    ) : filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-400">
                          Không tìm thấy người dùng nào phù hợp.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((user) => {
                        const roleCodes =
                          user.role_codes && user.role_codes.length > 0 ? user.role_codes : [user.role];
                        const isPrimarySuperAdmin = roleCodes.includes("super_admin");

                        return (
                          <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                            {/* Cột 1: Thông tin người dùng */}
                            <td className="py-4 px-6">
                              <div className="flex items-center gap-3">
                                <div
                                  className={`w-9 h-9 rounded-2xl flex items-center justify-center font-bold text-sm ${
                                    isPrimarySuperAdmin
                                      ? "bg-rose-100 text-rose-700 border border-rose-300"
                                      : "bg-blue-100 text-blue-700 border border-blue-200"
                                  }`}
                                >
                                  {user.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-extrabold text-slate-900 flex items-center gap-1.5">
                                    <span>{user.name}</span>
                                    {isPrimarySuperAdmin && (
                                      <span className="text-[10px] bg-rose-50 text-rose-700 border border-rose-200 px-1.5 py-0.5 rounded-md font-bold">
                                        Super Admin
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-400 font-medium">{user.email}</div>
                                </div>
                              </div>
                            </td>

                            {/* Cột 2: Badges đa vai trò */}
                            <td className="py-4 px-6">
                              <div className="flex flex-wrap items-center gap-1.5 max-w-md">
                                {roleCodes.map((code) => {
                                  const cfg = ROLE_CONFIG[code] || ROLE_CONFIG.member;
                                  const IconComponent = cfg.icon;
                                  return (
                                    <span
                                      key={code}
                                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-xl border ${cfg.badgeClass}`}
                                    >
                                      <IconComponent className="w-3 h-3" />
                                      <span>{cfg.label}</span>
                                    </span>
                                  );
                                })}
                              </div>
                            </td>

                            {/* Cột 3: Trường học */}
                            <td className="py-4 px-6 font-medium text-slate-600">
                              <div className="flex items-center gap-1.5">
                                <School className="w-3.5 h-3.5 text-slate-400" />
                                <span>{user.school || "Chưa cập nhật"}</span>
                              </div>
                            </td>

                            {/* Cột 4: Ngày tạo */}
                            <td className="py-4 px-6 font-medium text-slate-500 text-[11px]">
                              {user.created_at}
                            </td>

                            {/* Cột 5: Thao tác */}
                            <td className="py-4 px-6 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => openAssignRolesModal(user)}
                                  className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1261FF] font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-blue-200"
                                  title="Gán hoặc thu hồi vai trò"
                                >
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  <span>Phân Vai Trò</span>
                                </button>
                                <button
                                  onClick={() => setUserToDelete(user)}
                                  className="p-1.5 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                                  title="Xóa tài khoản"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ROLE STUDIO – MA TRẬN 7x28 */}
        {activeTab === "matrix" && (
          <div className="space-y-6">
            {/* Header 7 vai trò cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
              {roles.map((r) => {
                const cfg = ROLE_CONFIG[r.code] || ROLE_CONFIG.member;
                const IconComponent = cfg.icon;

                // Tính số quyền kích hoạt của role
                let permCount = 0;
                permissions.forEach((p) => {
                  if (rolePermMatrix.has(`${r.id}_${p.id}`)) permCount++;
                });

                return (
                  <div
                    key={r.id}
                    className={`p-4 rounded-3xl border ${cfg.borderClass} ${cfg.bgSoft} flex flex-col justify-between shadow-2xs`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`p-2 rounded-xl bg-white border border-slate-200 shadow-2xs`}>
                          <IconComponent className="w-4 h-4 text-[#1261FF]" />
                        </span>
                        {r.is_system && (
                          <span className="text-[10px] font-extrabold uppercase tracking-wider bg-slate-200/80 text-slate-700 px-2 py-0.5 rounded-md">
                            Hệ thống
                          </span>
                        )}
                      </div>
                      <h4 className="font-extrabold text-slate-900 text-xs mb-1">{r.name}</h4>
                      <div className="text-[10px] font-mono text-slate-500 mb-2">{r.code}</div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] font-bold">
                      <span className="text-slate-500">{r.user_count || 0} người dùng</span>
                      <span className="text-[#1261FF] bg-white px-2 py-0.5 rounded-lg border border-blue-200">
                        {permCount} quyền
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Matrix Table */}
            <div className="bg-white rounded-3xl border border-[#D9E8F8] shadow-xs overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[#1261FF]" />
                  <span className="font-extrabold text-slate-900 text-sm">
                    Ma Trận Phân Quyền Chi Tiết (Role-Permission Matrix)
                  </span>
                </div>
                <span className="text-xs text-slate-500 font-medium">
                  Nhấn vào ô để bật/tắt quyền tức thì (Tự động xóa cache 30s)
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100/70 border-b border-slate-200 text-[11px] font-extrabold text-slate-600 uppercase">
                      <th className="py-4 px-6 min-w-[320px]">Mã Quyền & Mô Tả Chi Tiết</th>
                      {roles.map((r) => (
                        <th key={r.id} className="py-4 px-3 text-center min-w-[110px]">
                          <div className="font-extrabold text-slate-800 text-[11px]">{r.name.split("(")[0]}</div>
                          <div className="text-[10px] font-mono text-slate-400 normal-case">{r.code}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {Object.entries(groupedPermissions).map(([groupKey, permsInGroup]) => {
                      const groupConfig = MODULE_GROUPS[groupKey] || {
                        label: groupKey.toUpperCase(),
                        icon: Settings,
                        color: "text-slate-600",
                      };
                      const GroupIcon = groupConfig.icon;

                      return (
                        <React.Fragment key={groupKey}>
                          {/* Section Header */}
                          <tr className="bg-slate-50/80 font-extrabold text-slate-700">
                            <td colSpan={roles.length + 1} className="py-3 px-6">
                              <div className="flex items-center gap-2">
                                <GroupIcon className={`w-4 h-4 ${groupConfig.color}`} />
                                <span className="uppercase tracking-wider text-[11px]">{groupConfig.label}</span>
                              </div>
                            </td>
                          </tr>

                          {/* Permission Rows */}
                          {permsInGroup.map((perm) => (
                            <tr key={perm.id} className="hover:bg-blue-50/20 transition-colors">
                              <td className="py-3.5 px-6">
                                <div className="font-mono font-bold text-slate-900 text-xs flex items-center gap-2">
                                  <span>{perm.code}</span>
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  {perm.name}
                                  {perm.description && ` — ${perm.description}`}
                                </div>
                              </td>

                              {roles.map((role) => {
                                const key = `${role.id}_${perm.id}`;
                                const isGranted = rolePermMatrix.has(key);
                                const isUpdating = isUpdatingPerm === key;
                                const isSuperAdminLocked =
                                  role.code === "super_admin" &&
                                  ["system.settings", "roles.manage", "users.manage", "users.assign_roles"].includes(perm.code);

                                return (
                                  <td key={role.id} className="py-3 px-3 text-center">
                                    <button
                                      type="button"
                                      disabled={isUpdating || isSuperAdminLocked}
                                      onClick={() => handleTogglePermission(role, perm)}
                                      className={`w-8 h-8 rounded-xl inline-flex items-center justify-center transition-all cursor-pointer ${
                                        isSuperAdminLocked
                                          ? "bg-amber-100 text-amber-700 border border-amber-300 cursor-not-allowed opacity-90"
                                          : isGranted
                                          ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-xs shadow-emerald-500/20"
                                          : "bg-slate-100 hover:bg-slate-200 text-slate-300"
                                      }`}
                                      title={
                                        isSuperAdminLocked
                                          ? "Quyền cốt lõi của Super Admin (Bắt buộc bảo vệ)"
                                          : isGranted
                                          ? "Nhấn để thu hồi quyền"
                                          : "Nhấn để cấp quyền"
                                      }
                                    >
                                      {isUpdating ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                      ) : isSuperAdminLocked ? (
                                        <Lock className="w-3.5 h-3.5" />
                                      ) : isGranted ? (
                                        <Check className="w-4 h-4 stroke-[3]" />
                                      ) : (
                                        <X className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PHẠM VI GIÁO VIÊN & LỚP HỌC */}
        {activeTab === "scopes" && (
          <div className="space-y-4">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-3xl bg-white border border-[#D9E8F8] shadow-xs flex items-center gap-4">
                <div className="p-3.5 rounded-2xl bg-blue-50 text-[#1261FF] border border-blue-100">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-black text-slate-900">{classesList.length}</div>
                  <div className="text-xs font-semibold text-slate-500">Lớp Học Trong Hệ Thống</div>
                </div>
              </div>

              <div className="p-5 rounded-3xl bg-white border border-[#D9E8F8] shadow-xs flex items-center gap-4">
                <div className="p-3.5 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-black text-slate-900">{subjectsList.length}</div>
                  <div className="text-xs font-semibold text-slate-500">Môn Học (Tiếng Anh, Tiếng Pháp...)</div>
                </div>
              </div>

              <div className="p-5 rounded-3xl bg-white border border-[#D9E8F8] shadow-xs flex items-center gap-4">
                <div className="p-3.5 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                  <UserCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-black text-slate-900">{assignments.length}</div>
                  <div className="text-xs font-semibold text-slate-500">Lượt Phân Công Giảng Dạy</div>
                </div>
              </div>
            </div>

            {/* Bảng phân công */}
            <div className="bg-white rounded-3xl border border-[#D9E8F8] shadow-xs overflow-hidden">
              <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">
                    Danh Sách Giáo Viên Được Phân Công Phụ Trách Môn & Lớp (Scoped RBAC)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Giáo viên chỉ có quyền xem học sinh, chấm bài nộp và tạo đề thi trong đúng phạm vi được phân công.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100/70 border-b border-slate-200 text-[11px] font-extrabold text-slate-600 uppercase">
                      <th className="py-4 px-6">Giáo Viên</th>
                      <th className="py-4 px-6">Môn Học Phụ Trách</th>
                      <th className="py-4 px-6">Lớp Học</th>
                      <th className="py-4 px-6">Vai Trò Giảng Dạy</th>
                      <th className="py-4 px-6">Trạng Thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {isLoadingScopes ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-400">
                          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#1261FF]" />
                          <span>Đang tải danh sách phân công...</span>
                        </td>
                      </tr>
                    ) : assignments.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-400">
                          <div className="max-w-md mx-auto space-y-2">
                            <School className="w-8 h-8 mx-auto text-slate-300" />
                            <div className="font-bold text-slate-600">Chưa có lượt phân công giáo viên nào</div>
                            <div className="text-[11px] text-slate-400">
                              Bảng class_teachers đang sẵn sàng. Phân công sẽ xuất hiện khi quản trị viên gán giáo viên vào lớp cụ thể.
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      assignments.map((asg) => (
                        <tr key={asg.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-6 font-bold text-slate-900">
                            {asg.profiles?.full_name || "Giáo viên"}
                            <div className="text-[11px] font-normal text-slate-400">{asg.profiles?.email}</div>
                          </td>
                          <td className="py-4 px-6 font-semibold text-blue-600">
                            {asg.subjects?.name || "Tất cả môn"}
                          </td>
                          <td className="py-4 px-6 font-semibold text-slate-700">
                            {asg.classes?.name || "Toàn trường"}
                          </td>
                          <td className="py-4 px-6">
                            <span className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200">
                              {asg.role === "homeroom" ? "Chủ Nhiệm" : "Bộ Môn"}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Đang hiệu lực
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* MODAL GÁN ĐA VAI TRÒ (MULTI-ROLE SELECTOR) */}
        {selectedUserForRoles && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
              <div className="p-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-[#1261FF]" />
                    <span>Cấp & Thu Hồi Đa Vai Trò (Multi-Role)</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Người dùng: <strong className="text-slate-800">{selectedUserForRoles.name}</strong> ({selectedUserForRoles.email})
                  </p>
                </div>
                <button
                  onClick={() => setSelectedUserForRoles(null)}
                  className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
                <div className="text-xs text-slate-600 bg-blue-50 border border-blue-200 p-3 rounded-2xl leading-relaxed">
                  💡 Một người dùng có thể đồng thời sở hữu nhiều vai trò (ví dụ: vừa là <strong>GV Quản Lý Lớp</strong>, vừa là <strong>GV Biên Soạn</strong> và <strong>Phụ Huynh</strong>). Hệ thống sẽ cộng gộp các mã quyền tương ứng.
                </div>

                <div className="space-y-2">
                  {roles.map((r) => {
                    const isChecked = tempUserRoleCodes.includes(r.code);
                    const cfg = ROLE_CONFIG[r.code] || ROLE_CONFIG.member;
                    const IconComp = cfg.icon;

                    return (
                      <label
                        key={r.id}
                        onClick={() => handleToggleRoleInModal(r.code)}
                        className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer select-none ${
                          isChecked
                            ? "bg-blue-50/50 border-[#1261FF] shadow-xs"
                            : "bg-white border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="mt-1 w-4 h-4 text-[#1261FF] rounded-md focus:ring-0 cursor-pointer"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <IconComp className="w-4 h-4 text-[#1261FF]" />
                            <span className="font-extrabold text-xs text-slate-900">{r.name}</span>
                            <span className="text-[10px] font-mono text-slate-400">({r.code})</span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {r.description || "Quyền hạn theo tiêu chuẩn hệ thống."}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedUserForRoles(null)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Hủy Bỏ
                </button>
                <button
                  type="button"
                  disabled={isSavingUserRoles}
                  onClick={handleSaveUserRoles}
                  className="px-6 py-2.5 rounded-xl bg-[#1261FF] hover:bg-blue-600 text-white text-xs font-extrabold flex items-center gap-2 shadow-md shadow-blue-500/20 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSavingUserRoles ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang lưu...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Lưu Thay Đổi Vai Trò</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL THÊM NGƯỜI DÙNG MỚI */}
        {isNewUserModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
              <div className="p-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-[#1261FF]" />
                  <span>Thêm Người Dùng Mới</span>
                </h3>
                <button
                  onClick={() => setIsNewUserModalOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddUser} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Họ và tên *</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="VD: Thầy Nguyễn Văn A"
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#1261FF]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email đăng nhập *</label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="giaovien@school.edu.vn"
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#1261FF]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Trường / Đơn vị</label>
                  <input
                    type="text"
                    value={newSchool}
                    onChange={(e) => setNewSchool(e.target.value)}
                    placeholder="VD: THCS Trưng Vương"
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#1261FF]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Vai trò khởi tạo</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#1261FF]"
                  >
                    <option value="member">Học Sinh / Thành viên (member)</option>
                    <option value="teacher">Giáo Viên Quản Lý Lớp & Giảng Dạy (teacher_classroom)</option>
                    <option value="editor">Người Đăng Bài / Biên Tập (editor)</option>
                    <option value="admin">Quản Trị Viên (admin)</option>
                  </select>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsNewUserModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Hủy Bỏ
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingNewUser}
                    className="px-6 py-2.5 rounded-xl bg-[#1261FF] hover:bg-blue-600 text-white text-xs font-extrabold flex items-center gap-2 shadow-md shadow-blue-500/20 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isSubmittingNewUser ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang tạo...</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>Tạo Tài Khoản</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL XÁC NHẬN XÓA TÀI KHOẢN */}
        <ConfirmDeleteModal
          isOpen={!!userToDelete}
          onClose={() => setUserToDelete(null)}
          onConfirm={confirmDeleteUser}
          isDeleting={isDeletingUser}
          title="Xác nhận xóa tài khoản người dùng"
          itemName={userToDelete?.name || userToDelete?.email || ""}
          itemType="tài khoản"
          description={`Mọi dữ liệu phân vai trò và quyền hạn liên quan của tài khoản "${userToDelete?.email}" sẽ bị xóa an toàn.`}
        />
      </div>
    </AdminLayout>
  );
}
