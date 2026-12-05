"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  KeyRound,
} from "lucide-react";
import { resetPasswordAction } from "@/actions/passwordResetActions";

interface ResetPasswordClientProps {
  token: string;
  isValidToken: boolean;
  initialError?: string;
}

export default function ResetPasswordClient({
  token,
  isValidToken,
  initialError,
}: ResetPasswordClientProps) {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const res = await resetPasswordAction({
      token,
      newPassword,
      confirmPassword,
    });

    setIsLoading(false);

    if (!res.success) {
      setError(res.error || "Gagal memperbarui kata sandi.");
      return;
    }

    setSuccessMsg(
      res.message || "Kata sandi berhasil diperbarui. Silakan masuk kembali.",
    );
    setTimeout(() => {
      router.push("/login");
    }, 1800);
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
              <p className="text-[11px] text-zinc-400">Atur Ulang Sandi</p>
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
            Buat Kata Sandi Baru
          </h1>

          {!isValidToken ? (
            <div className="mt-5 space-y-5">
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs leading-relaxed font-semibold text-red-700"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                <span>
                  {error ||
                    "Tautan atur ulang kata sandi tidak valid atau telah kedaluwarsa."}
                </span>
              </div>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Link
                  href="/lupa-password"
                  className="neu-btn-primary flex min-h-[44px] flex-1 items-center justify-center rounded-xl px-4 py-3 text-xs font-bold"
                >
                  Minta Tautan Baru
                </Link>
                <Link
                  href="/login"
                  className="neu-btn flex min-h-[44px] items-center justify-center rounded-xl px-4 py-3 text-xs font-bold text-zinc-700"
                >
                  Kembali ke Login
                </Link>
              </div>
            </div>
          ) : successMsg ? (
            <div className="mt-5 space-y-5">
              <div
                role="status"
                className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs leading-relaxed font-semibold text-emerald-900"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p>{successMsg}</p>
                  <p className="mt-1 font-normal text-emerald-700">
                    Mengalihkan ke halaman masuk...
                  </p>
                </div>
              </div>
              <Link
                href="/login"
                className="neu-btn-primary flex min-h-[44px] w-full items-center justify-center rounded-xl px-4 py-3 text-xs font-bold"
              >
                Masuk Sekarang
              </Link>
            </div>
          ) : (
            <>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                Masukkan kata sandi baru minimal 6 karakter untuk akun Anda.
              </p>

              {error && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="reset-new-password"
                    className="mb-1.5 block text-xs font-bold tracking-wide text-zinc-700 uppercase"
                  >
                    Kata Sandi Baru
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <input
                      id="reset-new-password"
                      type={showPwd ? "text" : "password"}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min. 6 karakter"
                      className="neu-in w-full rounded-xl py-3 pl-10 pr-11 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-zinc-500 hover:text-zinc-900"
                      aria-label="Toggle visibility kata sandi"
                    >
                      {showPwd ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reset-confirm-password"
                    className="mb-1.5 block text-xs font-bold tracking-wide text-zinc-700 uppercase"
                  >
                    Konfirmasi Kata Sandi Baru
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <input
                      id="reset-confirm-password"
                      type={showPwd ? "text" : "password"}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ketik ulang kata sandi"
                      className="neu-in w-full rounded-xl py-3 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="neu-btn-primary mt-2 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold disabled:opacity-60 cursor-pointer"
                >
                  <KeyRound className="h-4 w-4" />
                  {isLoading ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
