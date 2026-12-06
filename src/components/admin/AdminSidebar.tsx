"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getCurrentSession } from "@/actions/authActions";
import ConfirmModal from "@/components/modal/ConfirmModal";
import {
  LayoutDashboard,
  Receipt,
  Ticket,
  CreditCard,
  LogOut,
  ScanLine,
  Lock,
  Search,
  ChevronLeft,
  ChevronRight,
  Building2,
} from "lucide-react";

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

const NAV_ITEMS = [
  {
    href: "/admin",
    icon: LayoutDashboard,
    label: "Overview",
    keywords: "overview dashboard utama ringkasan statistik analitik",
  },
  {
    href: "/admin/transactions",
    icon: Receipt,
    label: "Kelola Tiket",
    keywords: "transaksi tiket pembayaran verifikasi order",
  },
  {
    href: "/admin/events",
    icon: Ticket,
    label: "Kelola Event",
    keywords: "pertunjukan jadwal kuota teater arsip",
  },
  {
    href: "/admin/payment-methods",
    icon: CreditCard,
    label: "Metode Pembayaran",
    keywords: "qris bank rekening transfer e-wallet",
  },
  {
    href: "/admin/scanner",
    icon: ScanLine,
    label: "Scan Tiket (Gate)",
    keywords: "qr scanner gate pintu check-in",
  },
];

