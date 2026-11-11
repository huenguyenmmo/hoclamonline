import React from "react";
import { Sparkles, Laptop } from "lucide-react";

export function BrandLogo() {
  return (
    <div className="flex items-center gap-2.5 select-none" aria-label="Học Làm Online — Khóa học & Phần mềm thực chiến">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-amber-400 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
        <Laptop className="w-5 h-5" />
      </div>
      <div className="flex flex-col">
        <span className="font-black text-base sm:text-lg tracking-tight text-slate-900 leading-tight flex items-center gap-1">
          HỌC LÀM <span className="text-blue-600">ONLINE</span>
        </span>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          Khóa Học & Tool Thực Chiến
        </span>
      </div>
    </div>
  );
}
