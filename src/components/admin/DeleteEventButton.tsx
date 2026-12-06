"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2 } from "lucide-react";
import { deleteEvent } from "@/actions/eventActions";
import ConfirmModal from "@/components/modal/ConfirmModal";
import AlertModal from "@/components/modal/AlertModal";
import { notifyLiveSync } from "@/lib/liveSync";

export default function DeleteEventButton({ id }: { id: string }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteEvent(id);
      setIsOpen(false);
      if (!result.success) {
        setErrorMsg(result.error || "Gagal menghapus pertunjukan.");
        return;
      }
      notifyLiveSync("events");
      router.refresh();
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        disabled={isPending}
        className="flex h-full min-h-[38px] items-center justify-center rounded-lg border border-red-200 bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:opacity-50 cursor-pointer"
        title="Hapus Pertunjukan"
        aria-label="Hapus Pertunjukan"
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Trash2 className="h-4 w-4" />
        )}
      </button>

      <ConfirmModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={handleDelete}
        title="Hapus Pertunjukan"
        description="Apakah Anda yakin ingin menghapus pertunjukan ini? Tindakan ini tidak dapat dibatalkan."
        confirmText="Ya, Hapus"
        cancelText="Batal"
        isLoading={isPending}
        variant="danger"
      />

      <AlertModal
        isOpen={Boolean(errorMsg)}
        onClose={() => setErrorMsg(null)}
        title="Gagal Menghapus Pertunjukan"
        message={errorMsg || ""}
        variant="error"
      />
    </>
  );
}
