"use client";

import { AlertCircle, Loader2, CheckCircle, Info } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  variant?: "danger" | "warning" | "success" | "info";
}

const VARIANT_CONFIG = {
  danger: {
    icon: <AlertCircle className="h-8 w-8 text-red-600" />,
    bgIcon: "bg-red-100",
    btnConfirm: "bg-red-600 hover:bg-red-700 text-white",
  },
  warning: {
    icon: <AlertCircle className="h-8 w-8 text-orange-500" />,
    bgIcon: "bg-orange-100",
    btnConfirm: "bg-orange-500 hover:bg-orange-600 text-white",
  },
  success: {
    icon: <CheckCircle className="h-8 w-8 text-emerald-600" />,
    bgIcon: "bg-emerald-100",
    btnConfirm: "bg-emerald-600 hover:bg-emerald-700 text-white",
  },
  info: {
    icon: <Info className="h-8 w-8 text-[#111827]" />,
    bgIcon: "bg-zinc-100",
    btnConfirm: "bg-[#111827] hover:bg-zinc-800 text-white",
  },
};

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Konfirmasi",
  cancelText = "Batal",
  isLoading = false,
  variant = "warning",
}: ConfirmModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, isLoading, onClose]);

  if (!isOpen || typeof document === "undefined") return null;

  const { icon, bgIcon, btnConfirm } = VARIANT_CONFIG[variant];

  return createPortal(
    <div
      className="fixed inset-0 z-[1100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      data-lenis-prevent
      data-lenis-prevent-wheel
      data-lenis-prevent-touch
    >
      <div
        className="absolute inset-0 bg-[#0b1324]/60 backdrop-blur-[3px] transition-opacity"
        onClick={() => !isLoading && onClose()}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/80 bg-white p-6 shadow-2xl sm:p-7">
        <div className="mb-4 flex justify-center">
          <div className={`flex h-16 w-16 items-center justify-center rounded-2xl ${bgIcon}`}>
            {icon}
          </div>
        </div>

        <h3 className="font-display mb-2 text-center text-xl font-bold text-[#111827]">
          {title}
        </h3>
        <p className="mb-6 text-center text-sm leading-relaxed text-zinc-600">
          {description}
        </p>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label={cancelText}
            className="neu-btn min-h-[44px] flex-1 cursor-pointer rounded-xl px-4 py-3 text-sm font-bold text-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${btnConfirm}`}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Memproses...
              </>
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
