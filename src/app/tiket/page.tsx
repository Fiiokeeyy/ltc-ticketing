import { db } from "@/db";
import { events, tickets } from "@/db/schema";
import { asc, eq, inArray, lt, or } from "drizzle-orm";
import EventsGrid from "@/components/EventsGrid";
import PageHero from "@/components/PageHero";
import { getCurrentSession } from "@/actions/authActions";
import { expireStalePendingTransactions } from "@/actions/transactionActions";
import { syncCompletedEventsArchive } from "@/actions/eventActions";
import LiveSync from "@/components/LiveSync";

export const dynamic = "force-dynamic";

async function loadCatalogData() {
  await Promise.all([
    expireStalePendingTransactions(),
    syncCompletedEventsArchive(),
  ]);

  const now = new Date();
  const [allEvents, session] = await Promise.all([
    db
      .select()
      .from(events)
      .where(or(lt(events.showDate, now), eq(events.isArchived, false)))
      .orderBy(asc(events.showDate)),
    getCurrentSession(),
  ]);

  const eventIds = allEvents.map((ev) => ev.id);
  const allTickets =
    eventIds.length > 0
      ? await db
          .select()
          .from(tickets)
          .where(inArray(tickets.eventId, eventIds))
      : [];

  const ticketsByEvent = new Map<string, typeof allTickets>();
  for (const t of allTickets) {
    const list = ticketsByEvent.get(t.eventId) ?? [];
    list.push(t);
    ticketsByEvent.set(t.eventId, list);
  }

  const eventsWithTickets = allEvents.map((event) => ({
    ...event,
    tickets: ticketsByEvent.get(event.id) ?? [],
  }));

  return {
    eventsWithTickets,
    isLoggedIn: Boolean(session),
    serverNowMs: Date.now(),
  };
}

export default async function TiketPage() {
  const { eventsWithTickets, isLoggedIn, serverNowMs } =
    await loadCatalogData();

  return (
    <div className="min-h-screen bg-white">
      <PageHero
        pencilNote="Agenda Pementasan"
        pencilAccent="LTC Indonesia"
        title="Jadwal Pertunjukan"
        description="Jelajahi koleksi pertunjukan teater terbaik kami. Dari drama klasik hingga karya kontemporer, temukan pengalaman seni yang tak terlupakan."
        maxWidth="4xl"
        size="large"
      />

      <div className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-6 lg:px-10">
        <LiveSync topics={["events", "transactions"]} intervalMs={6000} />
        <EventsGrid
          events={eventsWithTickets}
          isLoggedIn={isLoggedIn}
          serverNowMs={serverNowMs}
        />
      </div>
    </div>
  );
}
