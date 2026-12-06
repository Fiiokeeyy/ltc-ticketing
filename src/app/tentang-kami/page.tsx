import Link from "next/link";
import { Drama, Users, Award, MapPin, Ticket } from "lucide-react";
import PageHero from "@/components/PageHero";
import Interactive3DCard from "@/components/motion/Interactive3DCard";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

export default function TentangKamiPage() {
  const pillars = [
    {
      icon: Drama,
      title: "Kurasi Naskah Berkualitas",
      description:
        "Menghadirkan karya teater klasik maupun kontemporer dengan tata panggung, pencahayaan, dan akustik berstandar tinggi.",
    },
    {
      icon: Users,
      title: "Ramah Penonton Modern",
      description:
        "Menjembatani seni pertunjukan dengan ekosistem digital yang mudah diakses, mulai dari registrasi hingga check-in QR.",
    },
    {
      icon: Award,
      title: "Standar Produksi Profesional",
      description:
        "Didukung oleh sutradara, aktor, penata artistik, dan kru teknis berpengalaman di dunia seni pertunjukan Indonesia.",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageHero
        badge="Profil Teater"
        title={
          <>
            Tentang <span className="text-orange-500">LTC Indonesia</span>
          </>
        }
        description="Rumah bagi pertunjukan seni teater yang menghidupkan cerita, ruang apresiasi penonton, dan inovasi layanan tiket digital."
      />

      <div className="mx-auto max-w-[1400px] space-y-14 px-4 pb-24 sm:px-6 lg:px-10">
        <FadeIn direction="up">
          <Interactive3DCard maxTilt={4}>
            <div className="neu-elevated grid gap-8 rounded-3xl p-8 sm:p-10 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <span className="inline-block rounded-full bg-zinc-900 px-3.5 py-1 text-xs font-bold text-white uppercase">
                  Visi &amp; Misi
                </span>
                <h2 className="font-display text-3xl font-bold text-zinc-900">
                  Menghadirkan Pengalaman Panggung yang Dekat &amp; Berkesan
                </h2>
                <p className="text-sm leading-relaxed text-zinc-600 sm:text-base">
                  LTC Indonesia hadir sebagai kolektif dan pengelola pertunjukan
                  teater yang berkomitmen menghadirkan pementasan bermutu bagi
                  masyarakat luas. Melalui sistem E-Ticketing terintegrasi, kami
                  memastikan setiap penonton mendapatkan kepastian kursi, proses
                  verifikasi transparan, dan kenyamanan masuk gedung tanpa antre
                  panjang.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:col-span-5">
                <div className="neu-in rounded-2xl p-5 text-center">
                  <p className="font-sans text-3xl font-bold tabular-nums text-orange-600">
                    50+
                  </p>
                  <p className="mt-1 text-xs font-semibold text-zinc-600">
                    Pementasan Sukses
                  </p>
                </div>
                <div className="neu-in rounded-2xl p-5 text-center">
                  <p className="font-sans text-3xl font-bold tabular-nums text-zinc-900">
                    100%
                  </p>
                  <p className="mt-1 text-xs font-semibold text-zinc-600">
                    E-Tiket QR Resmi
                  </p>
                </div>
                <div className="neu-in col-span-2 flex items-center gap-3 rounded-2xl p-4">
                  <MapPin className="h-5 w-5 shrink-0 text-orange-500" />
                  <div className="text-left">
                    <p className="text-xs font-bold text-zinc-900">
                      Gedung Kesenian LTC Indonesia
                    </p>
                    <p className="text-[11px] text-zinc-600">
                      Kapasitas auditorium akustik dengan tata cahaya panggung penuh
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Interactive3DCard>
        </FadeIn>

        <StaggerContainer className="grid gap-6 md:grid-cols-3">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={idx}>
                <div className="neu-out h-full rounded-3xl p-7">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-display mt-5 text-xl font-bold text-zinc-900">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                    {item.description}
                  </p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>

        <FadeIn direction="up" className="text-center">
          <Link
            href="/tiket"
            className="neu-btn-primary inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold"
          >
            <Ticket className="h-4 w-4" />
            Lihat Jadwal Pertunjukan
          </Link>
        </FadeIn>
      </div>
    </div>
  );
}
