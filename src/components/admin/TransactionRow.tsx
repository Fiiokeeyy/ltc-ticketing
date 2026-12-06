"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { verifyPayment, rejectPayment } from "@/actions/adminActions";
import ConfirmModal from "@/components/modal/ConfirmModal";
import SuccessModal from "@/components/modal/SuccessModal";
import AlertModal from "@/components/modal/AlertModal";
import BaseModal from "@/components/modal/BaseModal";
import { notifyLiveSync } from "@/lib/liveSync";

interface Transaction {
  id: string;
  customerName: string;
  customerEmail: string;
  eventTitle: string | null;
  ticketCategory: string;
  ticketQuantity: number;
  totalAmount: number;
  status: string;
  paymentMethod: string | null;
  paymentProofUrl: string | null;
  createdAt: Date;
}

interface TransactionRowProps {
  transaction: Transaction;
  onVerifySuccess?: () => void;
  viewMode?: "card" | "list";
}

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  pending_payment: {
    label: "Menunggu Bayar",
    className: "bg-zinc-100 text-zinc-700 border-zinc-200",
  },
  pending_verification: {
    label: "Perlu Verifikasi",
    className: "bg-orange-50 text-orange-700 border-orange-200",
  },
  verified: {
    label: "Terverifikasi",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  rejected: {
    label: "Ditolak",
    className: "bg-red-50 text-red-700 border-red-200",
  },
  cancelled: {
    label: "Dibatalkan",
    className: "bg-red-50 text-red-700 border-red-200",
  },
};

