"use client";

import { useState, useTransition } from "react";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { updateTestimonialStatus } from "@/actions/testimonialActions";
import ConfirmModal from "@/components/modal/ConfirmModal";
import AlertModal from "@/components/modal/AlertModal";

interface TestimonialActionsProps {
  id: string;
  currentStatus: string;
}

export default function TestimonialActions({
  id,
  currentStatus,
}: TestimonialActionsProps) {
  const [isPending, startTransition] = useTransition();
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleApprove = () => {
    startTransition(async () => {
      const res = await updateTestimonialStatus(id, "approved");
      if (!res.success) {
        setErrorMsg(res.message || "Gagal menyetujui ulasan.");
      }
    });
  };

  const handleReject = () => {
    startTransition(async () => {
      const res = await updateTestimonialStatus(id, "rejected");
      setShowRejectConfirm(false);
      if (!res.success) {
        setErrorMsg(res.message || "Gagal menolak ulasan.");
      }
    });
  };

  return (
    <>
      <div className="flex items-center gap-2">
        {currentStatus !== "approved" && (
          <button
            type="button"
            onClick={handleApprove}
            disabled={isPending}
            title="Setujui Ulasan"
            className="flex items-center gap-1.5 rounded-lg border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700 transition-all hover:border-green-300 hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            {isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CheckCircle className="h-3.5 w-3.5" />
            )}
            <span>Setujui</span>
          </button>
        )}

        {currentStatus !== "rejected" && (
          <button
            type="button"
            onClick={() => setShowRejectConfirm(true)}
            disabled={isPending}
            title="Tolak Ulasan"
            className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition-all hover:border-red-300 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            {isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <XCircle className="h-3.5 w-3.5" />
            )}
            <span>Tolak</span>
          </button>
        )}

        {currentStatus === "approved" && !isPending && (
          <span className="text-xs font-medium text-green-600">Disetujui</span>
        )}
        {currentStatus === "rejected" && !isPending && (
          <span className="text-xs font-medium text-red-600">Ditolak</span>
        )}
      </div>

      <ConfirmModal
        isOpen={showRejectConfirm}
        onClose={() => setShowRejectConfirm(false)}
        onConfirm={handleReject}
        title="Tolak Ulasan Penonton?"
        description="Ulasan yang ditolak tidak akan ditampilkan di halaman utama LTC Indonesia."
        confirmText="Ya, Tolak"
        cancelText="Batal"
        variant="danger"
        isLoading={isPending}
      />

      <AlertModal
        isOpen={Boolean(errorMsg)}
        onClose={() => setErrorMsg(null)}
        title="Gagal Memproses Ulasan"
        message={errorMsg || ""}
        variant="error"
      />
    </>
  );
}
