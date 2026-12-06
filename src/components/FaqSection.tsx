"use client";

import { useState } from "react";
import { ChevronDown, PhoneCall, ExternalLink } from "lucide-react";
import { FadeIn, HighlighterWipe } from "@/components/motion/MotionPrimitives";
import { PencilAnnotation } from "@/components/Theater3DIcons";

const FAQ_ITEMS = [
  {
    q: "Apakah saya harus mendaftar atau login untuk memesan tiket?",
    a: "Ya. Anda cukup mendaftar atau masuk menggunakan akun penonton LTC Indonesia. Sistem dirancang praktis agar data pemesan terisi otomatis dan seluruh E-Tiket QR tersimpan aman di Dashboard Anda.",
  },
  {
    q: "Bagaimana alur verifikasi pembayaran setelah checkout?",
    a: "Setelah memilih metode pembayaran (QRIS atau Transfer Bank) dan mengunggah bukti transfer pada halaman pembayaran, tim admin kami akan memverifikasi pesanan Anda dan mengaktifkan E-Tiket QR secara langsung.",
  },
  {
    q: "Berapa lama batas waktu pembayaran pesanan saya?",
    a: "Setiap pesanan memiliki batas waktu pembayaran 24 jam. Pastikan Anda menyelesaikan pembayaran dan mengunggah bukti sebelum timer berakhir agar kuota kursi tidak dibatalkan otomatis.",
  },
  {
    q: "Di mana saya bisa mengakses atau mencetak E-Tiket QR?",
    a: "Setelah pembayaran berstatus Terverifikasi, buka Dashboard Penonton lalu klik tombol 'Buka E-Tiket'. Anda dapat langsung menunjukkan QR Code dari ponsel di pintu gedung atau mencetaknya sebagai PDF.",
  },
  {
    q: "Bagaimana jika bukti pembayaran saya ditolak?",
    a: "Anda dapat membuka kembali detail pesanan tersebut melalui Dashboard Penonton dan mengunggah ulang bukti pembayaran yang jelas serta sesuai nominal tagihan.",
  },
];

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-24 bg-[#f8fafc] py-20 sm:py-24">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left Sticky Column */}
          <FadeIn direction="up" className="lg:sticky lg:top-28 lg:col-span-5">
            <div className="flex justify-start">
              <PencilAnnotation
                text="Jawaban Lengkap Pertanyaan Anda"
                accent="Tanya Jawab"
              />
            </div>
            <h2 className="font-display mt-3 text-3xl font-bold leading-tight tracking-tight text-[#111827] sm:text-4xl">
              Masih Memiliki Pertanyaan Seputar{" "}
              <HighlighterWipe>E-Ticketing LTC?</HighlighterWipe>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-600 sm:text-base">
              Berikut rangkuman jawaban atas pertanyaan yang paling sering
              diajukan oleh penonton sebelum memesan tiket pertunjukan teater.
            </p>

            {/* Support Contact Card */}
            <div className="neu-out mt-7 rounded-2xl bg-white p-6">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white">
                  <PhoneCall className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#111827]">
                    Butuh Bantuan Langsung?
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Tim Layanan Penonton LTC Indonesia
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-zinc-600">
                Jika mengalami kendala saat verifikasi pembayaran atau akses
                E-Tiket, silakan hubungi tim layanan kami secara langsung.
              </p>

              <a
                href="https://wa.me/6281200001999"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 transition-colors hover:text-orange-700"
              >
                Hubungi Layanan Penonton LTC
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </FadeIn>

          {/* Right Accordion Column */}
          <div className="space-y-3.5 lg:col-span-7">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={idx}
                  className="neu-out overflow-hidden rounded-2xl bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
                  >
                    <h3 className="text-sm font-bold text-[#111827] sm:text-base">
                      {item.q}
                    </h3>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-orange-500" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-zinc-100 px-6 py-4 text-sm leading-relaxed text-zinc-600">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
