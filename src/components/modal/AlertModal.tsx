"use client";

import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";

interface AlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  buttonText?: string;
  variant?: "error" | "warning" | "success" | "info";
}

const ALERT_VARIANTS = {
  error: {
    icon: <AlertCircle className="h-7 w-7 text-red-600" />,
    iconBg: "bg-red-100",
    btn: "bg-red-600 hover:bg-red-700 text-white",
  },
  warning: {
    icon: <AlertTriangle className="h-7 w-7 text-amber-600" />,
    iconBg: "bg-amber-100",
    btn: "bg-orange-500 hover:bg-orange-600 text-white",
  },
  success: {
    icon: <CheckCircle2 className="h-7 w-7 text-emerald-600" />,
    iconBg: "bg-emerald-100",
    btn: "bg-[#111827] hover:bg-zinc-800 text-white",
  },
  info: {
    icon: <Info className="h-7 w-7 text-zinc-700" />,
    iconBg: "bg-zinc-100",
    btn: "bg-[#111827] hover:bg-zinc-800 text-white",
  },
};

export default function AlertModal({
  isOpen,
  onClose,
  title,
  message,
  buttonText = "Mengerti",
  variant = "info",
}: AlertModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === "undefined") return null;

  const { icon, iconBg, btn } = ALERT_VARIANTS[variant];

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="alert-modal-title"
      aria-describedby="alert-modal-desc"
    >
      <div
        className="absolute inset-0 bg-[#0b1324]/55"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-sm rounded-3xl border border-zinc-200 bg-white p-6 text-center shadow-2xl">
        <div className="mb-4 flex justify-center">
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-2xl ${iconBg}`}
          >
            {icon}
          </div>
        </div>
        <h3
          id="alert-modal-title"
          className="font-display text-xl font-bold text-[#111827]"
        >
          {title}
        </h3>
        <p
          id="alert-modal-desc"
          className="mt-2 text-sm leading-relaxed text-zinc-600"
        >
          {message}
        </p>
        <button
          type="button"
          onClick={onClose}
          className={`mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl px-5 py-2.5 text-sm font-bold transition-colors cursor-pointer ${btn}`}
        >
          {buttonText}
        </button>
      </div>
    </div>,
    document.body,
  );
}
