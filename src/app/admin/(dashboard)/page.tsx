"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useAdminLayout } from "./layout";
import AdminHeroSection from "@/components/admin/AdminHeroSection";
import MobileMenuButton from "@/components/admin/MobileMenuButton";
import StatusDonutChart from "@/components/admin/StatusDonutChart";
import RevenueChart from "@/components/admin/RevenueChart";
import ExportButton from "@/components/admin/ExportButton";
import { ArrowRight } from "lucide-react";

interface RevenueData {
  eventName: string;
  revenue: number;
  ticketsSold?: number;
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

  const isInitialLoad = useRef(true);

  useEffect(() => {
    async function fetchStats() {
      if (isInitialLoad.current) {
        setLoading(true);
        isInitialLoad.current = false;
      }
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
          } else {
            console.error("API returned error:", data);
          }
        }
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, [selectedMonth, selectedYear]);

  if (loading) {
    return (
      <div>
        <AdminHeroSection
          title="Dashboard Utama"
          description="Ringkasan penjualan tiket, verifikasi pembayaran, dan kehadiran gate."
        />
        <div className="flex h-96 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
            <p className="mt-4 text-sm font-medium text-zinc-600">
              Memuat analitik...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <AdminHeroSection
        title="Dashboard Utama"
        description="Ringkasan penjualan tiket, verifikasi pembayaran, dan check-in pintu teater."
      />

      <div className="fixed top-4 right-4 z-50 lg:hidden">
        <MobileMenuButton isOpen={isSidebarOpen} onClick={toggleSidebar} />
      </div>

      <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-8">
        {/* Unified Toolbar: Period Filters + Export Excel */}
        <div className="neu-out flex flex-col justify-between gap-4 rounded-3xl bg-white p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111827]">
              Filter Periode Laporan
            </h2>
            <p className="text-xs text-zinc-500">
              Statistik dan export Excel mengikuti bulan &amp; tahun yang dipilih
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Pilih Bulan"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="neu-in min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-bold text-[#111827] focus:outline-none focus:ring-2 focus:ring-orange-500"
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
              className="neu-in min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-bold text-[#111827] focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">Semua Tahun</option>
              {yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>

            <ExportButton
              selectedMonth={selectedMonth}
              selectedYear={selectedYear}
            />
          </div>
        </div>

        {/* Unified 4-Column Operational Telemetry Bar */}
        {stats && (
          <div className="neu-out grid grid-cols-2 divide-y divide-zinc-100 overflow-hidden rounded-3xl bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="p-5 sm:p-6">
              <p className="text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                Pendapatan Terverifikasi
              </p>
              <p className="font-mono mt-1.5 text-xl font-extrabold text-orange-600 sm:text-2xl">
                Rp {stats.totalRevenue.toLocaleString("id-ID")}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                Dari {stats.statusData.verified} order terverifikasi
              </p>
            </div>

            <div className="p-5 sm:p-6">
              <p className="text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                Tiket Aktif / Terjual
              </p>
              <p className="font-mono mt-1.5 text-xl font-extrabold text-[#111827] sm:text-2xl">
                {stats.verifiedTicketsCount}{" "}
                <span className="text-xs font-semibold text-zinc-400">
                  / {stats.totalTickets}
                </span>
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                Terverifikasi vs total dipesan
              </p>
            </div>

            <div className="p-5 sm:p-6">
              <p className="text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                Perlu Verifikasi
              </p>
              <p className="font-mono mt-1.5 text-xl font-extrabold text-[#111827] sm:text-2xl">
                {stats.pendingVerification}
              </p>
              <Link
                href="/admin/transactions"
                className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-orange-600 hover:underline"
              >
                Tinjau Transaksi
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="p-5 sm:p-6">
              <p className="text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                Check-in Gate
              </p>
              <p className="font-mono mt-1.5 text-xl font-extrabold text-[#111827] sm:text-2xl">
                {stats.scannedTicketsCount}{" "}
                <span className="text-xs font-semibold text-zinc-400">
                  / {stats.verifiedTicketsCount}
                </span>
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                QR telah dipindai di venue
              </p>
            </div>
          </div>
        )}

        {/* Charts Analytics Row */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {stats && (
              <RevenueChart
                data={stats.revenueByEvent}
                totalRevenue={stats.totalRevenue}
              />
            )}
          </div>
          <div className="lg:col-span-5">
            {stats && <StatusDonutChart data={stats.statusData} />}
          </div>
        </div>
      </div>
    </div>
  );
}
