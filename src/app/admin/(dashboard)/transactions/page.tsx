"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { useLiveRefresh } from "@/lib/liveSync";
import { useAdminLayout } from "../layout";
import AdminHeroSection from "@/components/admin/AdminHeroSection";
import MobileMenuButton from "@/components/admin/MobileMenuButton";
import TransactionRow from "@/components/admin/TransactionRow";
import ViewModeToggle, { AdminViewMode } from "@/components/admin/ViewModeToggle";
import { Search, Filter } from "lucide-react";

interface Transaction {
  id: string;
  customerName: string;
  customerEmail: string;
  eventTitle: string;
  ticketCategory: string;
  ticketQuantity: number;
  totalAmount: number;
  status: string;
  paymentMethod: string | null;
  paymentProofUrl: string | null;
  createdAt: Date;
}

export default function AdminTransactionsPage() {
  const { isSidebarOpen, toggleSidebar } = useAdminLayout();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState<AdminViewMode>("card");
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const loadSilentTransactions = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/transactions", {
        cache: "no-store",
      });
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) return;
      const data = await response.json();
      if (response.ok && Array.isArray(data)) {
        setTransactions(data);
      }
    } catch (error) {
      console.error("Error refreshing transactions:", error);
    }
  }, []);

  const triggerRefresh = useCallback(() => {
    void loadSilentTransactions();
    setRefreshTrigger((prev) => prev + 1);
  }, [loadSilentTransactions]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/transactions", { cache: "no-store" })
      .then(async (response) => {
        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new Error("Server returned an invalid response (not JSON)");
        }
        const data = await response.json();
        if (!response.ok) {
          throw new Error(
            data.message || data.error || "Failed to fetch transactions",
          );
        }
        if (active) {
          setTransactions(Array.isArray(data) ? data : []);
        }
      })
      .catch((error) => {
        console.error("Error fetching transactions:", error);
        if (active) setTransactions([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshTrigger]);

  useLiveRefresh({
    onRefresh: () => void loadSilentTransactions(),
    topics: ["transactions"],
    intervalMs: 6000,
    pauseWhenDialogOpen: true,
  });

  const filteredTransactions = useMemo(() => {
    let filtered = transactions;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          (t.customerName || "").toLowerCase().includes(query) ||
          (t.id || "").toLowerCase().includes(query) ||
          (t.customerEmail || "").toLowerCase().includes(query) ||
          (t.eventTitle || "").toLowerCase().includes(query),
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((t) => t.status === statusFilter);
    }

    return filtered;
  }, [searchQuery, statusFilter, transactions]);

  return (
    <div className="min-h-screen w-full">
      <AdminHeroSection
        title="Kelola Tiket &amp; Transaksi"
        description="Verifikasi bukti pembayaran dan pantau pesanan penonton secara real-time"
      />

      <div className="fixed top-4 right-4 z-50 lg:hidden">
        <MobileMenuButton isOpen={isSidebarOpen} onClick={toggleSidebar} />
      </div>

      <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8">
        {/* Crave-style Toolbar: Count + View Switcher + Search & Filter */}
        <div className="neu-out space-y-4 rounded-3xl bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
            <p className="font-sans text-xs font-semibold tabular-nums text-zinc-600 sm:text-sm">
              Menampilkan{" "}
              <span className="font-bold text-[#111827]">
                {filteredTransactions.length}
              </span>{" "}
              dari{" "}
              <span className="font-bold text-[#111827]">
                {transactions.length}
              </span>{" "}
              transaksi
            </p>
            <ViewModeToggle value={viewMode} onChange={setViewMode} />
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 md:max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                placeholder="Cari nama pembeli, ID pesanan, atau event..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="neu-in w-full rounded-xl py-2.5 pr-4 pl-10 text-sm text-[#111827] placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-400/50"
              />
            </div>

            <div className="flex items-center gap-2.5">
              <Filter className="h-4 w-4 text-zinc-500" />
              <select
                aria-label="Filter status transaksi"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="neu-in min-h-[42px] rounded-xl px-4 py-2 text-xs font-bold text-[#111827] focus:outline-none focus:ring-2 focus:ring-orange-400/50 sm:text-sm"
              >
                <option value="all">Semua Status</option>
                <option value="pending_payment">Menunggu Pembayaran</option>
                <option value="pending_verification">Menunggu Verifikasi</option>
                <option value="verified">Terverifikasi</option>
                <option value="cancelled">Dibatalkan</option>
                <option value="rejected">Ditolak</option>
              </select>
            </div>
          </div>
        </div>

        {/* Content Grid / Table */}
        {loading ? (
          <div className="flex h-64 items-center justify-center rounded-3xl bg-white/80">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
              <p className="mt-4 text-sm font-medium text-zinc-600">
                Memuat transaksi...
              </p>
            </div>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="flex h-64 items-center justify-center rounded-3xl border-2 border-dashed border-zinc-300 bg-white">
            <div className="text-center">
              <p className="font-display text-lg font-bold text-[#111827]">
                Tidak ada transaksi ditemukan
              </p>
              <p className="mt-1.5 text-sm text-zinc-600">
                Coba ubah filter status atau kata kunci pencarian.
              </p>
            </div>
          </div>
        ) : viewMode === "card" ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredTransactions.map((transaction) => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                onVerifySuccess={triggerRefresh}
                viewMode="card"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="hidden rounded-2xl border border-zinc-200/80 bg-white px-4 py-3 md:block">
              <div className="grid grid-cols-12 gap-4 text-xs font-bold tracking-wider text-zinc-500 uppercase">
                <div className="col-span-2">ID Pesanan</div>
                <div className="col-span-2">Nama Pembeli</div>
                <div className="col-span-3">Pertunjukan &amp; Tiket</div>
                <div className="col-span-2">Total</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-1 text-center">Detail</div>
              </div>
            </div>

            {filteredTransactions.map((transaction) => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                onVerifySuccess={triggerRefresh}
                viewMode="list"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
