"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { User, Phone, Mail, Lock, Save, CheckCircle2, AlertCircle } from "lucide-react";
import {
  updateProfileAction,
  changePasswordAction,
} from "@/actions/userActions";

interface ProfileSettingsFormProps {
  initialName: string;
  initialEmail: string;
  initialPhone: string;
}

export default function ProfileSettingsForm({
  initialName,
  initialEmail,
  initialPhone,
}: ProfileSettingsFormProps) {
  const router = useRouter();

  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileLoading(true);
    const res = await updateProfileAction({ name, phone });
    setProfileLoading(false);

    if (res.success) {
      setProfileMsg({ type: "success", text: "Profil berhasil diperbarui." });
      router.refresh();
    } else {
      setProfileMsg({
        type: "error",
        text: res.error || "Gagal memperbarui profil.",
      });
    }
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    setPwdLoading(true);
    const res = await changePasswordAction({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    setPwdLoading(false);

    if (res.success) {
      setPwdMsg({ type: "success", text: "Kata sandi berhasil diubah." });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } else {
      setPwdMsg({
        type: "error",
        text: res.error || "Gagal mengubah kata sandi.",
      });
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Informasi Profil */}
      <div className="neu-out rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold text-zinc-900">
          Informasi Akun
        </h2>
        <p className="mt-1 text-xs text-zinc-600">
          Data ini otomatis digunakan untuk mengisi formulir pemesanan tiket.
        </p>

        {profileMsg && (
          <div
            className={`mt-4 flex items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-semibold ${
              profileMsg.type === "success"
                ? "bg-emerald-100 text-emerald-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {profileMsg.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            {profileMsg.text}
          </div>
        )}

        <form onSubmit={handleProfileSave} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-zinc-700 uppercase">
              Email (Tidak dapat diubah)
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="email"
                value={initialEmail}
                disabled
                className="neu-in w-full cursor-not-allowed rounded-xl py-3 pl-11 pr-4 text-sm text-zinc-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-zinc-700 uppercase">
              Nama Lengkap
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="neu-in w-full rounded-xl py-3 pl-11 pr-4 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-zinc-700 uppercase">
              Nomor WhatsApp
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="081234567890"
                className="neu-in w-full rounded-xl py-3 pl-11 pr-4 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={profileLoading}
            className="neu-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {profileLoading ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </form>
      </div>

      {/* Ganti Kata Sandi */}
      <div className="neu-out rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold text-zinc-900">
          Keamanan Sandi
        </h2>
        <p className="mt-1 text-xs text-zinc-600">
          Gunakan kata sandi yang kuat minimal 6 karakter.
        </p>

        {pwdMsg && (
          <div
            className={`mt-4 flex items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-semibold ${
              pwdMsg.type === "success"
                ? "bg-emerald-100 text-emerald-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {pwdMsg.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            {pwdMsg.text}
          </div>
        )}

        <form onSubmit={handlePasswordSave} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-zinc-700 uppercase">
              Kata Sandi Saat Ini
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="neu-in w-full rounded-xl py-3 pl-11 pr-4 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-zinc-700 uppercase">
              Kata Sandi Baru
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="neu-in w-full rounded-xl py-3 pl-11 pr-4 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-zinc-700 uppercase">
              Konfirmasi Kata Sandi Baru
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="neu-in w-full rounded-xl py-3 pl-11 pr-4 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={pwdLoading}
            className="neu-sm inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-zinc-900 transition-colors hover:text-orange-600 disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {pwdLoading ? "Mengubah..." : "Ubah Kata Sandi"}
          </button>
        </form>
      </div>
    </div>
  );
}
