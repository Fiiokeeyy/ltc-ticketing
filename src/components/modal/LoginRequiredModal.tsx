"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { createPortal } from "react-dom";
import { X, LogIn, UserPlus, Ticket } from "lucide-react";

interface LoginRequiredModalProps {
  isOpen: boolean;
  onClose: () => void;
  redirectTarget?: string;
}

export default function LoginRequiredModal({
  isOpen,
  onClose,
  redirectTarget = "/tiket",
}: LoginRequiredModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === "undefined") return null;

  const encodedFrom = encodeURIComponent(redirectTarget);

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-required-title"
    >
      {/* Solid Translucent Scrim */}
      <div
        className="absolute inset-0 bg-[#0b1324]/70"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Neomorphic Modal Card */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-white/80 bg-white p-7 shadow-2xl sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup modal"
          className="neu-sm absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-xl text-zinc-600 hover:text-zinc-900 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="neu-out mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white p-2">
            <Image
              src="/ltc-logo.jpeg"
              alt="LTC Indonesia"
              width={44}
              height={48}
              style={{ width: "auto" }}
              className="h-12 rounded-xl object-contain"
            />
          </div>

          <h2
            id="login-required-title"
            className="font-display text-2xl font-bold text-[#111827]"
          >
            Masuk Terlebih Dahulu
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
            Untuk memesan tiket pertunjukan, silakan masuk atau daftar akun
            penonton LTC Indonesia terlebih dahulu agar transaksi dan E-Tiket QR
            tersimpan di Dashboard Anda.
          </p>

          <div className="mt-7 flex w-full flex-col gap-3">
            <Link
              href={`/login?from=${encodedFrom}`}
              onClick={onClose}
              className="neu-btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold"
            >
              <LogIn className="h-4 w-4" />
              Masuk ke Akun
            </Link>

            <Link
              href={`/register?from=${encodedFrom}`}
              onClick={onClose}
              className="neu-btn flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold"
            >
              <UserPlus className="h-4 w-4" />
              Daftar Akun Baru
            </Link>
          </div>

          <Link
            href="/tiket"
            onClick={onClose}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 transition-colors hover:text-orange-600"
          >
            <Ticket className="h-3.5 w-3.5" />
            Lihat jadwal pertunjukan saja
          </Link>
        </div>
      </div>
    </div>,
    document.body,
  );
}
