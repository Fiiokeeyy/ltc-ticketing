"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, XCircle, AlertCircle } from "lucide-react";
import { cancelTransaction } from "@/actions/transactionActions";
import BaseModal from "@/components/modal/BaseModal";
import { notifyLiveSync } from "@/lib/liveSync";

interface CancelOrderButtonProps {
  orderId: string;
}

export default function CancelOrderButton({ orderId }: CancelOrderButtonProps) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCancel = async () => {
    setErrorMsg(null);
    setIsSubmitting(true);

    const result = await cancelTransaction(orderId);

    setIsSubmitting(false);

    if (result.success) {
      notifyLiveSync("transactions");
      notifyLiveSync("events");
      setIsModalOpen(false);
      router.refresh();
    } else {
      setErrorMsg(
        result.error || "Gagal membatalkan pesanan. Silakan coba lagi nanti.",
      );
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setErrorMsg(null);
          setIsModalOpen(true);
        }}
        className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-6 py-3.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-100 hover:text-red-700 cursor-pointer"
      >
        <XCircle className="h-5 w-5" />
        Batalkan Pesanan
      </button>

      <BaseModal
        isOpen={isModalOpen}
        onClose={isSubmitting ? () => {} : () => setIsModalOpen(false)}
        title="Batalkan Pesanan?"
        maxWidth="sm"
      >
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-zinc-600">
            Apakah Anda yakin ingin membatalkan pesanan ini? Tindakan ini tidak
            dapat dibatalkan dan kuota tiket akan dilepas kembali.
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
              className="min-h-[44px] flex-1 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50 cursor-pointer"
            >
              Tidak, Kembali
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSubmitting}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                "Ya, Batalkan"
              )}
            </button>
          </div>
        </div>
      </BaseModal>
    </>
  );
}
