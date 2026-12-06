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
  History,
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

export type OrderBucket = "active" | "pending" | "completed" | "other";

/**
 * Mutually exclusive business-logic classification so every order belongs to
 * exactly one bucket: Active + Pending + Completed + Cancelled/Rejected = Total.
 */
export function classifyOrderBucket(
  order: DashboardOrderItem,
  nowMs: number,
): OrderBucket {
  if (
    order.status === "pending_payment" ||
    order.status === "pending_verification"
  ) {
    return "pending";
  }
  if (order.status === "rejected" || order.status === "cancelled") {
    return "other";
  }
  if (order.status === "verified") {
    const scannedCount = order.scannedCount ?? 0;
    const isAllScanned = scannedCount >= order.ticketQuantity;
    const isPastShow = new Date(order.eventShowDate).getTime() < nowMs;
    if (isAllScanned || isPastShow) {
      return "completed";
    }
    return "active";
  }
  return "other";
}

export const ORDER_STATUS_MAP: Record<
  string,
  { label: string; bg: string; text: string; Icon: typeof Clock }
> = {
  verified: {
    label: "Terverifikasi",
    bg: "bg-emerald-50 border border-emerald-200",
    text: "text-emerald-700",
    Icon: CheckCircle2,
  },
  pending_verification: {
    label: "Menunggu Verifikasi",
    bg: "bg-amber-50 border border-amber-200",
    text: "text-amber-800",
    Icon: Clock,
  },
  pending_payment: {
    label: "Menunggu Pembayaran",
    bg: "bg-[#fff1e6] border border-orange-200",
    text: "text-orange-700",
    Icon: CreditCard,
  },
  rejected: {
    label: "Ditolak",
    bg: "bg-red-50 border border-red-200",
    text: "text-red-700",
    Icon: XCircle,
  },
  cancelled: {
    label: "Dibatalkan",
    bg: "bg-zinc-100 border border-zinc-200",
    text: "text-zinc-700",
    Icon: AlertCircle,
  },
};

export function formatOrderMeta(order: DashboardOrderItem, nowMs: number) {
  const statusInfo =
    ORDER_STATUS_MAP[order.status] ?? ORDER_STATUS_MAP.pending_payment;
  const scannedCount = order.scannedCount ?? 0;
  const isVerified = order.status === "verified";
  const allScanned = isVerified && scannedCount >= order.ticketQuantity;
  const partiallyScanned =
    isVerified && scannedCount > 0 && scannedCount < order.ticketQuantity;
  const isPastShow = new Date(order.eventShowDate).getTime() < nowMs;
  const isCompletedOrPast = allScanned || (isVerified && isPastShow);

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

  return {
    statusInfo,
    scannedCount,
    isVerified,
    allScanned,
    partiallyScanned,
    isPastShow,
    isCompletedOrPast,
    formattedShowDate,
    formattedPrice,
    scannedTimeStr,
  };
}

