"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  X,
  LayoutDashboard,
  Ticket,
  LogIn,
  Home,
  Calendar,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import LoginRequiredModal from "@/components/modal/LoginRequiredModal";

interface NavUser {
  name: string;
  email: string;
  role: string;
}

const SECTION_LINKS = [
  { id: "beranda", label: "Beranda" },
  { id: "alur-pesan", label: "Alur Pesan" },
  { id: "keunggulan", label: "Keunggulan" },
  { id: "pertunjukan", label: "Pertunjukan" },
  { id: "tim-pengembang", label: "Tim" },
  { id: "ulasan", label: "Ulasan" },
  { id: "faq", label: "FAQ" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("beranda");
  const [user, setUser] = useState<NavUser | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const updateScrollState = () => {
      setScrolled(window.scrollY > 24);

      if (pathname === "/") {
        if (window.scrollY < 40) {
          setActiveSection("beranda");
          return;
        }

        let current = "beranda";
        const triggerY = 180;
        for (const item of SECTION_LINKS) {
          const el = document.getElementById(item.id);
          if (el) {
            const rect = el.getBoundingClientRect();
            if (rect.top <= triggerY) {
              current = item.id;
            }
          }
        }

        if (
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 40
        ) {
          current = SECTION_LINKS[SECTION_LINKS.length - 1].id;
        }

        setActiveSection(current);
      }
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [pathname]);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data) => {
        if (active) setUser(data.user ?? null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isMenuOpen]);

  const handleSectionClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    setIsMenuOpen(false);
    if (pathname === "/") {
      e.preventDefault();
      setActiveSection(id);
      window.history.replaceState(null, "", `/#${id}`);
      if (id === "beranda") {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else {
      e.preventDefault();
      router.push(`/#${id}`);
    }
  };

  const isCustomer = user?.role === "customer";
  const isStaff = user?.role === "admin" || user?.role === "gate";

  const dashboardHref =
    user?.role === "admin"
      ? "/admin"
      : user?.role === "gate"
        ? "/admin/scanner"
        : "/dashboard";

  const handleOrderClick = () => {
    setIsMenuOpen(false);
    if (user?.role === "admin") {
      router.push("/admin");
      return;
    }
    if (user?.role === "gate") {
      router.push("/admin/scanner");
      return;
    }
    if (user) {
      router.push("/tiket");
    } else {
      setShowAuthModal(true);
    }
  };

  const showCustomerBottomNav =
    mounted && isCustomer && !pathname.startsWith("/dashboard");

  return (
    <>
      {/* TOP BAR (Desktop Full + Mobile Clean Header) */}
      <header
        className={`fixed right-0 left-0 z-50 transition-all duration-300 ease-out ${
          scrolled ? "top-0 px-0 lg:top-3 lg:px-6" : "top-0 px-0"
        }`}
      >
        <nav
          className={`mx-auto transition-[max-width,border-radius,background-color,box-shadow,padding] duration-300 ease-out ${
            scrolled
              ? "border-b border-zinc-200/80 bg-[#eef0f4] px-5 py-2.5 shadow-sm lg:max-w-[1360px] lg:rounded-2xl lg:border lg:border-white/90 lg:px-6 lg:shadow-[8px_8px_20px_rgba(15,23,42,0.1),-6px_-6px_16px_rgba(255,255,255,0.95)]"
              : "max-w-full rounded-none border-0 bg-white px-5 py-3 shadow-none sm:px-8 lg:px-12"
          }`}
        >
          <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4">
            {/* Logo */}
            <Link href="/" className="flex shrink-0 items-center gap-3">
              <Image
                src="/ltc-logo.jpeg"
                alt="LTC Logo"
                width={40}
                height={44}
                style={{ width: "auto" }}
                className="h-10 rounded-xl object-contain sm:h-11"
              />
              <div className="flex items-baseline gap-1 font-display text-xl font-extrabold tracking-tight">
                <span className="text-[#111827]">LTC</span>
                <span className="text-orange-500">INDONESIA</span>
              </div>
            </Link>

            {/* Desktop Center Nav (lg+) */}
            <div className="hidden items-center gap-1 lg:flex">
              {SECTION_LINKS.map((item) => {
                const isActive = pathname === "/" && activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`/#${item.id}`}
                    onClick={(e) => handleSectionClick(e, item.id)}
                    className={`relative rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors duration-200 ${
                      isActive
                        ? "text-orange-600"
                        : "text-zinc-700 hover:text-[#111827]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className={`absolute inset-0 rounded-xl ${
                          scrolled
                            ? "bg-[#e3e6ed] shadow-[inset_3px_3px_6px_rgba(15,23,42,0.08),inset_-3px_-3px_6px_rgba(255,255,255,0.9)]"
                            : "neu-in"
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </a>
                );
              })}
            </div>

            {/* Desktop Right Neomorphic Actions */}
            <div className="hidden items-center gap-3 lg:flex">
              {user ? (
                <Link
                  href={dashboardHref}
                  className="neu-sm inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-zinc-800"
                >
                  {isStaff ? (
                    <ShieldCheck className="h-3.5 w-3.5 text-orange-500" />
                  ) : (
                    <LayoutDashboard className="h-3.5 w-3.5" />
                  )}
                  {user.role === "customer"
                    ? "Dashboard"
                    : user.role === "gate"
                      ? "Scanner Gate"
                      : "Panel Admin"}
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="neu-sm inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-zinc-800"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Masuk
                </Link>
              )}

              {!isStaff && (
                <button
                  type="button"
                  onClick={handleOrderClick}
                  className="neu-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer"
                >
                  <Ticket className="h-3.5 w-3.5" />
                  Pesan Tiket
                </button>
              )}
            </div>

            {/* Mobile Top Right Actions + Hamburger (< lg) */}
            <div className="flex items-center gap-2 lg:hidden">
              {user ? (
                <Link
                  href={dashboardHref}
                  className="neu-sm inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-zinc-800"
                >
                  {isStaff ? (
                    <ShieldCheck className="h-3.5 w-3.5 text-orange-500" />
                  ) : (
                    <LayoutDashboard className="h-3.5 w-3.5 text-orange-500" />
                  )}
                  {user.role === "customer"
                    ? "Dashboard"
                    : user.role === "gate"
                      ? "Scanner"
                      : "Admin"}
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="neu-sm inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-zinc-800"
                >
                  <LogIn className="h-3.5 w-3.5 text-orange-500" />
                  Masuk
                </Link>
              )}

              <button
                type="button"
                onClick={() => setIsMenuOpen(true)}
                aria-label="Buka menu navigasi"
                className="neu-sm flex h-10 w-10 items-center justify-center rounded-xl text-[#111827] cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* MOBILE BOTTOM NAVIGATION: ONLY WHEN LOGGED IN AS CUSTOMER (Portaled to document.body) */}
      {showCustomerBottomNav &&
        createPortal(
          <div className="fixed right-3 bottom-3 left-3 z-50 lg:hidden print:hidden">
            <div className="neu-elevated mx-auto flex max-w-md items-center justify-between rounded-2xl border border-zinc-200/80 bg-white px-3 py-2">
              <Link
                href="/#beranda"
                onClick={(e) => handleSectionClick(e, "beranda")}
                className={`flex flex-1 flex-col items-center gap-1 py-1 text-[11px] font-bold ${
                  pathname === "/" && activeSection === "beranda"
                    ? "text-orange-600"
                    : "text-zinc-600"
                }`}
              >
                <Home className="h-4 w-4" />
                <span>Beranda</span>
              </Link>

              <Link
                href="/tiket"
                className={`flex flex-1 flex-col items-center gap-1 py-1 text-[11px] font-bold ${
                  pathname === "/tiket" ? "text-orange-600" : "text-zinc-600"
                }`}
              >
                <Calendar className="h-4 w-4" />
                <span>Jadwal</span>
              </Link>

              <div className="flex flex-1 justify-center">
                <button
                  type="button"
                  onClick={handleOrderClick}
                  aria-label="Pesan Tiket"
                  className="neu-btn-primary -mt-5 flex h-12 w-12 items-center justify-center rounded-2xl cursor-pointer"
                >
                  <Ticket className="h-5 w-5" />
                </button>
              </div>

              <Link
                href={dashboardHref}
                className={`flex flex-1 flex-col items-center gap-1 py-1 text-[11px] font-bold ${
                  pathname.startsWith("/dashboard")
                    ? "text-orange-600"
                    : "text-zinc-600"
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard</span>
              </Link>

              <button
                type="button"
                onClick={() => setIsMenuOpen(true)}
                className="flex flex-1 flex-col items-center gap-1 py-1 text-[11px] font-bold text-zinc-600 cursor-pointer"
              >
                <Menu className="h-4 w-4" />
                <span>Menu</span>
              </button>
            </div>
          </div>,
          document.body,
        )}

      {/* CENTERED MOBILE POPUP MENU (Lapor Aman Style + LTC Neomorphism) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {isMenuOpen && (
              <div
                className="fixed inset-0 z-[1000] flex items-center justify-center p-5 lg:hidden"
                role="dialog"
                aria-modal="true"
                aria-label="Menu navigasi utama"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsMenuOpen(false)}
                  className="absolute inset-0 bg-[#0b1324]/60 backdrop-blur-[3px]"
                />

                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: 12 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 w-full max-w-sm overflow-hidden rounded-3xl border border-white/80 bg-white p-6 shadow-2xl"
                >
                  {/* Header */}
                  <div className="mb-5 flex items-center justify-between border-b border-zinc-100 pb-4">
                    <div className="flex items-center gap-2.5">
                      <Image
                        src="/ltc-logo.jpeg"
                        alt="LTC Logo"
                        width={32}
                        height={36}
                        style={{ width: "auto" }}
                        className="h-9 rounded-xl object-contain"
                      />
                      <div>
                        <p className="font-display text-base font-extrabold text-[#111827]">
                          LTC <span className="text-orange-500">INDONESIA</span>
                        </p>
                        <p className="text-[11px] font-medium text-zinc-500">
                          E-Ticketing Teater Resmi
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsMenuOpen(false)}
                      className="neu-sm flex h-10 w-10 items-center justify-center rounded-xl text-zinc-700 cursor-pointer"
                      aria-label="Tutup menu"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Numbered Vertical Links */}
                  <div className="max-h-[48dvh] space-y-1.5 overflow-y-auto pr-1" data-lenis-prevent>
                    {SECTION_LINKS.map((item, idx) => {
                      const isActive =
                        pathname === "/" && activeSection === item.id;
                      const numLabel = String(idx + 1).padStart(2, "0");
                      return (
                        <a
                          key={item.id}
                          href={`/#${item.id}`}
                          onClick={(e) => handleSectionClick(e, item.id)}
                          className={`flex min-h-[44px] items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-bold transition-colors ${
                            isActive
                              ? "bg-[#111827] text-white shadow-md"
                              : "text-zinc-800 hover:bg-zinc-50"
                          }`}
                        >
                          <span>{item.label}</span>
                          <span
                            className={`font-sans text-xs font-bold tabular-nums ${
                              isActive ? "text-orange-400" : "text-orange-500"
                            }`}
                          >
                            {numLabel}
                          </span>
                        </a>
                      );
                    })}
                  </div>

                  {/* Bottom Stacked CTAs */}
                  <div className="mt-5 space-y-2.5 border-t border-zinc-100 pt-4">
                    {!isStaff && (
                      <button
                        type="button"
                        onClick={handleOrderClick}
                        className="neu-btn-primary flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold cursor-pointer"
                      >
                        <span>Pesan Tiket Sekarang</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    )}

                    {user ? (
                      <Link
                        href={dashboardHref}
                        onClick={() => setIsMenuOpen(false)}
                        className="neu-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-[#111827]"
                      >
                        {isStaff ? (
                          <ShieldCheck className="h-4 w-4 text-orange-500" />
                        ) : (
                          <LayoutDashboard className="h-4 w-4 text-orange-500" />
                        )}
                        <span>
                          {user.role === "customer"
                            ? "Buka Dashboard Penonton"
                            : user.role === "gate"
                              ? "Buka Scanner Gate"
                              : "Buka Panel Admin"}
                        </span>
                      </Link>
                    ) : (
                      <Link
                        href="/login"
                        onClick={() => setIsMenuOpen(false)}
                        className="neu-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-[#111827]"
                      >
                        <LogIn className="h-4 w-4 text-orange-500" />
                        <span>Masuk ke Portal Penonton</span>
                      </Link>
                    )}
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}

      <LoginRequiredModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        redirectTarget="/tiket"
      />
    </>
  );
}
