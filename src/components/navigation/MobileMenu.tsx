"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { X, ArrowRight, LogOut, UserCheck } from "lucide-react";
import { MAIN_NAV_ITEMS } from "@/config/navigation";
import { BrandLogo } from "../layout/BrandLogo";
import { useAuth } from "@/context/AuthContext";

export function MobileMenu({ isOpen, onClose }: { isOpen: boolean; onClose: () => void; onOpenSearch?: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const { user, isLoggedIn, logout } = useAuth();

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLButtonElement>("button")?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="mobile-overlay" onClick={onClose}>
      <div
        ref={panel}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu điều hướng"
        className="mobile-panel"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            onClose();
            return;
          }
          if (e.key === "Tab") {
            const nodes = panel.current?.querySelectorAll<HTMLElement>("a,button");
            if (!nodes?.length) return;
            const first = nodes[0],
              last = nodes[nodes.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }}
      >
        <div className="mobile-panel-top">
          <BrandLogo />
          <button onClick={onClose} aria-label="Đóng menu">
            <X />
          </button>
        </div>

        <nav aria-label="Điều hướng trên điện thoại">
          {MAIN_NAV_ITEMS.map((i) => (
            <Link key={i.label} href={i.href} onClick={onClose}>
              {i.label}
              <ArrowRight size={16} />
            </Link>
          ))}
        </nav>

        <div className="mobile-panel-actions">
          {isLoggedIn && user ? (
            <div className="space-y-2 w-full">
              <Link
                href="/tai-khoan"
                onClick={onClose}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs border border-blue-200"
              >
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  <span>{user.full_name}</span>
                </div>
                <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-extrabold uppercase">
                  {user.role}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  onClose();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs border border-rose-200 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Đăng xuất tài khoản</span>
              </button>
            </div>
          ) : (
            <Link href="/dang-nhap" onClick={onClose} className="action-outline">
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

