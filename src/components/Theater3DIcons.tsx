/**
 * Standalone Isometric 3D Decorative Icons (NO outer cover card, Solid Colors Only, Zero Gradients).
 * Crafted with multi-plane 3D extrusions, specular edges, and soft floor shadow.
 */

export function Tile3DAccount() {
  return (
    <div className="relative flex h-24 w-24 items-center justify-center">
      <svg
        viewBox="0 0 88 88"
        className="h-24 w-24 drop-shadow-[0_14px_16px_rgba(15,23,42,0.16)]"
        aria-hidden="true"
      >
        {/* 3D Extruded Back Slab */}
        <path d="M22 16h44a8 8 0 0 1 8 8v38a8 8 0 0 1-8 8H22l-6-5V21l6-5z" fill="#334155" />
        {/* 3D Right & Bottom Thickness */}
        <path d="M62 12l8 5v44l-8 5V12z" fill="#0f172a" />
        {/* Main Front Card */}
        <rect x="14" y="12" width="48" height="50" rx="10" fill="#1e293b" />
        {/* Specular Top Edge */}
        <rect x="18" y="15" width="40" height="4" rx="2" fill="#475569" />
        {/* 3D Avatar */}
        <circle cx="38" cy="30" r="8" fill="#cbd5e1" />
        <circle cx="37" cy="29" r="8" fill="#ffffff" />
        <path d="M24 50c0-7.2 6.2-11.5 14-11.5S52 42.8 52 50" fill="#ffffff" />
        {/* Floating 3D Orange Orb */}
        <circle cx="62" cy="61" r="13" fill="#9a3412" />
        <circle cx="59" cy="58" r="13" fill="#f97316" />
        <path
          d="M54 58h10m-4-4 4 4-4 4"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    </div>
  );
}

export function Tile3DTicket() {
  return (
    <div className="relative flex h-24 w-24 items-center justify-center">
      <svg
        viewBox="0 0 88 88"
        className="h-24 w-24 drop-shadow-[0_14px_16px_rgba(15,23,42,0.16)]"
        aria-hidden="true"
      >
        {/* 3D Ticket Stack Layers */}
        <rect x="20" y="27" width="54" height="38" rx="9" fill="#9a3412" />
        <rect x="16" y="23" width="54" height="38" rx="9" fill="#fb923c" />
        {/* Main Front Ticket */}
        <rect
          x="11"
          y="18"
          width="54"
          height="38"
          rx="9"
          fill="#ffffff"
          stroke="#111827"
          strokeWidth="2.6"
        />
        {/* Left Orange Stub */}
        <rect x="11" y="18" width="17" height="38" rx="6" fill="#f97316" />
        <line x1="28" y1="22" x2="28" y2="52" stroke="#111827" strokeWidth="2" strokeDasharray="3 3" />
        <line x1="35" y1="30" x2="57" y2="30" stroke="#111827" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="35" y1="39" x2="51" y2="39" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
        {/* 3D Floating Dark Check Orb */}
        <circle cx="64" cy="59" r="12" fill="#020617" />
        <circle cx="61" cy="56" r="12" fill="#1e293b" />
        <path d="M56 56l3.2 3.2 5.8-5.8" stroke="#f97316" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    </div>
  );
}

export function Tile3DQrPass() {
  return (
    <div className="relative flex h-24 w-24 items-center justify-center">
      <svg
        viewBox="0 0 88 88"
        className="h-24 w-24 drop-shadow-[0_14px_16px_rgba(15,23,42,0.16)]"
        aria-hidden="true"
      >
        {/* 3D Extruded Pass Depth */}
        <rect x="20" y="20" width="52" height="52" rx="13" fill="#0f172a" />
        <rect x="16" y="16" width="52" height="52" rx="13" fill="#1e293b" />
        <rect x="12" y="12" width="52" height="52" rx="13" fill="#111827" />
        {/* QR Matrix */}
        <rect x="21" y="21" width="13" height="13" rx="3" fill="#ffffff" />
        <rect x="41" y="21" width="13" height="13" rx="3" fill="#ffffff" />
        <rect x="21" y="41" width="13" height="13" rx="3" fill="#ffffff" />
        <rect x="41" y="41" width="13" height="13" rx="3" fill="#f97316" />
        {/* 3D Floating Seal */}
        <circle cx="65" cy="63" r="12" fill="#9a3412" />
        <circle cx="62" cy="60" r="12" fill="#f97316" />
        <path d="M57 60l3.2 3.2 5.8-5.8" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    </div>
  );
}

