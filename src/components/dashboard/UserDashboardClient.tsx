"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
  Menu,
  X,
  Home,
  BookOpen,
  FileText,
  ChevronRight,
  Plus,
  Search,
  CheckCircle2,
  ScanLine,
  Calendar,
  LayoutDashboard,
} from "lucide-react";
import {
  CountingNumber,
  FadeIn,
  ParallaxLayer,
} from "@/components/motion/MotionPrimitives";
import TicketOrderCard, {
  classifyOrderBucket,
  DashboardOrderItem,
} from "@/components/dashboard/TicketOrderCard";
import ProfileSettingsForm from "@/components/dashboard/ProfileSettingsForm";
import ConfirmModal from "@/components/modal/ConfirmModal";
import ViewModeToggle, {
  AdminViewMode,
} from "@/components/admin/ViewModeToggle";
import { logoutAction } from "@/actions/authActions";

interface UserDashboardClientProps {
  user: {
    name: string;
    email: string;
    phone: string;
    role: string;
  };
  orders: DashboardOrderItem[];
  serverNowMs?: number;
}

const FILTERS = [
  { id: "all", label: "Semua" },
  { id: "active", label: "Tiket Aktif" },
  { id: "pending", label: "Menunggu" },
  { id: "completed", label: "Selesai / Check-in" },
  { id: "other", label: "Batal / Tolak" },
] as const;

/**
 * Neomorphic Filled Circular Gauge Badge:
 * Recessed circular groove + proportional progress arc + solid filled Neomorphic orb
 */
function NeuStatGauge({
  count,
  total,
  ringColor,
  orbBg,
  label,
}: {
  count: number;
  total: number;
  ringColor: string;
  orbBg: string;
  label: string;
}) {
  const radius = 27;
  const circumference = 2 * Math.PI * radius;
  const ratio = total > 0 ? Math.min(Math.max(count / total, 0), 1) : 0;
  const strokeDashoffset = circumference * (1 - ratio);

  return (
    <div className="flex flex-col items-center">
      <div className="neu-in relative flex h-[70px] w-[70px] items-center justify-center rounded-full">
        <svg
          viewBox="0 0 64 64"
          className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
          aria-hidden="true"
        >
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="rgba(148,163,184,0.22)"
            strokeWidth="4.5"
          />
          {count > 0 && (
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              stroke={ringColor}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-700 ease-out"
            />
          )}
        </svg>

        {/* Solid Filled Neomorphic Center Sphere */}
        <span
          className="font-sans relative z-10 flex h-[48px] w-[48px] items-center justify-center rounded-full text-base font-extrabold tabular-nums text-[#111827] shadow-[4px_4px_10px_rgba(15,23,42,0.1),-3px_-3px_8px_rgba(255,255,255,0.95),inset_1px_1px_2px_rgba(255,255,255,0.85)]"
          style={{ backgroundColor: orbBg }}
        >
          <CountingNumber value={count} formatId />
        </span>
      </div>
      <span className="mt-2.5 text-[10px] font-extrabold tracking-wider text-zinc-600 uppercase">
        {label}
      </span>
    </div>
  );
}

