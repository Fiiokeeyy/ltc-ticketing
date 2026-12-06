"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Archive, ArchiveRestore, Loader2 } from "lucide-react";
import { toggleArchiveEvent } from "@/actions/eventActions";
import ConfirmModal from "@/components/modal/ConfirmModal";
import AlertModal from "@/components/modal/AlertModal";
import { notifyLiveSync } from "@/lib/liveSync";

interface ArchiveEventButtonProps {
  id: string;
  title: string;
  isArchived: boolean;
  txCount: number;
}

export default function ArchiveEventButton({
  id,
  title,
  isArchived,
  txCount,
}: ArchiveEventButtonProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleConfirm = () => {
    startTransition(async () => {
      const result = await toggleArchiveEvent(id, !isArchived);
      setIsOpen(false);
      if (!result.success) {
        setErrorMsg(result.error || "Gagal memperbarui status arsip.");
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
        title={isArchived ? "Pulihkan dari Arsip" : "Arsipkan Pertunjukan"}
        aria-label={isArchived ? "Pulihkan dari Arsip" : "Arsipkan Pertunjukan"}
        className={`flex h-full min-h-[38px] items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer ${
          isArchived
            ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
        }`}
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : isArchived ? (
          <ArchiveRestore className="h-4 w-4" />
        ) : (
          <Archive className="h-4 w-4" />
        )}
        <span className="hidden sm:inline">
          {isArchived ? "Pulihkan" : "Arsipkan"}
        </span>
      </button>

      <ConfirmModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={handleConfirm}
        title={isArchived ? "Pulihkan Pertunjukan?" : "Arsipkan Pertunjukan?"}
        description={
          isArchived
            ? `Pertunjukan "${title}" akan ditampilkan kembali di katalog publik (/tiket) sesuai jadwal tampilnya.`
            : `Pertunjukan "${title}" memiliki ${txCount} riwayat transaksi sehingga tidak dihapus permanen. Mengarsipkan akan menyembunyikannya dari halaman publik (/ dan /tiket) tanpa merusak laporan keuangan dan riwayat pembeli.`
        }
        confirmText={isArchived ? "Ya, Pulihkan" : "Ya, Arsipkan"}
        cancelText="Batal"
        variant={isArchived ? "info" : "warning"}
        isLoading={isPending}
      />

      <AlertModal
        isOpen={Boolean(errorMsg)}
        onClose={() => setErrorMsg(null)}
        title="Gagal Memproses Arsip"
        message={errorMsg || ""}
        variant="error"
      />
    </>
  );
}
