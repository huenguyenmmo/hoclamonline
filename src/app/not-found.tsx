"use client";

import React from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/layout/Container";
import { AlertTriangle, Home, BookOpen, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-[#10234A] font-sans">
      <Header />

      <main id="main-content" className="flex-1 py-16 sm:py-24 flex items-center justify-center">
        <Container>
          <div className="max-w-2xl mx-auto text-center space-y-6 bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-xl">
            <div className="w-20 h-20 rounded-full bg-blue-50 text-[#1261FF] flex items-center justify-center mx-auto border border-blue-100 shadow-inner">
              <AlertTriangle className="w-10 h-10 text-[#1261FF]" />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-extrabold text-[#1261FF] bg-blue-50 px-3 py-1 rounded-full uppercase tracking-wider border border-blue-200">
                Lỗi 404 - Không tìm thấy trang
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#10234A] tracking-tight">
                Đường dẫn không tồn tại hoặc đã thay đổi
              </h1>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-lg mx-auto">
                Xin lỗi Thầy/Cô, nội dung Thầy/Cô đang tìm kiếm không còn khả dụng hoặc địa chỉ URL đã được di chuyển sang mục mới.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 border-t border-slate-100">
              <Link href="/">
                <Button className="w-full sm:w-auto bg-[#1261FF] hover:bg-[#0747C9] text-white font-extrabold rounded-xl px-6 py-3 flex items-center justify-center gap-2 shadow-md">
                  <Home className="w-4 h-4" />
                  <span>Về trang chủ</span>
                </Button>
              </Link>

              <Link href="/khoa-hoc">
                <Button variant="outline" className="w-full sm:w-auto border-slate-300 text-slate-700 hover:bg-slate-100 font-bold rounded-xl px-6 py-3 flex items-center justify-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#1261FF]" />
                  <span>Khám phá khóa học</span>
                </Button>
              </Link>

              <Link href="/cong-cu-ai">
                <Button variant="outline" className="w-full sm:w-auto border-slate-300 text-slate-700 hover:bg-slate-100 font-bold rounded-xl px-6 py-3 flex items-center justify-center gap-2">
                  <Search className="w-4 h-4 text-emerald-600" />
                  <span>Thư viện AI</span>
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </main>

      <Footer />
    </div>
  );
}
