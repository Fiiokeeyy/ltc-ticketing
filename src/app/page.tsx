import Link from "next/link";
import {
  ArrowRight,
  Lock,
  LayoutDashboard,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  Mail,
  Printer,
  ScanLine,
  Ticket,
} from "lucide-react";
import { eq, desc, gte, inArray, and } from "drizzle-orm";
import { db } from "@/db";
import { testimonials, events, tickets } from "@/db/schema";
import WorkflowSection from "@/components/WorkflowSection";
import TestimonialSlider from "@/components/TestimonialSlider";
import TeamSection from "@/components/TeamSection";
import FaqSection from "@/components/FaqSection";
import PageHero from "@/components/PageHero";
import HeroOrderButton from "@/components/HeroOrderButton";
import { getCurrentSession } from "@/actions/authActions";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
  HighlighterWipe,
  CountingNumber,
} from "@/components/motion/MotionPrimitives";
import {
  PencilAnnotation,
  Tile3DShield,
  Tile3DCalendar,
  Tile3DPayment,
  Tile3DMailVerify,
  Tile3DETicketPrint,
  Tile3DStage,
} from "@/components/Theater3DIcons";

export const dynamic = "force-dynamic";

export default async function Home() {
  const now = new Date();
  const [approvedTestimonials, activeEvents, session] = await Promise.all([
    db
      .select({
        id: testimonials.id,
        name: testimonials.name,
        rating: testimonials.rating,
        message: testimonials.message,
      })
      .from(testimonials)
      .where(eq(testimonials.status, "approved"))
      .orderBy(desc(testimonials.createdAt)),
    db
      .select({ id: events.id })
      .from(events)
      .where(and(eq(events.isArchived, false), gte(events.showDate, now))),
    getCurrentSession(),
  ]);

  const activeEventIds = activeEvents.map((e) => e.id);
  const allTickets =
    activeEventIds.length > 0
      ? await db
          .select({ stockQuota: tickets.stockQuota })
          .from(tickets)
          .where(inArray(tickets.eventId, activeEventIds))
      : [];

  const allEvents = activeEvents;

  const totalRemainingSeats = allTickets.reduce(
    (sum, t) => sum + t.stockQuota,
    0,
  );

  const advantages = [
    {
      Tile: Tile3DShield,
      tag: "Keamanan Akun",
      title: "Akun Penonton & Dashboard",
      description:
        "Setiap pesanan terhubung langsung dengan akun penonton terdaftar, lengkap dengan pengisian data otomatis saat checkout.",
      footerText: "Proteksi Sesi HttpOnly",
      FooterIcon: ShieldCheck,
    },
    {
      Tile: Tile3DCalendar,
      tag: "Real-Time",
      title: "Jadwal & Kuota Kursi Live",
      description:
        "Pantau ketersediaan kategori kursi dan kuota tiket secara langsung; stok otomatis terkunci saat pesanan dibuat.",
      footerText: "Validasi Kuota Otomatis",
      FooterIcon: Clock,
    },
    {
      Tile: Tile3DPayment,
      tag: "Fleksibel",
      title: "QRIS, Transfer & Timer 24 Jam",
      description:
        "Pilih metode pembayaran yang aktif dari sistem, lengkap dengan hitung mundur 24 jam dan unggah bukti bayar langsung.",
      footerText: "Multi Metode Pembayaran",
      FooterIcon: CreditCard,
    },
    {
      Tile: Tile3DMailVerify,
      tag: "Notifikasi",
      title: "Verifikasi Admin & Email",
      description:
        "Tim admin memverifikasi bukti pembayaran dan sistem mengirimkan notifikasi status serta tautan E-Tiket langsung ke email.",
      footerText: "Status Pesanan Real-Time",
      FooterIcon: Mail,
    },
    {
      Tile: Tile3DETicketPrint,
      tag: "Digital Pass",
      title: "E-Tiket QR & Cetak PDF",
      description:
        "Setiap lembar tiket memiliki QR Code unik per kuantitas pesanan yang dapat ditampilkan di ponsel maupun dicetak ke PDF.",
      footerText: "Siap Cetak & Offline",
      FooterIcon: Printer,
    },
    {
      Tile: Tile3DStage,
      tag: "Pintu Masuk",
      title: "Gate Scanner Terintegrasi",
      description:
        "Petugas gate memindai QR Code E-Tiket langsung di pintu gedung pertunjukan untuk check-in yang cepat dan akurat.",
      footerText: "Check-in Cepat Tanpa Antre",
      FooterIcon: ScanLine,
    },
  ];

  return (
    <div className="bg-white">
      {/* SECTION 1: BERANDA (White) */}
      <div id="beranda" className="scroll-mt-24 bg-white">
        <PageHero
          pencilNote="Ruang Resmi Tiket Pertunjukan"
          pencilAccent="Teater LTC"
          title={
            <>
              Panggung Seni <HighlighterWipe>LTC Indonesia</HighlighterWipe>
            </>
          }
          description="Nikmati pertunjukan teater pilihan dari LTC Indonesia. Daftar akun penonton, pilih kursi terbaik, dan akses E-Tiket QR Anda dalam satu dashboard."
          maxWidth="4xl"
          size="large"
        >
          <HeroOrderButton isLoggedIn={Boolean(session)} />
          <a
            href="#alur-pesan"
            className="neu-btn inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold"
          >
            Pelajari Alur Pesan
            <ArrowRight className="h-4 w-4" />
          </a>
        </PageHero>

        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-6 pb-14 text-xs font-semibold text-zinc-700">
          <span className="inline-flex items-center gap-2">
            <LayoutDashboard className="h-4 w-4 text-orange-500" />
            Dashboard Penonton Pribadi
          </span>
          <span className="inline-flex items-center gap-2">
            <QrCode className="h-4 w-4 text-[#111827]" />
            E-Tiket QR Resmi
          </span>
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-orange-500" />
            Verifikasi Transparan
          </span>
        </div>
      </div>

      {/* SECTION 2: ALUR PESAN (#f8fafc) */}
      <WorkflowSection />

      {/* SECTION 3: KEUNGGULAN (White, Standalone 3D Icons inside Neomorphic Cards) */}
      <section id="keunggulan" className="scroll-mt-24 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6 sm:px-8 lg:px-12">
          <FadeIn direction="up" className="text-center">
            <PencilAnnotation
              text="Dirancang untuk Penonton"
              accent="Fitur Nyata"
            />
            <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl">
              Keunggulan Sistem <HighlighterWipe>Tiket LTC</HighlighterWipe>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base text-zinc-600">
              Dibangun untuk keandalan, kecepatan di perangkat entry-level, dan
              kenyamanan penonton teater dari pemesanan hingga masuk gedung.
            </p>
          </FadeIn>

          <StaggerContainer className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {advantages.map((item, idx) => {
              const Tile = item.Tile;
              const FooterIcon = item.FooterIcon;
              return (
                <StaggerItem key={idx}>
                  <div className="neu-out flex h-full flex-col justify-between rounded-3xl bg-white p-7">
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <Tile />
                        <span className="neu-in rounded-xl px-3 py-1.5 text-[11px] font-bold text-orange-600">
                          {item.tag}
                        </span>
                      </div>

                      <h3 className="font-display mt-5 text-xl font-bold text-[#111827]">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-4 text-xs font-semibold text-zinc-600">
                      <span>{item.footerText}</span>
                      <FooterIcon className="h-4 w-4 text-orange-500" />
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* SECTION 4: PERTUNJUKAN (#f8fafc -> Exclusive Stage Portal Teaser) */}
      <section
        id="pertunjukan"
        className="scroll-mt-24 bg-[#f8fafc] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-6 sm:px-8 lg:px-12">
          <FadeIn direction="up">
            <div className="neu-out grid items-center gap-10 rounded-3xl bg-white p-7 sm:p-10 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                <PencilAnnotation
                  text="Agenda Panggung"
                  accent="Akses Eksklusif"
                />
                <h2 className="font-display text-3xl font-bold leading-tight text-[#111827] sm:text-4xl">
                  Katalog Pertunjukan{" "}
                  <HighlighterWipe>Eksklusif</HighlighterWipe> Musim Ini
                </h2>
                <p className="text-sm leading-relaxed text-zinc-600 sm:text-base">
                  Daftar pementasan teater, rincian jadwal tampil, dan pilihan
                  kategori kursi tersedia secara eksklusif di dalam portal
                  jadwal resmi LTC Indonesia bagi penonton terdaftar.
                </p>

                {/* Counting Metrics */}
                <div className="flex flex-wrap gap-4 pt-1">
                  <div className="neu-in rounded-2xl px-5 py-3">
                    <p className="text-[11px] font-bold text-zinc-500 uppercase">
                      Pementasan Aktif
                    </p>
                    <p className="text-2xl font-extrabold text-[#111827]">
                      <CountingNumber value={allEvents.length} />
                    </p>
                  </div>
                  <div className="neu-in rounded-2xl px-5 py-3">
                    <p className="text-[11px] font-bold text-zinc-500 uppercase">
                      Total Kuota Kursi
                    </p>
                    <p className="text-2xl font-extrabold text-orange-600">
                      <CountingNumber value={totalRemainingSeats} />
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <HeroOrderButton
                    isLoggedIn={Boolean(session)}
                    label="Buka Jadwal Pertunjukan"
                  />
                  {!session && (
                    <Link
                      href="/register"
                      className="neu-btn inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold"
                    >
                      Daftar Akun Penonton
                    </Link>
                  )}
                </div>
              </div>

              {/* Right Exclusive Stage Pass Card */}
              <div className="lg:col-span-5">
                <div className="relative overflow-hidden rounded-3xl bg-[#111827] p-7 text-white shadow-xl">
                  <div className="pointer-events-none absolute -right-10 -bottom-10 opacity-15">
                    <svg
                      viewBox="0 0 200 200"
                      className="h-44 w-44"
                      aria-hidden="true"
                    >
                      <circle
                        cx="100"
                        cy="100"
                        r="80"
                        fill="none"
                        stroke="#f97316"
                        strokeWidth="2"
                        strokeDasharray="6 6"
                      />
                      <circle
                        cx="100"
                        cy="100"
                        r="52"
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                        strokeDasharray="4 6"
                      />
                    </svg>
                  </div>

                  <div className="relative z-10 space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="rounded-lg bg-orange-500 px-3 py-1 text-[11px] font-bold text-white uppercase">
                        Member Pass
                      </span>
                      <Lock className="h-4 w-4 text-zinc-400" />
                    </div>

                    <div>
                      <h3 className="font-display text-2xl font-bold">
                        Musim Pementasan LTC
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        Masuk untuk membuka kurasi naskah, pemilihan kursi, dan
                        akses E-Tiket QR resmi.
                      </p>
                    </div>

                    <div className="space-y-2.5 border-t border-white/10 pt-4 text-xs">
                      <div className="flex items-center gap-2.5 text-zinc-200">
                        <Ticket className="h-4 w-4 shrink-0 text-orange-400" />
                        <span>Kurasi pertunjukan teater pilihan</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-zinc-200">
                        <ShieldCheck className="h-4 w-4 shrink-0 text-orange-400" />
                        <span>Kuota kursi terjamin &amp; real-time</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-zinc-200">
                        <QrCode className="h-4 w-4 shrink-0 text-orange-400" />
                        <span>E-Tiket QR tersimpan di Dashboard</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* SECTION 5: TIM PENGEMBANG (White / Carousel) */}
      <TeamSection />

      {/* SECTION 6: ULASAN PENONTON (After Tim Pengembang, White) */}
      <section id="ulasan" className="scroll-mt-24 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6 sm:px-8 lg:px-12">
          <FadeIn direction="up" className="text-center">
            <PencilAnnotation
              text="Catatan Penonton"
              accent="Usai Pertunjukan"
            />
            <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl">
              Apa Kata <HighlighterWipe>Penonton</HighlighterWipe> Kami?
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base text-zinc-600">
              Kesan langsung dari penonton yang telah menikmati pementasan
              teater LTC Indonesia.
            </p>
          </FadeIn>

          <div className="mt-12">
            {approvedTestimonials.length > 0 ? (
              <TestimonialSlider testimonials={approvedTestimonials} />
            ) : (
              <div className="neu-out mx-auto max-w-xl rounded-3xl bg-white p-8 text-center">
                <p className="text-sm text-zinc-600">
                  Belum ada ulasan penonton yang ditampilkan saat ini.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 7: FAQ 2 KOLOM (#f8fafc) */}
      <FaqSection />
    </div>
  );
}
