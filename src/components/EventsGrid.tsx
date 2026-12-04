"use client";

import { useState } from "react";
import { Calendar, Clock, MapPin, Ticket, Search } from "lucide-react";
import Image from "next/image";
import EventDetailModal from "./EventDetailModal";
import LoginRequiredModal from "@/components/modal/LoginRequiredModal";
import Interactive3DCard from "@/components/motion/Interactive3DCard";
import {
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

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
}

export default function EventsGrid({ events, isLoggedIn = false }: EventsGridProps) {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [authRedirectTarget, setAuthRedirectTarget] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const filteredEvents = events.filter((ev) =>
    ev.title.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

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
      {/* Search Bar */}
      <div className="mb-10 flex flex-col items-center justify-between gap-4 sm:flex-row">
        <p className="text-sm font-semibold text-zinc-600">
          Menampilkan{" "}
          <span className="font-mono font-bold text-zinc-900">
            {filteredEvents.length}
          </span>{" "}
          pertunjukan
        </p>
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
            Tidak ada pertunjukan yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
          </p>
        </div>
      ) : (
        <StaggerContainer className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event) => {
            const minPrice =
              event.tickets.length > 0
                ? Math.min(...event.tickets.map((t) => t.price))
                : 0;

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
              <StaggerItem key={event.id}>
                <Interactive3DCard maxTilt={6} className="h-full">
                  <div
                    onClick={() => setSelectedEvent(event)}
                    className="neu-out flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-white/80 transition-colors duration-200 hover:border-orange-300"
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

                      <div className="mt-6 flex items-center justify-between border-t border-zinc-300/60 pt-4">
                        <div>
                          <p className="text-[11px] font-medium text-zinc-500">
                            Mulai dari
                          </p>
                          <p className="font-mono text-base font-bold text-orange-600">
                            {new Intl.NumberFormat("id-ID", {
                              style: "currency",
                              currency: "IDR",
                              minimumFractionDigits: 0,
                            }).format(minPrice)}
                          </p>
                        </div>

                        <span className="neu-btn-primary rounded-xl px-4 py-2 text-xs font-bold">
                          Pilih Tiket
                        </span>
                      </div>
                    </div>
                  </div>
                </Interactive3DCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}

      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          isOpen={Boolean(selectedEvent)}
          isLoggedIn={isLoggedIn}
          onRequireLogin={(eventId) => {
            setSelectedEvent(null);
            setAuthRedirectTarget(`/checkout/${eventId}`);
          }}
          onClose={() => setSelectedEvent(null)}
        />
      )}

      <LoginRequiredModal
        isOpen={Boolean(authRedirectTarget)}
        onClose={() => setAuthRedirectTarget(null)}
        redirectTarget={authRedirectTarget || "/tiket"}
      />
    </>
  );
}
