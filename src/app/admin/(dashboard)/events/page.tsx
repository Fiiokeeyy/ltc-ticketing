import { db } from "@/db";
import { events, tickets, transactions } from "@/db/schema";
import { desc, sql } from "drizzle-orm";
import AdminHeroSection from "@/components/admin/AdminHeroSection";
import MobileMenuButtonWrapper from "@/components/admin/MobileMenuButtonWrapper";
import { syncCompletedEventsArchive } from "@/actions/eventActions";
import LiveSync from "@/components/LiveSync";
import AdminEventsClient, {
  AdminEventItem,
} from "@/components/admin/AdminEventsClient";

export const dynamic = "force-dynamic";

async function loadAdminEvents() {
  await syncCompletedEventsArchive();

  const [rawEvents, rawTickets, txCounts] = await Promise.all([
    db.select().from(events).orderBy(desc(events.createdAt)),
    db.select().from(tickets),
    db
      .select({
        eventId: transactions.eventId,
        count: sql<number>`count(*)`,
      })
      .from(transactions)
      .groupBy(transactions.eventId),
  ]);

  const txMap = new Map<string, number>();
  for (const row of txCounts) {
    txMap.set(row.eventId, Number(row.count ?? 0));
  }

  const mappedEvents: AdminEventItem[] = rawEvents.map((event) => {
    const eventTickets = rawTickets
      .filter((t) => t.eventId === event.id)
      .map((t) => ({
        categoryName: t.categoryName,
        price: t.price,
        stockQuota: t.stockQuota,
      }));
    const lowestPrice =
      eventTickets.length > 0
        ? Math.min(...eventTickets.map((t) => t.price))
        : 0;

    return {
      id: event.id,
      title: event.title,
      description: event.description || "",
      posterUrl: event.posterUrl || "",
      showDateIso: event.showDate.toISOString(),
      isArchived: event.isArchived,
      lowestPrice,
      ticketCount: eventTickets.length,
      txCount: txMap.get(event.id) ?? 0,
      tickets: eventTickets,
    };
  });

  return {
    mappedEvents,
    serverNowMs: Date.now(),
  };
}

export default async function AdminEventsPage() {
  const { mappedEvents, serverNowMs } = await loadAdminEvents();

  return (
    <div>
      <AdminHeroSection
        title="Kelola Event"
        description="Kelola jadwal pertunjukan teater LTC Indonesia, kategori tiket, dan arsip pertunjukan."
      />

      <MobileMenuButtonWrapper />

      <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8">
        <LiveSync topics={["events", "transactions"]} intervalMs={6000} />
        <AdminEventsClient events={mappedEvents} serverNowMs={serverNowMs} />
      </div>
    </div>
  );
}
