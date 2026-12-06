"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Upload, CheckCircle, X, Loader2, FileText } from "lucide-react";
import { uploadPaymentProof } from "@/actions/uploadActions";
import SuccessModal from "@/components/modal/SuccessModal";
import { notifyLiveSync } from "@/lib/liveSync";

interface PaymentProofUploadProps {
  orderId: string;
}

export default function PaymentProofUpload({
  orderId,
}: PaymentProofUploadProps) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const validTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "application/pdf",
    ];
    if (!validTypes.includes(selectedFile.type)) {
      setError("Format file tidak didukung. Gunakan PNG, JPG, atau PDF.");
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (selectedFile.size > maxSize) {
      setError("Ukuran file terlalu besar. Maksimal 5MB.");
      return;
    }

    setError(null);
    setFile(selectedFile);

    if (selectedFile.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      setPreview(null);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setPreview(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const result = await uploadPaymentProof(formData, orderId);

      if (result.success) {
        notifyLiveSync("transactions");
        setShowSuccessModal(true);
        setTimeout(() => {
          router.push("/dashboard");
          router.refresh();
        }, 1200);
      } else {
        setError(result.error || "Gagal mengupload file. Silakan coba lagi.");
        setUploading(false);
      }
    } catch (err) {
      console.error("Upload error:", err);
      setError("Terjadi kesalahan saat mengupload. Silakan coba lagi.");
      setUploading(false);
    }
  };

  return (
    <div className="neu-out rounded-3xl bg-white p-6 sm:p-8">
      <div className="mb-4 flex items-center gap-3">
        <div className="neu-in flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-orange-500">
          <Upload className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-display text-xl font-bold text-[#111827]">
            Unggah Bukti Pembayaran
          </h3>
          <p className="text-xs text-zinc-600">
            Lampirkan tangkapan layar atau struk transfer untuk diverifikasi admin.
          </p>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        id="payment-proof-upload"
        title="Pilih file bukti pembayaran"
        accept="image/jpeg,image/jpg,image/png,application/pdf"
        onChange={handleFileSelect}
        className="hidden"
      />

      {!file ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="neu-in w-full rounded-2xl border border-dashed border-zinc-300 px-4 py-8 text-center transition-colors hover:border-orange-400 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          <Upload className="mx-auto mb-2.5 h-8 w-8 text-orange-500" />
          <p className="text-sm font-bold text-[#111827]">
            Klik untuk pilih bukti pembayaran
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Format PNG, JPG, atau PDF (Maksimal 5MB)
          </p>
        </button>
      ) : (
        <div className="space-y-4">
          <div className="neu-in rounded-2xl p-4">
            {preview ? (
              <div className="mb-3 flex justify-center">
                <div className="relative h-48 w-full overflow-hidden rounded-xl bg-white">
                  <Image
                    src={preview}
                    alt="Preview bukti pembayaran"
                    fill
                    unoptimized
                    className="object-contain"
                  />
                </div>
              </div>
            ) : (
              <div className="mb-3 flex justify-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                  <FileText className="h-9 w-9" />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[#111827]">
                  {file.name}
                </p>
                <p className="font-sans text-xs tabular-nums text-zinc-500">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>
              <button
                type="button"
                onClick={handleRemoveFile}
                disabled={uploading}
                aria-label="Hapus file"
                className="neu-sm flex h-9 w-9 items-center justify-center rounded-xl text-zinc-600 hover:text-red-600 disabled:opacity-50 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700"
            >
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleUpload}
            disabled={uploading}
            aria-label="Upload bukti pembayaran"
            className="neu-btn-primary flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {uploading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Mengunggah...
              </>
            ) : (
              <>
                <CheckCircle className="h-5 w-5" />
                Kirim Bukti Pembayaran
              </>
            )}
          </button>
        </div>
      )}

      {error && !file && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700"
        >
          {error}
        </div>
      )}

      <SuccessModal
        isOpen={showSuccessModal}
        title="Bukti Pembayaran Terkirim"
        message="Terima kasih. Tim kami akan segera memverifikasi pembayaran Anda. Mengalihkan ke Dashboard Penonton..."
      />
    </div>
  );
}
