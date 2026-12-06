"use client";

import { ReactNode } from "react";
import { ParallaxLayer } from "@/components/motion/MotionPrimitives";

interface AdminHeroSectionProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export default function AdminHeroSection({
  title,
  description,
  actions,
}: AdminHeroSectionProps) {
  return (
    <header className="sticky top-0 z-30 overflow-hidden border-b border-zinc-200/80 bg-white/95 px-4 py-4 shadow-[0_6px_18px_rgba(15,23,42,0.04)] backdrop-blur-md sm:px-6 lg:px-8">
      {/* Subtle Parallax Architectural Ring Accent */}
      <ParallaxLayer
        offset={18}
        className="pointer-events-none absolute -top-12 right-12 opacity-40"
      >
        <svg viewBox="0 0 240 140" className="h-32 w-56 text-orange-200" aria-hidden="true">
          <circle
            cx="120"
            cy="70"
            r="56"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeDasharray="5 7"
          />
        </svg>
      </ParallaxLayer>

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pr-12 lg:pr-0">
        <div className="min-w-0">
          <h1 className="font-display truncate text-xl font-bold tracking-tight text-[#111827] sm:text-2xl">
            {title}
          </h1>
          {description && (
            <p className="mt-0.5 truncate text-xs font-medium text-zinc-500 sm:text-sm">
              {description}
            </p>
          )}
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
        )}
      </div>
    </header>
  );
}
