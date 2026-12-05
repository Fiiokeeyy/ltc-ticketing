"use server";

import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { createId } from "@paralleldrive/cuid2";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  verifyToken,
  signToken,
  COOKIE_NAME,
  TOKEN_EXPIRY_HOURS,
} from "@/lib/auth";

export interface SessionUser {
  userId: string;
  name: string;
  email: string;
  phone: string | null;
  role: "admin" | "gate" | "customer";
}

export async function getAdminRole(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifyToken(token);
  return payload?.role || null;
}

export async function getCurrentSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = await verifyToken(token);
    if (!payload) return null;

    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        phone: users.phone,
        role: users.role,
      })
      .from(users)
      .where(
        payload.userId
          ? eq(users.id, payload.userId)
          : eq(users.email, payload.sub),
      )
      .limit(1);

    if (!user) return null;

    const normalizedRole = user.role.toLowerCase() as SessionUser["role"];
    return {
      userId: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone ?? null,
      role: normalizedRole,
    };
  } catch {
    return null;
  }
}

interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export async function registerCustomerAction(input: RegisterInput) {
  try {
    const name = input.name.trim();
    const email = input.email.trim().toLowerCase();
    const phone = input.phone.trim();
    const { password, confirmPassword } = input;

    if (!name || name.length < 2) {
      return { success: false, error: "Nama lengkap minimal 2 karakter." };
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { success: false, error: "Format email tidak valid." };
    }
    if (!phone || phone.length < 9 || phone.length > 20) {
      return {
        success: false,
        error: "Nomor WhatsApp harus antara 9 hingga 20 karakter.",
      };
    }
    if (!password || password.length < 6) {
      return { success: false, error: "Kata sandi minimal 6 karakter." };
    }
    if (password !== confirmPassword) {
      return {
        success: false,
        error: "Konfirmasi kata sandi tidak cocok.",
      };
    }

    const [existing] = await db
      .select({
        id: users.id,
        password: users.password,
        role: users.role,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing && (existing.password || existing.role !== "CUSTOMER")) {
      return {
        success: false,
        error: "Email sudah terdaftar. Silakan masuk dengan akun Anda.",
      };
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const userId = existing ? existing.id : createId();

    if (existing) {
      await db
        .update(users)
        .set({
          name,
          phone,
          password: hashedPassword,
        })
        .where(eq(users.id, userId));
    } else {
      await db.insert(users).values({
        id: userId,
        name,
        email,
        phone,
        role: "CUSTOMER",
        password: hashedPassword,
        createdAt: new Date(),
      });
    }

    const token = await signToken(email, "customer", { userId, name });
    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: TOKEN_EXPIRY_HOURS * 3600,
    });

    return { success: true };
  } catch (error) {
    console.error("Register error:", error);
    return {
      success: false,
      error: "Terjadi kesalahan saat mendaftarkan akun.",
    };
  }
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return { success: true };
}

export async function requireSession(
  allowedRoles?: Array<SessionUser["role"]>,
): Promise<
  | { ok: true; session: SessionUser }
  | { ok: false; error: string }
> {
  const session = await getCurrentSession();
  if (!session) {
    return {
      ok: false,
      error: "Unauthorized. Silakan login terlebih dahulu.",
    };
  }

  if (allowedRoles && !allowedRoles.includes(session.role)) {
    return {
      ok: false,
      error: "Akses ditolak. Anda tidak memiliki izin untuk aksi ini.",
    };
  }

  return { ok: true, session };
}
