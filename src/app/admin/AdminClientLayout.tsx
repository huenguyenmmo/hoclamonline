"use client";

import React, { useState } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminGuard } from "@/components/admin/AdminGuard";

export default function AdminClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <AdminGuard>
      <div className="min-h-screen flex bg-[#F8FAFC] text-[#10234A] font-sans antialiased">
        {/* Desktop Sidebar - Luôn cố định bên trái khi chuyển giữa bất kỳ mục nào */}
        <div className="hidden lg:block shrink-0">
          <AdminSidebar />
        </div>

        {/* Mobile Sidebar Overlay */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <div className="relative z-10 animate-in slide-in-from-left duration-200">
              <AdminSidebar onClose={() => setMobileSidebarOpen(false)} />
            </div>
          </div>
        )}

        {/* Right Area: Top Header + Main Content */}
        <div className="flex-1 flex flex-col min-w-0 w-full overflow-hidden">
          <AdminHeader onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} />

          <main className="flex-1 p-3 sm:p-5 lg:p-6 xl:p-8 overflow-y-auto w-full">
            {children}
          </main>
        </div>
      </div>
    </AdminGuard>
  );
}
