import { db } from "@/db";
import { events, tickets } from "@/db/schema";
import { eq } from "drizzle-orm";
import EventsGrid from "@/components/EventsGrid";
import PageHero from "@/components/PageHero";
import { getCurrentSession } from "@/actions/authActions";

export const dynamic = "force-dynamic";

export default async function TiketPage() {
  // Fetch all events with their tickets & session
  const [allEvents, session] = await Promise.all([
    db.select().from(events),
    getCurrentSession(),
  ]);

  // Fetch tickets for each event
  const eventsWithTickets = await Promise.all(
    allEvents.map(async (event) => {
      const eventTickets = await db
        .select()
        .from(tickets)
        .where(eq(tickets.eventId, event.id));
      return {
        ...event,
        tickets: eventTickets,
      };
    }),
  );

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

      {/* Events Grid */}
      <div className="mx-auto max-w-7xl px-6 pb-20 sm:px-8 lg:px-12">
        <EventsGrid events={eventsWithTickets} isLoggedIn={Boolean(session)} />
      </div>
    </div>
  );
}
