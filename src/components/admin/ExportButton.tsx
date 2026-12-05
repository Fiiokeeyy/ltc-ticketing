"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import AlertModal from "@/components/modal/AlertModal";

interface ExportButtonProps {
  selectedMonth: string;
  selectedYear: string;
}

export default function ExportButton({
  selectedMonth,
  selectedYear,
}: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [alertState, setAlertState] = useState<{
    title: string;
    message: string;
    variant: "error" | "warning" | "info";
  } | null>(null);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const url = new URL("/api/admin/export", window.location.origin);
      url.searchParams.set("month", selectedMonth);
      url.searchParams.set("year", selectedYear);

      const response = await fetch(url.toString(), { cache: "no-store" });
      const { success, data, error } = await response.json();

      if (!success) {
        setAlertState({
          title: "Export Gagal",
          message: error || "Gagal mengambil data untuk export.",
          variant: "error",
        });
        return;
      }

      if (!Array.isArray(data) || data.length === 0) {
        setAlertState({
          title: "Data Kosong",
          message:
            "Tidak ada data transaksi pada periode yang dipilih untuk di-export.",
          variant: "warning",
        });
        return;
      }

      const formattedData = data.map(
        (
          row: Record<string, unknown> & { waktu: string | number | Date },
        ) => ({
          ...row,
          waktu: new Date(row.waktu).toLocaleString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        }),
      );

      const XLSX = await import("xlsx");
      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Keuangan");

      const monthLabel =
        selectedMonth === "all" ? "Semua_Bulan" : `Bulan_${selectedMonth}`;
      const yearLabel =
        selectedYear === "all" ? "Semua_Tahun" : `Tahun_${selectedYear}`;
      const fileName = `Laporan_Keuangan_LTC_${monthLabel}_${yearLabel}.xlsx`;

      XLSX.writeFile(workbook, fileName);
    } catch (err) {
      console.error("Export Error:", err);
      setAlertState({
        title: "Terjadi Kesalahan",
        message: "Terjadi kesalahan sistem saat memproses export Excel.",
        variant: "error",
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleExport}
        disabled={isExporting}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#111827] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
      >
        {isExporting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Memproses...
          </>
        ) : (
          <>
            <Download className="h-4 w-4" />
            Export Excel
          </>
        )}
      </button>

      <AlertModal
        isOpen={Boolean(alertState)}
        onClose={() => setAlertState(null)}
        title={alertState?.title || ""}
        message={alertState?.message || ""}
        variant={alertState?.variant || "info"}
      />
    </>
  );
}
