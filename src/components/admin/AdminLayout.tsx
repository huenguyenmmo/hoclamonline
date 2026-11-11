"use client";

import React from "react";

interface AdminLayoutProps {
  children: React.ReactNode;
}

/**
 * AdminLayout wrapper pass-through.
 * Toàn bộ layout cố định (Sidebar trái + Header trên) hiện được quản lý tập trung tại src/app/admin/layout.tsx
 */
export function AdminLayout({ children }: AdminLayoutProps) {
  return <>{children}</>;
}
