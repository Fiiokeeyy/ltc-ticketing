"use client";

import Link from "next/link";
import {
  Printer,
  Calendar,
  Clock,
  MapPin,
  User,
  Ticket,
  CheckCircle2,
  ScanLine,
  LayoutDashboard,
  ShieldCheck,
  Info,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

export interface ScannedTicketInfo {
  ticketIndex: number;
  scannedAt: string;
}

interface ETicketCardProps {
  orderId: string;
  customerName: string;
  customerEmail: string;
  eventTitle: string;
  eventDate: Date;
  ticketCategory: string;
  ticketQuantity: number;
  totalAmount: number;
  createdAt: Date;
  scannedTickets?: ScannedTicketInfo[];
}

export default function ETicketCard({
  orderId,
  customerName,
  customerEmail,
  eventTitle,
  eventDate,
  ticketCategory,
  ticketQuantity,
  totalAmount,
  scannedTickets = [],
}: ETicketCardProps) {
  const handlePrint = () => {
    window.print();
  };

  const showDate = new Date(eventDate);
  const dateStr = showDate.toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const timeStr = showDate.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const scanMap = new Map<number, string>();
  for (const s of scannedTickets) {
    scanMap.set(s.ticketIndex, s.scannedAt);
  }

  return (
    <div className="mx-auto w-full max-w-5xl print:max-w-none print:px-0">
      {/* Top Action Strip - Hidden on print */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/dashboard"
          className="neu-sm inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-[#111827] hover:text-orange-600"
        >
          <LayoutDashboard className="h-4 w-4 text-orange-500" />
          Kembali ke Dashboard
        </Link>
        <button
          type="button"
          onClick={handlePrint}
          className="neu-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 py-2.5 text-xs font-bold cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          Cetak / Simpan PDF
        </button>
      </div>

      {/* Individual Boarding Pass per Ticket */}
      <div className="space-y-8">
        {Array.from({ length: ticketQuantity }).map((_, index) => {
          const ticketNumber = index + 1;
          const scannedAtIso = scanMap.get(ticketNumber);
          const isScanned = Boolean(scannedAtIso);
          const scannedLabel = scannedAtIso
            ? new Date(scannedAtIso).toLocaleString("id-ID", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              }) + " WIB"
            : null;

          return (
            <div
              key={`${orderId}-${ticketNumber}`}
              className="neu-elevated flex flex-col overflow-hidden rounded-3xl border border-white/80 bg-white print:mb-10 print:flex-row print:break-inside-avoid print:break-after-page print:border print:border-zinc-300 print:shadow-none md:flex-row"
            >
              {/* Left / Main Stage Ticket Body */}
              <div className="flex flex-1 flex-col bg-white">
                {/* Editorial Obsidian Stage Header */}
                <div className="relative overflow-hidden border-b-4 border-orange-500 bg-[#111827] px-6 py-6 text-white">
                  <div className="pointer-events-none absolute -right-12 -bottom-12 opacity-15 print:hidden">
                    <svg viewBox="0 0 180 180" className="h-44 w-44" aria-hidden="true">
                      <circle
                        cx="90"
                        cy="90"
                        r="70"
                        fill="none"
                        stroke="#f97316"
                        strokeWidth="1.5"
                        strokeDasharray="6 6"
                      />
                      <circle
                        cx="90"
                        cy="90"
                        r="44"
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="1"
                        strokeDasharray="4 6"
                      />
                    </svg>
                  </div>

                  <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider text-orange-400 uppercase">
                        <Ticket className="h-4 w-4" />
                        <span>LTC Indonesia Official Stage Pass</span>
                      </div>
                      <h1 className="font-display line-clamp-2 text-2xl font-bold leading-tight sm:text-3xl">
                        {eventTitle}
                      </h1>
                    </div>

                    {isScanned ? (
                      <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-white uppercase">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>SUDAH DIPINDAI</span>
                      </div>
                    ) : (
                      <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-orange-500 px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-white uppercase">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>TIKET AKTIF</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Details Grid */}
                <div className="flex flex-1 flex-col justify-between space-y-5 p-6">
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div className="neu-in flex items-start gap-3 rounded-2xl p-3.5">
                      <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                      <div>
                        <p className="text-[10px] font-bold text-zinc-500 uppercase">
                          Tanggal Pertunjukan
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-[#111827]">
                          {dateStr}
                        </p>
                      </div>
                    </div>

                    <div className="neu-in flex items-start gap-3 rounded-2xl p-3.5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                      <div>
                        <p className="text-[10px] font-bold text-zinc-500 uppercase">
                          Jam Pertunjukan
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-[#111827]">
                          {timeStr} WIB
                        </p>
                      </div>
                    </div>

                    <div className="neu-in flex items-start gap-3 rounded-2xl p-3.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                      <div>
                        <p className="text-[10px] font-bold text-zinc-500 uppercase">
                          Lokasi Gedung
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-[#111827]">
                          LTC Indonesia
                        </p>
                        <p className="text-[11px] text-zinc-600">
                          Jl. Ir. H. Juanda No.95, Ciputat
                        </p>
                      </div>
                    </div>

                    <div className="neu-in flex items-start gap-3 rounded-2xl p-3.5">
                      <User className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold text-zinc-500 uppercase">
                          Pemegang Tiket
                        </p>
                        <p className="mt-0.5 truncate text-sm font-bold text-[#111827]">
                          {customerName}
                        </p>
                        <p className="truncate text-[11px] text-zinc-600">
                          {customerEmail}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Scan Banner if checked in + Order Footer */}
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div className="rounded-2xl border border-zinc-200 bg-[#f8fafc] p-3.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-zinc-600">
                          Total Transaksi
                        </span>
                        <span className="font-sans font-bold tabular-nums text-[#111827]">
                          Rp {totalAmount.toLocaleString("id-ID")}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between border-t border-zinc-200 pt-2">
                        <span className="text-zinc-500">Status Pintu Gate</span>
                        {isScanned ? (
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Dipindai ({scannedLabel})
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-bold text-orange-600">
                            <ScanLine className="h-3.5 w-3.5" />
                            Siap Dipindai (1x)
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-zinc-200 bg-[#f8fafc] p-3.5 text-xs text-zinc-700">
                      <p className="mb-1.5 flex items-center gap-1.5 font-bold text-[#111827]">
                        <Info className="h-3.5 w-3.5 text-orange-500" />
                        Ketentuan Masuk
                      </p>
                      <p className="leading-relaxed text-zinc-600">
                        Tunjukkan QR Code kepada petugas pintu teater 30 menit sebelum acara. Berlaku untuk 1x check-in.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Perforated Tear Divider */}
              <div className="relative flex items-center justify-center bg-white print:w-7 print:flex-col md:w-7 md:flex-col">
                <div className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-[#f8fafc] print:hidden md:hidden" />
                <div className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-[#f8fafc] print:hidden md:hidden" />
                <div className="w-full border-t-2 border-dashed border-zinc-300 md:hidden print:hidden" />

                <div className="absolute -top-3 left-1/2 hidden h-6 w-6 -translate-x-1/2 rounded-full bg-[#f8fafc] print:block md:block" />
                <div className="absolute -bottom-3 left-1/2 hidden h-6 w-6 -translate-x-1/2 rounded-full bg-[#f8fafc] print:block md:block" />
                <div className="hidden h-full border-l-2 border-dashed border-zinc-300 print:block md:block" />
              </div>

              {/* Right / QR Boarding Stub */}
              <div className="flex w-full shrink-0 flex-col items-center justify-center bg-[#f8fafc] p-6 print:w-64 md:w-64">
                <div className="mb-4 text-center">
                  <p className="text-[10px] font-bold tracking-widest text-zinc-500 uppercase">
                    Kategori Kursi
                  </p>
                  <p className="font-display mt-0.5 text-xl font-bold text-orange-600">
                    {ticketCategory}
                  </p>
                  <p className="mt-1 font-sans text-xs font-semibold tabular-nums text-zinc-600">
                    Tiket {ticketNumber} dari {ticketQuantity}
                  </p>
                </div>

                <div
                  className={`relative mb-4 rounded-2xl bg-white p-3.5 shadow-sm border ${
                    isScanned ? "border-emerald-300 opacity-70" : "border-zinc-200"
                  }`}
                >
                  <QRCodeSVG value={`${orderId}-${ticketNumber}`} size={126} />
                  {isScanned && (
                    <div className="mt-2 rounded-lg bg-emerald-100 px-2 py-1 text-center text-[10px] font-extrabold text-emerald-800 uppercase">
                      Telah Dipakai
                    </div>
                  )}
                </div>

                <div className="w-full text-center">
                  <p className="mb-1 text-[10px] font-bold tracking-wider text-zinc-500 uppercase">
                    Kode Tiket
                  </p>
                  <p className="rounded-xl bg-zinc-200/70 px-2.5 py-1.5 font-sans text-xs font-bold tabular-nums text-[#111827]">
                    {orderId.slice(0, 10)}-{ticketNumber}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Print Hint */}
      <div className="neu-out mt-6 flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-4 text-center text-xs text-zinc-600 print:hidden">
        <Printer className="h-4 w-4 shrink-0 text-orange-500" />
        <span>
          Gunakan tombol <strong>Cetak / Simpan PDF</strong> di atas untuk menyimpan E-Tiket sebagai dokumen offline.
        </span>
      </div>
    </div>
  );
}
