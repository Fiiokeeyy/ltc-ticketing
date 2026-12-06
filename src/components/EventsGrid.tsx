"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Calendar, Clock, MapPin, Ticket, Search } from "lucide-react";
import Image from "next/image";
import EventDetailModal from "./EventDetailModal";
import LoginRequiredModal from "@/components/modal/LoginRequiredModal";
import Interactive3DCard from "@/components/motion/Interactive3DCard";

interface Event {
  id: string;
  title: string;
  description: string | null;
  posterUrl: string | null;
  showDate: Date;
  createdAt: Date;
  tickets: Array<{
    id: string;
    eventId: string;
    categoryName: string;
    price: number;
    stockQuota: number;
  }>;
}

interface EventsGridProps {
  events: Event[];
  isLoggedIn?: boolean;
  serverNowMs?: number;
}

export default function EventsGrid({
  events,
  isLoggedIn = false,
  serverNowMs,
}: EventsGridProps) {
  const shouldReduceMotion = useReducedMotion();
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [authRedirectTarget, setAuthRedirectTarget] = useState<string | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [timeFilter, setTimeFilter] = useState<"upcoming" | "past">("upcoming");
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [fallbackNowMs] = useState<number>(() => Date.now());
  const nowMs = serverNowMs ?? fallbackNowMs;
  const upcomingCount = events.filter(
    (ev) => new Date(ev.showDate).getTime() >= nowMs,
  ).length;
  const pastCount = events.length - upcomingCount;

  const filteredEvents = events.filter((ev) => {
    const evTime = new Date(ev.showDate).getTime();
    const matchesTab =
      timeFilter === "upcoming" ? evTime >= nowMs : evTime < nowMs;
    const matchesSearch = ev.title
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    return matchesTab && matchesSearch;
  });

  if (events.length === 0) {
    return (
      <div className="neu-out rounded-3xl p-12 text-center">
        <Ticket className="mx-auto mb-4 h-14 w-14 text-orange-500" />
        <h3 className="font-display text-2xl font-bold text-zinc-900">
          Belum Ada Pertunjukan
        </h3>
        <p className="mt-2 text-sm text-zinc-600">
          Saat ini belum ada jadwal pertunjukan yang tersedia. Silakan cek
          kembali nanti.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Filter Tabs + Search Bar */}
      <div className="mb-10 flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="neu-in inline-flex rounded-2xl p-1.5">
          <button
            type="button"
            onClick={() => setTimeFilter("upcoming")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
              timeFilter === "upcoming"
                ? "bg-[#111827] text-white"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            Jadwal Aktif ({upcomingCount})
          </button>
          <button
            type="button"
            onClick={() => setTimeFilter("past")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
              timeFilter === "past"
                ? "bg-[#111827] text-white"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            Telah Berlalu ({pastCount})
          </button>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul pertunjukan..."
            className="neu-in w-full rounded-xl py-2.5 pl-11 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

      {filteredEvents.length === 0 ? (
        <div className="neu-out rounded-3xl p-10 text-center">
          <p className="text-sm font-semibold text-zinc-700">
            {searchQuery.trim()
              ? `Tidak ada pertunjukan yang cocok dengan "${searchQuery}".`
              : timeFilter === "upcoming"
                ? "Belum ada jadwal pertunjukan aktif mendatang saat ini."
                : "Belum ada arsip pertunjukan yang telah berlalu."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event) => {
            const minPrice =
              event.tickets.length > 0
                ? Math.min(...event.tickets.map((t) => t.price))
                : 0;
            const totalStock = event.tickets.reduce(
              (sum, t) => sum + t.stockQuota,
              0,
            );
            const isPast = new Date(event.showDate).getTime() < nowMs;

            const eventDate = new Date(event.showDate);
            const dateStr = eventDate.toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
            });
            const timeStr = eventDate.toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <motion.div
                key={`${timeFilter}-${event.id}`}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <Interactive3DCard maxTilt={6} className="h-full">
                  <div
                    onClick={() => setSelectedEvent(event)}
                    className={`neu-out flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-white/80 transition-colors duration-200 hover:border-orange-300 ${
                      isPast ? "opacity-80" : ""
                    }`}
                  >
                    {/* Event Poster */}
                    {event.posterUrl && !brokenImages[event.id] ? (
                      <div className="relative aspect-video w-full overflow-hidden bg-zinc-200">
                        <Image
                          src={event.posterUrl}
                          alt={event.title}
                          fill
                          unoptimized
                          onError={() =>
                            setBrokenImages((prev) => ({
                              ...prev,
                              [event.id]: true,
                            }))
                          }
                          className="object-cover"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-video w-full items-center justify-center bg-[#fff1e6]">
                        <Ticket className="h-14 w-14 text-orange-500" />
                      </div>
                    )}

                    {/* Event Content */}
                    <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                      <div>
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span
                            className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase ${
                              isPast
                                ? "bg-zinc-200 text-zinc-700"
                                : totalStock <= 0
                                  ? "bg-red-100 text-red-700"
                                  : "bg-[#fff1e6] text-orange-600"
                            }`}
                          >
                            {isPast
                              ? "Selesai"
                              : totalStock <= 0
                                ? "Habis"
                                : `Sisa ${totalStock} Kursi`}
                          </span>
                        </div>

                        <h2 className="font-display line-clamp-2 text-xl font-bold leading-snug text-zinc-900">
                          {event.title}
                        </h2>

                        <div className="mt-4 space-y-2 text-xs text-zinc-600">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                            <span>{dateStr}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                            <span>{timeStr} WIB</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                            <span>Gedung Teater LTC Indonesia</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-zinc-200/80 pt-4">
                        <div>
                          <p className="text-[11px] font-medium text-zinc-500">
                            Mulai dari
                          </p>
                          <p className="font-sans text-base font-bold tabular-nums text-orange-600">
                            {new Intl.NumberFormat("id-ID", {
                              style: "currency",
                              currency: "IDR",
                              minimumFractionDigits: 0,
                            }).format(minPrice)}
                          </p>
                        </div>

                        <span
                          className={
                            isPast
                              ? "neu-sm rounded-xl px-4 py-2 text-xs font-bold text-zinc-500"
                              : "neu-btn-primary rounded-xl px-4 py-2 text-xs font-bold"
                          }
                        >
                          {isPast ? "Lihat Detail" : "Pilih Tiket"}
                        </span>
                      </div>
                    </div>
                  </div>
                </Interactive3DCard>
              </motion.div>
            );
          })}
        </div>
      )}

      {(() => {
        const activeSelectedEvent = selectedEvent
          ? events.find((e) => e.id === selectedEvent.id) ?? selectedEvent
          : null;
        return (
          activeSelectedEvent && (
            <EventDetailModal
              event={activeSelectedEvent}
              isOpen={Boolean(activeSelectedEvent)}
              isLoggedIn={isLoggedIn}
              isPastEvent={
                new Date(activeSelectedEvent.showDate).getTime() < nowMs
              }
              onRequireLogin={(eventId) => {
                setSelectedEvent(null);
                setAuthRedirectTarget(`/checkout/${eventId}`);
              }}
              onClose={() => setSelectedEvent(null)}
            />
          )
        );
      })()}

      <LoginRequiredModal
        isOpen={Boolean(authRedirectTarget)}
        onClose={() => setAuthRedirectTarget(null)}
        redirectTarget={authRedirectTarget || "/tiket"}
      />
    </>
  );
}
