"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MyCoursesDashboard } from "@/components/MyCoursesDashboard";
import { useAuth } from "@/context/AuthContext";

export default function AccountPage() {
  const router = useRouter();
  const { user } = useAuth();

  const currentUser = user
    ? {
        name: user.full_name || "Nguyen Hue",
        email: user.email || "huenguyenvideoai@gmail.com",
        avatar: (user as any)?.avatar_url || (user as any)?.avatar || "/images/hue-nguyen-portrait.jpg",
      }
    : {
        name: "Nguyen Hue",
        email: "huenguyenvideoai@gmail.com",
        avatar: "/images/hue-nguyen-portrait.jpg",
      };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8FD] text-[#10234A] font-sans">
      <Header />
      <main className="flex-1">
        <MyCoursesDashboard
          currentUser={currentUser}
          onExploreCourses={() => router.push("/#courses")}
          onBackToHome={() => router.push("/")}
        />
      </main>
      <Footer />
    </div>
  );
}
