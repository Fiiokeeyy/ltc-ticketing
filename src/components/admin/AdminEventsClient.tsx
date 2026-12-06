"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { Calendar, Clock, Tag, Ticket, Receipt, Search, Archive } from "lucide-react";
import AddEventModal from "@/components/admin/AddEventModal";
import DeleteEventButton from "@/components/admin/DeleteEventButton";
import ArchiveEventButton from "@/components/admin/ArchiveEventButton";
import ViewModeToggle, { AdminViewMode } from "@/components/admin/ViewModeToggle";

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
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<AdminViewMode>("card");
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  // Status rules:
  // - Past showDate (< now): automatically Selesai & Arsip (cannot manually archive/restore unless date edited to future)
  // - Upcoming showDate (>= now) & !isArchived: Aktif (live on public catalog)
  // - Upcoming showDate (>= now) & isArchived: Diarsipkan (paused/hidden upcoming show)
  const activeCount = events.filter(
    (e) => !e.isArchived && new Date(e.showDateIso).getTime() >= serverNowMs,
  ).length;
  const pastCount = events.filter(
    (e) => new Date(e.showDateIso).getTime() < serverNowMs,
  ).length;
  const archivedCount = events.filter(
    (e) => e.isArchived && new Date(e.showDateIso).getTime() >= serverNowMs,
  ).length;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((e) => {
      const isPast = new Date(e.showDateIso).getTime() < serverNowMs;
      if (filter === "active" && (e.isArchived || isPast)) return false;
      if (filter === "past" && !isPast) return false;
      if (filter === "archived" && (!e.isArchived || isPast)) return false;
      if (q && !e.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [events, filter, searchQuery, serverNowMs]);

  const tabs: Array<{ id: EventFilter; label: string; count: number }> = [
    { id: "all", label: "Semua", count: events.length },
    { id: "active", label: "Aktif", count: activeCount },
    { id: "past", label: "Selesai & Arsip", count: pastCount },
    { id: "archived", label: "Disembunyikan", count: archivedCount },
  ];

  const getEventStatusMeta = (ev: AdminEventItem) => {
    const isPast = new Date(ev.showDateIso).getTime() < serverNowMs;
    if (isPast) {
      return {
        label: "Selesai & Arsip",
        className: "bg-amber-100 text-amber-800",
        isPast: true,
      };
    }
    if (ev.isArchived) {
      return {
        label: "Disembunyikan",
        className: "bg-zinc-200 text-zinc-700",
        isPast: false,
      };
    }
    return {
      label: "Aktif",
      className: "bg-emerald-100 text-emerald-700",
      isPast: false,
    };
  };

  const renderEventActions = (ev: AdminEventItem, isPast: boolean) => (
    <>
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
      {isPast ? (
        ev.txCount === 0 ? (
          <DeleteEventButton id={ev.id} />
        ) : (
          <span
            title="Pertunjukan telah selesai dan otomatis diarsipkan demi menjaga riwayat transaksi"
            className="neu-in inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold text-zinc-500"
          >
            <Archive className="h-3.5 w-3.5 text-zinc-400" />
            Arsip Riwayat
          </span>
        )
      ) : ev.txCount > 0 || ev.isArchived ? (
        <ArchiveEventButton
          id={ev.id}
          title={ev.title}
          isArchived={ev.isArchived}
          txCount={ev.txCount}
        />
      ) : (
        <DeleteEventButton id={ev.id} />
      )}
    </>
  );

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="neu-out space-y-4 rounded-3xl bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-100 pb-4">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`font-sans min-h-[38px] rounded-xl px-4 py-2 text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                  filter === tab.id
                    ? "bg-[#111827] text-white shadow-xs"
                    : "bg-[#f8fafc] text-zinc-700 hover:bg-zinc-200/70"
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ViewModeToggle value={viewMode} onChange={setViewMode} />
            <AddEventModal triggerType="add" />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul pertunjukan teater..."
              aria-label="Cari pertunjukan"
              className="neu-in w-full rounded-xl py-2.5 pr-4 pl-10 text-sm text-[#111827] placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-400/50"
            />
          </div>

          <p className="font-sans text-xs font-semibold tabular-nums text-zinc-500">
            Menampilkan {filtered.length} pertunjukan
          </p>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex min-h-[320px] items-center justify-center rounded-3xl border-2 border-dashed border-zinc-300 bg-white p-8">
          <div className="text-center">
            <Ticket className="mx-auto h-14 w-14 text-zinc-300" />
            <h3 className="font-display mt-4 text-lg font-bold text-[#111827]">
              Tidak ada pertunjukan ditemukan
            </h3>
            <p className="mt-1.5 text-sm text-zinc-500">
              {filter === "archived"
                ? "Pertunjukan aktif yang diarsipkan sementara akan muncul di sini sebelum jadwal tampilnya lewat."
                : filter === "past"
                  ? "Pertunjukan yang tanggal pementasannya telah lewat otomatis masuk ke daftar Selesai & Arsip."
                  : "Coba ubah filter pencarian atau klik Tambah Pertunjukan untuk membuat jadwal baru."}
            </p>
          </div>
        </div>
      ) : viewMode === "card" ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((ev) => {
            const d = new Date(ev.showDateIso);
            const status = getEventStatusMeta(ev);

            return (
              <div
                key={ev.id}
                className="neu-out group flex flex-col overflow-hidden rounded-3xl bg-white"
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
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-zinc-200">
                      <Ticket className="h-12 w-12 text-zinc-400" />
                    </div>
                  )}
                  <span
                    className={`absolute top-3 left-3 rounded-lg px-2.5 py-1 text-[11px] font-bold ${status.className}`}
                  >
                    {status.label}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display line-clamp-2 text-base font-bold text-[#111827]">
                    {ev.title}
                  </h3>

                  <div className="font-sans mt-3 space-y-1.5 text-xs tabular-nums text-zinc-600">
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

                  <div className="font-sans mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 text-xs font-semibold tabular-nums">
                    {ev.ticketCount > 0 && (
                      <span className="inline-flex items-center gap-1.5 text-orange-600">
                        <Tag className="h-3.5 w-3.5 text-orange-500" />
                        Mulai Rp {ev.lowestPrice.toLocaleString("id-ID")}
                      </span>
                    )}
                    {ev.txCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#f8fafc] px-2 py-0.5 text-[11px] text-zinc-700 ring-1 ring-zinc-200/80">
                        <Receipt className="h-3 w-3 text-zinc-500" />
                        {ev.txCount} transaksi
                      </span>
                    )}
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-3">
                    {renderEventActions(ev, status.isPast)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="neu-out overflow-hidden rounded-3xl bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-zinc-200/80 bg-[#f8fafc] text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Pertunjukan</th>
                  <th className="px-4 py-3.5">Jadwal &amp; Jam</th>
                  <th className="px-4 py-3.5">Mulai Harga</th>
                  <th className="px-4 py-3.5">Transaksi</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filtered.map((ev) => {
                  const d = new Date(ev.showDateIso);
                  const status = getEventStatusMeta(ev);
                  return (
                    <tr
                      key={ev.id}
                      className="transition-colors hover:bg-[#f8fafc]/80"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-xl bg-zinc-100">
                            {ev.posterUrl && !brokenImages[ev.id] ? (
                              <Image
                                src={ev.posterUrl}
                                alt={ev.title}
                                fill
                                unoptimized
                                onError={() =>
                                  setBrokenImages((prev) => ({
                                    ...prev,
                                    [ev.id]: true,
                                  }))
                                }
                                className="object-cover"
                                sizes="80px"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-zinc-200">
                                <Ticket className="h-5 w-5 text-zinc-400" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-display line-clamp-1 font-bold text-[#111827]">
                              {ev.title}
                            </p>
                            <p className="font-sans text-xs tabular-nums text-zinc-500">
                              {ev.ticketCount} kategori kursi
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="font-sans px-4 py-3.5 text-xs tabular-nums text-zinc-700">
                        <p className="font-semibold text-[#111827]">
                          {d.toLocaleDateString("id-ID", {
                            weekday: "short",
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                        <p className="text-zinc-500">
                          {d.toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          WIB
                        </p>
                      </td>

                      <td className="font-sans px-4 py-3.5 text-xs font-extrabold tabular-nums text-orange-600">
                        {ev.ticketCount > 0
                          ? `Rp ${ev.lowestPrice.toLocaleString("id-ID")}`
                          : "-"}
                      </td>

                      <td className="font-sans px-4 py-3.5 text-xs font-semibold tabular-nums text-zinc-700">
                        {ev.txCount} transaksi
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          {renderEventActions(ev, status.isPast)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
