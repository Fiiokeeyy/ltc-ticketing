"use client";

import { UserCheck, Ticket, QrCode } from "lucide-react";
import {
  FadeIn,
  HighlighterWipe,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import { PencilAnnotation } from "@/components/Theater3DIcons";

const STEPS = [
  {
    num: "01",
    badgeLabel: "LANGKAH PERTAMA",
    eyebrow: "AUTENTIKASI & PROFIL OTOMATIS",
    title: "Masuk Akun Penonton",
    description:
      "Daftar atau masuk menggunakan email dan kata sandi Anda untuk membuka akses pemesanan dan Dashboard Penonton.",
    icon: UserCheck,
  },
  {
    num: "02",
    badgeLabel: "LANGKAH KEDUA",
    eyebrow: "KUOTA REAL-TIME 24 JAM",
    title: "Pilih Pertunjukan & Bayar",
    description:
      "Pilih jadwal pementasan dan kategori kursi, lalu unggah bukti transfer atau QRIS sebelum batas waktu 24 jam berakhir.",
    icon: Ticket,
  },
  {
    num: "03",
    badgeLabel: "LANGKAH KETIGA",
    eyebrow: "VERIFIKASI & CHECK-IN GATE",
    title: "Akses E-Tiket QR",
    description:
      "Setelah pembayaran diverifikasi admin, E-Tiket QR aktif otomatis di Dashboard Anda untuk dipindai sekali di pintu teater.",
    icon: QrCode,
  },
];

export default function WorkflowSection() {
  return (
    <section
      id="alur-pesan"
      className="scroll-mt-24 bg-[#eef1f6] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <FadeIn direction="up" className="text-center">
          <PencilAnnotation text="Proses Pemesanan Ringkas" accent="3 Langkah" />
          <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl lg:text-5xl">
            Bagaimana Cara <HighlighterWipe>Pesannya?</HighlighterWipe>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-zinc-600">
            Alur terstruktur dari pendaftaran akun hingga masuk ke gedung
            pertunjukan tanpa antre panjang.
          </p>
        </FadeIn>

        {/* Solid Architectural Bracket + 3 Uniform Neomorphic Steps */}
        <div className="relative mt-14">
          {/* Desktop Orthogonal Solid Connector */}
          <div className="pointer-events-none hidden md:block" aria-hidden="true">
            <div className="relative mx-auto h-9 w-full">
              {/* Top Center Stem */}
              <div className="absolute top-0 left-1/2 h-4 w-[2px] -translate-x-1/2 bg-[#f97316]" />
              {/* Horizontal Solid Rail */}
              <div className="absolute top-4 right-[16.666%] left-[16.666%] h-[2px] rounded-full bg-[#f97316]" />
              {/* 3 Solid Vertical Drops */}
              <div className="absolute top-4 left-[16.666%] h-5 w-[2px] -translate-x-1/2 bg-[#f97316]" />
              <div className="absolute top-4 left-1/2 h-5 w-[2px] -translate-x-1/2 bg-[#f97316]" />
              <div className="absolute top-4 right-[16.666%] h-5 w-[2px] translate-x-1/2 bg-[#f97316]" />
              {/* Solid Center Node */}
              <span className="absolute top-[13px] left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 border-white bg-[#111827]" />
            </div>
          </div>

          <StaggerContainer className="grid gap-10 md:grid-cols-3 md:gap-8 lg:gap-12">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;

              return (
                <StaggerItem
                  key={step.num}
                  className="relative flex flex-col items-center text-center"
                >
                  {/* Mobile vertical solid line connector */}
                  {idx < STEPS.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="absolute top-20 -bottom-10 left-1/2 w-[2px] -translate-x-1/2 bg-orange-300 md:hidden"
                    />
                  )}

                  {/* Solid White Neomorphic Step Pill Header (Non-Interactive Display) */}
                  <div className="neu-out relative z-10 flex w-full max-w-[330px] items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="font-sans flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f97316] text-sm font-extrabold tabular-nums text-white shadow-[0_6px_14px_rgba(249,115,22,0.35)]">
                        {step.num}
                      </span>
                      <span className="font-sans text-[11px] font-extrabold tracking-wider text-[#111827] uppercase">
                        {step.badgeLabel}
                      </span>
                    </div>

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#111827] text-white">
                      <Icon className="h-4 w-4" strokeWidth={2.2} />
                    </div>
                  </div>

                  {/* Clean Open Editorial Copy (Default Text Cursor, Zero Fake Pointer) */}
                  <div className="mt-6 max-w-sm px-2">
                    <p className="text-[11px] font-bold tracking-wider text-orange-600 uppercase">
                      {step.eyebrow}
                    </p>
                    <h3 className="font-display mt-1.5 text-xl font-bold text-[#111827] sm:text-2xl">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                      {step.description}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </div>
    </section>
  );
}
