import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin, Phone, Globe, MessageCircle } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#0b1324] text-zinc-300">
      <div className="mx-auto max-w-7xl px-6 pt-14 pb-10 sm:px-8 lg:px-12">
        {/* Top Theater Pencil Tagline Row (No Duplicate LTC Brand Text) */}
        <div className="flex flex-col items-start justify-between gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-orange-500" aria-hidden="true">
              <path
                d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display text-2xl font-bold italic tracking-tight text-orange-500 sm:text-3xl">
              Dari Naskah ke Panggung
            </span>
            <svg viewBox="0 0 28 18" className="hidden h-4 w-6 text-orange-400 sm:block" aria-hidden="true">
              <path
                d="M2 4c8 0 14 3 19 10m0 0-5-1m5 1-1-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <p className="text-xs text-zinc-400">
            Hak Cipta &copy; {new Date().getFullYear()} LTC Indonesia. Hak Cipta
            Dilindungi Undang-Undang.
          </p>
        </div>

        {/* 4-Column Sitemap */}
        <div className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/ltc-logo.jpeg"
                alt="LTC Logo"
                width={36}
                height={40}
                style={{ width: "auto" }}
                className="h-10 rounded-xl object-contain"
              />
              <div>
                <p className="font-display text-lg font-extrabold text-white">
                  LTC <span className="text-orange-500">INDONESIA</span>
                </p>
                <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                  E-Ticketing Teater Resmi
                </p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-zinc-400">
              Platform pemesanan tiket pertunjukan teater yang aman, transparan,
              dan menghadirkan akses E-Tiket QR langsung dari Dashboard
              Penonton.
            </p>
          </div>

          {/* Jelajahi (Landing Sections) */}
          <div>
            <h3 className="text-xs font-bold tracking-wider text-white uppercase">
              Jelajahi
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/#beranda" className="hover:text-orange-400">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/#alur-pesan" className="hover:text-orange-400">
                  Alur Pemesanan
                </Link>
              </li>
              <li>
                <Link href="/#keunggulan" className="hover:text-orange-400">
                  Keunggulan Platform
                </Link>
              </li>
              <li>
                <Link href="/#pertunjukan" className="hover:text-orange-400">
                  Jadwal Pertunjukan
                </Link>
              </li>
              <li>
                <Link href="/#tim-pengembang" className="hover:text-orange-400">
                  Tim Pengembang
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-orange-400">
                  Tanya Jawab (FAQ)
                </Link>
              </li>
            </ul>
          </div>

          {/* Dukungan & Halaman Statis */}
          <div>
            <h3 className="text-xs font-bold tracking-wider text-white uppercase">
              Informasi &amp; Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/tentang-kami" className="hover:text-orange-400">
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link
                  href="/cara-pesan-tiket"
                  className="hover:text-orange-400"
                >
                  Cara Pesan Tiket
                </Link>
              </li>
              <li>
                <Link
                  href="/syarat-ketentuan"
                  className="hover:text-orange-400"
                >
                  Syarat &amp; Ketentuan
                </Link>
              </li>
              <li>
                <Link
                  href="/kebijakan-privasi"
                  className="hover:text-orange-400"
                >
                  Kebijakan Privasi
                </Link>
              </li>
              <li>
                <Link href="/tulis-ulasan" className="hover:text-orange-400">
                  Tulis Ulasan
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-orange-400">
                  Masuk / Daftar Akun
                </Link>
              </li>
            </ul>
          </div>

          {/* Hubungi Kami (Direct Icons & Info in Footer) */}
          <div>
            <h3 className="text-xs font-bold tracking-wider text-white uppercase">
              Hubungi Kami
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-zinc-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                <span>
                  Gedung Kesenian LTC Indonesia, Ciputat, Tangerang Selatan
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-orange-500" />
                <span>+62 812-0000-1999</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-orange-500" />
                <span>support@ltcindonesia.id</span>
              </li>
            </ul>

            {/* Direct Contact Icons */}
            <div className="mt-5 flex items-center gap-2.5">
              <a
                href="mailto:support@ltcindonesia.id"
                aria-label="Email LTC Indonesia"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-zinc-200 transition-colors hover:border-orange-500 hover:bg-orange-500 hover:text-white"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href="https://wa.me/6281200001999"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp LTC Indonesia"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-zinc-200 transition-colors hover:border-orange-500 hover:bg-orange-500 hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <Link
                href="/tiket"
                aria-label="Jadwal Pertunjukan LTC Indonesia"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-zinc-200 transition-colors hover:border-orange-500 hover:bg-orange-500 hover:text-white"
              >
                <Globe className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} LTC Indonesia. All rights
            reserved.
          </p>
          <div className="flex gap-5">
            <Link href="/kebijakan-privasi" className="hover:text-zinc-300">
              Kebijakan Privasi
            </Link>
            <Link href="/syarat-ketentuan" className="hover:text-zinc-300">
              Syarat &amp; Ketentuan
            </Link>
            <Link href="/#faq" className="hover:text-zinc-300">
              FAQ
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
