"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { notifyLiveSync } from "@/lib/liveSync";
import { Plus, Edit2, Trash2, Search, CreditCard, Landmark, QrCode } from "lucide-react";
import { PaymentMethod } from "@/db/schema";
import BaseModal from "@/components/modal/BaseModal";
import {
  deletePaymentMethod,
  togglePaymentMethodStatus,
  createPaymentMethod,
  updatePaymentMethod,
} from "@/actions/paymentMethodActions";
import { uploadQrisImage } from "@/actions/uploadActions";
import Image from "next/image";
import ConfirmModal from "@/components/modal/ConfirmModal";
import AlertModal from "@/components/modal/AlertModal";
import ViewModeToggle, { AdminViewMode } from "@/components/admin/ViewModeToggle";

interface PaymentMethodClientProps {
  initialPaymentMethods: PaymentMethod[];
}

const EMPTY_FORM = {
  id: "",
  name: "",
  type: "bank_transfer",
  instruction: "",
  accountNumber: "",
  accountName: "",
  qrImageUrl: "",
  isActive: true,
};

function getMethodTypeMeta(type: string) {
  if (type === "qris") {
    return { label: "QRIS", Icon: QrCode };
  }
  if (type === "e_wallet") {
    return { label: "E-Wallet", Icon: CreditCard };
  }
  return { label: "Bank Transfer", Icon: Landmark };
}

