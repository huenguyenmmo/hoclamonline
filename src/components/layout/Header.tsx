"use client";
import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Menu, ArrowRight, ShoppingCart, UserCheck, LogOut, Sparkles, BookOpen, ShieldCheck, GraduationCap } from "lucide-react";
import { MAIN_NAV_ITEMS } from "@/config/navigation";
import { RESOURCES, COURSES, NEEDS } from "@/data/designMaster";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { BrandLogo } from "./BrandLogo";
import { MobileMenu } from "../navigation/MobileMenu";

const searchItems = [
  ...RESOURCES.map((i) => ({ title: i.title, href: `/hoc-lieu/${i.slug}` })),
  ...COURSES.map((i) => ({ title: i.title, href: `/khoa-hoc/${i.slug}` })),
  ...NEEDS,
];
const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase();

export function Header({ onOpenSearchModal }: { onOpenSearchModal?: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const menuButton = useRef<HTMLButtonElement>(null);
  const { cartCount } = useCart();
  const { user, isLoggedIn, logout, canAccessAdmin, isSuperAdmin, isRootSuperAdmin, isTeacher, isEditor, isStudent } = useAuth();

  const [siteFeatures, setSiteFeatures] = useState<{
    courses: boolean;
    learning_resources: boolean;
    ai_assistants: boolean;
    cart_payment: boolean;
    blog_news: boolean;
  }>({
    courses: true,
    learning_resources: true,
    ai_assistants: true,
    cart_payment: true,
    blog_news: true,
  });

  useEffect(() => {
    try {
      const stored = localStorage.getItem("hlo_site_settings");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.features) {
          setSiteFeatures((prev) => ({ ...prev, ...parsed.features }));
        }
      }
    } catch {}
  }, []);

  const navItems = MAIN_NAV_ITEMS.filter((item) => {
    if (item.href === "/khoa-hoc" && !siteFeatures.courses) return false;
    if (item.href === "/hoc-lieu" && !siteFeatures.learning_resources) return false;
    if (item.href === "/cong-cu-ai" && !siteFeatures.ai_assistants) return false;
    if (item.href === "/blog" && !siteFeatures.blog_news) return false;
    return true;
  });

  const results = query.trim()
    ? searchItems.filter((i) => normalize(i.title).includes(normalize(query.trim()))).slice(0, 5)
    : [];

  const closeMenu = () => {
    setMenuOpen(false);
    menuButton.current?.focus();
  };

  return (
    <header className="site-header">
      <a className="skip-link" href="#main-content">
        Chuyển đến nội dung chính
      </a>
      <div className="header-inner">
        <Link href="/" className="brand-link">
          <BrandLogo />
        </Link>
        <nav className="desktop-nav" aria-label="Điều hướng chính">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={pathname === item.href && item.label !== "Cộng đồng" ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <div className="header-search">
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                if (onOpenSearchModal) onOpenSearchModal();
                else setSearchOpen(true);
              }}
            >
              <input
                aria-label="Tìm kiếm học liệu, khóa học"
                placeholder="Tìm học liệu, khóa học…"
                value={query}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setSearchOpen(false);
                }}
              />
              <button aria-label="Tìm kiếm" type="submit">
                <Search size={16} />
              </button>
            </form>
            {searchOpen && query.trim() && (
              <div
                className="search-results"
                onKeyDown={(e) => {
                  if (e.key === "Escape") setSearchOpen(false);
                }}
              >
                <p role="status">
                  {results.length ? "Nội dung gợi ý" : "Chưa tìm thấy nội dung phù hợp."}
                </p>
                {results.map((i) => (
                  <Link key={i.title} href={i.href} onClick={() => setSearchOpen(false)}>
                    {i.title}
                    <ArrowRight size={14} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* SHOPPING CART LINK */}
          {siteFeatures.cart_payment && (
            <Link
              href="/gio-hang"
              aria-label="Giỏ hàng"
              className="header-cart relative p-2 rounded-xl text-slate-700 hover:text-blue-600 hover:bg-blue-50 transition-colors flex items-center justify-center"
              title="Giỏ hàng của Thầy/Cô"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[11px] font-bold w-4 h-4 rounded-full flex items-center justify-center border-2 border-white shadow-xs animate-scale-up">
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          {/* AUTH USER DISPLAY & LOGOUT BUTTON */}
          {isLoggedIn && user ? (
            <div className="flex items-center gap-2">
              {(canAccessAdmin || isSuperAdmin || isRootSuperAdmin || user.role === "admin") ? (
                <>
                  <Link
                    href="/admin"
                    className={`login-link text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors flex items-center gap-1.5 shadow-2xs ${
                      isSuperAdmin
                        ? "text-purple-700 bg-purple-50 hover:bg-purple-100 border-purple-200"
                        : isTeacher
                        ? "text-blue-700 bg-blue-50 hover:bg-blue-100 border-blue-200"
                        : "text-amber-700 bg-amber-50 hover:bg-amber-100 border-amber-200"
                    }`}
                    title="Truy cập Bàn làm việc & Khu vực Quản trị"
                  >
                    {isSuperAdmin ? (
                      <ShieldCheck className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                    ) : isTeacher ? (
                      <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    ) : (
                      <BookOpen className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    )}
                    <span className="hidden md:inline font-extrabold">Bàn Làm Việc</span>
                    <span
                      className={`text-[10px] text-white px-1.5 py-0.5 rounded font-black tracking-wide uppercase ${
                        isSuperAdmin ? "bg-purple-600" : isTeacher ? "bg-blue-600" : "bg-amber-600"
                      }`}
                    >
                      {isSuperAdmin ? "ADMIN" : isTeacher ? "GIÁO VIÊN" : isEditor ? "BIÊN TẬP" : "QUẢN LÝ"}
                    </span>
                  </Link>

                  <Link
                    href="/tai-khoan"
                    className="login-link text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 px-2.5 py-1.5 rounded-xl border border-slate-200 flex items-center gap-1 transition-colors"
                    title="Hồ sơ tài khoản cá nhân"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="max-w-[100px] truncate hidden sm:inline">{user.full_name}</span>
                  </Link>
                </>
              ) : isStudent ? (
                <>
                  <Link
                    href="/hoc-lieu/luyen-tap"
                    className="login-link text-xs font-bold px-3 py-1.5 rounded-xl border border-emerald-300 text-emerald-800 bg-emerald-50 hover:bg-emerald-100 transition-colors flex items-center gap-1.5 shadow-2xs"
                    title="Phòng luyện tập tự do & làm bài tập"
                  >
                    <GraduationCap className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="hidden md:inline font-extrabold">Phòng Luyện Tập</span>
                  </Link>

                  <Link
                    href="/tai-khoan"
                    className="login-link text-xs font-bold text-emerald-800 bg-emerald-50/70 hover:bg-emerald-100 px-3 py-1.5 rounded-xl border border-emerald-200 flex items-center gap-1.5"
                    title="Không gian học tập của em"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="max-w-[100px] truncate">{user.full_name}</span>
                    <span className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded font-black tracking-wide uppercase">
                      HỌC SINH
                    </span>
                  </Link>
                </>
              ) : (
                <Link
                  href="/tai-khoan"
                  className="login-link text-xs font-bold text-[#1261FF] bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-xl border border-blue-200 flex items-center gap-1.5"
                  title="Trang cá nhân & Sản phẩm"
                >
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="max-w-[120px] truncate">{user.full_name}</span>
                </Link>
              )}

              <button
                type="button"
                onClick={logout}
                className="text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 rounded-xl border border-rose-200 flex items-center gap-1 transition-colors cursor-pointer"
                title="Đăng xuất khỏi hệ thống"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            </div>
          ) : (
            <>
              <Link href="/tai-khoan" className="login-link text-xs font-bold text-[#1261FF]">
                Tài khoản
              </Link>
              <Link href="/dang-nhap" className="login-link">
                Đăng nhập
              </Link>
            </>
          )}

          <button
            ref={menuButton}
            className="menu-toggle"
            aria-label="Mở menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu />
          </button>
        </div>
      </div>
      <MobileMenu isOpen={menuOpen} onClose={closeMenu} />
    </header>
  );
}