export default function TicketOrderCard({
  order,
  viewMode = "card",
  nowMs,
}: {
  order: DashboardOrderItem;
  viewMode?: "card" | "list";
  nowMs: number;
}) {
  const {
    statusInfo,
    scannedCount,
    isVerified,
    allScanned,
    partiallyScanned,
    isPastShow,
    isCompletedOrPast,
    formattedShowDate,
    formattedPrice,
    scannedTimeStr,
  } = formatOrderMeta(order, nowMs);
  const StatusIcon = statusInfo.Icon;

  const renderGateBadge = () => {
    if (!isVerified) return null;

    if (allScanned) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-3 py-1 text-[11px] font-bold text-white">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          Sudah Dipindai ({scannedCount}/{order.ticketQuantity})
        </span>
      );
    }

    if (isPastShow) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-[11px] font-bold text-zinc-600 ring-1 ring-zinc-200">
          <History className="h-3.5 w-3.5 text-zinc-500" />
          Acara Telah Berlalu
        </span>
      );
    }

    if (partiallyScanned) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800">
          <ScanLine className="h-3.5 w-3.5 text-amber-700" />
          Dipindai {scannedCount}/{order.ticketQuantity} Tiket
        </span>
      );
    }

    return (
      <span className="neu-in inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-zinc-700">
        <ScanLine className="h-3.5 w-3.5 text-orange-500" />
        Siap Check-in Gate
      </span>
    );
  };

  const renderPrimaryAction = (fullWidth = false) => {
    const widthClass = fullWidth ? "w-full justify-center" : "";

    if (isVerified) {
      return (
        <Link
          href={`/e-tiket/${order.id}`}
          className={`${
            isCompletedOrPast ? "neu-btn text-[#111827]" : "neu-btn-primary"
          } ${widthClass} inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold`}
        >
          <QrCode className="h-3.5 w-3.5" />
          {isCompletedOrPast ? "Lihat Arsip E-Tiket" : "Buka E-Tiket QR"}
        </Link>
      );
    }

    if (
      order.status === "pending_payment" ||
      order.status === "pending_verification" ||
      order.status === "rejected"
    ) {
      return (
        <Link
          href={`/payment/${order.id}`}
          className={`neu-btn-primary ${widthClass} inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold`}
        >
          <CreditCard className="h-3.5 w-3.5" />
          {order.status === "pending_payment"
            ? "Bayar Sekarang"
            : "Lihat Pembayaran"}
        </Link>
      );
    }

    return (
      <Link
        href="/tiket"
        className={`neu-sm ${widthClass} inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-[#111827] hover:text-orange-600`}
      >
        Pesan Lagi
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    );
  };

  if (viewMode === "list") {
    return (
      <div className="neu-out rounded-2xl bg-white p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-sans rounded-lg bg-[#111827] px-2.5 py-1 text-[11px] font-bold tabular-nums text-white">
                #{order.id.slice(0, 10)}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${statusInfo.bg} ${statusInfo.text}`}
              >
                <StatusIcon className="h-3.5 w-3.5" />
                {statusInfo.label}
              </span>
              {renderGateBadge()}
            </div>

            <h3 className="font-display truncate text-lg font-bold text-[#111827]">
              {order.eventTitle}
            </h3>

            <div className="font-sans flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs tabular-nums text-zinc-600">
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

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 pt-3 lg:border-t-0 lg:pt-0">
            <div className="text-left lg:text-right">
              <p className="text-[10px] font-bold tracking-wider text-zinc-500 uppercase">
                Total Pembayaran
              </p>
              <p className="font-sans text-base font-extrabold tabular-nums text-orange-600 sm:text-lg">
                {formattedPrice}
              </p>
            </div>
            {renderPrimaryAction(false)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="neu-out flex flex-col justify-between rounded-3xl bg-white p-5 sm:p-6">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="neu-in flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-orange-600">
              <Ticket className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <p className="font-sans truncate text-xs font-bold tabular-nums text-[#111827]">
                #{order.id.slice(0, 10)}
              </p>
              <p className="font-sans truncate text-[11px] font-medium tabular-nums text-zinc-500">
                {formattedShowDate} WIB
              </p>
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${statusInfo.bg} ${statusInfo.text}`}
          >
            <StatusIcon className="h-3 w-3" />
            {statusInfo.label}
          </span>
        </div>

        <div className="mt-4">
          <h3 className="font-display line-clamp-2 text-lg font-bold text-[#111827]">
            {order.eventTitle}
          </h3>

          {isVerified && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {renderGateBadge()}
            </div>
          )}
        </div>

        <div className="neu-in mt-4 space-y-2 rounded-2xl p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-zinc-500">Kategori &amp; Jumlah</span>
            <span className="font-sans font-bold tabular-nums text-[#111827]">
              {order.ticketCategory} &times; {order.ticketQuantity}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-zinc-500">Metode Bayar</span>
            <span className="font-semibold uppercase text-zinc-700">
              {order.paymentMethod || "-"}
            </span>
          </div>
          {scannedTimeStr && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-zinc-500">Check-in</span>
              <span className="font-sans font-bold tabular-nums text-emerald-700">
                {scannedTimeStr}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between gap-2 border-t border-zinc-200/70 pt-2">
            <span className="font-bold text-[#111827]">Total Tagihan</span>
            <span className="font-sans text-sm font-extrabold tabular-nums text-orange-600">
              {formattedPrice}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-1">{renderPrimaryAction(true)}</div>
    </div>
  );
}
