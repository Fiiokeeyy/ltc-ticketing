"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Star, Quote } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export interface TestimonialItem {
  id: string;
  name: string;
  role?: string;
  rating: number;
  message: string;
}

const CURATED_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "curated-1",
    name: "Nadia Kusuma",
    role: "Penonton Pementasan Drama Klasik",
    rating: 5,
    message:
      "Proses pemesanan tiket sangat tertata. Dari memilih kategori kursi hingga menerima E-Tiket QR di Dashboard, semuanya jelas tanpa perlu antre di loket gedung.",
  },
  {
    id: "curated-2",
    name: "Raka Pratama",
    role: "Apresiator Seni Pertunjukan",
    rating: 5,
    message:
      "Penunjuk waktu 24 jam pada halaman pembayaran membantu memastikan pesanan tidak terlewat. Scan QR di pintu teater juga berjalan cepat hanya beberapa detik.",
  },
  {
    id: "curated-3",
    name: "Siti Rahma",
    role: "Mahasiswa Seni & Teater",
    rating: 5,
    message:
      "Tata panggung LTC Indonesia selalu memikat, dan kini sistem tiketnya sama rapi. E-Tiket bisa langsung dicetak PDF atau ditunjukkan dari ponsel.",
  },
];

interface Props {
  testimonials?: TestimonialItem[];
}

export default function TestimonialSlider({ testimonials }: Props) {
  const items =
    testimonials && testimonials.length > 0
      ? testimonials
      : CURATED_TESTIMONIALS;
  const [activeIndex, setActiveIndex] = useState(0);

  const current = items[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? items.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === items.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
      {/* Left: Editorial Context Panel */}
      <div className="neu-out flex flex-col justify-between rounded-3xl bg-white p-7 sm:p-8 lg:col-span-4">
        <div>
          <span className="neu-in inline-block rounded-xl px-3 py-1.5 text-[11px] font-bold text-orange-600 uppercase">
            Apresiasi Panggung
          </span>
          <h3 className="font-display mt-5 text-2xl font-bold leading-snug text-[#111827] sm:text-3xl">
            Suara dari Ruang Penonton Teater
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600">
            Catatan pengalaman penonton mengenai kemudahan pemesanan tiket resmi,
            kejelasan jadwal, dan alur masuk gedung pertunjukan LTC Indonesia.
          </p>
        </div>

        <div className="mt-7 flex items-center justify-between border-t border-zinc-100 pt-5">
          <div className="flex items-center gap-2">
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Pilih ulasan ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex
                    ? "w-7 bg-orange-500"
                    : "w-2.5 bg-zinc-300 hover:bg-zinc-400"
                }`}
              />
            ))}
          </div>
          <span className="font-sans text-xs font-bold tabular-nums text-zinc-500">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(items.length).padStart(2, "0")}
          </span>
        </div>
      </div>

      {/* Right: Spotlight Quote Carousel */}
      <div className="neu-out flex flex-col justify-between rounded-3xl bg-white p-7 sm:p-10 lg:col-span-8">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
          <div className="flex items-center gap-1.5" aria-label={`Rating ${current.rating} dari 5`}>
            {Array.from({ length: 5 }, (_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i < current.rating
                    ? "fill-orange-500 text-orange-500"
                    : "fill-zinc-200 text-zinc-200"
                }`}
              />
            ))}
          </div>
          <Quote className="h-5 w-5 text-orange-300" aria-hidden="true" />
        </div>

        <div className="min-h-[140px] py-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.24 }}
            >
              <blockquote className="font-display text-xl leading-relaxed font-medium italic text-[#111827] sm:text-2xl">
                &ldquo;{current.message}&rdquo;
              </blockquote>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 pt-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#111827] text-sm font-bold text-white">
              {current.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-bold text-[#111827]">{current.name}</p>
              <p className="text-xs text-zinc-500">
                {current.role || "Penonton Pertunjukan LTC"}
              </p>
            </div>
          </div>

          {items.length > 1 && (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Ulasan sebelumnya"
                className="neu-sm flex h-11 w-11 items-center justify-center rounded-xl text-zinc-700 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Ulasan berikutnya"
                className="neu-btn-primary flex h-11 w-11 items-center justify-center rounded-xl cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
