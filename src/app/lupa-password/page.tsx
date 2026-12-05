"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Mail,
  ArrowLeft,
  Send,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { requestPasswordResetAction } from "@/actions/passwordResetActions";

export default function LupaPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setIsLoading(true);

    const res = await requestPasswordResetAction(email);
    setIsLoading(false);

    if (!res.success) {
      setError(res.error || "Gagal memproses permintaan.");
      return;
    }

    setSuccessMsg(
      res.message ||
        "Tautan pengaturan ulang kata sandi telah dikirim ke email Anda.",
    );
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
      <Image
        src="/backgrond login register.jpg"
        alt="Latar Belakang Panggung Teater LTC Indonesia"
        fill
        priority
        className="object-cover"
      />
      <div
        className="absolute inset-0 bg-[#0b1324]/75"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-white/25 bg-white shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
        <div className="flex items-center justify-between bg-[#111827] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <Image
              src="/ltc-logo.jpeg"
              alt="LTC Indonesia Logo"
              width={36}
              height={36}
              style={{ width: "auto" }}
              className="h-9 rounded-xl bg-white p-0.5 object-contain"
            />
            <div>
              <p className="font-display text-base font-bold">
                LTC <span className="text-orange-500">INDONESIA</span>
              </p>
              <p className="text-[11px] text-zinc-400">Pemulihan Akun</p>
            </div>
          </div>
          <Link
            href="/login"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-white hover:text-[#111827]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Login
          </Link>
        </div>

        <div className="p-7 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-[#111827]">
            Lupa Kata Sandi
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">
            Masukkan email akun Anda. Kami akan mengirimkan tautan pengaturan ulang kata sandi yang berlaku selama 30 menit.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs font-semibold text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {successMsg ? (
            <div className="mt-6 space-y-5">
              <div
                role="status"
                className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs leading-relaxed font-medium text-emerald-900"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-bold">Permintaan Terkirim</p>
                  <p className="mt-1">{successMsg}</p>
                  <p className="mt-1.5 text-emerald-700">
                    Periksa juga folder Spam atau Promosi bila email belum terlihat dalam 1 menit.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Link
                  href="/login"
                  className="neu-btn-primary flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold"
                >
                  Kembali ke Halaman Masuk
                </Link>
                <button
                  type="button"
                  onClick={() => setSuccessMsg(null)}
                  className="neu-btn min-h-[44px] rounded-xl px-4 py-3 text-xs font-bold text-zinc-700 cursor-pointer"
                >
                  Kirim Ulang
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="mb-1.5 block text-xs font-bold tracking-wide text-zinc-700 uppercase"
                >
                  Alamat Email Terdaftar
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="neu-in w-full rounded-xl py-3 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="neu-btn-primary flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold disabled:opacity-60 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                {isLoading ? "Mengirim Tautan..." : "Kirim Tautan Reset"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
