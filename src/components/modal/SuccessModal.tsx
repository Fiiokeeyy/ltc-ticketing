"use client";

import { CheckCircle } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";

interface SuccessModalProps {
  isOpen: boolean;
  title: string;
  message: string;
}

export default function SuccessModal({
  isOpen,
  title,
  message,
}: SuccessModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[1150] flex items-center justify-center p-4"
      role="status"
      aria-live="polite"
      data-lenis-prevent
      data-lenis-prevent-wheel
      data-lenis-prevent-touch
    >
      <div
        className="absolute inset-0 bg-[#0b1324]/60 backdrop-blur-[3px] transition-opacity"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/80 bg-white p-8 shadow-2xl">
        <div className="mb-6 flex justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-100">
            <CheckCircle className="h-10 w-10 text-emerald-600" />
          </div>
        </div>

        <h2 className="font-display mb-3 text-center text-2xl font-bold text-[#111827]">
          {title}
        </h2>

        <p className="text-center text-sm leading-relaxed text-zinc-600 sm:text-base">
          {message}
        </p>

        <div className="mt-6 flex justify-center">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 animate-bounce rounded-full bg-orange-500 [animation-delay:-0.3s]" />
            <div className="h-2 w-2 animate-bounce rounded-full bg-orange-500 [animation-delay:-0.15s]" />
            <div className="h-2 w-2 animate-bounce rounded-full bg-orange-500" />
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