export default function UserDashboardClient({
  user,
  orders,
  serverNowMs,
}: UserDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"tickets" | "profile">("tickets");
  const [statusFilter, setStatusFilter] =
    useState<(typeof FILTERS)[number]["id"]>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<AdminViewMode>("card");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [clientNowMs, setClientNowMs] = useState<number>(serverNowMs ?? 0);
  const nowMs = serverNowMs ?? clientNowMs;

  // Sticky left sidebar calculation so it scrolls cleanly until Statistik card fits,
  // locks while right ticket column finishes scrolling, then scrolls down together to Footer.
  const leftColRef = useRef<HTMLDivElement>(null);
  const [stickyTop, setStickyTop] = useState<number>(24);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setMounted(true);
      setClientNowMs(Date.now());
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const el = leftColRef.current;
    if (!el) return;

    const updateStickyTop = () => {
      const colHeight = el.offsetHeight;
      const vh = window.innerHeight;
      // If left column is taller than viewport, allow top to scroll up until bottom of Statistik stops 24px above bottom edge
      setStickyTop(Math.min(24, vh - colHeight - 24));
    };

    updateStickyTop();
    const ro = new ResizeObserver(updateStickyTop);
    ro.observe(el);
    window.addEventListener("resize", updateStickyTop, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateStickyTop);
    };
  }, [orders.length, activeTab]);

  // Mutually exclusive counts so active + pending + completed + other === orders.length
  const bucketCounts = useMemo(() => {
    const effectiveNow = nowMs || 0;
    const counts = { active: 0, pending: 0, completed: 0, other: 0 };
    for (const order of orders) {
      counts[classifyOrderBucket(order, effectiveNow)] += 1;
    }
    return counts;
  }, [orders, nowMs]);

  // Gate Check-in progress across all verified orders
  const verifiedOrders = useMemo(
    () => orders.filter((o) => o.status === "verified"),
    [orders],
  );
  const scannedVerifiedCount = useMemo(
    () => verifiedOrders.filter((o) => (o.scannedCount ?? 0) > 0).length,
    [verifiedOrders],
  );

  const filteredOrders = useMemo(() => {
    const effectiveNow = nowMs || 0;
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (
        statusFilter !== "all" &&
        classifyOrderBucket(order, effectiveNow) !== statusFilter
      ) {
        return false;
      }
      if (
        q &&
        !order.eventTitle.toLowerCase().includes(q) &&
        !order.id.toLowerCase().includes(q) &&
        !order.ticketCategory.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, statusFilter, searchQuery, nowMs]);

  const checkInPct =
    verifiedOrders.length > 0
      ? Math.round((scannedVerifiedCount / verifiedOrders.length) * 100)
      : 0;

  const firstName = user.name.trim().split(" ")[0] || user.name;
  const todayLabel = mounted
    ? new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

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
    <div className="min-h-screen bg-[#eef1f6] pb-28 md:pb-16">
      {/* Solid Deep Midnight Navy Curved Header Canopy (#0b1324, matching Footer) */}
      <div className="relative overflow-hidden rounded-b-[2.25rem] bg-[#0b1324] px-4 pt-7 pb-32 shadow-[0_16px_38px_rgba(11,19,36,0.22)] sm:rounded-b-[3.25rem] sm:px-6 sm:pt-9 sm:pb-36 md:pb-40 lg:px-10">
        <ParallaxLayer
          offset={24}
          className="pointer-events-none absolute -top-16 right-8 opacity-45"
        >
          <svg
            viewBox="0 0 320 180"
            className="h-44 w-72 text-slate-700"
            aria-hidden="true"
          >
            <circle
              cx="160"
              cy="90"
              r="72"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeDasharray="6 8"
            />
          </svg>
        </ParallaxLayer>

        <div className="relative z-10 mx-auto flex max-w-[1400px] flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <div className="mb-1.5 flex items-center gap-2">
              <LayoutDashboard className="h-3.5 w-3.5 shrink-0 text-[#f97316]" />
              <p className="text-[11px] font-bold tracking-widest text-orange-400 uppercase">
                Dashboard Penonton LTC
              </p>
            </div>
            <h1 className="font-display truncate text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Halo, <span className="text-[#f97316]">{firstName}</span>
            </h1>
            <p className="mt-1 text-xs font-medium text-zinc-300 sm:text-sm">
              Pantau tiket aktif, status verifikasi pembayaran, dan check-in E-Tiket QR Anda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            {todayLabel && (
              <span className="hidden items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-bold text-zinc-100 xl:inline-flex">
                <Calendar className="h-3.5 w-3.5 text-[#f97316]" />
                {todayLabel}
              </span>
            )}
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-xs font-bold text-[#111827] shadow-[0_8px_20px_rgba(0,0,0,0.22)] transition-colors hover:bg-orange-50 hover:text-orange-600"
            >
              <Home className="h-4 w-4 text-orange-500" />
              Ke Beranda
            </Link>
            <Link
              href="/tiket"
              className="hidden min-h-[44px] items-center gap-2 rounded-2xl bg-[#f97316] px-5 py-2.5 text-xs font-bold text-white shadow-[0_8px_20px_rgba(249,115,22,0.38)] transition-colors hover:bg-[#ea580c] md:inline-flex"
            >
              <Plus className="h-4 w-4" />
              Pesan Tiket Baru
            </Link>
          </div>
        </div>
      </div>

      {/* Main 2-Column Overlapping Workspace with Smart Sticky Left Sidebar */}
      <div className="relative z-20 mx-auto -mt-24 max-w-[1400px] px-4 sm:-mt-28 sm:px-6 md:-mt-32 lg:px-10">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* LEFT STICKY SIDEBAR COLUMN */}
          <div
            ref={leftColRef}
            style={{ top: `${stickyTop}px` }}
            className="space-y-5 lg:sticky lg:col-span-4"
          >
            {/* Identity Card */}
            <FadeIn direction="up">
              <div className="rounded-3xl border border-white/90 bg-white p-5 shadow-[0_14px_34px_rgba(15,23,42,0.12)] sm:p-6">
                <div className="flex items-center gap-4">
                  <div className="neu-in flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl text-xl font-extrabold text-orange-600">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-base font-bold text-[#111827]">
                      {user.name}
                    </h2>
                    <p className="truncate text-xs text-zinc-500">
                      {user.email}
                    </p>
                    <span className="mt-1.5 inline-block rounded-lg bg-[#fff1e6] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-orange-700 uppercase">
                      Penonton Resmi
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-zinc-100 pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTab(
                        activeTab === "tickets" ? "profile" : "tickets",
                      )
                    }
                    className="neu-sm flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-[#111827] hover:text-orange-600 cursor-pointer"
                  >
                    {activeTab === "tickets" ? (
                      <>
                        <UserCog className="h-3.5 w-3.5 text-orange-500" />
                        Edit Profil
                      </>
                    ) : (
                      <>
                        <Ticket className="h-3.5 w-3.5 text-orange-500" />
                        Lihat Tiket
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={requestLogout}
                    className="neu-sm flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Keluar Akun
                  </button>
                </div>
              </div>
            </FadeIn>

            {/* Featured Stage Orange Card */}
            <FadeIn direction="up" delay={50}>
              <div className="neu-orange rounded-3xl p-5 text-white sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
                      <ScanLine className="h-4.5 w-4.5" />
                    </div>
                    <p className="text-xs font-bold tracking-wide uppercase">
                      Status Check-in Gate
                    </p>
                  </div>
                  <span className="font-sans rounded-full bg-white/20 px-2.5 py-1 text-xs font-extrabold tabular-nums">
                    <CountingNumber value={scannedVerifiedCount} formatId /> /{" "}
                    <CountingNumber value={verifiedOrders.length} formatId />
                  </span>
                </div>

                <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-white/25">
                  <div
                    className="h-full rounded-full bg-white transition-all duration-500"
                    style={{ width: `${checkInPct}%` }}
                  />
                </div>

                <p className="mt-2.5 text-xs font-medium text-orange-50">
                  {bucketCounts.active === 0
                    ? verifiedOrders.length === 0
                      ? "Belum ada pesanan terverifikasi. Pesan tiket teater sekarang."
                      : "Semua tiket terverifikasi telah digunakan atau jadwalnya sudah lewat."
                    : `${bucketCounts.active} pesanan E-Tiket aktif siap dipindai di pintu gate.`}
                </p>
              </div>
            </FadeIn>

            {/* 2x2 Neomorphic Filled Circular Gauge Statistik Card */}
            <FadeIn direction="up" delay={100}>
              <div className="neu-out rounded-3xl bg-white p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-orange-500" />
                    <h2 className="font-display text-base font-bold text-[#111827]">
                      Statistik Pesanan
                    </h2>
                  </div>
                  <span className="neu-in font-sans rounded-xl px-3 py-1 text-[11px] font-bold tabular-nums text-zinc-700">
                    Total: <CountingNumber value={orders.length} formatId />
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("tickets");
                      setStatusFilter("active");
                    }}
                    className={`neu-in rounded-2xl p-3.5 transition-all hover:ring-2 hover:ring-orange-400/50 cursor-pointer ${
                      activeTab === "tickets" && statusFilter === "active"
                        ? "ring-2 ring-orange-500"
                        : ""
                    }`}
                  >
                    <NeuStatGauge
                      count={bucketCounts.active}
                      total={orders.length}
                      ringColor="#f97316"
                      orbBg="#fff4eb"
                      label="Tiket Aktif"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("tickets");
                      setStatusFilter("pending");
                    }}
                    className={`neu-in rounded-2xl p-3.5 transition-all hover:ring-2 hover:ring-amber-400/50 cursor-pointer ${
                      activeTab === "tickets" && statusFilter === "pending"
                        ? "ring-2 ring-amber-500"
                        : ""
                    }`}
                  >
                    <NeuStatGauge
                      count={bucketCounts.pending}
                      total={orders.length}
                      ringColor="#f59e0b"
                      orbBg="#fef9ec"
                      label="Menunggu"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("tickets");
                      setStatusFilter("completed");
                    }}
                    className={`neu-in rounded-2xl p-3.5 transition-all hover:ring-2 hover:ring-emerald-400/50 cursor-pointer ${
                      activeTab === "tickets" && statusFilter === "completed"
                        ? "ring-2 ring-emerald-500"
                        : ""
                    }`}
                  >
                    <NeuStatGauge
                      count={bucketCounts.completed}
                      total={orders.length}
                      ringColor="#10b981"
                      orbBg="#eefbf4"
                      label="Selesai"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("tickets");
                      setStatusFilter("other");
                    }}
                    className={`neu-in rounded-2xl p-3.5 transition-all hover:ring-2 hover:ring-zinc-400/50 cursor-pointer ${
                      activeTab === "tickets" && statusFilter === "other"
                        ? "ring-2 ring-zinc-500"
                        : ""
                    }`}
                  >
                    <NeuStatGauge
                      count={bucketCounts.other}
                      total={orders.length}
                      ringColor="#71717a"
                      orbBg="#f4f5f7"
                      label="Batal / Tolak"
                    />
                  </button>
                </div>
              </div>
            </FadeIn>
          </div>

          {/* RIGHT MAIN COLUMN (scrolls independently past left sticky column down to Footer) */}
          <div className="space-y-5 lg:col-span-8">
            <FadeIn direction="up" delay={60}>
              <div className="space-y-4 rounded-3xl border border-white/90 bg-white p-5 shadow-[0_14px_34px_rgba(15,23,42,0.12)] sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
                  <div className="neu-in inline-flex rounded-2xl p-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab("tickets")}
                      className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                        activeTab === "tickets"
                          ? "bg-[#111827] text-white shadow-xs"
                          : "text-zinc-600 hover:text-[#111827]"
                      }`}
                    >
                      <Ticket className="h-3.5 w-3.5" />
                      Riwayat Tiket &amp; Pesanan
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("profile")}
                      className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                        activeTab === "profile"
                          ? "bg-[#111827] text-white shadow-xs"
                          : "text-zinc-600 hover:text-[#111827]"
                      }`}
                    >
                      <UserCog className="h-3.5 w-3.5" />
                      Profil &amp; Keamanan
                    </button>
                  </div>

                  {activeTab === "tickets" && (
                    <ViewModeToggle value={viewMode} onChange={setViewMode} />
                  )}
                </div>

                {activeTab === "tickets" && (
                  <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                    <div className="flex flex-wrap gap-1.5">
                      {FILTERS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setStatusFilter(f.id)}
                          className={`min-h-[36px] whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                            statusFilter === f.id
                              ? "neu-btn-primary"
                              : "neu-sm text-zinc-700 hover:text-orange-600"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    <div className="relative w-full xl:max-w-[230px]">
                      <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari judul pertunjukan atau ID..."
                        aria-label="Cari pesanan tiket"
                        className="neu-in w-full rounded-xl py-2 pr-3 pl-9 text-xs font-medium text-[#111827] placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-400/50"
                      />
                    </div>
                  </div>
                )}
              </div>
            </FadeIn>

            {activeTab === "tickets" ? (
              filteredOrders.length === 0 ? (
                <div className="neu-out rounded-3xl bg-white p-12 text-center">
                  <div className="neu-in mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-orange-500">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#111827]">
                    Belum Ada Pesanan
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600">
                    Tidak ada pesanan tiket pada filter ini. Jelajahi jadwal
                    pertunjukan teater LTC Indonesia sekarang.
                  </p>
                  <Link
                    href="/tiket"
                    className="neu-btn-primary mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold"
                  >
                    Lihat Jadwal Pertunjukan
                  </Link>
                </div>
              ) : viewMode === "card" ? (
                <div className="grid gap-5 md:grid-cols-2">
                  {filteredOrders.map((order) => (
                    <TicketOrderCard
                      key={order.id}
                      order={order}
                      viewMode="card"
                      nowMs={nowMs}
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-3.5">
                  {filteredOrders.map((order) => (
                    <TicketOrderCard
                      key={order.id}
                      order={order}
                      viewMode="list"
                      nowMs={nowMs}
                    />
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
        </div>
      </div>

      {/* PORTALED MOBILE BOTTOM NAVIGATION (< md) */}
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
                data-lenis-prevent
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
                        Ke Beranda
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
