import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Lock, Database, Cookie, ArrowRight } from "lucide-react";
import PageHero from "@/components/PageHero";
import { FadeIn } from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "Kebijakan Privasi - LTC Indonesia",
  description:
    "Komitmen LTC Indonesia dalam melindungi data pribadi penonton, keamanan akun, dan informasi transaksi.",
};

export default function KebijakanPrivasiPage() {
  const highlights = [
    { label: "Enkripsi Sandi", value: "Bcrypt 12 Rounds" },
    { label: "Cookie Sesi", value: "HttpOnly + Strict" },
    { label: "Token Reset Sandi", value: "SHA-256 (30 Menit)" },
  ];

  const sections = [
    {
      num: "01",
      icon: Database,
      title: "Data yang Kami Kumpulkan",
      body: "Saat Anda mendaftar dan memesan tiket di LTC Indonesia, kami mengumpulkan nama lengkap, alamat email, nomor WhatsApp, serta riwayat pesanan dan status verifikasi pembayaran. Data ini dipakai secara khusus untuk menerbitkan E-Tiket QR resmi dan mengirim notifikasi transaksi.",
    },
    {
      num: "02",
      icon: Lock,
      title: "Keamanan Akun & Kata Sandi",
      body: "Kata sandi Anda dienkripsi satu arah menggunakan bcrypt sebelum disimpan ke basis data. Fitur atur ulang kata sandi menggunakan token acak ter-hash SHA-256 yang hanya berlaku satu kali selama 30 menit melalui tautan email resmi.",
    },
    {
      num: "03",
      icon: Cookie,
      title: "Cookie Sesi & Proteksi Akses",
      body: "Kami menggunakan cookie sesi HttpOnly bertanda tangan HMAC-SHA256 dengan atribut SameSite Strict untuk menjaga akses Dashboard Penonton, proses checkout, bukti pembayaran, dan halaman E-Tiket agar tidak dapat diakses pihak yang tidak berhak.",
    },
    {
      num: "04",
      icon: ShieldCheck,
      title: "Kendali Data oleh Pengguna",
      body: "Anda dapat meninjau riwayat pesanan serta memperbarui nama lengkap dan nomor WhatsApp kapan saja melalui menu Profil di Dashboard Penonton. Kami tidak pernah menjual atau membagikan data penonton ke pihak ketiga untuk keperluan pemasaran.",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageHero
        pencilNote="Keamanan & Privasi"
        pencilAccent="Terlindungi"
        title="Kebijakan Privasi"
        description="Penjelasan transparan mengenai cara LTC Indonesia mengumpulkan, mengamankan, dan menggunakan data penonton secara bertanggung jawab."
      />

      <div className="mx-auto max-w-5xl px-4 pb-24 sm:px-6 lg:px-10">
        {/* Summary Strip */}
        <FadeIn direction="up">
          <div className="neu-out mb-10 rounded-3xl bg-white p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-100 pb-4">
              <div>
                <p className="text-[11px] font-bold tracking-wider text-orange-600 uppercase">
                  Dokumen Kebijakan Resmi
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#111827]">
                  Berlaku untuk seluruh layanan E-Ticketing LTC Indonesia
                </p>
              </div>
              <span className="neu-in rounded-xl px-3.5 py-1.5 text-xs font-bold text-zinc-700">
                Pembaruan: Desember 2026
              </span>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {highlights.map((item) => (
                <div key={item.label} className="neu-in rounded-2xl px-4 py-3">
                  <p className="text-[10px] font-bold tracking-wider text-zinc-500 uppercase">
                    {item.label}
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#111827]">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>

        {/* Structured Clauses */}
        <div className="space-y-6">
          {sections.map((sec, idx) => {
            const Icon = sec.icon;
            return (
              <FadeIn key={sec.num} delay={idx * 60} direction="up">
                <section className="neu-out rounded-3xl bg-white p-6 sm:p-8">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
                    <div className="flex items-center gap-3 sm:flex-col sm:items-center">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#111827] text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-sans text-xs font-extrabold tabular-nums text-orange-600">
                        PASAL {sec.num}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h2 className="font-display text-xl font-bold text-[#111827] sm:text-2xl">
                        {sec.title}
                      </h2>
                      <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 sm:text-base">
                        {sec.body}
                      </p>
                    </div>
                  </div>
                </section>
              </FadeIn>
            );
          })}
        </div>

        {/* Footer Links */}
        <FadeIn
          direction="up"
          className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-zinc-200 bg-[#f8fafc] p-6"
        >
          <p className="text-xs leading-relaxed text-zinc-600 sm:text-sm">
            Baca juga syarat pemesanan, batas waktu transfer 24 jam, dan aturan masuk gedung teater.
          </p>
          <Link
            href="/syarat-ketentuan"
            className="neu-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold"
          >
            Lihat Syarat &amp; Ketentuan
            <ArrowRight className="h-4 w-4" />
          </Link>
        </FadeIn>
      </div>
    </div>
  );
}
