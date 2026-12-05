"use client";

import { FadeIn, HighlighterWipe } from "@/components/motion/MotionPrimitives";
import {
  PencilAnnotation,
  Tile3DAccount,
  Tile3DTicket,
  Tile3DQrPass,
} from "@/components/Theater3DIcons";

export default function WorkflowSection() {
  const steps = [
    {
      num: "01",
      Tile: Tile3DAccount,
      title: "Masuk Akun Penonton",
      subtitle: "Autentikasi & Profil Otomatis",
      description:
        "Daftar atau masuk menggunakan email dan kata sandi Anda untuk membuka akses pemesanan dan Dashboard Penonton.",
    },
    {
      num: "02",
      Tile: Tile3DTicket,
      title: "Pilih Pertunjukan & Bayar",
      subtitle: "Kuota Real-Time 24 Jam",
      description:
        "Pilih jadwal pementasan dan kategori kursi, lalu unggah bukti transfer atau QRIS sebelum batas waktu 24 jam berakhir.",
    },
    {
      num: "03",
      Tile: Tile3DQrPass,
      title: "Akses E-Tiket QR",
      subtitle: "Verifikasi & Check-in Gate",
      description:
        "Setelah pembayaran diverifikasi admin, E-Tiket QR aktif otomatis di Dashboard Anda untuk dipindai sekali di pintu teater.",
    },
  ];

  return (
    <section id="alur-pesan" className="scroll-mt-24 bg-[#f8fafc] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-6 sm:px-8 lg:px-12">
        <FadeIn direction="up" className="text-center">
          <PencilAnnotation text="Tiga Langkah Terarah" accent="Mudah & Cepat" />
          <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl lg:text-5xl">
            Bagaimana Cara <HighlighterWipe>Pesannya?</HighlighterWipe>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-zinc-600">
            Alur terstruktur dari pendaftaran akun hingga masuk ke gedung
            pertunjukan tanpa antre panjang.
          </p>
        </FadeIn>

        {/* DESKTOP BRANCHING HORIZONTAL TIMELINE FLOW (md+) — Zero Card Boxes */}
        <div className="relative mt-16 hidden md:block">
          {/* Continuous Horizontal Connecting Rail */}
          <div
            className="pointer-events-none absolute top-[52px] right-[16%] left-[16%] h-0.5 bg-zinc-200"
            aria-hidden="true"
          >
            <div className="h-full w-1/2 bg-orange-400" />
          </div>

          <div className="grid grid-cols-3 gap-10">
            {steps.map((step, index) => {
              const Tile = step.Tile;
              return (
                <FadeIn key={step.num} delay={index * 90} direction="up">
                  <div className="relative flex flex-col items-center text-center">
                    {/* Track Node & 3D Emblem */}
                    <div className="relative z-10 flex flex-col items-center">
                      <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-[#f8fafc] px-3 py-1 shadow-xs">
                        <span className="h-2 w-2 rounded-full bg-orange-500" />
                        <span className="font-mono text-xs font-bold tracking-wider text-[#111827]">
                          LANGKAH {step.num}
                        </span>
                      </div>

                      {/* Vertical Stem Line into Emblem */}
                      <div
                        className="h-5 w-0.5 bg-orange-300"
                        aria-hidden="true"
                      />

                      <div className="relative">
                        <Tile />
                      </div>
                    </div>

                    {/* Flowing Copy Directly on Stage Surface */}
                    <div className="mt-6 max-w-xs space-y-2">
                      <p className="text-[11px] font-bold tracking-wider text-orange-600 uppercase">
                        {step.subtitle}
                      </p>
                      <h3 className="font-display text-xl font-bold text-[#111827]">
                        {step.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-zinc-600">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </FadeIn>
              );
            })}
          </div>
        </div>

        {/* MOBILE VERTICAL SPINE TREE FLOW (< md) — Zero Card Boxes */}
        <div className="relative mt-12 pl-4 md:hidden">
          {/* Vertical Root Spine Line */}
          <div
            className="pointer-events-none absolute top-4 bottom-8 left-[31px] w-0.5 bg-zinc-200"
            aria-hidden="true"
          />

          <div className="space-y-10">
            {steps.map((step, index) => {
              const Tile = step.Tile;
              return (
                <FadeIn key={step.num} delay={index * 70} direction="up">
                  <div className="relative flex items-start gap-5">
                    {/* Spine Node Circle */}
                    <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-orange-500 bg-white font-mono text-xs font-extrabold text-[#111827] shadow-sm">
                      {step.num}
                    </div>

                    {/* Branch Content */}
                    <div className="flex-1 pt-0.5">
                      <div className="mb-3 flex items-center gap-3">
                        <div className="scale-90 origin-left">
                          <Tile />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold tracking-wider text-orange-600 uppercase">
                            {step.subtitle}
                          </p>
                          <h3 className="font-display text-lg font-bold text-[#111827]">
                            {step.title}
                          </h3>
                        </div>
                      </div>
                      <p className="border-l-2 border-orange-200 pl-3.5 text-sm leading-relaxed text-zinc-600">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
