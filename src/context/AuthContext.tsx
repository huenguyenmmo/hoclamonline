/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";

export interface UserRoleBadge {
  roleId?: string;
  code: string;
  name: string;
}

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: "member" | "admin" | "editor" | "teacher" | "student" | "parent";
  roles?: string[];
  rolesInfo?: UserRoleBadge[];
  roleDisplay?: string;
  school?: string;
  phone_number?: string;
  phone?: string;
  created_at?: string;
}

export interface UserEntitlement {
  id: string;
  product_id: string;
  product_type: "course" | "resource" | "ai_tool" | "membership";
  product_title: string;
  purchased_date: string;
}

export interface SignupResult {
  user: any;
  session: any;
  needsEmailConfirmation: boolean;
}

export interface AdminInstructor {
  id: string;
  full_name: string;
  title: string;
  bio: string;
  course_count: number;
}

export interface AdminAITool {
  id: string;
  title: string;
  slug: string;
  category: string;
  price: number;
  is_free: boolean;
  badge_text?: string;
}

export interface AdminResource {
  id: string;
  title: string;
  slug: string;
  subject: string;
  grade: string;
  format: string;
  price: number;
  is_free: boolean;
}

export function resolveLegacyRole(
  roleCodes: string[],
  fallbackRole?: string
): "member" | "admin" | "editor" | "teacher" | "student" | "parent" {
  if (roleCodes.includes("super_admin") || roleCodes.includes("content_admin") || fallbackRole === "admin") {
    return "admin";
  }
  if (
    roleCodes.includes("teacher_curriculum") ||
    roleCodes.includes("teacher_classroom") ||
    fallbackRole === "teacher"
  ) {
    return "teacher";
  }
  if (roleCodes.includes("editor") || fallbackRole === "editor") {
    return "editor";
  }
  if (roleCodes.includes("student") || fallbackRole === "student") {
    return "student";
  }
  if (roleCodes.includes("parent") || fallbackRole === "parent") {
    return "parent";
  }
  return "member";
}

export function computeRoleDisplayName(
  roleCodes: string[],
  isSuperAdmin: boolean,
  fallbackRole?: string
): string {
  if (isSuperAdmin) return "Quản Trị Viên Tối Cao (Super Admin)";
  if (roleCodes.includes("content_admin")) return "Quản Trị Nội Dung (Khảo thí)";
  if (roleCodes.includes("teacher_curriculum") && roleCodes.includes("teacher_classroom")) {
    return "Giáo Viên (Biên Soạn & Quản Lý Lớp)";
  }
  if (roleCodes.includes("teacher_curriculum")) return "Giáo Viên Biên Soạn (Nhập liệu)";
  if (roleCodes.includes("teacher_classroom")) return "Giáo Viên Quản Lý Lớp & Giảng Dạy";
  if (roleCodes.includes("editor")) return "Người Đăng Bài (Biên tập)";
  if (roleCodes.includes("parent")) return "Phụ Huynh Học Sinh";
  if (roleCodes.includes("student")) return "Học Sinh";
  if (fallbackRole === "admin") return "Quản Trị Viên (Admin)";
  if (fallbackRole === "teacher") return "Giáo Viên";
  return "Thành Viên";
}

export interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  isAdmin: boolean;
  isTeacher: boolean;
  isEditor: boolean;
  isStudent: boolean;
  isParent: boolean;

  // RBAC 2.0 State (SSOT: user_roles + role_permissions)
  userRoles: string[];
  userRolesInfo: UserRoleBadge[];
  userPermissions: string[];
  isSuperAdmin: boolean;
  isRootSuperAdmin: boolean;
  canAccessAdmin: boolean;
  roleDisplayName: string;
  hasPerm: (permCode: string) => boolean;
  refreshPermissions: () => Promise<void>;

  entitlements: UserEntitlement[];
  usersList: UserProfile[];
  instructorsList: AdminInstructor[];
  aiToolsList: AdminAITool[];
  resourcesList: AdminResource[];

  login: (email: string, password?: string) => Promise<UserProfile | undefined>;
  signup: (fullName: string, email: string, password?: string) => Promise<SignupResult>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshEntitlements: () => Promise<void>;
  updateUserProfile: (updatedFields: Partial<UserProfile>) => void;
  isPurchased: (productId: string, productType: "course" | "resource" | "ai_tool") => boolean;
  grantEntitlement: (productId: string, productType: "course" | "resource" | "ai_tool", productTitle: string) => void;

  // Admin Management Functions
  addUser: (newUser: Omit<UserProfile, "id">) => void;
  updateUserRole: (userId: string, newRole: "member" | "admin" | "editor" | "teacher") => void;
  deleteUser: (userId: string) => void;

  addInstructor: (newInst: Omit<AdminInstructor, "id"> & { id?: string }) => void;
  deleteInstructor: (instId: string) => void;

  addAITool: (newTool: Omit<AdminAITool, "id"> & { id?: string }) => void;
  deleteAITool: (toolId: string) => void;

  addResource: (newRes: Omit<AdminResource, "id"> & { id?: string }) => void;
  deleteResource: (resId: string) => void;
}

