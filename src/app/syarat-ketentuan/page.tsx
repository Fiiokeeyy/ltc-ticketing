import type { Metadata } from "next";
import Link from "next/link";
import {
  FileText,
  CreditCard,
  QrCode,
  AlertCircle,
  ShieldCheck,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
} from "lucide-react";
import PageHero from "@/components/PageHero";
import { FadeIn } from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan - LTC Indonesia",
  description:
    "Syarat dan ketentuan resmi pemesanan tiket pertunjukan teater LTC Indonesia.",
};

export default function SyaratKetentuanPage() {
  const sections = [
    {
      num: "01",
      icon: FileText,
      title: "Ketentuan Umum Akun & Pemesanan",
      items: [
        "Platform ini melayani pemesanan tiket resmi pertunjukan teater yang diselenggarakan oleh LTC Indonesia.",
        "Penonton wajib masuk menggunakan akun terdaftar untuk melakukan pemesanan, mengunggah bukti pembayaran, dan mengakses E-Tiket QR di Dashboard Penonton.",
        "Data identitas pemegang tiket (nama lengkap dan nomor WhatsApp aktif) wajib diisi dengan benar. Pembeli bertanggung jawab atas kerahasiaan kata sandi akun masing-masing.",
        "LTC Indonesia berhak membatalkan pesanan yang terindikasi melakukan penyalahgunaan kuota atau pelanggaran ketentuan.",
      ],
    },
    {
      num: "02",
      icon: CreditCard,
      title: "Pembayaran & Batas Waktu 24 Jam",
      items: [
        "Total pembayaran dihitung otomatis berdasarkan kategori kursi dan jumlah tiket (maksimal 10 tiket per transaksi).",
        "Pembayaran wajib diselesaikan dan bukti pembayaran wajib diunggah maksimal 24 jam setelah pesanan dibuat melalui kanal yang aktif di halaman pembayaran (QRIS, Transfer Bank, atau E-Wallet).",
        "Pesanan berstatus menunggu pembayaran yang melewati batas waktu 24 jam akan dibatalkan otomatis oleh sistem dan kuota kursi dikembalikan.",
        "Jika pembayaran ditolak oleh admin karena bukti tidak valid atau nominal tidak sesuai, kuota kursi dikembalikan sehingga penonton perlu membuat pesanan baru.",
      ],
    },
    {
      num: "03",
      icon: QrCode,
      title: "Verifikasi & Penggunaan E-Tiket QR",
      items: [
        "Setelah bukti transfer diunggah, tim LTC Indonesia melakukan verifikasi dan menerbitkan E-Tiket QR langsung ke Dashboard Penonton dan email akun terdaftar.",
        "Setiap QR Code pada E-Tiket bersifat unik dan hanya berlaku untuk 1 kali pemindaian (anti-replay) oleh petugas gate pada hari pementasan.",
        "Dilarang menggandakan, menyebarkan, atau memperjualbelikan QR Code E-Tiket kepada pihak lain.",
        "Penonton diharapkan hadir minimal 30 menit sebelum jadwal pertunjukan dimulai dan mematuhi tata tertib gedung teater.",
      ],
    },
    {
      num: "04",
      icon: ShieldCheck,
      title: "Pembatalan, Pengembalian Dana & Keadaan Kahar",
      items: [
        "Pembatalan mandiri hanya dapat dilakukan saat pesanan masih berstatus menunggu pembayaran (sebelum bukti diunggah).",
        "Pembelian yang telah terverifikasi bersifat final (non-refundable), kecuali apabila pertunjukan dibatalkan resmi oleh pihak LTC Indonesia.",
        "Dalam hal pembatalan pertunjukan oleh penyelenggara atau keadaan kahar (force majeure), informasi pengembalian dana atau penjadwalan ulang diumumkan melalui kanal resmi.",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageHero
        pencilNote="Ketentuan Layanan"
        pencilAccent="Resmi LTC"
        title={
          <>
            Syarat &amp; <span className="text-orange-500">Ketentuan</span>
          </>
        }
        description="Harap baca ketentuan pemesanan, batas waktu pembayaran, dan aturan masuk gedung teater sebelum melakukan transaksi."
        maxWidth="4xl"
      />

      <div className="mx-auto max-w-5xl px-4 pb-24 sm:px-6 lg:px-10">
        {/* Highlight Callout */}
        <FadeIn direction="up">
          <div className="neu-out mb-10 rounded-3xl bg-white p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
              <div className="flex items-center gap-2.5 text-sm font-bold text-[#111827]">
                <AlertCircle className="h-5 w-5 text-orange-500" />
                <span>Ringkasan Kebijakan Inti</span>
              </div>
              <span className="neu-in rounded-xl px-3.5 py-1.5 text-xs font-bold text-zinc-700">
                Pembaruan: Desember 2026
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-zinc-600">
              Semua pembelian yang sudah terverifikasi bersifat final. Pastikan jadwal pementasan, kategori kursi, serta nominal transfer telah sesuai sebelum mengunggah bukti pembayaran dalam batas waktu{" "}
              <strong className="text-[#111827]">24 jam</strong>.
            </p>
          </div>
        </FadeIn>

        {/* Numbered Sections */}
        <div className="space-y-6">
          {sections.map((sec, idx) => {
            const Icon = sec.icon;
            return (
              <FadeIn key={sec.num} delay={idx * 60} direction="up">
                <section className="neu-out rounded-3xl bg-white p-6 sm:p-8">
                  <div className="mb-5 flex items-center gap-4 border-b border-zinc-100 pb-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#111827] text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="font-sans text-[11px] font-bold tabular-nums text-orange-600 uppercase">
                        Bagian {sec.num}
                      </span>
                      <h2 className="font-display text-xl font-bold text-[#111827] sm:text-2xl">
                        {sec.title}
                      </h2>
                    </div>
                  </div>

                  <ul className="space-y-3">
                    {sec.items.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 text-sm leading-relaxed text-zinc-700"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </FadeIn>
            );
          })}
        </div>

        {/* Contact & Agreement Card */}
        <FadeIn direction="up" className="mt-10 space-y-6">
          <div className="neu-out rounded-3xl bg-white p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111827]">
              Kontak Resmi &amp; Bantuan
            </h2>
            <p className="mt-1.5 text-sm text-zinc-600">
              Jika memerlukan klarifikasi mengenai ketentuan layanan atau kendala pembayaran, hubungi kami melalui kanal resmi berikut:
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="neu-in flex items-center gap-3 rounded-2xl p-4 text-xs">
                <Mail className="h-4 w-4 shrink-0 text-orange-500" />
                <div className="min-w-0">
                  <p className="font-bold text-zinc-500 uppercase">Email</p>
                  <p className="truncate font-semibold text-[#111827]">
                    ltc.indonesia26@gmail.com
                  </p>
                </div>
              </div>
              <div className="neu-in flex items-center gap-3 rounded-2xl p-4 text-xs">
                <Phone className="h-4 w-4 shrink-0 text-orange-500" />
                <div>
                  <p className="font-bold text-zinc-500 uppercase">WhatsApp / Telepon</p>
                  <p className="font-semibold text-[#111827]">
                    +62 852-2526-0146 / 0882-9111-5815
                  </p>
                </div>
              </div>
              <div className="neu-in flex items-start gap-3 rounded-2xl p-4 text-xs sm:col-span-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                <div>
                  <p className="font-bold text-zinc-500 uppercase">Lokasi Venue</p>
                  <p className="font-semibold text-[#111827]">
                    Sinar Pamulang Blok B9 No 9, Pamulang Barat, Tangerang Selatan, Banten 15417
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-zinc-200 bg-[#f8fafc] p-6">
            <p className="max-w-xl text-xs leading-relaxed text-zinc-600 sm:text-sm">
              Dengan menyelesaikan pemesanan tiket di LTC Indonesia, Anda menyetujui seluruh Syarat &amp; Ketentuan serta Kebijakan Privasi yang berlaku.
            </p>
            <Link
              href="/kebijakan-privasi"
              className="neu-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-[#111827]"
            >
              Baca Kebijakan Privasi
              <ArrowRight className="h-4 w-4 text-orange-500" />
            </Link>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
