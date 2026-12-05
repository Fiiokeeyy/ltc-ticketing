"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  Mail,
  Lock,
  User,
  Phone,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import { registerCustomerAction } from "@/actions/authActions";

interface AuthDoubleSliderProps {
  initialMode: "login" | "register";
  initialPortal?: "customer" | "staff";
}

export default function AuthDoubleSlider({
  initialMode,
  initialPortal = "customer",
}: AuthDoubleSliderProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from");
  const safeFrom =
    from && from.startsWith("/") && !from.startsWith("//") ? from : null;

  const [mode, setMode] = useState<"login" | "register">(
    initialPortal === "staff" ? "login" : initialMode,
  );
  const [loginPortal, setLoginPortal] = useState<"customer" | "staff">(
    initialPortal,
  );

  // Login State
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Register State
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");
  const [showRegPwd, setShowRegPwd] = useState(false);
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState("");

  const switchMode = (nextMode: "login" | "register") => {
    if (nextMode === "register" && loginPortal === "staff") {
      setLoginPortal("customer");
    }
    setMode(nextMode);
    setLoginError("");
    setRegError("");
    const targetUrl = safeFrom
      ? `/${nextMode}?from=${encodeURIComponent(safeFrom)}`
      : `/${nextMode}`;
    window.history.replaceState(null, "", targetUrl);
  };

  const switchPortal = (nextPortal: "customer" | "staff") => {
    setLoginPortal(nextPortal);
    setMode("login");
    setLoginError("");
    const params = new URLSearchParams();
    if (nextPortal === "staff") params.set("portal", "staff");
    if (safeFrom) params.set("from", safeFrom);
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `/login?${qs}` : "/login");
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: loginEmail.trim(),
          password: loginPassword,
          portal: loginPortal,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setLoginError(data.message || "Email atau kata sandi salah.");
        setLoginLoading(false);
        return;
      }

      if (data.role === "admin") {
        const adminTarget =
          safeFrom && safeFrom.startsWith("/admin") ? safeFrom : "/admin";
        router.push(adminTarget);
      } else if (data.role === "gate") {
        router.push("/admin/scanner");
      } else {
        router.push(safeFrom || "/dashboard");
      }
      router.refresh();
    } catch {
      setLoginError("Terjadi kesalahan jaringan. Silakan coba lagi.");
      setLoginLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");
    setRegLoading(true);

    const res = await registerCustomerAction({
      name: regName,
      email: regEmail,
      phone: regPhone,
      password: regPassword,
      confirmPassword: regConfirm,
    });

    if (!res.success) {
      setRegError(res.error || "Pendaftaran gagal.");
      setRegLoading(false);
      return;
    }

    router.push(safeFrom || "/dashboard");
    router.refresh();
  };

  const loginFormNode = (
    <div className="flex h-full flex-col justify-between bg-white p-7 sm:p-10 lg:p-12">
      <div>
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#111827]">
              {loginPortal === "staff" ? "Portal Staff LTC" : "Masuk Akun"}
            </h1>
            <p className="mt-1.5 text-sm text-zinc-600">
              {loginPortal === "staff"
                ? "Masuk sebagai Admin atau Petugas Gate teater."
                : "Masuk untuk memesan tiket dan mengakses E-Tiket QR Anda."}
            </p>
          </div>
          <Link
            href="/"
            className="neu-sm hidden shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-zinc-700 hover:text-orange-600 md:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Beranda
          </Link>
        </div>

        {/* Segmented Portal Switcher: Penonton vs Staff */}
        <div
          className="neu-in mb-5 grid grid-cols-2 gap-1.5 rounded-2xl p-1.5"
          role="tablist"
          aria-label="Pilih tipe akses login"
        >
          <button
            type="button"
            role="tab"
            aria-selected={loginPortal === "customer"}
            onClick={() => switchPortal("customer")}
            className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
              loginPortal === "customer"
                ? "bg-[#111827] text-white"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            <User className="h-3.5 w-3.5" />
            Penonton
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={loginPortal === "staff"}
            onClick={() => switchPortal("staff")}
            className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
              loginPortal === "staff"
                ? "bg-orange-500 text-white"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Staff (Admin / Gate)
          </button>
        </div>

        {from && loginPortal === "customer" && (
          <div className="neu-in mb-5 flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-xs text-zinc-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
            <span>Silakan masuk terlebih dahulu untuk melanjutkan pemesanan.</span>
          </div>
        )}

        {loginError && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{loginError}</span>
          </div>
        )}

        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="ds-login-email"
              className="mb-1.5 block text-xs font-bold tracking-wide text-zinc-700 uppercase"
            >
              Email atau Username
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                id="ds-login-email"
                type="text"
                required
                autoComplete="username"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder={
                  loginPortal === "staff"
                    ? "admin@ltc.id atau username staff"
                    : "nama@email.com"
                }
                className="neu-in w-full rounded-xl py-3 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="ds-login-password"
                className="block text-xs font-bold tracking-wide text-zinc-700 uppercase"
              >
                Kata Sandi
              </label>
              <Link
                href="/lupa-password"
                className="text-xs font-semibold text-orange-600 hover:text-orange-700 hover:underline"
              >
                Lupa kata sandi?
              </Link>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                id="ds-login-password"
                type={showLoginPwd ? "text" : "password"}
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="neu-in w-full rounded-xl py-3 pl-10 pr-11 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <button
                type="button"
                onClick={() => setShowLoginPwd(!showLoginPwd)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-zinc-500 hover:text-zinc-900"
                aria-label="Toggle password"
              >
                {showLoginPwd ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loginLoading}
            className="neu-btn-primary mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold disabled:opacity-60 cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            {loginLoading ? "Memproses..." : "Masuk Sekarang"}
          </button>
        </form>
      </div>
    </div>
  );

  const registerFormNode = (
    <div className="flex h-full flex-col justify-between bg-white p-7 sm:p-10 lg:p-12">
      <div>
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#111827]">
              Daftar Penonton
            </h1>
            <p className="mt-1.5 text-sm text-zinc-600">
              Buat akun untuk mulai memesan tiket pertunjukan teater LTC.
            </p>
          </div>
          <Link
            href="/"
            className="neu-sm hidden shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-zinc-700 hover:text-orange-600 md:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Beranda
          </Link>
        </div>

        {regError && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{regError}</span>
          </div>
        )}

        <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
          <div>
            <label
              htmlFor="ds-reg-name"
              className="mb-1 block text-xs font-bold tracking-wide text-zinc-700 uppercase"
            >
              Nama Lengkap
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                id="ds-reg-name"
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Contoh: Budi Santoso"
                className="neu-in w-full rounded-xl py-2.5 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ds-reg-email"
                className="mb-1 block text-xs font-bold tracking-wide text-zinc-700 uppercase"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="ds-reg-email"
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="neu-in w-full rounded-xl py-2.5 pl-10 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="ds-reg-phone"
                className="mb-1 block text-xs font-bold tracking-wide text-zinc-700 uppercase"
              >
                WhatsApp
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="ds-reg-phone"
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="081234567890"
                  className="neu-in w-full rounded-xl py-2.5 pl-10 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ds-reg-password"
                className="mb-1 block text-xs font-bold tracking-wide text-zinc-700 uppercase"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="ds-reg-password"
                  type={showRegPwd ? "text" : "password"}
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Min. 6 karakter"
                  className="neu-in w-full rounded-xl py-2.5 pl-10 pr-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button
                  type="button"
                  onClick={() => setShowRegPwd(!showRegPwd)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-900"
                  aria-label="Toggle password"
                >
                  {showRegPwd ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="ds-reg-confirm"
                className="mb-1 block text-xs font-bold tracking-wide text-zinc-700 uppercase"
              >
                Ulangi Sandi
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="ds-reg-confirm"
                  type={showRegPwd ? "text" : "password"}
                  required
                  minLength={6}
                  value={regConfirm}
                  onChange={(e) => setRegConfirm(e.target.value)}
                  placeholder="Ketik ulang"
                  className="neu-in w-full rounded-xl py-2.5 pl-10 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={regLoading}
            className="neu-btn-primary mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold disabled:opacity-60 cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            {regLoading ? "Mendaftarkan..." : "Daftar Sekarang"}
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      {/* Full-Screen Theater Background Image + Solid Matte Scrim */}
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

      <div className="relative z-10 w-full max-w-5xl">
        {/* DESKTOP DOUBLE SLIDER (md+) */}
        <div className="relative hidden min-h-[580px] overflow-hidden rounded-3xl border border-white/25 bg-white shadow-[0_24px_60px_rgba(0,0,0,0.45)] md:grid md:grid-cols-2">
          {/* Left 50% Slot: Register Form */}
          <div
            className={`transition-opacity duration-300 ${
              mode === "register"
                ? "pointer-events-auto opacity-100"
                : "pointer-events-none opacity-0"
            }`}
          >
            {registerFormNode}
          </div>

          {/* Right 50% Slot: Login Form */}
          <div
            className={`transition-opacity duration-300 ${
              mode === "login"
                ? "pointer-events-auto opacity-100"
                : "pointer-events-none opacity-0"
            }`}
          >
            {loginFormNode}
          </div>

          {/* Sliding Brand Overlay Panel (Solid #111827) */}
          <motion.div
            initial={false}
            animate={{ x: mode === "login" ? "0%" : "100%" }}
            transition={{ type: "spring", stiffness: 230, damping: 28 }}
            className="absolute top-0 bottom-0 left-0 z-20 flex w-1/2 flex-col items-center justify-center bg-[#111827] p-10 text-center text-white"
          >
            {/* Stage Rings */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-15">
              <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
                <circle cx="200" cy="200" r="140" fill="none" stroke="#f97316" strokeWidth="1.5" strokeDasharray="6 8" />
                <circle cx="200" cy="200" r="190" fill="none" stroke="#ffffff" strokeWidth="1" strokeDasharray="4 8" />
              </svg>
            </div>

            <div className="relative z-10 flex flex-col items-center">
              <div className="mb-5 rounded-2xl bg-white p-3 shadow-lg">
                <Image
                  src="/ltc-logo.jpeg"
                  alt="LTC Indonesia Logo"
                  width={58}
                  height={64}
                  style={{ width: "auto" }}
                  className="h-16 rounded-xl object-contain"
                />
              </div>

              <h2 className="font-display text-3xl font-extrabold tracking-tight">
                LTC <span className="text-orange-500">INDONESIA</span>
              </h2>
              <p className="mt-1 text-xs font-semibold tracking-widest text-zinc-400 uppercase">
                Official E-Ticketing Teater
              </p>

              <AnimatePresence mode="wait">
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="mt-8 max-w-xs space-y-5"
                >
                  {mode === "login" ? (
                    loginPortal === "staff" ? (
                      <>
                        <p className="text-sm leading-relaxed text-zinc-300">
                          Akses internal khusus Administrator dan Petugas Gate teater LTC Indonesia. Akun penonton tidak dapat masuk di mode ini.
                        </p>
                        <button
                          type="button"
                          onClick={() => switchPortal("customer")}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white bg-transparent px-7 py-3 text-xs font-bold text-white transition-colors hover:bg-white hover:text-[#111827] cursor-pointer"
                        >
                          <User className="h-4 w-4" />
                          Kembali ke Portal Penonton
                        </button>
                      </>
                    ) : (
                      <>
                        <p className="text-sm leading-relaxed text-zinc-300">
                          Belum memiliki akun penonton? Daftar sekarang untuk
                          memesan tiket dan menyimpan E-Tiket QR Anda.
                        </p>
                        <button
                          type="button"
                          onClick={() => switchMode("register")}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-orange-500 bg-orange-500 px-7 py-3 text-xs font-bold text-white transition-colors hover:bg-orange-600 cursor-pointer"
                        >
                          <UserPlus className="h-4 w-4" />
                          Daftar Akun Baru
                        </button>
                      </>
                    )
                  ) : (
                    <>
                      <p className="text-sm leading-relaxed text-zinc-300">
                        Sudah punya akun penonton LTC Indonesia? Masuk sekarang
                        untuk membuka Dashboard dan tiket Anda.
                      </p>
                      <button
                        type="button"
                        onClick={() => switchMode("login")}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white bg-transparent px-7 py-3 text-xs font-bold text-white transition-colors hover:bg-white hover:text-[#111827] cursor-pointer"
                      >
                        <LogIn className="h-4 w-4" />
                        Masuk ke Akun
                      </button>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* MOBILE VIEW (< md) */}
        <div className="overflow-hidden rounded-3xl border border-white/25 bg-white shadow-2xl md:hidden">
          <div className="flex items-center justify-between bg-[#111827] px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <Image
                src="/ltc-logo.jpeg"
                alt="LTC Logo"
                width={33}
                height={36}
                style={{ width: "auto" }}
                className="h-9 rounded-xl bg-white p-0.5 object-contain"
              />
              <div>
                <p className="font-display text-lg font-bold">
                  LTC <span className="text-orange-500">INDONESIA</span>
                </p>
                <p className="text-[11px] text-zinc-400">E-Ticketing Teater</p>
              </div>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-white hover:text-[#111827]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Beranda
            </Link>
          </div>

          {loginPortal !== "staff" && (
            <div className="flex gap-2 bg-white px-6 pt-5">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`flex-1 rounded-xl py-2.5 text-xs font-bold transition-colors ${
                  mode === "login"
                    ? "bg-[#111827] text-white"
                    : "neu-sm text-zinc-600"
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => switchMode("register")}
                className={`flex-1 rounded-xl py-2.5 text-xs font-bold transition-colors ${
                  mode === "register"
                    ? "bg-orange-500 text-white"
                    : "neu-sm text-zinc-600"
                }`}
              >
                Daftar
              </button>
            </div>
          )}

          {mode === "login" ? loginFormNode : registerFormNode}
        </div>
      </div>
    </div>
  );
}