function translateSupabaseAuthError(msg: string): string {
  if (!msg) return "Đã xảy ra lỗi xác thực, vui lòng thử lại.";
  if (msg.includes("Invalid login credentials")) {
    return "Mật khẩu không chính xác hoặc tài khoản này chưa đặt mật khẩu. Nếu từng đăng nhập bằng Google, vui lòng dùng Đăng nhập Google hoặc Quên mật khẩu.";
  }
  if (msg.includes("User already registered") || msg.includes("already exists")) {
    return "Email này đã được đăng ký tài khoản trên hệ thống.";
  }
  if (msg.includes("Password should be at least")) {
    return "Mật khẩu phải chứa ít nhất 6 ký tự.";
  }
  if (msg.includes("Email not confirmed")) {
    return "Tài khoản chưa được xác minh email. Thầy/Cô vui lòng kiểm tra hộp thư (hoặc thư rác/Spam) để xác thực trước khi đăng nhập.";
  }
  if (msg.includes("rate limit") || msg.includes("Too many requests")) {
    return "Hệ thống đang nhận nhiều yêu cầu. Thầy/Cô vui lòng đợi 1-2 phút trước khi thử lại.";
  }
  return msg;
}

const DEFAULT_INSTRUCTORS: AdminInstructor[] = [
  {
    id: "inst-1",
    full_name: "Trần Thị Minh Hải",
    title: "Chuyên gia đào tạo giọng nói I Love My Voice",
    bio: "Hơn 10 năm kinh nghiệm đào tạo giọng nói truyền cảm hứng cho hàng ngàn giáo viên.",
    course_count: 3,
  },
];

const DEFAULT_AI_TOOLS: AdminAITool[] = [
  {
    id: "tool-1",
    title: "Tạo Giáo án chuẩn Công văn 5512",
    slug: "giao-an-5512",
    category: "Soạn bài 5512",
    price: 0,
    is_free: true,
    badge_text: "HOT",
  },
];

