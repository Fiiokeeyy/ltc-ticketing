"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FadeIn, HighlighterWipe } from "@/components/motion/MotionPrimitives";
import { PencilAnnotation } from "@/components/Theater3DIcons";

const TEAM_MEMBERS = [
  {
    name: "Aufa Wafi",
    shortTab: "Architecture",
    role: "Lead Architecture & Backend Flow",
    headline: "Merancang pondasi sistem, keamanan RBAC, dan alur transaksi.",
    photo: "/Foto_Formal_Aufa.png",
    photoScale: "scale-100",
    bio: "Mengarsiteki skema database Drizzle ORM, sistem autentikasi cookie HttpOnly, proteksi rute proxy Next.js 16, serta integrasi checkout ke dashboard.",
    tags: ["Next.js & Drizzle", "Auth & RBAC", "Transaction Flow"],
  },
  {
    name: "Ivandhika Satria",
    shortTab: "UI/UX & 3D",
    role: "UI/UX, Motion & 3D Engineering",
    headline: "Menghidupkan antarmuka Neomorphism, elemen 3D, dan animasi ringan.",
    photo: "/Foto_Ivan.png",
    photoScale: "scale-[0.86] origin-bottom",
    bio: "Membangun sistem desain Neomorphism putih bersih, komponen 3D isometrik, Lenis smooth scroll, parallax layer, dan optimalisasi perangkat entry-level.",
    tags: ["Neomorphism UI", "3D & Parallax", "Performance"],
  },
  {
    name: "Wahyu Hidayat",
    shortTab: "Dashboard & QA",
    role: "Dashboard, Pages & QA Verification",
    headline: "Menjamin pengalaman Dashboard Penonton dan keandalan rilis produksi.",
    photo: "/Foto_Wahyu.png",
    photoScale: "scale-100",
    bio: "Mengembangkan halaman Double Slider Login/Register, Dashboard Penonton, halaman informasi, serta pengujian alur end-to-end dan validasi build.",
    tags: ["User Dashboard", "Auth Pages", "QA & Build"],
  },
];

export default function TeamSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = TEAM_MEMBERS[activeIdx];

  const handlePrev = () => {
    setActiveIdx((prev) => (prev === 0 ? TEAM_MEMBERS.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIdx((prev) => (prev === TEAM_MEMBERS.length - 1 ? 0 : prev + 1));
  };

  return (
    <section
      id="tim-pengembang"
      className="scroll-mt-24 bg-[#f8fafc] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <FadeIn direction="up" className="text-center">
          <PencilAnnotation text="Di Balik Layar Platform" accent="Tim LTC" />
          <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl">
            Tim <HighlighterWipe>Pengembang</HighlighterWipe> Aplikasi
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-zinc-600">
            Tiga pengembang yang merancang, membangun, dan menguji sistem
            E-Ticketing LTC Indonesia.
          </p>
        </FadeIn>

        {/* DESKTOP INTERACTIVE CAROUSEL (md+) */}
        <div className="mt-12 hidden md:block">
          <div className="neu-out overflow-hidden rounded-3xl bg-white p-8 lg:p-10">
            {/* Top Role Tabs + Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-100 pb-6">
              <div className="neu-in inline-flex rounded-2xl p-1.5">
                {TEAM_MEMBERS.map((m, idx) => (
                  <button
                    key={m.name}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                      idx === activeIdx
                        ? "bg-[#111827] text-white shadow-sm"
                        : "text-zinc-600 hover:text-zinc-900"
                    }`}
                  >
                    {m.shortTab}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Anggota sebelumnya"
                  className="neu-sm flex h-10 w-10 items-center justify-center rounded-xl text-zinc-700 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Anggota berikutnya"
                  className="neu-btn-primary flex h-10 w-10 items-center justify-center rounded-xl cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Carousel Stage */}
            <AnimatePresence mode="wait">
              <motion.div
                key={current.name}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="grid items-center gap-10 pt-8 lg:grid-cols-12"
              >
                <div className="space-y-5 lg:col-span-7">
                  <span className="neu-in inline-block rounded-xl px-3.5 py-1.5 text-xs font-bold text-orange-600">
                    {current.role}
                  </span>

                  <h3 className="font-display text-3xl font-bold leading-snug text-[#111827]">
                    {current.headline}
                  </h3>

                  <p className="text-sm leading-relaxed text-zinc-600 sm:text-base">
                    {current.bio}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {current.tags.map((tag) => (
                      <span
                        key={tag}
                        className="neu-sm rounded-xl px-3.5 py-1.5 text-xs font-bold text-zinc-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2">
                    <p className="font-display text-2xl font-bold text-[#111827]">
                      {current.name}
                    </p>
                  </div>
                </div>

                {/* Normalized Consistent Portrait Stage */}
                <div className="flex justify-center lg:col-span-5">
                  <div className="neu-in relative flex h-72 w-64 items-end justify-center overflow-hidden rounded-3xl bg-[#f8fafc] pt-4">
                    <div className="relative h-full w-full">
                      <Image
                        src={current.photo}
                        alt={current.name}
                        fill
                        className={`object-contain object-bottom ${current.photoScale}`}
                        sizes="280px"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* MOBILE HORIZONTAL SWIPE CAROUSEL (< md) */}
        <div className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 hide-scrollbar md:hidden">
          {TEAM_MEMBERS.map((member) => (
            <div
              key={member.name}
              className="neu-out w-[82vw] max-w-[310px] shrink-0 snap-center overflow-hidden rounded-3xl bg-white p-5"
            >
              <div className="neu-in relative mx-auto flex h-52 w-full items-end justify-center overflow-hidden rounded-2xl bg-[#f8fafc]">
                <Image
                  src={member.photo}
                  alt={member.name}
                  fill
                  className={`object-contain object-bottom ${member.photoScale}`}
                  sizes="280px"
                />
              </div>

              <div className="mt-4">
                <span className="inline-block rounded-lg bg-[#111827] px-2.5 py-1 text-[10px] font-bold text-white">
                  {member.role}
                </span>
                <h3 className="font-display mt-2.5 text-xl font-bold text-[#111827]">
                  {member.name}
                </h3>
                <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-zinc-600">
                  {member.bio}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
