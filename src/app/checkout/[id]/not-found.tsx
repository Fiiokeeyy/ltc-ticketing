import Link from "next/link";
import { CalendarX2, ArrowLeft } from "lucide-react";

export default function CheckoutNotFound() {
  return (
    <div className="min-h-screen bg-white px-4 py-16">
      <div className="neu-out mx-auto max-w-lg rounded-3xl bg-white p-8 text-center sm:p-10">
        <div className="neu-in mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl text-orange-500">
          <CalendarX2 className="h-8 w-8" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#111827] sm:text-3xl">
          Pertunjukan Tidak Ditemukan
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-600">
          Maaf, jadwal pertunjukan atau kategori tiket untuk tautan checkout ini
          tidak tersedia. Silakan pilih pertunjukan aktif dari katalog jadwal.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/tiket"
            className="neu-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-xs font-bold"
          >
            <ArrowLeft className="h-4 w-4" />
            Lihat Jadwal Pertunjukan
          </Link>
          <Link
            href="/dashboard"
            className="neu-btn inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold"
          >
            Buka Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
