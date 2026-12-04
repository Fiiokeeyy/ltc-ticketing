"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Star, MessageSquare } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { CountingNumber } from "@/components/motion/MotionPrimitives";

interface TestimonialItem {
  id: string;
  name: string;
  rating: number;
  message: string;
}

interface Props {
  testimonials: TestimonialItem[];
}

export default function TestimonialSlider({ testimonials }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (testimonials.length === 0) return null;

  const avgRating =
    testimonials.reduce((acc, item) => acc + item.rating, 0) /
    testimonials.length;
  const current = testimonials[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? testimonials.length - 1 : prev - 1,
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev === testimonials.length - 1 ? 0 : prev + 1,
    );
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
      {/* Left: Aggregate Score Summary */}
      <div className="neu-out flex flex-col justify-between rounded-3xl bg-white p-7 sm:p-8 lg:col-span-4">
        <div>
          <span className="neu-in inline-block rounded-xl px-3 py-1.5 text-[11px] font-bold text-orange-600 uppercase">
            Indeks Kepuasan
          </span>
          <div className="mt-5 flex items-baseline gap-2">
            <span className="text-5xl font-extrabold text-[#111827]">
              <CountingNumber value={avgRating} decimals={1} />
            </span>
            <span className="font-mono text-base font-bold text-zinc-400">
              / 5.0
            </span>
          </div>

          <div className="mt-3 flex items-center gap-1">
            {Array.from({ length: 5 }, (_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i < Math.round(avgRating)
                    ? "fill-orange-500 text-orange-500"
                    : "fill-zinc-200 text-zinc-200"
                }`}
              />
            ))}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-zinc-600">
            Berdasarkan{" "}
            <strong className="font-mono text-[#111827]">
              {testimonials.length}
            </strong>{" "}
            ulasan penonton terverifikasi setelah menyaksikan pertunjukan LTC
            Indonesia.
          </p>
        </div>

        <div className="mt-7 border-t border-zinc-100 pt-6">
          <Link
            href="/tulis-ulasan"
            className="neu-btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Tulis Ulasan Anda
          </Link>
        </div>
      </div>

      {/* Right: Spotlight Quote Carousel */}
      <div className="neu-out flex flex-col justify-between rounded-3xl bg-white p-7 sm:p-10 lg:col-span-8">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
          <div className="flex items-center gap-1.5">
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

          <span className="font-mono text-xs font-bold text-zinc-400">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(testimonials.length).padStart(2, "0")}
          </span>
        </div>

        <div className="min-h-[150px] py-7">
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
              <p className="text-xs text-zinc-500">Penonton Pertunjukan LTC</p>
            </div>
          </div>

          {testimonials.length > 1 && (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Ulasan sebelumnya"
                className="neu-sm flex h-10 w-10 items-center justify-center rounded-xl text-zinc-700 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Ulasan berikutnya"
                className="neu-btn-primary flex h-10 w-10 items-center justify-center rounded-xl cursor-pointer"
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
