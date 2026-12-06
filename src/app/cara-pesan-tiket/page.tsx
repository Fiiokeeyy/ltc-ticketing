import Link from "next/link";
import {
  UserPlus,
  Ticket,
  CreditCard,
  CheckCircle2,
  QrCode,
  ArrowRight,
} from "lucide-react";
import PageHero from "@/components/PageHero";
import {
  StaggerContainer,
  StaggerItem,
  FadeIn,
} from "@/components/motion/MotionPrimitives";

export default function CaraPesanTiketPage() {
  const steps = [
    {
      num: "01",
      icon: UserPlus,
      title: "Daftar atau Masuk Akun",
      description:
        "Buat akun penonton gratis di halaman Daftar atau masuk dengan akun yang sudah ada. Semua tiket Anda tersimpan aman di Dashboard Penonton.",
    },
    {
      num: "02",
      icon: Ticket,
      title: "Pilih Pertunjukan & Kategori",
      description:
        "Buka menu Pertunjukan, pilih drama teater yang ingin Anda tonton, lalu tentukan kategori kursi serta jumlah tiket.",
    },
    {
      num: "03",
      icon: CreditCard,
      title: "Selesaikan Pembayaran",
      description:
        "Data pemesan terisi otomatis dari profil Anda. Pilih metode pembayaran (QRIS / Transfer Bank), lalu unggah bukti bayar pada halaman pembayaran.",
    },
    {
      num: "04",
      icon: CheckCircle2,
      title: "Verifikasi Admin & Terima E-Tiket",
      description:
        "Tim kami memverifikasi pembayaran Anda. Begitu disetujui, status di Dashboard berubah menjadi Terverifikasi dan E-Tiket QR aktif.",
    },
    {
      num: "05",
      icon: QrCode,
      title: "Scan QR di Pintu Masuk Venue",
      description:
        "Tunjukkan E-Tiket QR dari Dashboard Penonton atau hasil cetak PDF kepada petugas gate saat memasuki Gedung Teater LTC Indonesia.",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageHero
        badge="Panduan Penonton"
        title={
          <>
            Cara Pesan <span className="text-orange-500">Tiket</span>
          </>
        }
        description="Ikuti 5 langkah mudah berikut untuk memesan tiket pertunjukan teater LTC Indonesia secara resmi dan aman."
      />

      <div className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 lg:px-10">
        <StaggerContainer className="space-y-5">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <StaggerItem key={step.num}>
                <div className="neu-out flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8">
                  <div className="flex items-center gap-4">
                    <span className="font-sans text-2xl font-bold tabular-nums text-orange-500">
                      {step.num}
                    </span>
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-zinc-900 text-white">
                      <Icon className="h-6 w-6" />
                    </div>
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-zinc-900 sm:text-2xl">
                      {step.title}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 sm:text-base">
                      {step.description}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>

        <FadeIn direction="up" className="mt-12 flex flex-wrap justify-center gap-4">
          <Link
            href="/register"
            className="neu-btn-primary inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold"
          >
            Daftar Akun Sekarang
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/tiket"
            className="neu-sm inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold text-zinc-800 hover:text-orange-600"
          >
            Lihat Jadwal Pertunjukan
          </Link>
        </FadeIn>
      </div>
    </div>
  );
}
