"use client";

import Link from "next/link";
import { Ticket, ShieldCheck, ArrowLeft } from "lucide-react";
import Interactive3DCard from "@/components/motion/Interactive3DCard";
import { FadeIn } from "@/components/motion/MotionPrimitives";

interface AuthFormShellProps {
  title: string;
  subtitle: string;
  badge: string;
  children: React.ReactNode;
}

export default function AuthFormShell({
  title,
  subtitle,
  badge,
  children,
}: AuthFormShellProps) {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#eef0f4] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <FadeIn direction="down">
          <Link
            href="/"
            className="neu-sm mb-8 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:text-orange-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Beranda
          </Link>
        </FadeIn>

        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left Theatrical 3D Showcase */}
          <FadeIn direction="left" className="hidden lg:col-span-5 lg:block">
            <Interactive3DCard maxTilt={8}>
              <div className="neu-elevated rounded-3xl p-8">
                <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-[#fff1e6] px-3.5 py-1.5 text-xs font-semibold text-orange-600">
                  <Ticket className="h-3.5 w-3.5" />
                  {badge}
                </div>

                <h2 className="font-display text-3xl font-bold leading-tight text-zinc-900">
                  Panggung Teater
                  <span className="block text-orange-500">LTC Indonesia</span>
                </h2>

                <p className="mt-4 text-sm leading-relaxed text-zinc-600">
                  Satu akun untuk memesan tiket pertunjukan, memantau verifikasi
                  pembayaran secara langsung, dan mengakses E-Tiket QR Anda
                  kapan saja.
                </p>

                <div className="mt-8 space-y-3">
                  <div className="neu-in flex items-center gap-3 rounded-2xl p-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white">
                      <Ticket className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-zinc-900">
                        Auto-Fill Checkout
                      </p>
                      <p className="text-[11px] text-zinc-600">
                        Pesan lebih cepat tanpa ketik ulang data
                      </p>
                    </div>
                  </div>

                  <div className="neu-in flex items-center gap-3 rounded-2xl p-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-zinc-900">
                        E-Tiket Tersimpan Aman
                      </p>
                      <p className="text-[11px] text-zinc-600">
                        Semua riwayat &amp; QR code ada di Dashboard
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Interactive3DCard>
          </FadeIn>

          {/* Right Form Container */}
          <FadeIn direction="up" delay={80} className="lg:col-span-7">
            <div className="neu-out rounded-3xl p-6 sm:p-10">
              <div className="mb-8">
                <span className="inline-block rounded-full bg-zinc-900 px-3 py-1 text-[11px] font-semibold tracking-wider text-white uppercase">
                  {badge}
                </span>
                <h1 className="font-display mt-3 text-3xl font-bold text-zinc-900 sm:text-4xl">
                  {title}
                </h1>
                <p className="mt-2 text-sm text-zinc-600">{subtitle}</p>
              </div>

              {children}
            </div>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
