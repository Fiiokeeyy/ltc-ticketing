"use client";

import { LayoutGrid, List } from "lucide-react";

export type AdminViewMode = "card" | "list";

interface ViewModeToggleProps {
  value: AdminViewMode;
  onChange: (mode: AdminViewMode) => void;
}

export default function ViewModeToggle({
  value,
  onChange,
}: ViewModeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Pilih mode tampilan"
      className="neu-in inline-flex rounded-xl p-1"
    >
      <button
        type="button"
        onClick={() => onChange("card")}
        aria-pressed={value === "card"}
        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
          value === "card"
            ? "neu-sm text-[#111827]"
            : "text-zinc-500 hover:text-[#111827]"
        }`}
      >
        <LayoutGrid className="h-3.5 w-3.5 text-orange-500" />
        Kartu
      </button>
      <button
        type="button"
        onClick={() => onChange("list")}
        aria-pressed={value === "list"}
        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
          value === "list"
            ? "neu-sm text-[#111827]"
            : "text-zinc-500 hover:text-[#111827]"
        }`}
      >
        <List className="h-3.5 w-3.5 text-orange-500" />
        Daftar
      </button>
    </div>
  );
}
