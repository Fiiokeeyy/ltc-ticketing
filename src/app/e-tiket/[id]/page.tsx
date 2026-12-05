import Link from "next/link";
import { notFound } from "next/navigation";
import ETicketCard from "@/components/ETicketCard";
import { getTransactionById } from "@/actions/transactionActions";

interface ETicketPageProps {
  params: Promise<{ id: string }>;
}

export default async function ETicketPage({ params }: ETicketPageProps) {
  const resolvedParams = await params;
  const orderId = resolvedParams.id;

  // Ownership & session verified inside getTransactionById
  const result = await getTransactionById(orderId);

  if (!result.success || !result.data) {
    notFound();
  }

  const { transaction, event } = result.data;

  // Only show e-ticket if payment is verified
  if (transaction.status !== "verified") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-4">
        <div className="neu-out w-full max-w-md rounded-3xl bg-white p-8 text-center">
          <div className="neu-in mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-orange-500">
            <svg
              className="h-8 w-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h1 className="font-display mb-2 text-2xl font-bold text-[#111827]">
            Pembayaran Belum Diverifikasi
          </h1>
          <p className="text-sm text-zinc-600">
            E-Tiket Anda belum tersedia. Silakan selesaikan pembayaran dan
            tunggu verifikasi dari admin.
          </p>
          <div className="mt-6 flex justify-center gap-3">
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

  const displayEventTitle = event?.title || "Pertunjukan LTC Indonesia";
  const displayEventDate = event?.showDate || new Date();

  return (
    <div className="min-h-screen bg-white py-12">
      <div className="container mx-auto max-w-3xl px-4">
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
        />
      </div>
    </div>
  );
}
