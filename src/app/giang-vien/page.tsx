"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/layout/Container";
import {
  UserCheck,
  Award,
  BookOpen,
  Sparkles,
  Star,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Users,
} from "lucide-react";

interface Instructor {
  id: string;
  name: string;
  title: string;
  bio?: string;
  avatar_url?: string;
  school_name?: string;
  rating?: number;
  course_count?: number;
  student_count?: number;
}

export default function PublicInstructorsPage() {
  const [instructors, setInstructors] = useState<Instructor[]>([
    {
      id: "inst-01",
      name: "Huệ Nguyễn (Chuyên gia MMO & AI Creator)",
      title: "Founder Học Làm Online & Giảng viên AI Automation",
      bio: "Hơn 8 năm kinh nghiệm thực chiến kinh doanh số, xây dựng hệ thống kênh video viral tự động và đào tạo hơn 5.000 học viên kiếm tiền online thành công.",
      rating: 4.9,
      course_count: 6,
      student_count: 3200,
      avatar_url: "/instructors/hue-nguyen.jpg",
    },
    {
      id: "inst-02",
      name: "Thầy Lê Minh (Chuyên gia Phần Mềm & Lập Trình Web)",
      title: "Senior Full-Stack Engineer & AI Tool Builder",
      bio: "Chuyên gia phát triển các công cụ tự động hóa, xây dựng website thương mại điện tử, landing page chuyển đổi cao và tích hợp cổng thanh toán tự động.",
      rating: 4.9,
      course_count: 4,
      student_count: 2100,
      avatar_url: "/instructors/le-minh.jpg",
    },
    {
      id: "inst-03",
      name: "Cô Thảo My (Chuyên gia Digital Marketing & Ads)",
      title: "Performance Marketer & Content Strategist",
      bio: "Kinh nghiệm thực chiến quản lý ngân sách quảng cáo hàng tỷ đồng trên TikTok Ads, Facebook Ads và YouTube Ads. Tối ưu chi phí ra đơn tự động.",
      rating: 4.8,
      course_count: 3,
      student_count: 1850,
      avatar_url: "/instructors/thao-my.jpg",
    },
  ]);

  useEffect(() => {
    // Thử fetch danh sách từ API admin/instructors nếu có
    fetch("/api/admin/instructors")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.instructors) && data.instructors.length > 0) {
          setInstructors(data.instructors);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <Header />

      <main className="flex-1 py-12">
        <Container className="space-y-12 max-w-6xl">
          {/* HEADER SECTION */}
          <div className="text-center space-y-4 max-w-3xl mx-auto">
            <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700 border border-blue-200 inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              Đội Ngũ Chuyên Gia Thực Chiến
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Giảng Viên Đồng Hành Cùng Bạn
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              Các chuyên gia, lập trình viên và nhà sáng tạo nội dung hàng đầu với kinh nghiệm thực tế, cầm tay chỉ việc từ cơ bản đến nâng cao.
            </p>
          </div>

          {/* GRID INSTRUCTORS */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {instructors.map((inst) => (
              <div
                key={inst.id}
                className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm hover:shadow-xl hover:border-blue-500/40 transition-all flex flex-col justify-between space-y-5 group"
              >
                <div className="space-y-4">
                  {/* AVATAR & NAME */}
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white font-black text-xl shadow-md shrink-0">
                      {inst.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {inst.name}
                      </h3>
                      <p className="text-xs text-blue-600 font-semibold mt-0.5">
                        {inst.title}
                      </p>
                    </div>
                  </div>

                  {/* BIO */}
                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {inst.bio}
                  </p>

                  {/* THỐNG KÊ */}
                  <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100 text-center text-xs">
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Đánh giá</p>
                      <p className="font-bold text-amber-600 flex items-center justify-center gap-1 mt-0.5">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span>{inst.rating || 4.9}</span>
                      </p>
                    </div>
                    <div className="border-x border-slate-200">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Khóa học</p>
                      <p className="font-bold text-slate-800 mt-0.5">{inst.course_count || 4}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Học viên</p>
                      <p className="font-bold text-slate-800 mt-0.5">{inst.student_count || "2,500+"}</p>
                    </div>
                  </div>
                </div>

                {/* ACTION */}
                <Link
                  href="/khoa-hoc"
                  className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 font-bold text-xs text-center transition-all flex items-center justify-center gap-1.5"
                >
                  <span>Xem các khóa học</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>

          {/* BANNER GIA NHẬP */}
          <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
            <div className="space-y-2 text-center sm:text-left">
              <h2 className="text-xl sm:text-2xl font-black">
                Bạn là chuyên gia muốn chia sẻ kiến thức & bán khóa học?
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Gia nhập mạng lưới giảng viên Học Làm Online để tiếp cận hàng nghìn học viên tiềm năng và hệ thống phân phối tự động.
              </p>
            </div>
            <Link
              href="/lien-he"
              className="px-6 py-3 rounded-2xl bg-blue-500 hover:bg-blue-400 text-white font-bold text-sm shadow-lg shadow-blue-500/30 transition-all shrink-0"
            >
              Đăng Ký Làm Giảng Viên
            </Link>
          </div>
        </Container>
      </main>

      <Footer />
    </div>
  );
}