export function Tile3DShield() {
  return (
    <svg
      viewBox="0 0 60 60"
      className="h-14 w-14 drop-shadow-[0_10px_12px_rgba(15,23,42,0.16)]"
      aria-hidden="true"
    >
      <path d="M33 9l18 6.5v14c0 12-7.5 22-18 25-10.5-3-18-13-18-25v-14L33 9z" fill="#334155" />
      <path d="M29 6l18 6.5v14c0 12-7.5 22-18 25-10.5-3-18-13-18-25v-14L29 6z" fill="#111827" />
      <path d="M29 11l13 4.6v11c0 9-5.2 16.5-13 19.2V11z" fill="#f97316" />
      <path d="M22 28l4.5 4.5L37 22" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export function Tile3DCalendar() {
  return (
    <svg
      viewBox="0 0 60 60"
      className="h-14 w-14 drop-shadow-[0_10px_12px_rgba(15,23,42,0.16)]"
      aria-hidden="true"
    >
      <rect x="13" y="15" width="40" height="36" rx="8" fill="#94a3b8" />
      <rect x="8" y="10" width="40" height="36" rx="8" fill="#ffffff" stroke="#111827" strokeWidth="2.4" />
      <rect x="8" y="10" width="40" height="12" rx="6" fill="#f97316" />
      <rect x="14" y="28" width="8" height="8" rx="2" fill="#111827" />
      <rect x="25" y="28" width="8" height="8" rx="2" fill="#cbd5e1" />
      <rect x="36" y="28" width="6" height="8" rx="2" fill="#cbd5e1" />
    </svg>
  );
}

export function Tile3DPayment() {
  return (
    <svg
      viewBox="0 0 60 60"
      className="h-14 w-14 drop-shadow-[0_10px_12px_rgba(15,23,42,0.16)]"
      aria-hidden="true"
    >
      <rect x="13" y="18" width="40" height="28" rx="7" fill="#334155" />
      <rect x="8" y="13" width="40" height="28" rx="7" fill="#111827" />
      <rect x="8" y="20" width="40" height="6" fill="#f97316" />
      <rect x="14" y="30" width="12" height="5" rx="2" fill="#ffffff" />
      <circle cx="39" cy="33" r="4" fill="#f97316" />
    </svg>
  );
}

export function Tile3DMailVerify() {
  return (
    <svg
      viewBox="0 0 60 60"
      className="h-14 w-14 drop-shadow-[0_10px_12px_rgba(15,23,42,0.16)]"
      aria-hidden="true"
    >
      <rect x="13" y="17" width="40" height="30" rx="7" fill="#9a3412" />
      <rect x="8" y="12" width="40" height="30" rx="7" fill="#f97316" />
      <path d="M10 15l18 13L46 15" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="46" cy="41" r="9" fill="#0f172a" />
      <circle cx="44" cy="39" r="9" fill="#111827" />
      <path d="M40 39l2.6 2.6 5-5" fill="none" stroke="#f97316" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Tile3DETicketPrint() {
  return (
    <svg
      viewBox="0 0 60 60"
      className="h-14 w-14 drop-shadow-[0_10px_12px_rgba(15,23,42,0.16)]"
      aria-hidden="true"
    >
      <rect x="16" y="11" width="31" height="41" rx="6" fill="#cbd5e1" />
      <rect x="11" y="7" width="31" height="41" rx="6" fill="#ffffff" stroke="#111827" strokeWidth="2.4" />
      <rect x="16" y="13" width="21" height="7" rx="2.5" fill="#f97316" />
      <rect x="16" y="25" width="9" height="9" rx="2" fill="#111827" />
      <rect x="28" y="25" width="9" height="3.5" rx="1.5" fill="#94a3b8" />
      <rect x="28" y="31" width="9" height="3.5" rx="1.5" fill="#94a3b8" />
    </svg>
  );
}

export function Tile3DStage() {
  return (
    <svg
      viewBox="0 0 60 60"
      className="h-14 w-14 drop-shadow-[0_10px_12px_rgba(15,23,42,0.16)]"
      aria-hidden="true"
    >
      <rect x="13" y="16" width="40" height="31" rx="7" fill="#334155" />
      <rect x="8" y="11" width="40" height="31" rx="7" fill="#111827" />
      <path d="M8 11h12c0 10-4.5 17-12 19V11z" fill="#f97316" />
      <path d="M48 11H36c0 10 4.5 17 12 19V11z" fill="#f97316" />
      <rect x="16" y="37" width="24" height="5" rx="2.5" fill="#e2e8f0" />
    </svg>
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
