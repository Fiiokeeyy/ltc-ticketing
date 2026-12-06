"use client";

import { X, Calendar, Clock, MapPin, Ticket } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

//Types
interface TicketCategory {
  id: string;
  categoryName: string;
  price: number;
  stockQuota: number;
}
interface Event {
  id: string;
  title: string;
  description: string | null;
  posterUrl: string | null;
  showDate: Date;
  tickets: TicketCategory[];
}
interface EventDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event;
  isLoggedIn?: boolean;
  isPastEvent?: boolean;
  onRequireLogin?: (eventId: string) => void;
}

//Animation phase
type AnimPhase = "unmounted" | "entering" | "entered" | "exiting";

//Custom hook
function useModalAnimation(isOpen: boolean) {
  const [phase, setPhase] = useState<AnimPhase>("unmounted");

  //Scroll-lock
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Animation phase transitions — all setState in async callbacks.
  useEffect(() => {
    let raf1: number;
    let raf2: number;
    let timer: ReturnType<typeof setTimeout>;

    if (isOpen) {
      raf1 = requestAnimationFrame(() => {
        setPhase("entering");
        raf2 = requestAnimationFrame(() => setPhase("entered"));
      });
    } else {
      raf1 = requestAnimationFrame(() => setPhase("exiting"));
      timer = setTimeout(() => setPhase("unmounted"), 310);
    }

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      clearTimeout(timer);
    };
  }, [isOpen]);

  // ESC key
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
      }
      void e;
    };
    return () => void handleEsc;
  }, [isOpen]);

  const isIn = phase === "entered";
  const isMounted = phase !== "unmounted";

  return { phase, isIn, isMounted };
}

export default function EventDetailModal({
  isOpen,
  onClose,
  event,
  isLoggedIn = true,
  isPastEvent = false,
  onRequireLogin,
}: EventDetailModalProps) {
  const { isIn, isMounted } = useModalAnimation(isOpen);

  // ESC key — kept here so onClose is in scope without stale closure issues
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  if (!isMounted) return null;

  // Derived display values
  const eventDate = new Date(event.showDate);
  const dateStr = eventDate.toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const timeStr = eventDate.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const minPrice = event.tickets.length > 0
    ? Math.min(...event.tickets.map((t) => t.price))
    : 0;

  // Animation styles
  const backdropStyle: React.CSSProperties = {
    transition: "opacity 300ms ease",
    opacity: isIn ? 1 : 0,
  };
  const mobileCardStyle: React.CSSProperties = {
    transition: "transform 300ms cubic-bezier(0.32,0.72,0,1), opacity 300ms ease",
    transform: isIn ? "translateY(0)" : "translateY(100%)",
    opacity: isIn ? 1 : 0,
    maxHeight: "92dvh",
  };
  const desktopCardStyle: React.CSSProperties = {
    transition: "transform 280ms cubic-bezier(0.34,1.56,0.64,1), opacity 250ms ease",
    transform: isIn ? "scale(1) translateY(0)" : "scale(0.95) translateY(10px)",
    opacity: isIn ? 1 : 0,
    height: "min(86dvh, 660px)",
    maxHeight: "min(86dvh, 660px)",
  };

  return createPortal(
    <div
      className="fixed inset-0 z-9999"
      aria-modal="true"
      role="dialog"
      aria-label={event.title}
      data-lenis-prevent
      data-lenis-prevent-wheel
      data-lenis-prevent-touch
    >
      {/*Backdrop*/}
      <div
        className="absolute inset-0 cursor-pointer"
        style={backdropStyle}
        onClick={onClose}
      >
        <div className="absolute inset-0 bg-black/55" />
        <div className="absolute inset-0 backdrop-blur-[6px]" />
      </div>

      {/*Mobile card: bottom sheet*/}
      <div
        className="sm:hidden absolute bottom-0 left-0 right-0 z-10 flex flex-col overflow-hidden rounded-t-[28px] bg-white shadow-[0_-8px_40px_rgba(0,0,0,0.18)]"
        style={mobileCardStyle}
        onClick={(e) => e.stopPropagation()}
      >
        <ModalContent
          event={event}
          dateStr={dateStr}
          timeStr={timeStr}
          minPrice={minPrice}
          isMobile
          onClose={onClose}
          isLoggedIn={isLoggedIn}
          isPastEvent={isPastEvent}
          onRequireLogin={onRequireLogin}
        />
      </div>

      {/*Desktop card: centered dialog*/}
      <div className="hidden sm:flex absolute inset-0 items-center justify-center p-6 pointer-events-none">
        <div
          className="pointer-events-auto relative flex flex-col sm:flex-row overflow-hidden rounded-3xl bg-white shadow-[0_24px_80px_rgba(0,0,0,0.22)] w-full max-w-3xl lg:max-w-4xl"
          style={desktopCardStyle}
          onClick={(e) => e.stopPropagation()}
        >
          <ModalContent
            event={event}
            dateStr={dateStr}
            timeStr={timeStr}
            minPrice={minPrice}
            isMobile={false}
            onClose={onClose}
            isLoggedIn={isLoggedIn}
            isPastEvent={isPastEvent}
            onRequireLogin={onRequireLogin}
          />
        </div>
      </div>
    </div>,
    document.body
  );
}

