import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { events, tickets } from "@/db/schema";
import { eq } from "drizzle-orm";
import { ShoppingCart, CalendarX2, ArrowLeft } from "lucide-react";
import CheckoutClient from "@/components/CheckoutClient";
import { getActivePaymentMethods } from "@/actions/paymentMethodActions";
import { getCurrentSession } from "@/actions/authActions";
import { expireStalePendingTransactions } from "@/actions/transactionActions";
import PageHero from "@/components/PageHero";

interface CheckoutPageProps {
  params: Promise<{ id: string }>;
}

async function loadCheckoutState(eventId: string) {
  await expireStalePendingTransactions();

  const eventData = await db
    .select()
    .from(events)
    .where(eq(events.id, eventId))
    .limit(1);

  if (eventData.length === 0) {
    return null;
  }

  const event = eventData[0];

  const eventTickets = await db
    .select()
    .from(tickets)
    .where(eq(tickets.eventId, eventId));

  if (eventTickets.length === 0) {
    return null;
  }

  const isArchivedEvent = event.isArchived;
  const isPastEvent = new Date(event.showDate).getTime() < Date.now();
  const totalQuota = eventTickets.reduce((sum, t) => sum + t.stockQuota, 0);

  return { event, eventTickets, isArchivedEvent, isPastEvent, totalQuota };
}

export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const resolvedParams = await params;
  const state = await loadCheckoutState(resolvedParams.id);

  if (!state) {
    notFound();
  }

  const { event, eventTickets, isArchivedEvent, isPastEvent, totalQuota } = state;

  if (isArchivedEvent || isPastEvent || totalQuota <= 0) {
    return (
      <div className="min-h-screen bg-white px-4 py-16">
        <div className="neu-out mx-auto max-w-lg rounded-3xl bg-white p-8 text-center sm:p-10">
          <div className="neu-in mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl text-orange-500">
            <CalendarX2 className="h-8 w-8" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#111827] sm:text-3xl">
            {isArchivedEvent
              ? "Pertunjukan Diarsipkan"
              : isPastEvent
                ? "Pertunjukan Telah Berlalu"
                : "Kuota Tiket Habis"}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600">
            {isArchivedEvent
              ? `Pemesanan tiket untuk "${event.title}" sudah tidak dibuka karena pertunjukan telah diarsipkan.`
              : isPastEvent
                ? `Pemesanan tiket untuk "${event.title}" sudah ditutup karena jadwal pertunjukan telah selesai.`
                : `Seluruh kategori kursi untuk "${event.title}" saat ini telah habis terjual.`}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/tiket"
              className="neu-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-xs font-bold"
            >
              <ArrowLeft className="h-4 w-4" />
              Lihat Jadwal Aktif Lainnya
            </Link>
            <Link
              href="/dashboard"
              className="neu-btn inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold"
            >
              Buka Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const [pmResult, session] = await Promise.all([
    getActivePaymentMethods(),
    getCurrentSession(),
  ]);
  const paymentMethods = pmResult.success && pmResult.data ? pmResult.data : [];

  return (
    <div className="min-h-screen bg-white">
      <PageHero
        badge={
          <>
            <ShoppingCart className="h-4 w-4" /> Checkout Aman &amp; Mudah
          </>
        }
        title="Selesaikan Pesanan"
        description="Periksa identitas pemesan, pilih kategori kursi, dan tentukan metode pembayaran Anda."
        maxWidth="4xl"
        size="large"
      />

      <CheckoutClient
        event={event}
        ticketCategories={eventTickets}
        paymentMethods={paymentMethods}
        initialUser={
          session
            ? {
                name: session.name,
                email: session.email,
                phone: session.phone ?? "",
              }
            : undefined
        }
      />
    </div>
  );
}
