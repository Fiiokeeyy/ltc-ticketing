import {
  ShieldCheck,
  CalendarDays,
  CreditCard,
  MailCheck,
  QrCode,
  ScanLine,
  ArrowRight,
  Check,
  Ticket,
} from "lucide-react";

/**
 * Multi-layered HTML/CSS + Vector 3D Isometric Decorative Tiles
 * Inspired by tactile physical UI tiles: extruded back plates, specular top highlights,
 * crisp surface depth, and floating corner status seals in LTC Indonesia's palette.
 */

export function Tile3DAccount() {
  return (
    <div className="group/tile relative flex h-20 w-20 items-center justify-center" aria-hidden="true">
      <div className="absolute h-14 w-14 translate-x-1.5 translate-y-1.5 rotate-6 rounded-2xl bg-slate-200/90 shadow-inner" />
      <div className="relative flex h-14 w-14 -rotate-3 items-center justify-center rounded-2xl border border-white/20 bg-[#111827] shadow-[0_12px_20px_-6px_rgba(17,24,39,0.45)] transition-transform duration-300 group-hover/tile:rotate-0 group-hover/tile:-translate-y-0.5">
        <div className="absolute inset-x-1.5 top-1 h-1 rounded-full bg-white/15" />
        <ShieldCheck className="h-6 w-6 text-white" strokeWidth={2.1} />
      </div>
      <div className="absolute right-1.5 bottom-1.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#f97316] text-white shadow-[0_6px_12px_rgba(249,115,22,0.4)]">
        <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.6} />
      </div>
    </div>
  );
}

export function Tile3DTicket() {
  return (
    <div className="group/tile relative flex h-20 w-20 items-center justify-center" aria-hidden="true">
      <div className="absolute h-12 w-15 translate-x-1.5 translate-y-1.5 rotate-6 rounded-2xl bg-[#c2410c]" />
      <div className="relative flex h-12 w-15 -rotate-3 items-center overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_12px_20px_-6px_rgba(15,23,42,0.2)] transition-transform duration-300 group-hover/tile:rotate-0">
        <div className="flex h-full w-5 items-center justify-center bg-[#f97316] text-white">
          <Ticket className="h-3.5 w-3.5" strokeWidth={2.3} />
        </div>
        <div className="flex flex-1 flex-col gap-1.5 px-2">
          <span className="h-1.5 w-6 rounded-full bg-[#111827]" />
          <span className="h-1.5 w-4 rounded-full bg-zinc-300" />
        </div>
      </div>
      <div className="absolute right-1.5 bottom-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#111827] text-orange-400 shadow-md">
        <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
      </div>
    </div>
  );
}

export function Tile3DQrPass() {
  return (
    <div className="group/tile relative flex h-20 w-20 items-center justify-center" aria-hidden="true">
      <div className="absolute h-14 w-14 translate-x-1.5 translate-y-1.5 rotate-6 rounded-2xl bg-slate-300/80" />
      <div className="relative flex h-14 w-14 -rotate-3 items-center justify-center rounded-2xl border border-white/15 bg-[#111827] shadow-[0_12px_20px_-6px_rgba(17,24,39,0.45)] transition-transform duration-300 group-hover/tile:rotate-0">
        <QrCode className="h-6 w-6 text-white" strokeWidth={2.1} />
      </div>
      <div className="absolute right-1.5 bottom-1.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#f97316] text-white shadow-[0_6px_12px_rgba(249,115,22,0.4)]">
        <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
      </div>
    </div>
  );
}

export function Tile3DShield() {
  return (
    <div className="relative flex h-16 w-16 items-center justify-center" aria-hidden="true">
      {/* Extruded Back Plate */}
      <div className="absolute h-12 w-12 translate-x-1.5 translate-y-1.5 rotate-6 rounded-2xl bg-[#111827] shadow-sm transition-transform duration-300 group-hover:rotate-12" />
      {/* Foreground Tactile Glass Tile */}
      <div className="relative flex h-12 w-12 -rotate-3 items-center justify-center rounded-2xl border border-orange-300/60 bg-[#f97316] text-white shadow-[0_10px_20px_-5px_rgba(249,115,22,0.48),inset_0_1px_1px_rgba(255,255,255,0.45)] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-0.5">
        <div className="pointer-events-none absolute inset-x-2 top-1 h-1 rounded-full bg-white/30" />
        <ShieldCheck className="h-6 w-6" strokeWidth={2.2} />
      </div>
      {/* Floating Micro Seal */}
      <span className="absolute right-0.5 bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#111827] text-orange-400 shadow-sm">
        <Check className="h-2.5 w-2.5" strokeWidth={3} />
      </span>
    </div>
  );
}