const DEFAULT_RESOURCES: AdminResource[] = [
  {
    id: "res-1",
    title: "Phiếu bài tập Phép cộng trong phạm vi 100",
    slug: "phieu-bai-tap-phep-cong-pham-vi-100",
    subject: "Toán",
    grade: "Lớp 2",
    format: "PDF",
    price: 0,
    is_free: true,
  },
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [entitlements, setEntitlements] = useState<UserEntitlement[]>([]);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [instructorsList, setInstructorsList] = useState<AdminInstructor[]>(DEFAULT_INSTRUCTORS);
  const [aiToolsList, setAiToolsList] = useState<AdminAITool[]>(DEFAULT_AI_TOOLS);
  const [resourcesList, setResourcesList] = useState<AdminResource[]>(DEFAULT_RESOURCES);

  // RBAC 2.0 State
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [userRolesInfo, setUserRolesInfo] = useState<UserRoleBadge[]>([]);
  const [userPermissions, setUserPermissions] = useState<string[]>([]);
  const [isSuperAdmin, setIsSuperAdmin] = useState<boolean>(false);
  const [isRootSuperAdmin, setIsRootSuperAdmin] = useState<boolean>(false);
  const [canAccessAdmin, setCanAccessAdmin] = useState<boolean>(false);
  const [roleDisplayName, setRoleDisplayName] = useState<string>("Thành Viên");

  // Nạp danh sách vai trò và quyền RBAC thực tế từ máy chủ (SSOT: user_roles + role_permissions)
  const loadRbacPermissions = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me/permissions", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.isLoggedIn) {
          setUserRoles(data.roles || []);
          setUserRolesInfo(data.rolesInfo || []);
          setUserPermissions(data.permissions || []);
          setIsSuperAdmin(Boolean(data.isSuperAdmin) || Boolean(data.isRootSuperAdmin));
          setIsRootSuperAdmin(Boolean(data.isRootSuperAdmin));
          setCanAccessAdmin(Boolean(data.canAccessAdmin) || Boolean(data.isRootSuperAdmin));
          setRoleDisplayName(data.roleDisplayName || "Thành Viên");
          return data;
        }
      }
      setUserRoles([]);
      setUserRolesInfo([]);
      setUserPermissions([]);
      setIsSuperAdmin(false);
      setIsRootSuperAdmin(false);
      setCanAccessAdmin(false);
      setRoleDisplayName("Thành Viên");
      return null;
    } catch {
      // Fail-closed
      setUserRoles([]);
      setUserRolesInfo([]);
      setUserPermissions([]);
      setIsSuperAdmin(false);
      setCanAccessAdmin(false);
      setRoleDisplayName("Thành Viên");
      return null;
    }
  }, []);

  const hasPerm = useCallback(
    (permCode: string) => {
      if (isSuperAdmin) return true;
      return userPermissions.includes(permCode);
    },
    [isSuperAdmin, userPermissions]
  );

  const refreshPermissions = useCallback(async () => {
    const data = await loadRbacPermissions();
    if (data && user) {
      const activeRoles = data.roles || [];
      const effectiveRole = data.effectiveRole || resolveLegacyRole(activeRoles, user.role);
      const displayRole = data.roleDisplayName || computeRoleDisplayName(activeRoles, Boolean(data.isSuperAdmin), user.role);

      setUser((prev) =>
        prev
          ? {
              ...prev,
              role: effectiveRole,
              roles: activeRoles,
              rolesInfo: data.rolesInfo || [],
              roleDisplay: displayRole,
            }
          : null
      );
    }
  }, [loadRbacPermissions, user]);

  // Helper to fetch user_entitlements from Supabase DB
  const loadEntitlementsFromDb = useCallback(async (userId: string) => {
    try {
      const supabase = createClient();
      const { data, error } = await (supabase.from("user_entitlements" as any) as any)
        .select("*")
        .eq("user_id", userId);

      if (!error && Array.isArray(data)) {
        const formatted: UserEntitlement[] = data.map((e: any) => ({
          id: e.id,
          product_id: e.product_id,
          product_type: e.product_type,
          product_title: e.grant_reason || "Sản phẩm đã sở hữu",
          purchased_date: e.created_at ? new Date(e.created_at).toLocaleDateString("vi-VN") : "23/09/2026",
        }));
        setEntitlements(formatted);
      }
    } catch (err) {
      console.warn("Lỗi tải entitlements từ Supabase:", err);
    }
  }, []);

  const refreshEntitlements = useCallback(async () => {
    if (user?.id) {
      await loadEntitlementsFromDb(user.id);
    }
  }, [user, loadEntitlementsFromDb]);

  // Sync Supabase Auth Session & Fetch Live RBAC Roles (SSOT)
  useEffect(() => {
    let isSubscribed = true;

    async function syncUserSession() {
      try {
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();

        if (session?.user && isSubscribed) {
          const authUser = session.user;

          // 1. Tải quyền RBAC thực tế từ server trước (SSOT)
          const permData = await loadRbacPermissions();

          // 2. Tải thông tin hồ sơ
          const { data: profile } = await (supabase.from("profiles" as any) as any)
            .select("*")
            .eq("id", authUser.id)
            .maybeSingle();

          const activeRoles = permData?.roles || [];
          const effectiveRole = permData?.effectiveRole || resolveLegacyRole(activeRoles, profile?.role);
          const displayRole = permData?.roleDisplayName || computeRoleDisplayName(activeRoles, Boolean(permData?.isSuperAdmin), profile?.role);

          const formattedProfile: UserProfile = {
            id: authUser.id,
            full_name: profile?.full_name || authUser.user_metadata?.full_name || authUser.email?.split("@")[0] || "Giáo viên",
            email: authUser.email || "",
            role: effectiveRole,
            roles: activeRoles,
            rolesInfo: permData?.rolesInfo || [],
            roleDisplay: displayRole,
            school: profile?.school_name || "Giáo viên",
            phone_number: profile?.phone_number || profile?.phone || authUser.user_metadata?.phone || "",
            phone: profile?.phone_number || profile?.phone || authUser.user_metadata?.phone || "",
            created_at: authUser.created_at ? new Date(authUser.created_at).toLocaleDateString("vi-VN") : "23/09/2026",
          };

          if (isSubscribed) {
            setUser(formattedProfile);
            await loadEntitlementsFromDb(authUser.id);
          }
        } else if (isSubscribed) {
          setUser(null);
          setEntitlements([]);
          setUserRoles([]);
          setUserRolesInfo([]);
          setUserPermissions([]);
          setIsSuperAdmin(false);
          setIsRootSuperAdmin(false);
          setCanAccessAdmin(false);
          setRoleDisplayName("Thành Viên");
        }
      } catch (err) {
        console.warn("Lỗi đồng bộ Supabase session:", err);
      } finally {
        if (isSubscribed) setIsLoading(false);
      }
    }

    syncUserSession();

    const supabase = createClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const authUser = session.user;
        const permData = await loadRbacPermissions();

        const { data: profile } = await (supabase.from("profiles" as any) as any)
          .select("*")
          .eq("id", authUser.id)
          .maybeSingle();

        const activeRoles = permData?.roles || [];
        const effectiveRole = permData?.effectiveRole || resolveLegacyRole(activeRoles, profile?.role);
        const displayRole = permData?.roleDisplayName || computeRoleDisplayName(activeRoles, Boolean(permData?.isSuperAdmin), profile?.role);

        setUser({
          id: authUser.id,
          full_name: profile?.full_name || authUser.user_metadata?.full_name || authUser.email?.split("@")[0] || "Giáo viên",
          email: authUser.email || "",
          role: effectiveRole,
          roles: activeRoles,
          rolesInfo: permData?.rolesInfo || [],
          roleDisplay: displayRole,
          school: profile?.school_name || "Giáo viên",
          phone_number: profile?.phone_number || profile?.phone || authUser.user_metadata?.phone || "",
          phone: profile?.phone_number || profile?.phone || authUser.user_metadata?.phone || "",
          created_at: authUser.created_at ? new Date(authUser.created_at).toLocaleDateString("vi-VN") : "23/09/2026",
        });
        await loadEntitlementsFromDb(authUser.id);
      } else {
        setUser(null);
        setEntitlements([]);
        setUserRoles([]);
        setUserRolesInfo([]);
        setUserPermissions([]);
        setIsSuperAdmin(false);
        setIsRootSuperAdmin(false);
        setCanAccessAdmin(false);
        setRoleDisplayName("Thành Viên");
      }
      setIsLoading(false);
    });

    return () => {
      isSubscribed = false;
      subscription?.unsubscribe();
    };
  }, [loadEntitlementsFromDb, loadRbacPermissions]);

  // Sync users list from API for Admin
  useEffect(() => {
    async function loadLiveProfiles() {
      if (!isSuperAdmin && !canAccessAdmin && user?.role !== "admin") return;
      try {
        const res = await fetch("/api/admin/users");
        if (res.ok) {
          const data = await res.json();
          if (data.users && Array.isArray(data.users)) {
            setUsersList(data.users);
          }
        }
      } catch (err) {
        console.warn("Lỗi tải danh sách user từ Supabase:", err);
      }
    }
    loadLiveProfiles();
  }, [user, isSuperAdmin, canAccessAdmin]);

  const login = async (email: string, password?: string): Promise<UserProfile | undefined> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!password) {
      throw new Error("Vui lòng nhập mật khẩu.");
    }

    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: password,
    });

    if (error) {
      throw new Error(translateSupabaseAuthError(error.message));
    }

    if (data.user) {
      // 1. Tải quyền RBAC thực tế từ server
      const permData = await loadRbacPermissions();

      const { data: profile } = await (supabase.from("profiles" as any) as any)
        .select("*")
        .eq("id", data.user.id)
        .maybeSingle();

      const activeRoles = permData?.roles || [];
      const effectiveRole = permData?.effectiveRole || resolveLegacyRole(activeRoles, profile?.role);
      const displayRole = permData?.roleDisplayName || computeRoleDisplayName(activeRoles, Boolean(permData?.isSuperAdmin), profile?.role);
      const phoneVal = profile?.phone_number || profile?.phone || data.user.user_metadata?.phone || "";

      const loggedInUser: UserProfile = {
        id: data.user.id,
        full_name: profile?.full_name || data.user.user_metadata?.full_name || cleanEmail.split("@")[0],
        email: cleanEmail,
        role: effectiveRole,
        roles: activeRoles,
        rolesInfo: permData?.rolesInfo || [],
        roleDisplay: displayRole,
        school: profile?.school_name || "Giáo viên",
        phone_number: phoneVal,
        phone: phoneVal,
        created_at: data.user.created_at ? new Date(data.user.created_at).toLocaleDateString("vi-VN") : "23/09/2026",
      };

      setUser(loggedInUser);
      await loadEntitlementsFromDb(data.user.id);
      return loggedInUser;
    }
  };

  const signup = async (fullName: string, email: string, password?: string): Promise<SignupResult> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!password || password.length < 6) {
      throw new Error("Mật khẩu phải chứa ít nhất 6 ký tự.");
    }

    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password: password,
      options: {
        data: { full_name: fullName },
      },
    });

    if (error) {
      throw new Error(translateSupabaseAuthError(error.message));
    }

    // Detect if account already exists in Supabase Auth (identities array is empty)
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error(
        "Email này đã được đăng ký tài khoản trên hệ thống (bằng Google hoặc Email). Thầy/Cô vui lòng dùng 'Đăng nhập bằng Google' hoặc bấm 'Quên mật khẩu' để tạo mật khẩu mới."
      );
    }

    if (data.user) {
      const { data: existingProf } = await (supabase.from("profiles" as any) as any)
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      const roleToSet = existingProf?.role || "member";

      await (supabase.from("profiles" as any) as any).upsert([
        {
          id: data.user.id,
          full_name: fullName,
          school_name: "Giáo viên",
          role: roleToSet,
          updated_at: new Date().toISOString(),
        },
      ]);
    }

    const needsEmailConfirmation = !data.session && !data.user?.email_confirmed_at;

    return {
      user: data.user,
      session: data.session,
      needsEmailConfirmation,
    };
  };

  const loginWithGoogle = async () => {
    const supabase = createClient();
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/auth/callback`,
      },
    });
    if (error) {
      throw new Error(translateSupabaseAuthError(error.message));
    }
  };

  const logout = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch (err) {
      console.warn("Lỗi đăng xuất:", err);
    } finally {
      setUser(null);
      setEntitlements([]);
      setUserRoles([]);
      setUserRolesInfo([]);
      setUserPermissions([]);
      setIsSuperAdmin(false);
      setCanAccessAdmin(false);
      setRoleDisplayName("Thành Viên");
    }
  };

  const isPurchased = (productId: string, productType: "course" | "resource" | "ai_tool") => {
    if (!user) return false;
    if (isSuperAdmin || user.role === "admin") return true;

    if (productType === "resource") {
      const resItem = resourcesList.find((r) => r.id === productId || r.slug === productId);
      if (resItem?.is_free) return true;
    }
    if (productType === "ai_tool") {
      const toolItem = aiToolsList.find((t) => t.id === productId || t.slug === productId);
      if (toolItem?.is_free) return true;
    }

    return entitlements.some(
      (e) =>
        e.product_type === productType &&
        (e.product_id === productId ||
          e.product_id.includes(productId) ||
          productId.includes(e.product_id))
    );
  };

  const grantEntitlement = (productId: string, productType: "course" | "resource" | "ai_tool", productTitle: string) => {
    if (isPurchased(productId, productType)) return;
    const newEnt: UserEntitlement = {
      id: "ent-" + Math.floor(10000 + Math.random() * 90000),
      product_id: productId,
      product_type: productType,
      product_title: productTitle,
      purchased_date: new Date().toLocaleDateString("vi-VN"),
    };
    setEntitlements((prev) => [...prev, newEnt]);
  };

  // ADMIN CRUD OPERATIONS
  const addUser = (newUser: Omit<UserProfile, "id">) => {
    fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newUser),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.data?.id) {
          const item: UserProfile = {
            ...newUser,
            id: data.data.id,
            created_at: data.data.created_at || new Date().toLocaleDateString("vi-VN"),
          };
          setUsersList((prev) => [item, ...prev]);
        }
      })
      .catch((err) => {
        console.error("Lỗi thêm người dùng:", err);
      });
  };

  const updateUserRole = (userId: string, newRole: "member" | "admin" | "editor" | "teacher") => {
    setUsersList((prev) => {
      const updated = prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u));
      const target = updated.find((u) => u.id === userId);
      if (target) {
        fetch("/api/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(target),
        }).catch(() => {});
      }
      return updated;
    });
    if (user && user.id === userId) {
      setUser((prev) => (prev ? { ...prev, role: newRole } : null));
    }
  };

  const deleteUser = (userId: string) => {
    setUsersList((prev) => prev.filter((u) => u.id !== userId));
    fetch(`/api/admin/users?id=${encodeURIComponent(userId)}`, { method: "DELETE" }).catch(() => {});
  };

  const addInstructor = (newInst: Omit<AdminInstructor, "id"> & { id?: string }) => {
    const item: AdminInstructor = {
      ...newInst,
      id: newInst.id || "inst-" + Math.floor(100 + Math.random() * 900),
    };
    setInstructorsList((prev) => [item, ...prev]);

    fetch("/api/admin/instructors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    }).catch(() => {});
  };

  const deleteInstructor = (instId: string) => {
    setInstructorsList((prev) => prev.filter((i) => i.id !== instId));
    fetch(`/api/admin/instructors?id=${encodeURIComponent(instId)}`, { method: "DELETE" }).catch(() => {});
  };

  const addAITool = (newTool: Omit<AdminAITool, "id"> & { id?: string }) => {
    const item: AdminAITool = {
      ...newTool,
      id: newTool.id || "tool-" + Math.floor(100 + Math.random() * 900),
    };
    setAiToolsList((prev) => [item, ...prev]);

    fetch("/api/admin/ai-tools", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    }).catch(() => {});
  };

  const deleteAITool = (toolId: string) => {
    setAiToolsList((prev) => prev.filter((t) => t.id !== toolId));
    fetch(`/api/admin/ai-tools?id=${encodeURIComponent(toolId)}`, { method: "DELETE" }).catch(() => {});
  };

  const addResource = (newRes: Omit<AdminResource, "id"> & { id?: string }) => {
    const item: AdminResource = {
      ...newRes,
      id: newRes.id || "res-" + Math.floor(100 + Math.random() * 900),
    };
    setResourcesList((prev) => [item, ...prev]);

    fetch("/api/admin/resources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    }).catch(() => {});
  };

  const deleteResource = (resId: string) => {
    setResourcesList((prev) => prev.filter((r) => r.id !== resId));
    fetch(`/api/admin/resources?id=${encodeURIComponent(resId)}`, { method: "DELETE" }).catch(() => {});
  };

  const updateUserProfile = (updatedFields: Partial<UserProfile>) => {
    setUser((prev) => (prev ? { ...prev, ...updatedFields } : null));
  };

  const isAdmin = isSuperAdmin || user?.role === "admin" || userRoles.includes("super_admin") || userRoles.includes("content_admin");
  const isTeacher = user?.role === "teacher" || userRoles.includes("teacher_curriculum") || userRoles.includes("teacher_classroom");
  const isEditor = user?.role === "editor" || userRoles.includes("editor");
  const isStudent = user?.role === "student" || userRoles.includes("student");
  const isParent = user?.role === "parent" || userRoles.includes("parent");

  return (
    <AuthContext.Provider
      value={{
        user,
        entitlements,
        usersList,
        instructorsList,
        aiToolsList,
        resourcesList,
        isLoggedIn: !!user,
        isAdmin,
        isTeacher,
        isEditor,
        isStudent,
        isParent,
        isLoading,
        userRoles,
        userRolesInfo,
        userPermissions,
        isSuperAdmin,
        isRootSuperAdmin,
        canAccessAdmin,
        roleDisplayName,
        hasPerm,
        refreshPermissions,
        login,
        signup,
        loginWithGoogle,
        logout,
        refreshEntitlements,
        updateUserProfile,
        isPurchased,
        grantEntitlement,
        addUser,
        updateUserRole,
        deleteUser,
        addInstructor,
        deleteInstructor,
        addAITool,
        deleteAITool,
        addResource,
        deleteResource,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
