"use client";

import Link from "next/link";
import {
  Calendar,
  Ticket,
  CreditCard,
  QrCode,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowUpRight,
  ScanLine,
} from "lucide-react";

export interface DashboardOrderItem {
  id: string;
  eventId: string;
  eventTitle: string;
  eventShowDate: string;
  ticketCategory: string;
  ticketQuantity: number;
  totalAmount: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
  scannedCount?: number;
  lastScannedAt?: string | null;
}

const STATUS_MAP: Record<
  string,
  { label: string; bg: string; text: string; Icon: typeof Clock }
> = {
  verified: {
    label: "Terverifikasi",
    bg: "bg-emerald-100",
    text: "text-emerald-800",
    Icon: CheckCircle2,
  },
  pending_verification: {
    label: "Menunggu Verifikasi",
    bg: "bg-amber-100",
    text: "text-amber-800",
    Icon: Clock,
  },
  pending_payment: {
    label: "Menunggu Pembayaran",
    bg: "bg-[#fff1e6]",
    text: "text-orange-700",
    Icon: CreditCard,
  },
  rejected: {
    label: "Ditolak",
    bg: "bg-red-100",
    text: "text-red-800",
    Icon: XCircle,
  },
  cancelled: {
    label: "Dibatalkan",
    bg: "bg-zinc-200",
    text: "text-zinc-700",
    Icon: AlertCircle,
  },
};

export default function TicketOrderCard({
  order,
}: {
  order: DashboardOrderItem;
}) {
  const statusInfo = STATUS_MAP[order.status] ?? STATUS_MAP.pending_payment;
  const StatusIcon = statusInfo.Icon;

  const scannedCount = order.scannedCount ?? 0;
  const isVerified = order.status === "verified";
  const allScanned = isVerified && scannedCount >= order.ticketQuantity;
  const partiallyScanned =
    isVerified && scannedCount > 0 && scannedCount < order.ticketQuantity;

  const formattedShowDate = new Date(order.eventShowDate).toLocaleDateString(
    "id-ID",
    {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    },
  );

  const formattedPrice = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(order.totalAmount);

  const scannedTimeStr = order.lastScannedAt
    ? new Date(order.lastScannedAt).toLocaleString("id-ID", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }) + " WIB"
    : null;

  return (
    <div className="neu-out rounded-3xl bg-white p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="min-w-0 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono rounded-lg bg-[#111827] px-2.5 py-1 text-[11px] font-semibold text-white">
              {order.id}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${statusInfo.bg} ${statusInfo.text}`}
            >
              <StatusIcon className="h-3.5 w-3.5" />
              {statusInfo.label}
            </span>

            {/* Gate Scan Status Pill */}
            {isVerified && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                  allScanned
                    ? "bg-[#111827] text-white"
                    : partiallyScanned
                      ? "bg-amber-100 text-amber-800"
                      : "neu-in text-zinc-700"
                }`}
              >
                {allScanned ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <ScanLine className="h-3.5 w-3.5 text-orange-500" />
                )}
                {allScanned
                  ? `Sudah Dipindai (${scannedCount}/${order.ticketQuantity})`
                  : partiallyScanned
                    ? `Dipindai ${scannedCount}/${order.ticketQuantity} Tiket`
                    : "Siap Check-in Gate"}
              </span>
            )}
          </div>

          <h3 className="font-display text-xl font-bold text-[#111827]">
            {order.eventTitle}
          </h3>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-zinc-600">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-orange-500" />
              {formattedShowDate} WIB
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Ticket className="h-3.5 w-3.5 text-orange-500" />
              {order.ticketCategory} &times; {order.ticketQuantity} Tiket
            </span>
            {scannedTimeStr && (
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Check-in terakhir: {scannedTimeStr}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 border-t border-zinc-100 pt-4 sm:items-end sm:border-t-0 sm:pt-0">
          <div className="text-left sm:text-right">
            <p className="text-[10px] font-bold tracking-wider text-zinc-500 uppercase">
              Total Pembayaran
            </p>
            <p className="font-mono text-lg font-extrabold text-[#111827]">
              {formattedPrice}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {isVerified && (
              <Link
                href={`/e-tiket/${order.id}`}
                className={`${
                  allScanned ? "neu-btn text-[#111827]" : "neu-btn-primary"
                } inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold`}
              >
                <QrCode className="h-3.5 w-3.5" />
                {allScanned ? "Lihat Arsip E-Tiket" : "Buka E-Tiket QR"}
              </Link>
            )}

            {(order.status === "pending_payment" ||
              order.status === "pending_verification" ||
              order.status === "rejected") && (
              <Link
                href={`/payment/${order.id}`}
                className="neu-btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
              >
                <CreditCard className="h-3.5 w-3.5" />
                {order.status === "pending_payment"
                  ? "Bayar Sekarang"
                  : "Lihat Pembayaran"}
              </Link>
            )}

            {order.status === "cancelled" && (
              <Link
                href="/tiket"
                className="neu-sm inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-[#111827] hover:text-orange-600"
              >
                Pesan Lagi
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