export function Tile3DCalendar() {
  return (
    <div className="relative flex h-16 w-16 items-center justify-center" aria-hidden="true">
      {/* Rear Depth Slab */}
      <div className="absolute h-12 w-12 translate-x-1.5 translate-y-1.5 rotate-6 rounded-2xl bg-slate-200 transition-transform duration-300 group-hover:rotate-12" />
      {/* Front White Calendar Cube */}
      <div className="relative flex h-12 w-12 -rotate-3 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_10px_18px_-5px_rgba(15,23,42,0.18)] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-0.5">
        <div className="flex h-3.5 w-full items-center justify-center gap-2 bg-[#f97316]">
          <span className="h-1 w-1 rounded-full bg-white/90" />
          <span className="h-1 w-1 rounded-full bg-white/90" />
        </div>
        <div className="flex flex-1 items-center justify-center text-[#111827]">
          <CalendarDays className="h-5 w-5" strokeWidth={2.1} />
        </div>
      </div>
      {/* Live Pulse Dot */}
      <span className="absolute right-0.5 bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#111827] shadow-sm">
        <span className="h-2 w-2 rounded-full bg-[#f97316]" />
      </span>
    </div>
  );
}

export function Tile3DPayment() {
  return (
    <div className="relative flex h-16 w-16 items-center justify-center" aria-hidden="true">
      {/* Back Orange Card */}
      <div className="absolute h-11 w-13 translate-x-1.5 translate-y-1.5 rotate-8 rounded-2xl bg-[#f97316] transition-transform duration-300 group-hover:rotate-12" />
      {/* Front Obsidian Card */}
      <div className="relative flex h-11 w-13 -rotate-3 flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-[#111827] p-2 text-white shadow-[0_10px_20px_-5px_rgba(17,24,39,0.42),inset_0_1px_1px_rgba(255,255,255,0.2)] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          <span className="h-2 w-3.5 rounded-sm bg-orange-400" />
          <CreditCard className="h-3.5 w-3.5 text-zinc-300" strokeWidth={2} />
        </div>
        <div className="flex items-center gap-1">
          <span className="h-1 w-4 rounded-full bg-white/40" />
          <span className="h-1 w-2 rounded-full bg-orange-500" />
        </div>
      </div>
    </div>
  );
}

export function Tile3DMailVerify() {
  return (
    <div className="relative flex h-16 w-16 items-center justify-center" aria-hidden="true">
      {/* Back Porcelain Plate */}
      <div className="absolute h-11 w-13 translate-x-1.5 translate-y-1.5 rotate-6 rounded-2xl bg-[#9a3412]/20 transition-transform duration-300 group-hover:rotate-12" />
      {/* Front Stage Orange Mail Cube */}
      <div className="relative flex h-11 w-13 -rotate-3 items-center justify-center rounded-2xl border border-orange-300/60 bg-[#f97316] text-white shadow-[0_10px_20px_-5px_rgba(249,115,22,0.45),inset_0_1px_1px_rgba(255,255,255,0.4)] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-0.5">
        <MailCheck className="h-5 w-5" strokeWidth={2.2} />
      </div>
      {/* Corner Dark Check Badge */}
      <span className="absolute right-0.5 bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#111827] text-orange-400 shadow-sm">
        <Check className="h-2.5 w-2.5" strokeWidth={3} />
      </span>
    </div>
  );
}

export function Tile3DETicketPrint() {
  return (
    <div className="relative flex h-16 w-16 items-center justify-center" aria-hidden="true">
      {/* Rear Pass Shadow */}
      <div className="absolute h-13 w-11 translate-x-1.5 translate-y-1.5 rotate-6 rounded-2xl bg-slate-200 transition-transform duration-300 group-hover:rotate-12" />
      {/* Front White Pass Tile */}
      <div className="relative flex h-13 w-11 -rotate-3 flex-col items-center justify-between rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-[0_10px_18px_-5px_rgba(15,23,42,0.18)] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-0.5">
        <span className="h-1.5 w-6 rounded-full bg-[#f97316]" />
        <QrCode className="h-5 w-5 text-[#111827]" strokeWidth={2.1} />
        <span className="h-1 w-5 rounded-full bg-zinc-300" />
      </div>
    </div>
  );
}

export function Tile3DStage() {
  return (
    <div className="relative flex h-16 w-16 items-center justify-center" aria-hidden="true">
      {/* Rear Orange Accent Layer */}
      <div className="absolute h-12 w-12 translate-x-1.5 translate-y-1.5 rotate-6 rounded-2xl bg-[#f97316]/85 transition-transform duration-300 group-hover:rotate-12" />
      {/* Front Obsidian Gate Scanner Cube */}
      <div className="relative flex h-12 w-12 -rotate-3 items-center justify-center rounded-2xl border border-white/15 bg-[#111827] text-white shadow-[0_10px_20px_-5px_rgba(17,24,39,0.45),inset_0_1px_1px_rgba(255,255,255,0.2)] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-0.5">
        <ScanLine className="h-5 w-5 text-white" strokeWidth={2.2} />
        <span className="absolute inset-x-2.5 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-[#f97316]" />
      </div>
    </div>
  );
}

export function PencilAnnotation({
  text,
  accent,
}: {
  text: string;
  accent?: string;
}) {
  return (
    <div className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-zinc-600 sm:text-base">
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-orange-500" aria-hidden="true">
        <path
          d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"
          fill="#fff1e6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-medium">{text}</span>
      {accent && (
        <span className="font-display inline-flex items-center gap-1 whitespace-nowrap font-bold italic text-orange-600">
          {accent}
          <svg viewBox="0 0 28 18" className="h-4 w-6 shrink-0 text-orange-500" aria-hidden="true">
            <path
              d="M2 4c8 0 14 3 19 10m0 0-5-1m5 1-1-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      )}
    </div>
  );
}
