import { eq } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/db";
import { paymentMethods } from "@/db/schema";
import { notFound } from "next/navigation";
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  QrCode,
  Ticket,
  Calendar,
  User,
  Mail,
  Phone,
  CreditCard,
  Landmark,
  LayoutDashboard,
} from "lucide-react";
import { getTransactionById } from "@/actions/transactionActions";
import PaymentTimer from "@/components/PaymentTimer";
import CopyButton from "@/components/CopyButton";
import PaymentProofUpload from "@/components/PaymentProofUpload";
import CancelOrderButton from "@/components/CancelOrderButton";
import LiveSync from "@/components/LiveSync";
import Image from "next/image";

export const dynamic = "force-dynamic";

interface PaymentPageProps {
  params: Promise<{ id: string }>;
}

export default async function PaymentPage({ params }: PaymentPageProps) {
  const resolvedParams = await params;
  const orderId = resolvedParams.id;

  const result = await getTransactionById(orderId);
  if (!result.success || !result.data) {
    notFound();
  }

  const { transaction, event } = result.data;

  const createdAt = new Date(transaction.createdAt);
  const expiryTime = new Date(createdAt.getTime() + 24 * 60 * 60 * 1000);
  const isExpired = new Date() > expiryTime;

  const createdAtStr = createdAt.toLocaleString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const paymentMethodResult = await db
    .select()
    .from(paymentMethods)
    .where(eq(paymentMethods.id, transaction.paymentMethod))
    .limit(1);

  const selectedPayment = paymentMethodResult[0] || {
    name: "Metode Pembayaran",
    type: "bank_transfer",
    instruction: "Instruksi pembayaran tidak ditemukan.",
    accountNumber: null,
    accountName: null,
    qrImageUrl: null,
  };

  const PaymentIcon =
    selectedPayment.type === "qris"
      ? QrCode
      : selectedPayment.type === "bank_transfer"
        ? Landmark
        : CreditCard;

  return (
    <div className="min-h-screen bg-[#f8fafc] py-8 md:py-12">
      <LiveSync topics={["transactions"]} intervalMs={6000} />
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        {/* Top Action Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dashboard"
            className="neu-sm inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-[#111827] hover:text-orange-600"
          >
            <LayoutDashboard className="h-4 w-4 text-orange-500" />
            Kembali ke Dashboard
          </Link>
          {transaction.status === "verified" && (
            <Link
              href={`/e-tiket/${transaction.id}`}
              className="neu-btn-primary inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold"
            >
              <QrCode className="h-4 w-4" />
              Buka E-Tiket QR
            </Link>
          )}
        </div>

        {/* Status Banner */}
        {transaction.status === "cancelled" ? (
          <div className="neu-out mb-7 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-5 sm:p-6">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[#111827]">
                  Pesanan Dibatalkan
                </h2>
                <p className="mt-1 text-sm text-zinc-600">
                  Pesanan ini telah dibatalkan dan kuota kursi telah dilepas kembali.
                </p>
              </div>
            </div>
            <Link
              href="/tiket"
              className="neu-btn-primary rounded-xl px-4 py-2.5 text-xs font-bold"
            >
              Lihat Jadwal
            </Link>
          </div>
        ) : transaction.status === "rejected" ? (
          <div className="neu-out mb-7 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-5 sm:p-6">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[#111827]">
                  Pembayaran Ditolak
                </h2>
                <p className="mt-1 text-sm text-zinc-600">
                  Bukti transfer belum dapat diverifikasi dan kuota kursi telah dikembalikan. Silakan buat pesanan baru.
                </p>
              </div>
            </div>
            <Link
              href="/tiket"
              className="neu-btn-primary rounded-xl px-4 py-2.5 text-xs font-bold"
            >
              Pesan Ulang
            </Link>
          </div>
        ) : isExpired && transaction.status === "pending_payment" ? (
          <div className="neu-out mb-7 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-5 sm:p-6">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[#111827]">
                  Batas Pembayaran Berakhir
                </h2>
                <p className="mt-1 text-sm text-zinc-600">
                  Pesanan melewati batas waktu 24 jam. Silakan buat pesanan baru.
                </p>
              </div>
            </div>
            <Link
              href="/tiket"
              className="neu-btn-primary rounded-xl px-4 py-2.5 text-xs font-bold"
            >
              Lihat Jadwal
            </Link>
          </div>
        ) : transaction.status === "pending_verification" ? (
          <div className="neu-out mb-7 flex items-center gap-3.5 rounded-3xl bg-white p-5 sm:p-6">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#111827]">
                Menunggu Verifikasi Admin
              </h2>
              <p className="mt-0.5 text-sm text-zinc-600">
                Bukti pembayaran sudah diterima dan sedang diperiksa oleh tim LTC Indonesia.
              </p>
            </div>
          </div>
        ) : transaction.status === "verified" ? (
          <div className="neu-out mb-7 flex items-center gap-3.5 rounded-3xl bg-white p-5 sm:p-6">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#111827]">
                Pembayaran Terverifikasi
              </h2>
              <p className="mt-0.5 text-sm text-zinc-600">
                E-Tiket QR Anda sudah aktif dan siap digunakan saat masuk gedung teater.
              </p>
            </div>
          </div>
        ) : null}

        {/* Countdown Strip */}
        {!isExpired && transaction.status === "pending_payment" && (
          <div className="neu-out mb-7 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#111827] px-6 py-5 text-white">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-500 text-white">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold">
                  Selesaikan Pembayaran Dalam
                </p>
                <p className="text-xs text-zinc-400">
                  Pesanan otomatis dibatalkan bila melewati batas 24 jam
                </p>
              </div>
            </div>
            <PaymentTimer expiryTime={expiryTime.toISOString()} />
          </div>
        )}

        {/* Main Content 60 / 40 */}
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
          {/* Left Column (7/12) */}
          <div className="space-y-6 lg:col-span-7">
            <div className="neu-out rounded-3xl bg-white p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-3.5 border-b border-zinc-100 pb-5">
                <div className="neu-in flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-orange-500">
                  <PaymentIcon className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="font-display text-xl font-bold text-[#111827] sm:text-2xl">
                    Pembayaran via {selectedPayment.name}
                  </h1>
                  <p className="mt-0.5 text-sm text-zinc-600">
                    {selectedPayment.instruction}
                  </p>
                </div>
              </div>

              {selectedPayment.type === "qris" && selectedPayment.qrImageUrl && (
                <div className="neu-in mb-6 flex flex-col items-center rounded-2xl p-6">
                  <div className="rounded-2xl bg-white p-3 shadow-sm">
                    <div className="relative aspect-square w-60 sm:w-64">
                      <Image
                        src={selectedPayment.qrImageUrl}
                        alt="QRIS Code"
                        fill
                        unoptimized
                        className="rounded-lg object-contain"
                      />
                    </div>
                  </div>
                  <p className="mt-4 text-center text-xs font-medium text-zinc-600">
                    Pindai kode QRIS di atas melalui e-wallet atau mobile banking Anda
                  </p>
                </div>
              )}

              <div className="neu-in space-y-4 rounded-2xl p-5">
                {(selectedPayment.type === "bank_transfer" ||
                  selectedPayment.type === "e_wallet") &&
                  selectedPayment.accountNumber && (
                    <div className="border-b border-zinc-200/80 pb-4">
                      <p className="mb-1.5 text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                        {selectedPayment.type === "bank_transfer"
                          ? "Nomor Rekening Tujuan"
                          : "Nomor Akun / HP"}
                      </p>
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-sans text-xl font-extrabold tracking-wider tabular-nums text-[#111827]">
                          {selectedPayment.accountNumber}
                        </p>
                        <CopyButton text={selectedPayment.accountNumber} />
                      </div>
                      {selectedPayment.accountName && (
                        <p className="mt-1 text-xs font-semibold text-zinc-600">
                          a.n. {selectedPayment.accountName}
                        </p>
                      )}
                    </div>
                  )}

                <div>
                  <p className="mb-1.5 text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                    Nominal Transfer Tepat
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-sans text-2xl font-extrabold tabular-nums text-orange-600">
                      Rp {transaction.totalAmount.toLocaleString("id-ID")}
                    </p>
                    <CopyButton text={transaction.totalAmount.toString()} />
                  </div>
                </div>
              </div>
            </div>

            {/* Proof Upload + Cancel */}
            {!isExpired && transaction.status === "pending_payment" && (
              <div className="space-y-4">
                <PaymentProofUpload orderId={transaction.id} />
                <CancelOrderButton orderId={transaction.id} />
              </div>
            )}
          </div>

          {/* Right Column (5/12) - Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 neu-out rounded-3xl bg-white p-6 sm:p-7">
              <h3 className="font-display mb-5 text-xl font-bold text-[#111827]">
                Detail Pesanan
              </h3>

              <div className="neu-in mb-6 rounded-2xl p-4">
                <p className="mb-1 text-[10px] font-bold tracking-wider text-zinc-500 uppercase">
                  ID Pesanan
                </p>
                <p className="break-all font-sans text-sm font-bold tabular-nums text-[#111827]">
                  {transaction.id}
                </p>
              </div>

              <div className="space-y-4 border-t border-zinc-100 pt-5">
                {event && (
                  <div className="flex items-start gap-3">
                    <div className="neu-in flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-orange-500">
                      <Ticket className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold text-zinc-500 uppercase">
                        Pertunjukan
                      </p>
                      <p className="text-sm font-bold text-[#111827]">
                        {event.title}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <div className="neu-in flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-orange-500">
                    <Ticket className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase">
                      Kategori &amp; Jumlah
                    </p>
                    <p className="text-sm font-bold text-[#111827]">
                      {transaction.ticketCategory} &times;{" "}
                      {transaction.ticketQuantity}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="neu-in flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-orange-500">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase">
                      Pemegang Tiket
                    </p>
                    <p className="truncate text-sm font-semibold text-[#111827]">
                      {transaction.customerName}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="neu-in flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-orange-500">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase">
                      Email E-Tiket
                    </p>
                    <p className="break-all text-sm font-semibold text-[#111827]">
                      {transaction.customerEmail}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="neu-in flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-orange-500">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase">
                      WhatsApp
                    </p>
                    <p className="truncate text-sm font-semibold text-[#111827]">
                      {transaction.customerWhatsapp}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="neu-in flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-orange-500">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase">
                      Waktu Pemesanan
                    </p>
                    <p className="text-sm font-semibold text-[#111827]">
                      {createdAtStr} WIB
                    </p>
                  </div>
                </div>
              </div>

              <div className="neu-in mt-6 flex items-center justify-between rounded-2xl p-4">
                <span className="text-xs font-bold text-zinc-700 uppercase">
                  Total Bayar
                </span>
                <span className="font-sans text-xl font-extrabold tabular-nums text-orange-600">
                  Rp {transaction.totalAmount.toLocaleString("id-ID")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
