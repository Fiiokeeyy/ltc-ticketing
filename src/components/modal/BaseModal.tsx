"use client";

import { ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

interface BaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
}

export default function BaseModal({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = "2xl",
}: BaseModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Prevent scrolling on body and close on Escape when modal is open
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  const maxWidthClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl",
    "3xl": "max-w-3xl",
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[1050] flex items-center justify-center bg-[#0b1324]/60 p-4 backdrop-blur-[3px] animate-in fade-in duration-200"
      data-lenis-prevent
      data-lenis-prevent-wheel
      data-lenis-prevent-touch
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidthClasses[maxWidth]} max-h-[90dvh] flex flex-col rounded-3xl border border-white/80 bg-white shadow-2xl animate-in zoom-in-95 duration-200`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4">
          <h2 className="font-display text-xl font-bold text-[#111827]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="neu-sm flex h-9 w-9 items-center justify-center rounded-xl text-zinc-600 transition-colors hover:text-[#111827] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body (Scrollable if content exceeds viewport) */}
        <div
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6"
        >
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
