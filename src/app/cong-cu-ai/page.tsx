"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/layout/Container";
import { AI_TOOLS_LIST } from "@/data/aiToolsData";
import {
  Sparkles,
  Video,
  Zap,
  Volume2,
  Presentation,
  DollarSign,
  ArrowRight,
  Search,
  CheckCircle,
  Laptop,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function AIToolsHubPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredTools = AI_TOOLS_LIST.filter((tool) => {
    const matchesCat = selectedCategory === "all" || tool.category === selectedCategory;
    const matchesSearch =
      tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "Video":
        return <Video className="w-8 h-8 text-rose-500" />;
      case "Sparkles":
        return <Sparkles className="w-8 h-8 text-amber-500" />;
      case "Zap":
        return <Zap className="w-8 h-8 text-blue-500" />;
      case "Volume2":
        return <Volume2 className="w-8 h-8 text-emerald-500" />;
      case "Presentation":
        return <Presentation className="w-8 h-8 text-purple-500" />;
      case "DollarSign":
        return <DollarSign className="w-8 h-8 text-emerald-600" />;
      default:
        return <Laptop className="w-8 h-8 text-blue-600" />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      <Header />

      {/* HERO BANNER */}
      <section className="bg-slate-900 text-white py-14 border-b border-slate-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.2),transparent_50%)]" />
        <Container>
          <div className="max-w-3xl space-y-4 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              <span>Kho Tool & Phần Mềm Kiếm Tiền Online</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Công cụ AI & Phần mềm Tự động hóa Thực chiến
            </h1>
            <p className="text-slate-300 text-base md:text-lg leading-relaxed">
              Giải phóng 80% công sức sản xuất nội dung, kéo traffic tự động và tối ưu hóa quy trình chốt đơn hàng ngày với bộ công cụ chuyên biệt cho người làm MMO.
            </p>
          </div>
        </Container>
      </section>

      {/* FILTER & SEARCH */}
      <section className="py-8 bg-white border-b sticky top-16 z-20 shadow-xs">
        <Container>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Category tabs */}
            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
              <button
                onClick={() => setSelectedCategory("all")}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === "all"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Tất cả ({AI_TOOLS_LIST.length})
              </button>
              <button
                onClick={() => setSelectedCategory("video")}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === "video"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Video Automation
              </button>
              <button
                onClick={() => setSelectedCategory("copywriting")}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === "copywriting"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Kịch bản & Copywriting
              </button>
              <button
                onClick={() => setSelectedCategory("marketing")}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === "marketing"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Traffic & Marketing
              </button>
              <button
                onClick={() => setSelectedCategory("automation")}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === "automation"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Tự động hóa & Thanh toán
              </button>
            </div>

            {/* Search Box */}
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm công cụ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          </div>
        </Container>
      </section>

      {/* TOOLS GRID */}
      <section className="py-12 flex-1">
        <Container>
          {filteredTools.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-200">
              <Laptop className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-semibold text-slate-700">Không tìm thấy công cụ phù hợp</h3>
              <p className="text-sm text-slate-500 mt-1">Hãy thử tìm với từ khóa khác hoặc chuyển danh mục.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTools.map((tool) => (
                <div
                  key={tool.id}
                  className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group hover:border-blue-300 relative overflow-hidden"
                >
                  {tool.isPopular && (
                    <div className="absolute top-0 right-0 bg-rose-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                      Phổ biến
                    </div>
                  )}

                  <div>
                    <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                      {getIcon(tool.icon)}
                    </div>

                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {tool.badge || "Tiện ích"}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 mb-2">
                      {tool.title}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed line-clamp-3 mb-6">
                      {tool.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-emerald-600">
                      {tool.price || "Đang mở"}
                    </span>
                    <Link href={tool.href || `/lien-he?tool=${tool.slug}`}>
                      <Button variant="outline" size="sm" className="gap-1.5 text-xs font-semibold rounded-lg group-hover:bg-blue-50 group-hover:text-blue-600 group-hover:border-blue-200">
                        Trải nghiệm
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Container>
      </section>

      <Footer />
    </div>
  );
}