//Modal body — shared between mobile and desktop cards
interface ModalContentProps {
  event: Event;
  dateStr: string;
  timeStr: string;
  minPrice: number;
  isMobile: boolean;
  onClose: () => void;
  isLoggedIn: boolean;
  isPastEvent: boolean;
  onRequireLogin?: (eventId: string) => void;
}

function ModalContent({
  event,
  dateStr,
  timeStr,
  minPrice,
  isMobile,
  onClose,
  isLoggedIn,
  isPastEvent,
  onRequireLogin,
}: ModalContentProps) {
  const [posterError, setPosterError] = useState(false);

  return (
    <>
      {/* Absolute Close button (Shared) */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup modal"
        className="neu-sm absolute right-4 top-4 z-40 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-zinc-700 hover:text-zinc-950"
      >
        <X className="h-4 w-4" />
      </button>

      {/* Main Container: Stack on Mobile, Side-by-side on Desktop */}
      <div className="flex flex-1 flex-col sm:flex-row w-full h-full min-h-0">
        
        {/* LEFT COLUMN: Poster & Mobile Header */}
        <div className="relative shrink-0 sm:w-5/12 lg:w-[45%] bg-zinc-100 flex flex-col">
          {/* Drag handle — mobile only (absolute over poster) */}
          {isMobile && (
            <div className="absolute left-0 right-0 top-3 z-40 flex justify-center pointer-events-none">
              <div className="h-1.5 w-12 rounded-full bg-white/60 backdrop-blur-md shadow-sm" />
            </div>
          )}

          {event.posterUrl && !posterError ? (
            <div className="relative h-48 sm:h-full w-full">
              <Image
                src={event.posterUrl}
                alt={event.title}
                fill
                unoptimized
                onError={() => setPosterError(true)}
                className="object-cover sm:object-center transition-transform duration-700 hover:scale-105"
                sizes="(max-width: 640px) 100vw, 45vw"
                priority
              />
              <div className="absolute inset-0 bg-black/50 sm:hidden" />
              <div className="absolute bottom-0 left-0 right-0 p-5 sm:hidden">
                <h2 className="text-xl font-extrabold leading-snug tracking-tight text-white drop-shadow-lg">{event.title}</h2>
              </div>
            </div>
          ) : (
            <div className="flex h-40 sm:h-full w-full flex-col items-center justify-center bg-[#fff1e6] p-5 text-center">
              <Ticket className="mb-3 h-12 w-12 text-orange-500 sm:mb-4 sm:h-16 sm:w-16" />
              <h2 className="text-xl font-extrabold leading-tight text-orange-950 sm:hidden">{event.title}</h2>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Content & Footer */}
        <div className="flex flex-1 flex-col min-h-0 min-w-0 bg-white">
          {/* Scrollable info area */}
          <div
            data-lenis-prevent
            data-lenis-prevent-wheel
            data-lenis-prevent-touch
            className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-7"
          >
            {/* Desktop Title */}
            <div className="hidden sm:block mb-5 pr-8">
              <h2 className="font-display text-2xl font-bold text-[#111827] leading-tight lg:text-3xl">{event.title}</h2>
            </div>

            {/* Info rows */}
            <div className="grid grid-cols-1 gap-2.5">
              <InfoRow icon={<Calendar className="h-4 w-4 text-orange-500" />} label="Tanggal" value={dateStr} />
              <InfoRow icon={<Clock className="h-4 w-4 text-orange-500" />}    label="Waktu"   value={`${timeStr} WIB`} />
              <InfoRow icon={<MapPin className="h-4 w-4 text-orange-500" />}   label="Lokasi"  value="LTC Indonesia" />
            </div>

            {/* Sinopsis */}
            {event.description && (
              <div className="mt-6">
                <SectionLabel>Sinopsis</SectionLabel>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600">{event.description}</p>
              </div>
            )}

            {/* Kategori Tiket */}
            {event.tickets.length > 0 && (
              <div className="mt-6 pb-2">
                <SectionLabel>Kategori Tiket</SectionLabel>
                <div className="mt-3 space-y-2.5">
                  {event.tickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="neu-in flex items-center justify-between rounded-2xl px-4 py-3.5"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#111827]">{ticket.categoryName}</p>
                        <p className="mt-0.5 text-[11px] font-medium text-zinc-500">
                          {ticket.stockQuota > 0 ? `${ticket.stockQuota} tiket tersedia` : "Habis terjual"}
                        </p>
                      </div>
                      <p className="font-sans text-sm font-extrabold tabular-nums text-orange-600 sm:text-base">
                        Rp {ticket.price.toLocaleString("id-ID")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sticky footer attached to the bottom of the right column */}
          <div className="shrink-0 flex items-center justify-between gap-3 border-t border-zinc-100 bg-white/95 px-5 py-4 sm:px-7">
            {event.tickets.length > 0 ? (
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Mulai dari</p>
                <p className="text-lg font-black leading-tight text-orange-500 lg:text-xl">
                  Rp {minPrice.toLocaleString("id-ID")}
                </p>
              </div>
            ) : (
              <p className="text-sm font-medium text-zinc-400">Tiket tidak tersedia</p>
            )}

            {isPastEvent ? (
              <span className="shrink-0 rounded-xl bg-zinc-200 px-5 py-3 text-xs font-bold text-zinc-600">
                Pertunjukan Selesai
              </span>
            ) : isLoggedIn ? (
              <Link
                href={`/checkout/${event.id}`}
                onClick={onClose}
                className="neu-btn-primary shrink-0 flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold"
              >
                <Ticket className="h-4 w-4" />
                <span>Beli Tiket</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => onRequireLogin?.(event.id)}
                className="neu-btn-primary shrink-0 flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold cursor-pointer"
              >
                <Ticket className="h-4 w-4" />
                <span>Beli Tiket</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

//Sub-components
function InfoRow({
  icon,
  label,
  value,
  truncate = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  truncate?: boolean;
}) {
  return (
    <div className="neu-in flex items-center gap-3 rounded-2xl px-3.5 py-2.5">
      <span className="neu-sm flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">{label}</p>
        <p className={`text-sm font-semibold text-[#111827] ${truncate ? "truncate" : ""}`}>{value}</p>
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-3.5 w-1 rounded-full bg-orange-500" />
      <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-950">{children}</h3>
    </div>
  );
}
