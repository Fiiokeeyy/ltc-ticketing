"use client";

import { useEffect, useState } from "react";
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
  ChevronRight,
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
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("beranda");
  const [user, setUser] = useState<NavUser | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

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

  const handleSectionClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    setIsSheetOpen(false);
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

  const handleOrderClick = () => {
    setIsSheetOpen(false);
    if (user) {
      router.push("/tiket");
    } else {
      setShowAuthModal(true);
    }
  };

  const dashboardHref =
    user?.role === "admin"
      ? "/admin"
      : user?.role === "gate"
        ? "/admin/scanner"
        : "/dashboard";

  return (
    <>
      {/* TOP BAR (Desktop Full + Mobile Brand Header) */}
      <header
        className={`fixed right-0 left-0 z-50 transition-all duration-300 ease-out ${
          scrolled ? "lg:top-3 lg:px-6 top-0 px-0" : "top-0 px-0"
        }`}
      >
        <nav
          className={`mx-auto transition-[max-width,border-radius,background-color,box-shadow,padding] duration-300 ease-out ${
            scrolled
              ? "lg:max-w-6xl lg:rounded-2xl lg:border lg:border-white/90 lg:bg-[#eef0f4] lg:px-6 lg:shadow-[8px_8px_20px_rgba(15,23,42,0.1),-6px_-6px_16px_rgba(255,255,255,0.95)] border-0 bg-white px-5 py-2.5 shadow-none"
              : "max-w-full rounded-none border-0 bg-white px-5 py-3 shadow-none sm:px-8 lg:px-12"
          }`}
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            {/* Logo */}
            <Link href="/" className="flex shrink-0 items-center gap-3">
              <Image
                src="/ltc-logo.jpeg"
                alt="LTC Logo"
                width={40}
                height={44}
                style={{ width: "auto" }}
                className="h-11 rounded-xl object-contain"
              />
              <span className="font-display text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl">
                LTC <span className="text-orange-500">INDONESIA</span>
              </span>
            </Link>

            {/* Desktop Section Links with Smooth Layout Pill */}
            <div className="hidden items-center gap-1 lg:flex">
              {SECTION_LINKS.map((item) => {
                const isActive = pathname === "/" && activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`/#${item.id}`}
                    onClick={(e) => handleSectionClick(e, item.id)}
                    className={`relative rounded-xl px-3.5 py-2 text-xs font-bold transition-colors duration-200 ${
                      isActive
                        ? "text-orange-600"
                        : "text-zinc-600 hover:text-zinc-900"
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
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  {user.role === "customer" ? "Dashboard" : "Panel Staff"}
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

              <button
                type="button"
                onClick={handleOrderClick}
                className="neu-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer"
              >
                <Ticket className="h-3.5 w-3.5" />
                Pesan Tiket
              </button>
            </div>

            {/* Mobile Top Right Quick Status */}
            <div className="flex items-center gap-2 lg:hidden">
              {user ? (
                <Link
                  href={dashboardHref}
                  className="neu-sm inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-zinc-800"
                >
                  <LayoutDashboard className="h-3.5 w-3.5 text-orange-500" />
                  Akun
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="neu-sm inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-zinc-800"
                >
                  <LogIn className="h-3.5 w-3.5 text-orange-500" />
                  Masuk
                </Link>
              )}
            </div>
          </div>
        </nav>
      </header>

      {/* MOBILE ONE-HAND BOTTOM NAVIGATION BAR (< lg, hidden on /dashboard which has its own app bottom bar) */}
      {!pathname.startsWith("/dashboard") && (
        <div className="fixed right-3 bottom-3 left-3 z-50 lg:hidden">
          <div className="neu-elevated mx-auto flex max-w-md items-center justify-between rounded-2xl bg-white px-3 py-2">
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

            {/* Center One-Thumb Primary Action */}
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

            {user ? (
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
            ) : (
              <Link
                href="/login"
                className="flex flex-1 flex-col items-center gap-1 py-1 text-[11px] font-bold text-zinc-600"
              >
                <LogIn className="h-4 w-4" />
                <span>Masuk</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setIsSheetOpen(true)}
              className="flex flex-1 flex-col items-center gap-1 py-1 text-[11px] font-bold text-zinc-600 cursor-pointer"
            >
              <Menu className="h-4 w-4" />
              <span>Lainnya</span>
            </button>
          </div>
        </div>
      )}

      {/* MOBILE BOTTOM SHEET DRAWER (< lg) */}
      <AnimatePresence>
        {isSheetOpen && (
          <div className="fixed inset-0 z-[100] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSheetOpen(false)}
              className="absolute inset-0 bg-[#0b1324]/55"
            />

            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="absolute right-0 bottom-0 left-0 rounded-t-3xl bg-white p-5 pb-7 shadow-2xl"
            >
              <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-zinc-300" />

              <div className="mb-4 flex items-center justify-between border-b border-zinc-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <Image
                    src="/ltc-logo.jpeg"
                    alt="LTC Logo"
                    width={29}
                    height={32}
                    style={{ width: "auto" }}
                    className="h-8 rounded-lg object-contain"
                  />
                  <div>
                    <p className="font-display text-base font-extrabold text-[#111827]">
                      LTC <span className="text-orange-500">INDONESIA</span>
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Navigasi Cepat Satu Tangan
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSheetOpen(false)}
                  className="neu-sm flex h-9 w-9 items-center justify-center rounded-xl text-zinc-700"
                  aria-label="Tutup menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {SECTION_LINKS.map((item) => {
                  const isActive =
                    pathname === "/" && activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`/#${item.id}`}
                      onClick={(e) => handleSectionClick(e, item.id)}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-3 text-xs font-bold ${
                        isActive
                          ? "neu-in text-orange-600"
                          : "neu-sm text-zinc-700"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                    </a>
                  );
                })}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-zinc-100 pt-4">
                {user ? (
                  <Link
                    href={dashboardHref}
                    onClick={() => setIsSheetOpen(false)}
                    className="neu-btn flex items-center justify-center gap-1.5 rounded-xl py-3 text-xs font-bold"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    Dashboard
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setIsSheetOpen(false)}
                    className="neu-btn flex items-center justify-center gap-1.5 rounded-xl py-3 text-xs font-bold"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    Masuk / Daftar
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleOrderClick}
                  className="neu-btn-primary flex items-center justify-center gap-1.5 rounded-xl py-3 text-xs font-bold cursor-pointer"
                >
                  <Ticket className="h-3.5 w-3.5" />
                  Pesan Tiket
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <LoginRequiredModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        redirectTarget="/tiket"
      />
    </>
  );
}
