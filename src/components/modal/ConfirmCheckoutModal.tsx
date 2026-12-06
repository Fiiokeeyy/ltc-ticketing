"use client";

import BaseModal from "@/components/modal/BaseModal";
import {
  Loader2,
  User,
  Mail,
  Phone,
  Landmark,
  CreditCard,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { PaymentMethod } from "@/db/schema";

interface ConfirmCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isSubmitting: boolean;
  formData: {
    name: string;
    email: string;
    whatsapp: string;
    quantity: number;
    paymentMethodId: string;
  };
  selectedTicket:
    | {
        categoryName: string;
        price: number;
      }
    | undefined;
  paymentMethods: PaymentMethod[];
}

export default function ConfirmCheckoutModal({
  isOpen,
  onClose,
  onConfirm,
  isSubmitting,
  formData,
  selectedTicket,
  paymentMethods,
}: ConfirmCheckoutModalProps) {
  if (!selectedTicket) return null;

  const total = selectedTicket.price * formData.quantity;
  const selectedPayment = paymentMethods.find(
    (p) => p.id === formData.paymentMethodId,
  );

  const PaymentIcon =
    selectedPayment?.type === "qris"
      ? QrCode
      : selectedPayment?.type === "bank_transfer"
        ? Landmark
        : CreditCard;

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={isSubmitting ? () => {} : onClose}
      title="Konfirmasi Pesanan"
      maxWidth="md"
    >
      <div className="space-y-4">
        <div className="neu-in flex items-start gap-2.5 rounded-2xl p-3.5 text-xs leading-relaxed text-zinc-700">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
          <span>
            Periksa kembali data pemesan. E-Tiket QR diterbitkan ke Dashboard dan
            email akun Anda setelah pembayaran diverifikasi.
          </span>
        </div>

        {/* Compact Pemegang Tiket */}
        <div className="neu-in space-y-3 rounded-2xl p-4">
          <p className="border-b border-zinc-200/80 pb-2 text-xs font-bold tracking-wider text-zinc-500 uppercase">
            Pemegang Tiket
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <User className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
              <div className="min-w-0">
                <p className="text-[11px] text-zinc-500">Nama</p>
                <p className="truncate text-sm font-bold text-[#111827]">
                  {formData.name}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
              <div className="min-w-0">
                <p className="text-[11px] text-zinc-500">WhatsApp</p>
                <p className="truncate text-sm font-bold text-[#111827]">
                  {formData.whatsapp}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-start gap-2.5 border-t border-zinc-200/70 pt-2.5">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
            <div className="min-w-0">
              <p className="text-[11px] text-zinc-500">Email E-Tiket</p>
              <p className="break-all text-sm font-semibold text-[#111827]">
                {formData.email}
              </p>
            </div>
          </div>
        </div>

        {/* Ringkasan Bayar */}
        <div className="neu-in space-y-2.5 rounded-2xl p-4">
          <p className="border-b border-zinc-200/80 pb-2 text-xs font-bold tracking-wider text-zinc-500 uppercase">
            Detail Pembayaran
          </p>
          <div className="flex items-center justify-between text-sm">
            <span className="text-zinc-600">Tiket</span>
            <span className="font-bold text-[#111827]">
              {selectedTicket.categoryName} &times; {formData.quantity}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-zinc-600">Metode</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#111827]">
              <PaymentIcon className="h-4 w-4 text-orange-500" />
              {selectedPayment?.name || "-"}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-zinc-200/80 pt-3">
            <span className="text-sm font-bold text-[#111827]">
              Total Tagihan
            </span>
            <span className="font-sans text-lg font-extrabold tabular-nums text-orange-600">
              Rp {total.toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="neu-btn min-h-[44px] flex-1 rounded-xl px-4 py-3 text-sm font-bold text-zinc-700 disabled:opacity-50 cursor-pointer"
          >
            Ubah Data
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="neu-btn-primary flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold disabled:opacity-60 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Memproses...
              </>
            ) : (
              "Konfirmasi & Bayar"
            )}
          </button>
        </div>
      </div>
    </BaseModal>
  );
}
