"use client";

import React from "react";
import { MasterAdminCMS } from "@/components/admin/MasterAdminCMS";
import { useRouter } from "next/navigation";

export default function AdminDashboardPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#0A0317] text-white">
      <MasterAdminCMS onBackToSite={() => router.push("/")} />
    </div>
  );
}
