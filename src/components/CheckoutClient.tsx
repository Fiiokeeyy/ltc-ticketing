"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  User,
  Mail,
  Phone,
  Minus,
  Plus,
  Calendar,
  Clock,
  MapPin,
  Loader2,
  QrCode,
  Landmark,
  CreditCard,
  Ticket as TicketIcon,
} from "lucide-react";
import { createTransaction } from "@/actions/transactionActions";
import { PaymentMethod } from "@/db/schema";
import SuccessModal from "@/components/modal/SuccessModal";
import ConfirmCheckoutModal from "@/components/modal/ConfirmCheckoutModal";

interface Event {
  id: string;
  title: string;
  description: string | null;
  posterUrl: string | null;
  showDate: Date;
  createdAt: Date;
}

interface Ticket {
  id: string;
  eventId: string;
  categoryName: string;
  price: number;
  stockQuota: number;
}

interface CheckoutClientProps {
  event: Event;
  ticketCategories: Ticket[];
  paymentMethods: PaymentMethod[];
  initialUser?: {
    name: string;
    email: string;
    phone: string;
  };
}

export default function CheckoutClient({
  event,
  ticketCategories,
  paymentMethods,
  initialUser,
}: CheckoutClientProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const firstAvailableCategory =
    ticketCategories.find((t) => t.stockQuota > 0) ?? ticketCategories[0];

  const [forSomeoneElse, setForSomeoneElse] = useState(false);
  const [posterError, setPosterError] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: initialUser?.name || "",
    email: initialUser?.email || "",
    whatsapp: initialUser?.phone || "",
    categoryId: firstAvailableCategory?.id || "",
    quantity: 1,
    paymentMethod: paymentMethods[0]?.id || "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedTicket = ticketCategories.find(
    (t) => t.id === formData.categoryId,
  );
  const maxQty = Math.max(
    1,
    Math.min(10, selectedTicket?.stockQuota ?? 1),
  );

  const handleQuantityChange = (delta: number) => {
    setFormData((prev) => ({
      ...prev,
      quantity: Math.min(maxQty, Math.max(1, prev.quantity + delta)),
    }));
  };

  // Form validation
  const isFormValid =
    formData.name.trim().length >= 2 &&
    formData.email.trim() !== "" &&
    formData.whatsapp.trim().length >= 9 &&
    formData.paymentMethod !== "" &&
    (selectedTicket?.stockQuota ?? 0) >= formData.quantity;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!selectedTicket) {
      setErrorMessage("Kategori tiket tidak ditemukan");
      return;
    }
    if (selectedTicket.stockQuota < formData.quantity) {
      setErrorMessage("Kuota tiket untuk kategori ini tidak mencukupi");
      return;
    }

    setShowConfirmModal(true);
  };

  const handleConfirm = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      if (!selectedTicket) {
        setErrorMessage("Kategori tiket tidak ditemukan");
        setIsSubmitting(false);
        setShowConfirmModal(false);
        return;
      }

      // Create transaction using Server Action (totalAmount is computed on server)
      const result = await createTransaction({
        eventId: event.id,
        customerName: formData.name,
        customerEmail: formData.email,
        customerWhatsapp: formData.whatsapp,
        ticketCategory: selectedTicket.categoryName,
        ticketQuantity: formData.quantity,
        paymentMethod: formData.paymentMethod,
      });

      if (result.success && result.orderId) {
        setShowConfirmModal(false);
        setShowSuccessModal(true);

        setTimeout(() => {
          router.push(`/payment/${result.orderId}`);
        }, 1000);
      } else {
        setErrorMessage(
          result.error || "Gagal membuat pesanan. Silakan coba lagi.",
        );
        setIsSubmitting(false);
        setShowConfirmModal(false);
      }
    } catch (error) {
      console.error("Error submitting order:", error);
      setErrorMessage("Terjadi kesalahan. Silakan coba lagi.");
      setIsSubmitting(false);
      setShowConfirmModal(false);
    }
  };

  const ticketPrice = selectedTicket?.price || 0;
  const subtotal = ticketPrice * formData.quantity;
  const total = subtotal;

  // Format date
  const dateStr = new Date(event.showDate).toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const timeStr = new Date(event.showDate).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="mx-auto max-w-7xl px-4 pb-12 md:pb-24">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left Column - Form */}
        <div className="lg:col-span-7">
          <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Data Card */}
            <div className="neu-out rounded-3xl bg-white p-6 md:p-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-[#111827]">
                  Data Pemesan
                </h2>
                <Link
                  href="/dashboard"
                  className="text-xs font-bold text-orange-600 hover:underline"
                >
                  Ubah Profil di Dashboard
                </Link>
              </div>

              <div className="space-y-5">
                {/* Account Identity Summary */}
                <div className="neu-in rounded-2xl p-4 sm:p-5">
                  <div className="grid gap-3 text-xs sm:grid-cols-3">
                    <div className="flex items-center gap-2.5">
                      <User className="h-4 w-4 shrink-0 text-orange-500" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold text-zinc-400 uppercase">
                          Akun
                        </p>
                        <p className="truncate font-bold text-[#111827]">
                          {initialUser?.name || formData.name}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Mail className="h-4 w-4 shrink-0 text-orange-500" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold text-zinc-400 uppercase">
                          Email E-Tiket
                        </p>
                        <p className="truncate font-bold text-[#111827]">
                          {initialUser?.email || formData.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Phone className="h-4 w-4 shrink-0 text-orange-500" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold text-zinc-400 uppercase">
                          WhatsApp
                        </p>
                        <p className="truncate font-bold text-[#111827]">
                          {initialUser?.phone || "Belum diisi"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Optional Toggle for ordering for someone else */}
                <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={forSomeoneElse}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setForSomeoneElse(checked);
                      if (!checked && initialUser) {
                        setFormData((prev) => ({
                          ...prev,
                          name: initialUser.name,
                          whatsapp: initialUser.phone,
                        }));
                      }
                    }}
                    className="h-4 w-4 rounded border-zinc-300 text-orange-500 focus:ring-orange-500"
                  />
                  Pesan atas nama pemegang tiket lain
                </label>

                {(forSomeoneElse || !initialUser?.phone) && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="name"
                        className="mb-1.5 block text-xs font-bold text-zinc-700 uppercase"
                      >
                        Nama Pemegang Tiket
                      </label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                        <input
                          type="text"
                          id="name"
                          required
                          value={formData.name}
                          onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                          }
                          className="neu-in w-full rounded-xl py-3 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                          placeholder="Masukkan nama lengkap"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="whatsapp"
                        className="mb-1.5 block text-xs font-bold text-zinc-700 uppercase"
                      >
                        Nomor WhatsApp
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                        <input
                          type="tel"
                          id="whatsapp"
                          required
                          value={formData.whatsapp}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              whatsapp: e.target.value,
                            })
                          }
                          className="neu-in w-full rounded-xl py-3 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                          placeholder="081234567890"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Ticket Category Select */}
                <div>
                  <label
                    htmlFor="category"
                    className="mb-2 block text-xs font-bold text-zinc-700 uppercase"
                  >
                    Kategori Tiket
                  </label>
                  <select
                    id="category"
                    value={formData.categoryId}
                    onChange={(e) => {
                      const nextCat = ticketCategories.find(
                        (t) => t.id === e.target.value,
                      );
                      const nextMax = Math.max(
                        1,
                        Math.min(10, nextCat?.stockQuota ?? 1),
                      );
                      setFormData((prev) => ({
                        ...prev,
                        categoryId: e.target.value,
                        quantity: Math.min(prev.quantity, nextMax),
                      }));
                    }}
                    className="neu-in w-full rounded-xl px-4 py-3 text-sm font-semibold text-zinc-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    {ticketCategories.map((ticket) => (
                      <option
                        key={ticket.id}
                        value={ticket.id}
                        disabled={ticket.stockQuota <= 0}
                      >
                        {ticket.categoryName} - Rp{" "}
                        {ticket.price.toLocaleString("id-ID")} (
                        {ticket.stockQuota > 0
                          ? `Sisa ${ticket.stockQuota}`
                          : "Habis"}
                        )
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quantity Counter */}
                <div>
                  <label className="mb-2 block text-xs font-bold text-zinc-700 uppercase">
                    Jumlah Tiket (Maks. {maxQty})
                  </label>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(-1)}
                      disabled={formData.quantity <= 1}
                      aria-label="Kurangi jumlah tiket"
                      className="neu-sm flex h-10 w-10 items-center justify-center rounded-xl text-zinc-700 disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="font-mono min-w-12 text-center text-2xl font-bold text-zinc-900">
                      {formData.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(1)}
                      disabled={formData.quantity >= maxQty}
                      aria-label="Tambah jumlah tiket"
                      className="neu-sm flex h-10 w-10 items-center justify-center rounded-xl text-zinc-700 disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Payment Method Selection */}
                <div className="mt-6 border-t border-zinc-200 pt-6">
                  <label className="mb-3 block text-sm font-medium text-zinc-700">
                    Metode Pembayaran
                  </label>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {paymentMethods.map((method) => {
                      const Icon =
                        method.type === "qris"
                          ? QrCode
                          : method.type === "bank_transfer"
                            ? Landmark
                            : CreditCard;
                      const isSelected = formData.paymentMethod === method.id;

                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              paymentMethod: method.id,
                            })
                          }
                          className={`flex flex-col items-center justify-center gap-2 rounded-xl border p-3 transition-all cursor-pointer ${
                            isSelected
                              ? "border-orange-500 bg-orange-50 text-orange-500 ring-1 ring-orange-500"
                              : "border-zinc-200 bg-white text-zinc-600 hover:border-orange-300"
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                          <span className="text-xs font-medium text-center">
                            {method.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {errorMessage}
                </div>
              )}

              {/* Submit Button - Mobile Only (Inside Form) */}
              <button
                type="submit"
                disabled={isSubmitting || !isFormValid}
                className="mt-6 w-full rounded-xl bg-orange-500 px-6 py-4 font-semibold text-white shadow-lg transition-all hover:bg-orange-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-orange-500 lg:hidden cursor-pointer"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Memproses...
                  </span>
                ) : (
                  "Buat Pesanan Sekarang"
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column - Summary (Sticky) */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-6">
            {/* Order Summary Card */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h2 className="mb-6 text-xl font-bold text-zinc-900">
                Ringkasan Pesanan
              </h2>

              {/* Event Info */}
              <div className="mb-6 flex gap-4">
                {event.posterUrl && !posterError ? (
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg">
                    <Image
                      src={event.posterUrl}
                      alt={event.title}
                      fill
                      unoptimized
                      onError={() => setPosterError(true)}
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg bg-[#fff1e6]">
                    <TicketIcon className="h-8 w-8 text-orange-500" />
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="mb-2 font-semibold text-zinc-900">
                    {event.title}
                  </h3>
                  <div className="space-y-1 text-xs text-zinc-600">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{dateStr}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{timeStr} WIB</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>LTC Indonesia</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Details */}
              <div className="space-y-3 border-t border-zinc-200 pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-600">Kategori Tiket</span>
                  <span className="font-medium text-zinc-900">
                    {selectedTicket?.categoryName}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-600">
                    Harga Tiket x {formData.quantity}
                  </span>
                  <span className="font-medium text-zinc-900">
                    Rp {subtotal.toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex justify-between border-t border-zinc-200 pt-3">
                  <span className="text-lg font-bold text-zinc-900">
                    Total Pembayaran
                  </span>
                  <span className="text-lg font-bold text-orange-500">
                    Rp {total.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>
            </div>

            {/* Submit Button - Desktop (Outside Form, triggers form submission) */}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                if (formRef.current) {
                  formRef.current.requestSubmit();
                }
              }}
              disabled={isSubmitting || !isFormValid}
              className="hidden w-full rounded-xl bg-orange-500 px-6 py-4 font-semibold text-white shadow-lg transition-all hover:bg-orange-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-orange-500 lg:block cursor-pointer"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Memproses...
                </span>
              ) : (
                "Buat Pesanan Sekarang"
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Confirm Modal */}
      <ConfirmCheckoutModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleConfirm}
        isSubmitting={isSubmitting}
        formData={{
          name: formData.name,
          email: formData.email,
          whatsapp: formData.whatsapp,
          quantity: formData.quantity,
          paymentMethodId: formData.paymentMethod,
        }}
        selectedTicket={selectedTicket}
        paymentMethods={paymentMethods}
      />

      {/* Success Modal */}
      <SuccessModal
        isOpen={showSuccessModal}
        title="Pesanan Berhasil Dibuat!"
        message="Email konfirmasi telah dikirim. Anda akan dialihkan ke halaman pembayaran..."
      />
    </div>
  );
}
