"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentSession } from "@/actions/authActions";
import { signToken, COOKIE_NAME, TOKEN_EXPIRY_HOURS } from "@/lib/auth";

export async function updateProfileAction(input: {
  name: string;
  phone: string;
}) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return { success: false, error: "Sesi berakhir. Silakan login kembali." };
    }

    const name = input.name.trim();
    const phone = input.phone.trim();

    if (!name || name.length < 2) {
      return { success: false, error: "Nama lengkap minimal 2 karakter." };
    }
    if (phone && (phone.length < 9 || phone.length > 20)) {
      return {
        success: false,
        error: "Nomor WhatsApp harus antara 9 hingga 20 karakter.",
      };
    }

    await db
      .update(users)
      .set({
        name,
        phone: phone || null,
      })
      .where(eq(users.id, session.userId));

    const token = await signToken(session.email, session.role, {
      userId: session.userId,
      name,
    });
    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: TOKEN_EXPIRY_HOURS * 3600,
    });

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Update profile error:", error);
    return { success: false, error: "Gagal memperbarui profil." };
  }
}

export async function changePasswordAction(input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return { success: false, error: "Sesi berakhir. Silakan login kembali." };
    }

    if (!input.currentPassword || !input.newPassword || !input.confirmPassword) {
      return { success: false, error: "Semua kolom kata sandi wajib diisi." };
    }
    if (input.newPassword.length < 6) {
      return { success: false, error: "Kata sandi baru minimal 6 karakter." };
    }
    if (input.newPassword !== input.confirmPassword) {
      return { success: false, error: "Konfirmasi kata sandi baru tidak cocok." };
    }

    const [user] = await db
      .select({ password: users.password })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    if (!user?.password) {
      return { success: false, error: "Akun ini belum memiliki kata sandi." };
    }

    const isMatch = await bcrypt.compare(input.currentPassword, user.password);
    if (!isMatch) {
      return { success: false, error: "Kata sandi saat ini tidak sesuai." };
    }

    const hashedPassword = await bcrypt.hash(input.newPassword, 12);
    await db
      .update(users)
      .set({ password: hashedPassword })
      .where(eq(users.id, session.userId));

    return { success: true };
  } catch (error) {
    console.error("Change password error:", error);
    return { success: false, error: "Gagal mengubah kata sandi." };
  }
}
