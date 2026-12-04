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
      badgeColor: "bg-orange-500",
      Tile: Tile3DAccount,
      title: "Masuk Akun Penonton",
      description:
        "Daftar atau masuk menggunakan email dan kata sandi Anda untuk membuka akses pemesanan dan Dashboard Penonton.",
    },
    {
      num: "02",
      badgeColor: "bg-orange-500",
      Tile: Tile3DTicket,
      title: "Pilih Pertunjukan & Bayar",
      description:
        "Pilih jadwal pementasan dan kategori kursi, lalu unggah bukti transfer atau QRIS sebelum batas waktu 24 jam berakhir.",
    },
    {
      num: "03",
      badgeColor: "bg-orange-500",
      Tile: Tile3DQrPass,
      title: "Akses E-Tiket QR",
      description:
        "Setelah pembayaran diverifikasi admin, E-Tiket QR aktif otomatis di Dashboard Anda untuk dipindai di pintu teater.",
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

        <div className="relative mt-14 grid grid-cols-1 gap-7 md:grid-cols-3">
          {steps.map((step, index) => {
            const Tile = step.Tile;
            return (
              <FadeIn key={step.num} delay={index * 80} direction="up">
                <div className="neu-out relative flex h-full flex-col items-center rounded-3xl bg-white p-7 text-center">
                  <span
                    className={`font-mono absolute top-5 right-5 rounded-xl px-2.5 py-1 text-[11px] font-bold text-white ${step.badgeColor}`}
                  >
                    {step.num}
                  </span>

                  <div className="mt-2">
                    <Tile />
                  </div>

                  <h3 className="font-display mt-5 text-xl font-bold text-[#111827]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                    {step.description}
                  </p>
                </div>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}
