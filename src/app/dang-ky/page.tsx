"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function DangKyPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/");
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0A0317] text-white">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-3 border-[#FF914D] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold text-slate-400">Đang chuyển đến website HocLamOnline.com...</p>
      </div>
    </div>
  );
}
