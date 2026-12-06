import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { AlertTriangle } from "lucide-react";
import { db } from "@/db";
import { ticketScans } from "@/db/schema";
import ETicketCard from "@/components/ETicketCard";
import LiveSync from "@/components/LiveSync";
import { getTransactionById } from "@/actions/transactionActions";

export const dynamic = "force-dynamic";

interface ETicketPageProps {
  params: Promise<{ id: string }>;
}

export default async function ETicketPage({ params }: ETicketPageProps) {
  const resolvedParams = await params;
  const orderId = resolvedParams.id;

  const result = await getTransactionById(orderId);
  if (!result.success || !result.data) {
    notFound();
  }

  const { transaction, event } = result.data;

  if (transaction.status !== "verified") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4">
        <div className="neu-out w-full max-w-md rounded-3xl bg-white p-8 text-center">
          <div className="neu-in mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-orange-500">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <h1 className="font-display mb-2 text-2xl font-bold text-[#111827]">
            Pembayaran Belum Diverifikasi
          </h1>
          <p className="text-sm text-zinc-600">
            E-Tiket Anda belum tersedia. Silakan selesaikan pembayaran dan
            tunggu verifikasi dari admin.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={`/payment/${transaction.id}`}
              className="neu-btn-primary rounded-xl px-5 py-2.5 text-xs font-bold"
            >
              Lihat Status Pembayaran
            </Link>
            <Link
              href="/dashboard"
              className="neu-btn rounded-xl px-5 py-2.5 text-xs font-bold"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const scans = await db
    .select({
      ticketIndex: ticketScans.ticketIndex,
      scannedAt: ticketScans.scannedAt,
    })
    .from(ticketScans)
    .where(eq(ticketScans.transactionId, transaction.id));

  const scannedTickets = scans.map((s) => ({
    ticketIndex: s.ticketIndex,
    scannedAt: s.scannedAt.toISOString(),
  }));

  const displayEventTitle = event?.title || "Pertunjukan LTC Indonesia";
  const displayEventDate = event?.showDate || new Date();

  return (
    <div className="min-h-screen bg-[#f8fafc] py-10 print:bg-white print:py-0">
      <LiveSync topics={["transactions"]} intervalMs={6000} />
      <div className="mx-auto max-w-5xl px-4">
        <ETicketCard
          orderId={transaction.id}
          customerName={transaction.customerName}
          customerEmail={transaction.customerEmail}
          eventTitle={displayEventTitle}
          eventDate={displayEventDate}
          ticketCategory={transaction.ticketCategory}
          ticketQuantity={transaction.ticketQuantity}
          totalAmount={transaction.totalAmount}
          createdAt={transaction.createdAt}
          scannedTickets={scannedTickets}
        />
      </div>
    </div>
  );
}
