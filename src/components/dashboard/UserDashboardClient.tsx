"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Ticket,
  Clock,
  LogOut,
  UserCog,
  PlusCircle,
  Menu,
  X,
  Home,
  BookOpen,
  FileText,
  ChevronRight,
  Plus,
} from "lucide-react";
import { CountingNumber } from "@/components/motion/MotionPrimitives";
import TicketOrderCard, {
  DashboardOrderItem,
} from "@/components/dashboard/TicketOrderCard";
import ProfileSettingsForm from "@/components/dashboard/ProfileSettingsForm";
import ConfirmModal from "@/components/modal/ConfirmModal";
import { logoutAction } from "@/actions/authActions";

interface UserDashboardClientProps {
  user: {
    name: string;
    email: string;
    phone: string;
    role: string;
  };
  orders: DashboardOrderItem[];
}

const FILTERS = [
  { id: "all", label: "Semua" },
  { id: "verified", label: "Tiket Aktif" },
  { id: "pending", label: "Menunggu" },
  { id: "other", label: "Ditolak / Batal" },
] as const;

export default function UserDashboardClient({
  user,
  orders,
}: UserDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"tickets" | "profile">("tickets");
  const [statusFilter, setStatusFilter] =
    useState<(typeof FILTERS)[number]["id"]>("all");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const activeTicketsCount = orders.filter(
    (o) => o.status === "verified",
  ).length;
  const scannedOrdersCount = orders.filter(
    (o) => o.status === "verified" && (o.scannedCount ?? 0) > 0,
  ).length;
  const pendingCount = orders.filter(
    (o) =>
      o.status === "pending_payment" || o.status === "pending_verification",
  ).length;

  const filteredOrders = orders.filter((order) => {
    if (statusFilter === "all") return true;
    if (statusFilter === "verified") return order.status === "verified";
    if (statusFilter === "pending") {
      return (
        order.status === "pending_payment" ||
        order.status === "pending_verification"
      );
    }
    return order.status === "rejected" || order.status === "cancelled";
  });

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    setIsMobileMenuOpen(false);
    await logoutAction();
    setShowLogoutConfirm(false);
    setIsLoggingOut(false);
    router.push("/");
    router.refresh();
  };

  const requestLogout = () => {
    setIsMobileMenuOpen(false);
    setShowLogoutConfirm(true);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#f8fafc] px-4 pt-6 pb-28 sm:px-6 md:py-10 lg:px-12">
      <div className="mx-auto max-w-6xl space-y-7">
        {/* Editorial Portal Workspace Header + Unified Metrics Strip */}
        <div className="neu-out overflow-hidden rounded-3xl bg-white">
          <div className="flex flex-col justify-between gap-6 border-b border-zinc-100 p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-wider text-orange-600 uppercase">
                Portal Penonton LTC
              </p>
              <h1 className="font-display mt-1.5 truncate text-2xl font-bold text-[#111827] sm:text-4xl">
                Halo, {user.name}
              </h1>
              <p className="mt-1 truncate text-sm text-zinc-600">{user.email}</p>
            </div>

            <div className="hidden flex-wrap items-center gap-3 md:flex">
              <Link
                href="/tiket"
                className="neu-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold"
              >
                <PlusCircle className="h-4 w-4" />
                Pesan Tiket
              </Link>
              <button
                type="button"
                onClick={requestLogout}
                className="neu-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:text-red-600 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Keluar
              </button>
            </div>
          </div>

          {/* Integrated Clean Telemetry Bar (Zero AI-Slop Icon Boxes) */}
          <div className="grid grid-cols-2 divide-y divide-zinc-100 bg-[#f8fafc]/60 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="px-6 py-4">
              <p className="text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                Tiket Aktif
              </p>
              <p className="font-mono mt-1 text-2xl font-extrabold text-orange-600">
                <CountingNumber value={activeTicketsCount} />
              </p>
            </div>
            <div className="px-6 py-4">
              <p className="text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                Sudah Check-in
              </p>
              <p className="font-mono mt-1 text-2xl font-extrabold text-[#111827]">
                <CountingNumber value={scannedOrdersCount} />
              </p>
            </div>
            <div className="px-6 py-4">
              <p className="text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                Menunggu Proses
              </p>
              <p className="font-mono mt-1 text-2xl font-extrabold text-[#111827]">
                <CountingNumber value={pendingCount} />
              </p>
            </div>
            <div className="px-6 py-4">
              <p className="text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                Total Pesanan
              </p>
              <p className="font-mono mt-1 text-2xl font-extrabold text-[#111827]">
                <CountingNumber value={orders.length} />
              </p>
            </div>
          </div>
        </div>

        {/* Desktop Tab Switcher & Status Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="neu-in hidden rounded-2xl p-1.5 md:inline-flex">
            <button
              type="button"
              onClick={() => setActiveTab("tickets")}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-5 py-2 text-sm font-bold transition-all cursor-pointer ${
                activeTab === "tickets"
                  ? "bg-[#111827] text-white shadow-sm"
                  : "text-zinc-600 hover:text-[#111827]"
              }`}
            >
              <Ticket className="h-4 w-4" />
              Tiket &amp; Pesanan Saya
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-5 py-2 text-sm font-bold transition-all cursor-pointer ${
                activeTab === "profile"
                  ? "bg-[#111827] text-white shadow-sm"
                  : "text-zinc-600 hover:text-[#111827]"
              }`}
            >
              <UserCog className="h-4 w-4" />
              Profil &amp; Keamanan
            </button>
          </div>

          {activeTab === "tickets" && (
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`min-h-[38px] rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    statusFilter === f.id
                      ? "bg-orange-500 text-white"
                      : "neu-sm text-zinc-700 hover:text-orange-600"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Orders or Profile Content */}
        {activeTab === "tickets" ? (
          filteredOrders.length === 0 ? (
            <div className="neu-out rounded-3xl bg-white p-12 text-center">
              <div className="neu-in mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-orange-500">
                <Ticket className="h-8 w-8" />
              </div>
              <h2 className="font-display text-2xl font-bold text-[#111827]">
                Belum Ada Pesanan
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600">
                Anda belum memiliki pesanan tiket pada kategori ini. Jelajahi
                jadwal pertunjukan teater LTC Indonesia sekarang.
              </p>
              <Link
                href="/tiket"
                className="neu-btn-primary mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold"
              >
                Lihat Jadwal Pertunjukan
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <TicketOrderCard key={order.id} order={order} />
              ))}
            </div>
          )
        ) : (
          <ProfileSettingsForm
            initialName={user.name}
            initialEmail={user.email}
            initialPhone={user.phone}
          />
        )}
      </div>

      {/* PORTALED MOBILE BOTTOM NAVIGATION (< md) — Anchored to true viewport so it never scrolls with page */}
      {mounted &&
        createPortal(
          <div className="fixed right-3 bottom-3 left-3 z-50 md:hidden print:hidden">
            <div className="neu-elevated mx-auto flex max-w-md items-center justify-between rounded-2xl border border-zinc-200/80 bg-white px-3 py-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("tickets");
                  setStatusFilter("all");
                }}
                className={`flex flex-1 flex-col items-center gap-1 py-1 text-[11px] font-bold cursor-pointer ${
                  activeTab === "tickets" && statusFilter !== "pending"
                    ? "text-orange-600"
                    : "text-zinc-600"
                }`}
              >
                <Ticket className="h-4 w-4" />
                <span>Tiket</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("tickets");
                  setStatusFilter("pending");
                }}
                className={`flex flex-1 flex-col items-center gap-1 py-1 text-[11px] font-bold cursor-pointer ${
                  activeTab === "tickets" && statusFilter === "pending"
                    ? "text-orange-600"
                    : "text-zinc-600"
                }`}
              >
                <Clock className="h-4 w-4" />
                <span>Menunggu</span>
              </button>

              <div className="flex flex-1 justify-center">
                <Link
                  href="/tiket"
                  aria-label="Pesan Tiket Baru"
                  className="neu-btn-primary -mt-5 flex h-12 w-12 items-center justify-center rounded-2xl"
                >
                  <Plus className="h-5 w-5" />
                </Link>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                className={`flex flex-1 flex-col items-center gap-1 py-1 text-[11px] font-bold cursor-pointer ${
                  activeTab === "profile" ? "text-orange-600" : "text-zinc-600"
                }`}
              >
                <UserCog className="h-4 w-4" />
                <span>Profil</span>
              </button>

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="flex flex-1 flex-col items-center gap-1 py-1 text-[11px] font-bold text-zinc-600 cursor-pointer"
              >
                <Menu className="h-4 w-4" />
                <span>Menu</span>
              </button>
            </div>
          </div>,
          document.body,
        )}

      {/* CENTERED MOBILE MENU POPUP (< md) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {isMobileMenuOpen && (
              <div
                className="fixed inset-0 z-[1000] flex items-center justify-center p-5 md:hidden"
                role="dialog"
                aria-modal="true"
                aria-label="Menu Portal Penonton"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="absolute inset-0 bg-[#0b1324]/60 backdrop-blur-[3px]"
                />

                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: 12 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 w-full max-w-sm rounded-3xl border border-white/80 bg-white p-6 shadow-2xl"
                >
                  <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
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
                        <p className="text-[11px] text-zinc-500">
                          Portal Penonton Teater
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="neu-sm flex h-10 w-10 items-center justify-center rounded-xl text-zinc-700 cursor-pointer"
                      aria-label="Tutup menu"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Identity Strip */}
                  <div className="neu-in mt-4 flex items-center justify-between rounded-2xl p-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#111827] text-sm font-bold text-white">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#111827]">
                          {user.name}
                        </p>
                        <p className="truncate text-[11px] text-zinc-500">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-lg bg-[#fff1e6] px-2.5 py-1 text-[10px] font-bold text-orange-600 uppercase">
                      Penonton
                    </span>
                  </div>

                  <div className="mt-4 space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("tickets");
                        setIsMobileMenuOpen(false);
                      }}
                      className="neu-btn-primary flex min-h-[44px] w-full items-center justify-between rounded-xl px-4 py-3 text-xs font-bold cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Ticket className="h-4 w-4" />
                        Tiket &amp; Pesanan Saya
                      </span>
                      <ChevronRight className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("profile");
                        setIsMobileMenuOpen(false);
                      }}
                      className="neu-sm flex min-h-[44px] w-full items-center justify-between rounded-xl px-4 py-3 text-xs font-bold text-[#111827] cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <UserCog className="h-4 w-4 text-orange-500" />
                        Pengaturan Profil &amp; Sandi
                      </span>
                      <ChevronRight className="h-4 w-4 text-zinc-400" />
                    </button>

                    <Link
                      href="/cara-pesan-tiket"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="neu-sm flex min-h-[42px] items-center justify-between rounded-xl px-4 py-2.5 text-xs font-semibold text-zinc-700"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <BookOpen className="h-4 w-4 text-zinc-500" />
                        Cara Pesan Tiket
                      </span>
                      <ChevronRight className="h-4 w-4 text-zinc-400" />
                    </Link>

                    <Link
                      href="/syarat-ketentuan"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="neu-sm flex min-h-[42px] items-center justify-between rounded-xl px-4 py-2.5 text-xs font-semibold text-zinc-700"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <FileText className="h-4 w-4 text-zinc-500" />
                        Syarat &amp; Ketentuan
                      </span>
                      <ChevronRight className="h-4 w-4 text-zinc-400" />
                    </Link>

                    <Link
                      href="/"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="neu-sm flex min-h-[42px] items-center justify-between rounded-xl px-4 py-2.5 text-xs font-semibold text-zinc-700"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Home className="h-4 w-4 text-zinc-500" />
                        Kembali ke Beranda
                      </span>
                      <ChevronRight className="h-4 w-4 text-zinc-400" />
                    </Link>
                  </div>

                  <div className="mt-5 border-t border-zinc-100 pt-4">
                    <button
                      type="button"
                      onClick={requestLogout}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-100 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Keluar dari Akun
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}

      <ConfirmModal
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleConfirmLogout}
        title="Keluar dari Akun?"
        description="Anda akan keluar dari sesi Portal Penonton LTC Indonesia saat ini."
        confirmText="Ya, Keluar"
        cancelText="Batal"
        variant="warning"
        isLoading={isLoggingOut}
      />
    </div>
  );
}
