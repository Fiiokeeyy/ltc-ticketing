"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useLiveRefresh } from "@/lib/liveSync";
import { useAdminLayout } from "./layout";
import AdminHeroSection from "@/components/admin/AdminHeroSection";
import MobileMenuButton from "@/components/admin/MobileMenuButton";
import StatusDonutChart from "@/components/admin/StatusDonutChart";
import RevenueChart from "@/components/admin/RevenueChart";
import ExportButton from "@/components/admin/ExportButton";
import {
  CountingNumber,
  FadeIn,
} from "@/components/motion/MotionPrimitives";
import {
  Wallet,
  Ticket,
  Clock,
  ScanLine,
  ArrowUpRight,
  Calendar,
} from "lucide-react";

interface RevenueData {
  eventName: string;
  revenue: number;
  ticketsSold?: number;
}

interface TrendPoint {
  label: string;
  revenue: number;
  ticketsSold: number;
}

interface DashboardStats {
  totalTickets: number;
  verifiedTicketsCount: number;
  scannedTicketsCount: number;
  pendingVerification: number;
  totalRevenue: number;
  totalTransactions: number;
  statusData: {
    verified: number;
    pending_verification: number;
    pending_payment: number;
    rejected: number;
    cancelled: number;
  };
  revenueByEvent: RevenueData[];
  revenueTrend?: TrendPoint[];
}