export default function PaymentMethodClient({
  initialPaymentMethods,
}: PaymentMethodClientProps) {
  const router = useRouter();
  const methods = initialPaymentMethods;
  const [viewMode, setViewMode] = useState<AdminViewMode>("card");
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
  const [qrisFile, setQrisFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [deleteMethodId, setDeleteMethodId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [alertError, setAlertError] = useState<string | null>(null);

  const [formData, setFormData] = useState({ ...EMPTY_FORM });

  const filteredMethods = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return methods.filter((m) => {
      if (typeFilter !== "all" && m.type !== typeFilter) return false;
      if (
        q &&
        !m.name.toLowerCase().includes(q) &&
        !(m.accountNumber || "").toLowerCase().includes(q) &&
        !(m.accountName || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [methods, searchQuery, typeFilter]);

  const handleOpenModal = (method?: PaymentMethod) => {
    setFormError(null);
    if (method) {
      setEditingMethod(method);
      setFormData({
        id: method.id,
        name: method.name,
        type: method.type,
        instruction: method.instruction,
        accountNumber: method.accountNumber || "",
        accountName: method.accountName || "",
        qrImageUrl: method.qrImageUrl || "",
        isActive: method.isActive,
      });
    } else {
      setEditingMethod(null);
      setFormData({ ...EMPTY_FORM });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingMethod(null);
    setQrisFile(null);
  };

  const handleToggle = async (id: string, currentStatus: boolean) => {
    const result = await togglePaymentMethodStatus(id, currentStatus);
    if (result.success) {
      notifyLiveSync("payment-methods");
      router.refresh();
    } else {
      setAlertError(
        result.error || "Gagal mengubah status metode pembayaran.",
      );
    }
  };

  const handleDelete = (id: string) => {
    setDeleteMethodId(id);
  };

  const confirmDelete = async () => {
    if (!deleteMethodId) return;
    setIsDeleting(true);
    const result = await deletePaymentMethod(deleteMethodId);
    if (result.success) {
      notifyLiveSync("payment-methods");
      router.refresh();
    } else {
      setAlertError(result.error || "Gagal menghapus metode pembayaran.");
    }
    setIsDeleting(false);
    setDeleteMethodId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    let uploadedImageUrl = formData.qrImageUrl;

    if (formData.type === "qris" && qrisFile) {
      setIsUploading(true);
      try {
        const fd = new FormData();
        fd.append("file", qrisFile);
        const uploadResult = await uploadQrisImage(fd);
        if (uploadResult.success && uploadResult.url) {
          uploadedImageUrl = uploadResult.url;
        } else {
          setFormError(uploadResult.error || "Gagal mengupload gambar QRIS.");
          return;
        }
      } finally {
        setIsUploading(false);
      }
    }

    const dataToSave = {
      id: formData.id || crypto.randomUUID().slice(0, 8),
      name: formData.name,
      type: formData.type,
      instruction: formData.instruction,
      accountNumber:
        formData.type === "bank_transfer" || formData.type === "e_wallet"
          ? formData.accountNumber
          : null,
      accountName:
        formData.type === "bank_transfer" || formData.type === "e_wallet"
          ? formData.accountName
          : null,
      qrImageUrl: formData.type === "qris" ? uploadedImageUrl : null,
      isActive: formData.isActive,
    };

    if (editingMethod) {
      const result = await updatePaymentMethod(editingMethod.id, dataToSave);
      if (result.success) {
        handleCloseModal();
        notifyLiveSync("payment-methods");
        router.refresh();
      } else {
        setFormError(result.error || "Gagal memperbarui metode pembayaran.");
      }
    } else {
      const result = await createPaymentMethod(dataToSave);
      if (result.success) {
        handleCloseModal();
        notifyLiveSync("payment-methods");
        router.refresh();
      } else {
        setFormError(result.error || "Gagal menambahkan metode pembayaran.");
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Crave-style Toolbar: Count + View Switcher + Add Button + Search & Filter */}
      <div className="neu-out space-y-4 rounded-3xl bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
          <p className="font-sans text-xs font-semibold tabular-nums text-zinc-600 sm:text-sm">
            Menampilkan{" "}
            <span className="font-bold text-[#111827]">
              {filteredMethods.length}
            </span>{" "}
            dari{" "}
            <span className="font-bold text-[#111827]">{methods.length}</span>{" "}
            metode pembayaran
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <ViewModeToggle value={viewMode} onChange={setViewMode} />
            <button
              type="button"
              onClick={() => handleOpenModal()}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-xl bg-[#f97316] px-4 py-2 text-xs font-bold text-white shadow-[0_6px_16px_-4px_rgba(249,115,22,0.45)] transition-colors hover:bg-orange-600 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Tambah Baru
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama bank, QRIS, atau nomor rekening..."
              aria-label="Cari metode pembayaran"
              className="neu-in w-full rounded-xl py-2.5 pr-4 pl-10 text-sm text-[#111827] placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-400/50"
            />
          </div>

          <select
            aria-label="Filter jenis metode"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="neu-in min-h-[42px] rounded-xl px-4 py-2 text-xs font-bold text-[#111827] focus:outline-none focus:ring-2 focus:ring-orange-400/50 sm:text-sm"
          >
            <option value="all">Semua Kategori</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="qris">QRIS</option>
            <option value="e_wallet">E-Wallet</option>
          </select>
        </div>
      </div>

      {filteredMethods.length === 0 ? (
        <div className="flex min-h-[260px] items-center justify-center rounded-3xl border-2 border-dashed border-zinc-300 bg-white p-8">
          <div className="text-center">
            <CreditCard className="mx-auto h-12 w-12 text-zinc-300" />
            <h3 className="font-display mt-3 text-lg font-bold text-[#111827]">
              Metode pembayaran tidak ditemukan
            </h3>
            <p className="mt-1 text-sm text-zinc-500">
              Ubah kata kunci pencarian atau klik Tambah Baru untuk menambahkan kanal pembayaran.
            </p>
          </div>
        </div>
      ) : viewMode === "card" ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredMethods.map((method) => {
            const { label: typeLabel, Icon } = getMethodTypeMeta(method.type);
            return (
              <div
                key={method.id}
                className="neu-out flex flex-col justify-between rounded-3xl bg-white p-6"
              >
                <div>
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#111827] text-white">
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-[#111827]">
                          {method.name}
                        </h3>
                        <p className="text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                          {typeLabel}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggle(method.id, method.isActive)}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                        method.isActive
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                          : "bg-zinc-100 text-zinc-600 ring-1 ring-zinc-200"
                      }`}
                    >
                      {method.isActive ? "Aktif" : "Nonaktif"}
                    </button>
                  </div>

                  <p className="mb-4 line-clamp-2 text-xs leading-relaxed text-zinc-600">
                    {method.instruction}
                  </p>

                  {method.type === "qris" && method.qrImageUrl && (
                    <div
                      className="mb-4 aspect-video w-full rounded-2xl border border-zinc-100 bg-[#f8fafc] bg-contain bg-center bg-no-repeat"
                      style={{ backgroundImage: `url(${method.qrImageUrl})` }}
                    />
                  )}

                  {(method.type === "bank_transfer" ||
                    method.type === "e_wallet") && (
                    <div className="mb-4 rounded-2xl border border-zinc-100 bg-[#f8fafc] p-3.5 text-sm">
                      <p className="font-sans font-extrabold tracking-wide tabular-nums text-[#111827]">
                        {method.accountNumber}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-zinc-600">
                        a.n. {method.accountName}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 border-t border-zinc-100 pt-4">
                  <button
                    type="button"
                    onClick={() => handleOpenModal(method)}
                    className="flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white py-2 text-xs font-bold text-[#111827] hover:bg-[#f8fafc] cursor-pointer"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(method.id)}
                    aria-label="Hapus metode pembayaran"
                    title="Hapus"
                    className="flex min-h-[40px] w-10 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Structured Daftar / List Table View */
        <div className="neu-out overflow-hidden rounded-3xl bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-zinc-200/80 bg-[#f8fafc] text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Metode</th>
                  <th className="px-4 py-3.5">Kategori</th>
                  <th className="px-4 py-3.5">Nomor / QRIS</th>
                  <th className="px-4 py-3.5">Instruksi</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredMethods.map((method) => {
                  const { label: typeLabel, Icon } = getMethodTypeMeta(
                    method.type,
                  );
                  return (
                    <tr
                      key={method.id}
                      className="transition-colors hover:bg-[#f8fafc]/80"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#111827] text-white">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-bold text-[#111827]">
                              {method.name}
                            </p>
                            <p className="font-sans text-[11px] tabular-nums text-zinc-500">
                              ID: {method.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-xs font-semibold text-zinc-700">
                        {typeLabel}
                      </td>

                      <td className="px-4 py-3.5 text-xs">
                        {method.type === "qris" ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-2.5 py-1 font-bold text-orange-700">
                            <QrCode className="h-3.5 w-3.5" />
                            Gambar QRIS Tersedia
                          </span>
                        ) : (
                          <div>
                            <p className="font-sans font-bold tabular-nums text-[#111827]">
                              {method.accountNumber || "-"}
                            </p>
                            <p className="text-zinc-500">
                              a.n. {method.accountName || "-"}
                            </p>
                          </div>
                        )}
                      </td>

                      <td className="max-w-xs px-4 py-3.5">
                        <p className="line-clamp-2 text-xs text-zinc-600">
                          {method.instruction}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleToggle(method.id, method.isActive)
                          }
                          className={`rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                            method.isActive
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                              : "bg-zinc-100 text-zinc-600 ring-1 ring-zinc-200"
                          }`}
                        >
                          {method.isActive ? "Aktif" : "Nonaktif"}
                        </button>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenModal(method)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-bold text-[#111827] hover:bg-[#f8fafc] cursor-pointer"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(method.id)}
                            aria-label="Hapus metode pembayaran"
                            title="Hapus"
                            className="flex min-h-[36px] w-9 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <BaseModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={
          editingMethod
            ? "Edit Metode Pembayaran"
            : "Tambah Metode Pembayaran"
        }
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700"
            >
              {formError}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-zinc-700">
                ID (Kode Pendek)
              </label>
              <input
                required
                type="text"
                value={formData.id}
                onChange={(e) =>
                  setFormData({ ...formData, id: e.target.value })
                }
                disabled={!!editingMethod}
                className="w-full rounded-lg border border-zinc-300 p-2.5 text-sm disabled:bg-zinc-100 disabled:text-zinc-500"
                placeholder="Contoh: bca, gopay"
              />
            </div>
            <div>
              <label
                htmlFor="methodType"
                className="mb-1 block text-sm font-medium text-zinc-700"
              >
                Tipe
              </label>
              <select
                id="methodType"
                title="Tipe Metode Pembayaran"
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value })
                }
                className="w-full rounded-lg border border-zinc-300 p-2.5 text-sm"
              >
                <option value="bank_transfer">Bank Transfer</option>
                <option value="qris">QRIS</option>
                <option value="e_wallet">E-Wallet</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700">
              Nama Tampilan
            </label>
            <input
              required
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full rounded-lg border border-zinc-300 p-2.5 text-sm"
              placeholder="Contoh: Transfer BCA"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700">
              Instruksi Pembayaran
            </label>
            <textarea
              required
              rows={2}
              value={formData.instruction}
              onChange={(e) =>
                setFormData({ ...formData, instruction: e.target.value })
              }
              className="w-full rounded-lg border border-zinc-300 p-2.5 text-sm"
              placeholder="Contoh: Transfer ke rekening berikut sebelum waktu habis."
            />
          </div>

          {(formData.type === "bank_transfer" ||
            formData.type === "e_wallet") && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-zinc-700">
                  {formData.type === "bank_transfer"
                    ? "Nomor Rekening"
                    : "Nomor Akun / HP"}
                </label>
                <input
                  required={
                    formData.type === "bank_transfer" ||
                    formData.type === "e_wallet"
                  }
                  type="text"
                  value={formData.accountNumber}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      accountNumber: e.target.value,
                    })
                  }
                  className="font-sans w-full rounded-lg border border-zinc-300 p-2.5 text-sm tabular-nums"
                  placeholder={
                    formData.type === "bank_transfer"
                      ? "1234567890"
                      : "081234567890"
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-zinc-700">
                  Nama Pemilik (A.N)
                </label>
                <input
                  required={
                    formData.type === "bank_transfer" ||
                    formData.type === "e_wallet"
                  }
                  type="text"
                  value={formData.accountName}
                  onChange={(e) =>
                    setFormData({ ...formData, accountName: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-300 p-2.5 text-sm"
                  placeholder="PT. LTC Indonesia"
                />
              </div>
            </div>
          )}

          {formData.type === "qris" && (
            <div>
              <label className="mb-1 block text-sm font-medium text-zinc-700">
                Gambar QRIS
              </label>
              <div className="mt-2 flex justify-center rounded-lg border border-dashed border-zinc-300 px-6 py-8">
                <div className="text-center">
                  {qrisFile || formData.qrImageUrl ? (
                    <div className="mb-4 flex flex-col items-center gap-4">
                      <div className="relative h-32 w-32 overflow-hidden rounded-lg border border-zinc-200">
                        <Image
                          src={
                            qrisFile
                              ? URL.createObjectURL(qrisFile)
                              : formData.qrImageUrl
                          }
                          alt="QRIS Preview"
                          fill
                          className="object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setQrisFile(null);
                          setFormData((prev) => ({
                            ...prev,
                            qrImageUrl: "",
                          }));
                        }}
                        className="text-sm font-medium text-red-600 hover:text-red-500 cursor-pointer"
                      >
                        Hapus gambar
                      </button>
                    </div>
                  ) : (
                    <>
                      <Plus
                        className="mx-auto h-12 w-12 text-zinc-300"
                        aria-hidden="true"
                      />
                      <div className="mt-4 flex justify-center text-sm leading-6 text-zinc-600">
                        <label
                          htmlFor="file-upload"
                          className="relative cursor-pointer rounded-md bg-white font-semibold text-orange-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-orange-500 focus-within:ring-offset-2 hover:text-orange-400"
                        >
                          <span>Upload file</span>
                          <input
                            id="file-upload"
                            name="file-upload"
                            type="file"
                            className="sr-only"
                            accept="image/jpeg,image/png,image/jpg"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                if (file.size > 5 * 1024 * 1024) {
                                  setFormError(
                                    "Ukuran file QRIS maksimal 5MB.",
                                  );
                                  return;
                                }
                                setFormError(null);
                                setQrisFile(file);
                              }
                            }}
                            required={
                              formData.type === "qris" && !formData.qrImageUrl
                            }
                          />
                        </label>
                        <p className="pl-1">atau drag and drop</p>
                      </div>
                      <p className="text-xs leading-5 text-zinc-600">
                        PNG, JPG, maks 5MB
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) =>
                setFormData({ ...formData, isActive: e.target.checked })
              }
              className="h-4 w-4 rounded border-zinc-300 text-orange-500 focus:ring-orange-500"
            />
            <label
              htmlFor="isActive"
              className="text-sm font-medium text-zinc-700"
            >
              Metode Aktif &amp; Dapat Digunakan
            </label>
          </div>

          <div className="mt-6 flex justify-end gap-3 border-t border-zinc-100 pt-4">
            <button
              type="button"
              onClick={handleCloseModal}
              className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isUploading}
              className="rounded-lg bg-orange-500 px-6 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              {isUploading ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </BaseModal>

      <ConfirmModal
        isOpen={!!deleteMethodId}
        title="Hapus Metode Pembayaran?"
        description="Apakah Anda yakin ingin menghapus metode pembayaran ini? Tindakan ini tidak dapat dibatalkan."
        confirmText="Ya, Hapus"
        cancelText="Batal"
        variant="danger"
        isLoading={isDeleting}
        onClose={() => setDeleteMethodId(null)}
        onConfirm={confirmDelete}
      />

      <AlertModal
        isOpen={Boolean(alertError)}
        onClose={() => setAlertError(null)}
        title="Terjadi Kesalahan"
        message={alertError || ""}
        variant="error"
      />
    </div>
  );
}