export default function AdminSidebar({
  isOpen,
  onClose,
  isCollapsed = false,
  onToggleCollapse,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("Staff");
  const [userEmail, setUserEmail] = useState<string>("");
  const [moduleQuery, setModuleQuery] = useState("");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    getCurrentSession().then((session) => {
      if (session) {
        setRole(session.role);
        setUserName(session.name);
        setUserEmail(session.email);
      }
    });
  }, []);

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    setShowLogoutConfirm(false);
    setIsLoggingOut(false);
    router.push("/login?portal=staff");
    router.refresh();
  };

  const isActive = (path: string) => pathname === path;

  const filteredNavItems = NAV_ITEMS.filter((item) => {
    const q = moduleQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.label.toLowerCase().includes(q) ||
      item.keywords.toLowerCase().includes(q)
    );
  });

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-zinc-900/35 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Light Neomorphic Sidebar Shell */}
      <aside
        className={`fixed top-0 left-0 z-50 h-dvh border-r border-zinc-200/75 bg-white text-[#111827] shadow-[8px_0_24px_rgba(15,23,42,0.06)] transition-all duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } ${isCollapsed ? "w-72 lg:w-20" : "w-72"}`}
      >
        {/* Desktop Collapse Pill */}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
            className="neu-btn-primary hidden lg:flex absolute top-7 -right-3.5 z-50 h-7 w-7 items-center justify-center rounded-full border-2 border-white cursor-pointer"
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        )}

        <div className="flex h-full flex-col">
          {/* Top Brand Identity */}
          <div
            className={`flex items-center border-b border-zinc-100 px-5 py-5 ${
              isCollapsed ? "lg:justify-center lg:px-2" : "justify-between"
            }`}
          >
            <Link
              href="/"
              className="flex min-w-0 items-center gap-3"
              title="Kembali ke Beranda LTC Indonesia"
            >
              <div className="neu-sm relative h-10 w-10 shrink-0 overflow-hidden rounded-xl">
                <Image
                  src="/ltc-logo.jpeg"
                  alt="LTC Logo"
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </div>
              <div className={`min-w-0 ${isCollapsed ? "lg:hidden" : ""}`}>
                <p className="font-display truncate text-base font-bold text-[#111827]">
                  LTC Indonesia
                </p>
                <p className="truncate text-[11px] font-medium text-zinc-500">
                  Operasional Ticketing
                </p>
              </div>
            </Link>
          </div>

          {/* Workspace Context Pill + Quick Module Search */}
          <div className={`space-y-3 px-4 pt-4 ${isCollapsed ? "lg:hidden" : ""}`}>
            <div className="neu-in flex items-center gap-3 rounded-2xl px-3.5 py-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#111827] text-white shadow-xs">
                <Building2 className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-[#111827]">
                  Portal Staf Teater
                </p>
                <p className="truncate text-[11px] font-medium text-zinc-500">
                  {role === "gate" ? "Akses Gate Scanner" : "Manajemen Penuh"}
                </p>
              </div>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={moduleQuery}
                onChange={(e) => setModuleQuery(e.target.value)}
                placeholder="Cari modul..."
                aria-label="Cari modul admin"
                className="neu-in w-full rounded-xl py-2 pr-3 pl-9 text-xs font-medium text-[#111827] placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-400/50"
              />
            </div>
          </div>

          {/* Navigation Group */}
          <nav
            data-lenis-prevent
            className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4"
          >
            <p
              className={`px-3 pb-1.5 text-[10px] font-bold tracking-widest text-zinc-400 uppercase ${
                isCollapsed ? "lg:hidden" : ""
              }`}
            >
              OPERASIONAL
            </p>

            {filteredNavItems.length === 0 ? (
              <p className="px-3 py-3 text-xs text-zinc-400">
                Modul tidak ditemukan.
              </p>
            ) : (
              filteredNavItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                const isLocked =
                  role === "gate" && item.href !== "/admin/scanner";

                if (isLocked) {
                  return (
                    <div
                      key={item.href}
                      title={`${item.label} (Terkunci untuk Gate Staff)`}
                      className={`flex min-h-[44px] items-center rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-400 opacity-60 cursor-not-allowed ${
                        isCollapsed
                          ? "lg:justify-center lg:px-2"
                          : "justify-between"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Icon className="h-4.5 w-4.5 shrink-0" />
                        <span className={`truncate ${isCollapsed ? "lg:hidden" : ""}`}>
                          {item.label}
                        </span>
                      </div>
                      <Lock
                        className={`h-3.5 w-3.5 shrink-0 text-zinc-400 ${
                          isCollapsed ? "lg:hidden" : ""
                        }`}
                      />
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    title={item.label}
                    className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all ${
                      isCollapsed ? "lg:justify-center lg:px-2" : ""
                    } ${
                      active
                        ? "neu-btn-primary font-bold"
                        : "font-semibold text-zinc-600 hover:bg-[#eef1f6]/70 hover:text-[#111827]"
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5 shrink-0" />
                    <span className={`truncate ${isCollapsed ? "lg:hidden" : ""}`}>
                      {item.label}
                    </span>
                  </Link>
                );
              })
            )}
          </nav>

          {/* Bottom Staff Profile + Logout Card */}
          <div className="border-t border-zinc-100 p-3">
            <div
              className={`neu-sm flex items-center gap-3 rounded-2xl p-2.5 ${
                isCollapsed ? "lg:flex-col lg:justify-center" : "justify-between"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#111827] text-sm font-bold text-white shadow-xs">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div className={`min-w-0 ${isCollapsed ? "lg:hidden" : ""}`}>
                  <p className="truncate text-xs font-bold text-[#111827]">
                    {userName}
                  </p>
                  <p className="truncate text-[10px] font-medium text-zinc-500">
                    {userEmail || (role === "gate" ? "Petugas Gate" : "Administrator")}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowLogoutConfirm(true)}
                title="Keluar dari Portal Staf"
                aria-label="Keluar"
                className="neu-sm flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-zinc-600 hover:text-red-600 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      <ConfirmModal
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleConfirmLogout}
        title="Keluar dari Portal Staf?"
        description="Anda akan mengakhiri sesi admin dan perlu masuk kembali untuk mengakses panel pengelolaan."
        confirmText="Ya, Keluar"
        cancelText="Tetap di Sini"
        variant="danger"
        isLoading={isLoggingOut}
      />
    </>
  );
}