export default function AdminDashboardPage() {
  const { isSidebarOpen, toggleSidebar } = useAdminLayout();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const currentYear = new Date().getFullYear();
  const [selectedMonth, setSelectedMonth] = useState(
    (new Date().getMonth() + 1).toString(),
  );
  const [selectedYear, setSelectedYear] = useState(currentYear.toString());

  const yearOptions = [];
  for (let y = currentYear - 2; y <= currentYear + 2; y++) {
    yearOptions.push(y.toString());
  }

  const fetchSilentStats = useCallback(async () => {
    try {
      const url = new URL("/api/admin/stats", window.location.origin);
      url.searchParams.set("month", selectedMonth);
      url.searchParams.set("year", selectedYear);

      const response = await fetch(url.toString(), {
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
      });

      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        const data = await response.json();
        if (response.ok) {
          setStats(data);
        }
      }
    } catch (error) {
      console.error("Error refreshing stats:", error);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    let active = true;
    const url = new URL("/api/admin/stats", window.location.origin);
    url.searchParams.set("month", selectedMonth);
    url.searchParams.set("year", selectedYear);

    fetch(url.toString(), {
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
    })
      .then(async (response) => {
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const data = await response.json();
          if (response.ok && active) {
            setStats(data);
          }
        }
      })
      .catch((error) => {
        console.error("Error fetching stats:", error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedMonth, selectedYear]);

  useLiveRefresh({
    onRefresh: () => void fetchSilentStats(),
    topics: ["transactions", "events"],
    intervalMs: 6000,
    pauseWhenDialogOpen: false,
  });

  if (loading) {
    return (
      <div>
        <AdminHeroSection
          title="Overview"
          description="Ringkasan metrik penjualan tiket, verifikasi pembayaran, dan check-in gate real-time"
        />
        <div className="flex h-96 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
            <p className="mt-4 text-sm font-medium text-zinc-600">
              Memuat analitik operasional...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full">
      <AdminHeroSection
        title="Overview"
        description="Ringkasan penjualan tiket, verifikasi pembayaran, dan check-in pintu teater"
        actions={
          <div className="hidden sm:flex items-center gap-2.5">
            <Link
              href="/admin/transactions"
              className="neu-sm inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-[#111827] hover:text-orange-600"
            >
              Kelola Tiket
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <ExportButton
              selectedMonth={selectedMonth}
              selectedYear={selectedYear}
            />
          </div>
        }
      />

      <div className="fixed top-4 right-4 z-50 lg:hidden">
        <MobileMenuButton isOpen={isSidebarOpen} onClick={toggleSidebar} />
      </div>

      <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8">
        {/* Neomorphic Period Toolbar */}
        <FadeIn direction="up">
          <div className="neu-out flex flex-wrap items-center justify-between gap-3 rounded-3xl px-5 py-4 sm:px-6">
            <div className="flex items-center gap-2.5 text-xs font-bold text-zinc-600">
              <div className="neu-in flex h-8 w-8 items-center justify-center rounded-xl text-orange-500">
                <Calendar className="h-4 w-4" />
              </div>
              <span>Periode Laporan:</span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                aria-label="Pilih Bulan"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="neu-in min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-bold text-[#111827] focus:outline-none focus:ring-2 focus:ring-orange-400"
              >
                <option value="all">Sepanjang Waktu</option>
                <option value="1">Januari</option>
                <option value="2">Februari</option>
                <option value="3">Maret</option>
                <option value="4">April</option>
                <option value="5">Mei</option>
                <option value="6">Juni</option>
                <option value="7">Juli</option>
                <option value="8">Agustus</option>
                <option value="9">September</option>
                <option value="10">Oktober</option>
                <option value="11">November</option>
                <option value="12">Desember</option>
              </select>

              <select
                aria-label="Pilih Tahun"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="neu-in min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-bold text-[#111827] focus:outline-none focus:ring-2 focus:ring-orange-400"
              >
                <option value="all">Semua Tahun</option>
                {yearOptions.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>

              <div className="sm:hidden">
                <ExportButton
                  selectedMonth={selectedMonth}
                  selectedYear={selectedYear}
                />
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Neomorphic 4 KPI Cards Row */}
        {stats && (
          <FadeIn direction="up" delay={60}>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {/* Card 1: Featured Stage Orange Neomorphic Card */}
              <div className="neu-orange flex flex-col justify-between rounded-3xl p-6 text-white">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20 text-white">
                    <Wallet className="h-5 w-5" />
                  </div>
                  <span className="font-sans inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold tabular-nums text-white">
                    <ArrowUpRight className="h-3 w-3" />
                    <CountingNumber value={stats.statusData.verified} formatId /> Terverifikasi
                  </span>
                </div>

                <div className="mt-6">
                  <p className="font-sans text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl">
                    <CountingNumber
                      value={stats.totalRevenue}
                      prefix="Rp "
                      formatId
                    />
                  </p>
                  <p className="mt-1 text-xs font-semibold text-orange-50">
                    Total Pendapatan Terverifikasi
                  </p>
                </div>
              </div>

              {/* Card 2: Verified Tickets */}
              <div className="neu-out flex flex-col justify-between rounded-3xl p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="neu-in flex h-11 w-11 items-center justify-center rounded-2xl text-[#111827]">
                    <Ticket className="h-5 w-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                    <ArrowUpRight className="h-3 w-3" />
                    Aktif
                  </span>
                </div>

                <div className="mt-6">
                  <p className="font-sans text-2xl font-extrabold tabular-nums text-[#111827] sm:text-3xl">
                    <CountingNumber value={stats.verifiedTicketsCount} formatId />
                    <span className="ml-1.5 text-sm font-semibold text-zinc-400">
                      / <CountingNumber value={stats.totalTickets} formatId />
                    </span>
                  </p>
                  <p className="mt-1 text-xs font-medium text-zinc-500">
                    Tiket Valid vs Total Dipesan
                  </p>
                </div>
              </div>

              {/* Card 3: Pending Verification */}
              <div className="neu-out flex flex-col justify-between rounded-3xl p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="neu-in flex h-11 w-11 items-center justify-center rounded-2xl text-[#111827]">
                    <Clock className="h-5 w-5" />
                  </div>
                  <Link
                    href="/admin/transactions"
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      stats.pendingVerification > 0
                        ? "bg-orange-100 text-orange-700 hover:bg-orange-200"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {stats.pendingVerification > 0 ? "Tinjau Antrean" : "Nihil"}
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>

                <div className="mt-6">
                  <p className="font-sans text-2xl font-extrabold tabular-nums text-[#111827] sm:text-3xl">
                    <CountingNumber value={stats.pendingVerification} formatId />
                  </p>
                  <p className="mt-1 text-xs font-medium text-zinc-500">
                    Menunggu Verifikasi Admin
                  </p>
                </div>
              </div>

              {/* Card 4: Gate Check-In */}
              <div className="neu-out flex flex-col justify-between rounded-3xl p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="neu-in flex h-11 w-11 items-center justify-center rounded-2xl text-[#111827]">
                    <ScanLine className="h-5 w-5" />
                  </div>
                  <span className="neu-in inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-zinc-700">
                    Pintu Teater
                  </span>
                </div>

                <div className="mt-6">
                  <p className="font-sans text-2xl font-extrabold tabular-nums text-[#111827] sm:text-3xl">
                    <CountingNumber value={stats.scannedTicketsCount} formatId />
                    <span className="ml-1.5 text-sm font-semibold text-zinc-400">
                      / <CountingNumber value={stats.verifiedTicketsCount} formatId />
                    </span>
                  </p>
                  <p className="mt-1 text-xs font-medium text-zinc-500">
                    E-Tiket Sudah Check-in
                  </p>
                </div>
              </div>
            </div>
          </FadeIn>
        )}

        {/* Charts Row (8/4 Split) */}
        {stats && (
          <FadeIn direction="up" delay={120}>
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <RevenueChart
                  data={stats.revenueByEvent}
                  trendData={stats.revenueTrend || []}
                  totalRevenue={stats.totalRevenue}
                />
              </div>
              <div className="lg:col-span-4">
                <StatusDonutChart data={stats.statusData} />
              </div>
            </div>
          </FadeIn>
        )}
      </div>
    </div>
  );
}
