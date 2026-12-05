"use client";

import { useState } from "react";
import Image from "next/image";
import { Calendar, Clock, Tag, Ticket, Receipt } from "lucide-react";
import AddEventModal from "@/components/admin/AddEventModal";
import DeleteEventButton from "@/components/admin/DeleteEventButton";
import ArchiveEventButton from "@/components/admin/ArchiveEventButton";

export interface AdminEventItem {
  id: string;
  title: string;
  description: string;
  posterUrl: string;
  showDateIso: string;
  isArchived: boolean;
  lowestPrice: number;
  ticketCount: number;
  txCount: number;
  tickets: Array<{
    categoryName: string;
    price: number;
    stockQuota: number;
  }>;
}

interface AdminEventsClientProps {
  events: AdminEventItem[];
  serverNowMs: number;
}

type EventFilter = "all" | "active" | "past" | "archived";

export default function AdminEventsClient({
  events,
  serverNowMs,
}: AdminEventsClientProps) {
  const [filter, setFilter] = useState<EventFilter>("all");
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const activeCount = events.filter(
    (e) => !e.isArchived && new Date(e.showDateIso).getTime() >= serverNowMs,
  ).length;
  const pastCount = events.filter(
    (e) => !e.isArchived && new Date(e.showDateIso).getTime() < serverNowMs,
  ).length;
  const archivedCount = events.filter((e) => e.isArchived).length;

  const filtered = events.filter((e) => {
    const isPast = new Date(e.showDateIso).getTime() < serverNowMs;
    if (filter === "active") return !e.isArchived && !isPast;
    if (filter === "past") return !e.isArchived && isPast;
    if (filter === "archived") return e.isArchived;
    return true;
  });

  const tabs: Array<{ id: EventFilter; label: string; count: number }> = [
    { id: "all", label: "Semua", count: events.length },
    { id: "active", label: "Aktif", count: activeCount },
    { id: "past", label: "Selesai", count: pastCount },
    { id: "archived", label: "Diarsipkan", count: archivedCount },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                filter === tab.id
                  ? "bg-[#111827] text-white"
                  : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
        <AddEventModal triggerType="add" />
      </div>

      {filtered.length === 0 ? (
        <div className="flex min-h-[320px] items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-white p-8">
          <div className="text-center">
            <Ticket className="mx-auto h-14 w-14 text-zinc-300" />
            <h3 className="mt-4 text-lg font-semibold text-zinc-900">
              Tidak ada pertunjukan di kategori ini
            </h3>
            <p className="mt-1.5 text-sm text-zinc-500">
              {filter === "archived"
                ? "Pertunjukan yang memiliki riwayat transaksi dapat diarsipkan agar tidak tampil di publik."
                : "Klik tombol Tambah Pertunjukan untuk membuat jadwal baru."}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((ev) => {
            const d = new Date(ev.showDateIso);
            const isPast = d.getTime() < serverNowMs;
            const statusLabel = ev.isArchived
              ? "Diarsipkan"
              : isPast
                ? "Selesai"
                : "Aktif";
            const statusClass = ev.isArchived
              ? "bg-zinc-200 text-zinc-700"
              : isPast
                ? "bg-amber-100 text-amber-800"
                : "bg-emerald-100 text-emerald-700";

            return (
              <div
                key={ev.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-zinc-100">
                  {ev.posterUrl && !brokenImages[ev.id] ? (
                    <Image
                      src={ev.posterUrl}
                      alt={ev.title}
                      fill
                      unoptimized
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [ev.id]: true }))
                      }
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-zinc-200">
                      <Ticket className="h-12 w-12 text-zinc-400" />
                    </div>
                  )}
                  <span
                    className={`absolute top-3 left-3 rounded-lg px-2.5 py-1 text-[11px] font-bold ${statusClass}`}
                  >
                    {statusLabel}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="line-clamp-2 text-base font-bold text-zinc-900">
                    {ev.title}
                  </h3>

                  <div className="mt-3 space-y-1.5 text-sm text-zinc-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 shrink-0 text-orange-500" />
                      <span className="truncate">
                        {d.toLocaleDateString("id-ID", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 shrink-0 text-orange-500" />
                      <span>
                        {d.toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        WIB
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 text-xs font-semibold">
                    {ev.ticketCount > 0 && (
                      <span className="inline-flex items-center gap-1.5 text-zinc-900">
                        <Tag className="h-3.5 w-3.5 text-emerald-600" />
                        Mulai Rp {ev.lowestPrice.toLocaleString("id-ID")}
                      </span>
                    )}
                    {ev.txCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-700">
                        <Receipt className="h-3 w-3 text-zinc-500" />
                        {ev.txCount} transaksi
                      </span>
                    )}
                  </div>

                  <div className="mt-auto flex items-center gap-2 border-t border-zinc-100 pt-3">
                    <AddEventModal
                      triggerType="edit"
                      initialData={{
                        id: ev.id,
                        title: ev.title,
                        description: ev.description,
                        posterUrl: ev.posterUrl,
                        showDate: ev.showDateIso,
                        tickets: ev.tickets,
                      }}
                    />
                    {ev.txCount > 0 || ev.isArchived ? (
                      <ArchiveEventButton
                        id={ev.id}
                        title={ev.title}
                        isArchived={ev.isArchived}
                        txCount={ev.txCount}
                      />
                    ) : (
                      <DeleteEventButton id={ev.id} />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