export default function TransactionRow({
  transaction,
  onVerifySuccess,
  viewMode = "list",
}: TransactionRowProps) {
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorModalMsg, setErrorModalMsg] = useState<string | null>(null);

  const statusInfo =
    STATUS_BADGE[transaction.status] || STATUS_BADGE.pending_payment;
  const displayEventTitle =
    transaction.eventTitle || "Event (Data tidak tersedia)";

  const handleVerify = async () => {
    setIsVerifying(true);
    try {
      const result = await verifyPayment(transaction.id);
      if (result.success) {
        setShowConfirmModal(false);
        setShowDetailModal(false);
        notifyLiveSync("transactions");
        setSuccessMessage(
          "Pembayaran telah diverifikasi dan e-tiket PDF telah dikirim ke email pelanggan.",
        );
        setShowSuccess(true);

        setTimeout(() => {
          setShowSuccess(false);
          onVerifySuccess?.();
          router.refresh();
        }, 1800);
      } else {
        setShowConfirmModal(false);
        setErrorModalMsg(result.message || "Gagal memverifikasi pembayaran.");
      }
    } catch (error) {
      console.error("Error verifying payment:", error);
      setShowConfirmModal(false);
      setErrorModalMsg("Terjadi kesalahan saat memverifikasi pembayaran.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleReject = async () => {
    setIsRejecting(true);
    try {
      const result = await rejectPayment(transaction.id);
      if (result.success) {
        setShowRejectModal(false);
        setShowDetailModal(false);
        notifyLiveSync("transactions");
        notifyLiveSync("events");
        setSuccessMessage(
          "Pembayaran berhasil ditolak. Kuota tiket telah dikembalikan.",
        );
        setShowSuccess(true);

        setTimeout(() => {
          setShowSuccess(false);
          onVerifySuccess?.();
          router.refresh();
        }, 1800);
      } else {
        setShowRejectModal(false);
        setErrorModalMsg(result.message || "Gagal menolak pembayaran.");
      }
    } catch (error) {
      console.error("Error rejecting payment:", error);
      setShowRejectModal(false);
      setErrorModalMsg("Terjadi kesalahan saat menolak pembayaran.");
    } finally {
      setIsRejecting(false);
    }
  };

  const formattedDate = new Date(transaction.createdAt).toLocaleString(
    "id-ID",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  );

  const renderDetailSection = () => (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <h4 className="font-display text-lg font-bold text-[#111827]">
          Detail Transaksi
        </h4>
        <div className="space-y-2.5 rounded-2xl border border-zinc-200/80 bg-white p-4 text-sm">
          <div className="flex justify-between gap-3 border-b border-zinc-100 pb-2">
            <span className="text-zinc-500">ID Lengkap</span>
            <span className="font-sans break-all text-right font-bold tabular-nums text-[#111827]">
              {transaction.id}
            </span>
          </div>
          <div className="flex justify-between gap-3 border-b border-zinc-100 pb-2">
            <span className="text-zinc-500">Pembeli</span>
            <span className="text-right font-semibold text-[#111827]">
              {transaction.customerName}
            </span>
          </div>
          <div className="flex justify-between gap-3 border-b border-zinc-100 pb-2">
            <span className="text-zinc-500">Email</span>
            <span className="break-all text-right text-[#111827]">
              {transaction.customerEmail}
            </span>
          </div>
          <div className="flex justify-between gap-3 border-b border-zinc-100 pb-2">
            <span className="text-zinc-500">Pertunjukan</span>
            <span className="text-right font-semibold text-[#111827]">
              {displayEventTitle}
            </span>
          </div>
          <div className="flex justify-between gap-3 border-b border-zinc-100 pb-2">
            <span className="text-zinc-500">Kategori Tiket</span>
            <span className="font-sans text-right font-semibold tabular-nums text-[#111827]">
              {transaction.ticketCategory} ({transaction.ticketQuantity}x)
            </span>
          </div>
          <div className="flex justify-between gap-3 border-b border-zinc-100 pb-2">
            <span className="text-zinc-500">Tanggal Beli</span>
            <span className="font-sans text-right tabular-nums text-[#111827]">
              {formattedDate}
            </span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-zinc-500">Metode Bayar</span>
            <span className="font-bold uppercase text-[#111827]">
              {transaction.paymentMethod || "-"}
            </span>
          </div>
        </div>

        {transaction.status === "pending_verification" && (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => setShowRejectModal(true)}
              disabled={isVerifying || isRejecting}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600 transition-colors hover:bg-red-100 disabled:opacity-50 cursor-pointer"
            >
              <XCircle className="h-4 w-4" />
              Tolak
            </button>
            <button
              type="button"
              onClick={() => setShowConfirmModal(true)}
              disabled={isVerifying || isRejecting}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#f97316] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-orange-600 disabled:opacity-50 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              Verifikasi
            </button>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h4 className="font-display text-lg font-bold text-[#111827]">
          Bukti Pembayaran
        </h4>
        {transaction.paymentProofUrl ? (
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-2">
              <div className="relative h-[260px] w-full">
                <Image
                  src={transaction.paymentProofUrl}
                  alt="Bukti Pembayaran"
                  fill
                  sizes="(max-width: 768px) 100vw, 500px"
                  className="object-contain"
                />
              </div>
            </div>
            <a
              href={transaction.paymentProofUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-bold text-orange-600 transition-colors hover:bg-orange-100"
            >
              <ExternalLink className="h-4 w-4" />
              Buka Gambar Ukuran Penuh
            </a>
          </div>
        ) : (
          <div className="flex h-48 items-center justify-center rounded-2xl border-2 border-dashed border-zinc-300 bg-white">
            <p className="text-sm text-zinc-500">Belum ada bukti pembayaran</p>
          </div>
        )}

        {transaction.status === "verified" && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center">
            <p className="text-sm font-bold text-emerald-700">
              Pembayaran Telah Diverifikasi
            </p>
            <p className="mt-1 text-xs text-emerald-600">
              E-Tiket QR aktif di Dashboard Penonton &amp; terkirim via email.
            </p>
          </div>
        )}

        {transaction.status === "pending_payment" && (
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 text-center">
            <p className="text-xs font-medium text-zinc-600">
              Menunggu pelanggan menyelesaikan pembayaran &amp; unggah bukti.
            </p>
          </div>
        )}

        {(transaction.status === "cancelled" ||
          transaction.status === "rejected") && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-center">
            <p className="text-xs font-bold text-red-700">
              {transaction.status === "rejected"
                ? "Pembayaran Ditolak"
                : "Pesanan Dibatalkan"}
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {viewMode === "card" ? (
        <div className="neu-out flex flex-col justify-between rounded-3xl bg-white p-5 sm:p-6">
          <div>
            {/* Top Customer Identity + Status Pill */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#111827] text-sm font-bold text-white">
                  {transaction.customerName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#111827]">
                    {transaction.customerName}
                  </p>
                  <p className="font-sans truncate text-[11px] font-medium tabular-nums text-zinc-500">
                    #{transaction.id.slice(0, 10)} &bull; {formattedDate}
                  </p>
                </div>
              </div>
              <span
                className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-bold ${statusInfo.className}`}
              >
                {statusInfo.label}
              </span>
            </div>

            {/* Crave-style Inner Key-Value Summary Box */}
            <div className="mt-4 space-y-2 rounded-2xl border border-zinc-100 bg-[#f8fafc] p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500">Pertunjukan</span>
                <span className="truncate font-semibold text-[#111827]">
                  {displayEventTitle}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500">Tiket</span>
                <span className="font-sans font-semibold tabular-nums text-[#111827]">
                  {transaction.ticketCategory} &times;{" "}
                  {transaction.ticketQuantity}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500">Metode</span>
                <span className="font-semibold uppercase text-zinc-700">
                  {transaction.paymentMethod || "-"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-zinc-200/70 pt-2">
                <span className="font-bold text-[#111827]">Total Tagihan</span>
                <span className="font-sans text-sm font-extrabold tabular-nums text-orange-600">
                  Rp {transaction.totalAmount.toLocaleString("id-ID")}
                </span>
              </div>
            </div>
          </div>

          {/* Card Footer Buttons */}
          <div className="mt-4 flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowDetailModal(true)}
              className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-bold text-[#111827] transition-colors hover:bg-[#f8fafc] cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-zinc-500" />
              Detail &amp; Bukti
            </button>

            {transaction.status === "pending_verification" && (
              <>
                <button
                  type="button"
                  onClick={() => setShowRejectModal(true)}
                  disabled={isVerifying || isRejecting}
                  className="flex min-h-[40px] items-center justify-center rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition-colors hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                >
                  Tolak
                </button>
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(true)}
                  disabled={isVerifying || isRejecting}
                  className="flex min-h-[40px] items-center justify-center rounded-xl bg-[#f97316] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-orange-600 disabled:opacity-50 cursor-pointer"
                >
                  Verifikasi
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-xs transition-shadow hover:shadow-md">
          <div className="grid grid-cols-12 items-center gap-3 p-4 md:gap-4">
            <div className="col-span-12 md:col-span-2">
              <p className="text-[11px] font-bold text-zinc-400 uppercase md:hidden">
                ID Pesanan
              </p>
              <p className="font-sans truncate text-sm font-bold tabular-nums text-[#111827]">
                #{transaction.id.slice(0, 8)}...
              </p>
            </div>

            <div className="col-span-6 md:col-span-2">
              <p className="text-[11px] font-bold text-zinc-400 uppercase md:hidden">
                Pembeli
              </p>
              <p className="truncate text-sm font-semibold text-[#111827]">
                {transaction.customerName}
              </p>
            </div>

            <div className="col-span-6 md:col-span-3">
              <p className="text-[11px] font-bold text-zinc-400 uppercase md:hidden">
                Tiket
              </p>
              <p className="truncate text-sm font-medium text-zinc-700">
                {displayEventTitle}
              </p>
              <p className="font-sans text-xs tabular-nums text-zinc-500">
                {transaction.ticketCategory} &bull; {transaction.ticketQuantity}x tiket
              </p>
            </div>

            <div className="col-span-6 md:col-span-2">
              <p className="text-[11px] font-bold text-zinc-400 uppercase md:hidden">
                Total
              </p>
              <p className="font-sans text-sm font-extrabold tabular-nums text-orange-600">
                Rp {transaction.totalAmount.toLocaleString("id-ID")}
              </p>
            </div>

            <div className="col-span-6 md:col-span-2">
              <span
                className={`inline-block rounded-full border px-3 py-1 text-xs font-bold ${statusInfo.className}`}
              >
                {statusInfo.label}
              </span>
            </div>

            <div className="col-span-12 md:col-span-1 md:flex md:justify-center">
              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex min-h-[38px] w-full items-center justify-center rounded-xl border border-zinc-200 bg-[#f8fafc] p-2 text-zinc-600 transition-colors hover:bg-zinc-100 md:w-10 cursor-pointer"
                aria-label={isExpanded ? "Tutup detail" : "Buka detail"}
              >
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {isExpanded && (
            <div className="border-t border-zinc-200/80 bg-[#f8fafc] p-5 sm:p-6">
              {renderDetailSection()}
            </div>
          )}
        </div>
      )}

      {/* Detail & Proof Modal for Card Mode */}
      <BaseModal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title={`Detail Pesanan #${transaction.id.slice(0, 10)}`}
        maxWidth="3xl"
      >
        {renderDetailSection()}
      </BaseModal>

      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleVerify}
        title="Verifikasi Pembayaran?"
        description="Apakah Anda yakin ingin memverifikasi pembayaran ini? E-Tiket PDF akan otomatis dikirim ke email pembeli."
        confirmText="Ya, Verifikasi"
        variant="warning"
        isLoading={isVerifying}
      />

      <ConfirmModal
        isOpen={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        onConfirm={handleReject}
        title="Tolak Pembayaran?"
        description="Apakah Anda yakin ingin menolak pembayaran ini? Pesanan akan dibatalkan dan kuota tiket akan dikembalikan."
        confirmText="Ya, Tolak"
        variant="danger"
        isLoading={isRejecting}
      />

      <SuccessModal
        isOpen={showSuccess}
        title="Berhasil!"
        message={successMessage}
      />

      <AlertModal
        isOpen={Boolean(errorModalMsg)}
        onClose={() => setErrorModalMsg(null)}
        title="Gagal Memproses Transaksi"
        message={errorModalMsg || ""}
        variant="error"
      />
    </>
  );
}
