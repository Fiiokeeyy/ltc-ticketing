import { ShieldCheck, Lock, Database, Cookie } from "lucide-react";
import PageHero from "@/components/PageHero";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/motion/MotionPrimitives";

export default function KebijakanPrivasiPage() {
  const sections = [
    {
      icon: Database,
      title: "1. Data yang Kami Kumpulkan",
      body: "Saat Anda mendaftar dan memesan tiket di LTC Indonesia, kami mengumpulkan nama lengkap, alamat email, nomor WhatsApp, dan riwayat transaksi tiket Anda untuk keperluan penerbitan E-Tiket QR dan verifikasi pembayaran.",
    },
    {
      icon: Lock,
      title: "2. Keamanan Akun & Kata Sandi",
      body: "Kata sandi Anda dienkripsi menggunakan hashing bcrypt sebelum disimpan di basis data. Kami tidak pernah menyimpan kata sandi dalam bentuk teks biasa maupun membagikannya kepada pihak ketiga.",
    },
    {
      icon: Cookie,
      title: "3. Penggunaan Cookie Sesi",
      body: "Kami menggunakan HttpOnly cookie sesi yang aman untuk menjaga status login Anda pada Dashboard Penonton serta melindungi alur checkout dan E-Tiket dari akses tidak sah.",
    },
    {
      icon: ShieldCheck,
      title: "4. Hak Pengguna & Penghapusan Data",
      body: "Anda dapat memperbarui nama dan nomor WhatsApp kapan saja melalui tab Profil di Dashboard Penonton. Untuk permintaan penghapusan data akun, silakan hubungi tim dukungan resmi kami.",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageHero
        badge="Keamanan & Privasi"
        title="Kebijakan Privasi"
        description="Komitmen LTC Indonesia dalam melindungi data pribadi penonton, keamanan sesi akun, dan kerahasiaan informasi transaksi."
      />

      <div className="mx-auto max-w-4xl px-6 pb-24 sm:px-8">
        <StaggerContainer className="space-y-6">
          {sections.map((sec, idx) => {
            const Icon = sec.icon;
            return (
              <StaggerItem key={idx}>
                <div className="neu-out rounded-3xl p-6 sm:p-8">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-zinc-900 text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-xl font-bold text-zinc-900 sm:text-2xl">
                        {sec.title}
                      </h2>
                      <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 sm:text-base">
                        {sec.body}
                      </p>
                    </div>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>

        <FadeIn direction="up" className="mt-10 text-center text-xs text-zinc-500">
          Terakhir diperbarui: Desember 2026 &mdash; LTC Indonesia E-Ticketing
        </FadeIn>
      </div>
    </div>
  );
}
