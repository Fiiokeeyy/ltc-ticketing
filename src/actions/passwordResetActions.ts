"use server";

import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { createId } from "@paralleldrive/cuid2";
import { db } from "@/db";
import { passwordResetTokens, users } from "@/db/schema";
import { sendPasswordResetEmail } from "@/lib/mailer";

const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;
const RESET_COOLDOWN_MS = 60 * 1000;

function hashResetToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

function getAppBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(
    /\/+$/,
    "",
  );
}

type ResetActionResult =
  | { success: true; message: string }
  | { success: false; error: string };

export async function requestPasswordResetAction(
  emailInput: string,
): Promise<ResetActionResult> {
  try {
    const email = emailInput.trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return {
        success: false,
        error: "Masukkan alamat email yang valid.",
      };
    }

    const neutralSuccess: ResetActionResult = {
      success: true,
      message:
        "Jika email tersebut terdaftar di sistem, tautan pengaturan ulang kata sandi telah dikirim ke email Anda.",
    };

    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return neutralSuccess;
    }

    // Cooldown 60 seconds to prevent SMTP abuse
    const now = new Date();
    const [latestToken] = await db
      .select({ createdAt: passwordResetTokens.createdAt })
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.userId, user.id),
          isNull(passwordResetTokens.usedAt),
        ),
      )
      .orderBy(desc(passwordResetTokens.createdAt))
      .limit(1);

    if (
      latestToken &&
      now.getTime() - new Date(latestToken.createdAt).getTime() <
        RESET_COOLDOWN_MS
    ) {
      return neutralSuccess;
    }

    // Invalidate previous open tokens for this user
    await db
      .update(passwordResetTokens)
      .set({ usedAt: now })
      .where(
        and(
          eq(passwordResetTokens.userId, user.id),
          isNull(passwordResetTokens.usedAt),
        ),
      );

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashResetToken(rawToken);
    const expiresAt = new Date(now.getTime() + RESET_TOKEN_TTL_MS);

    await db.insert(passwordResetTokens).values({
      id: createId(),
      userId: user.id,
      tokenHash,
      expiresAt,
      usedAt: null,
      createdAt: now,
    });

    const resetUrl = `${getAppBaseUrl()}/reset-password?token=${encodeURIComponent(rawToken)}`;
    const mailResult = await sendPasswordResetEmail({
      email: user.email,
      name: user.name,
      resetUrl,
      expiresInMinutes: 30,
    });

    if (!mailResult.success) {
      console.error("Failed to dispatch reset email:", mailResult.error);
      return {
        success: false,
        error:
          "Gagal mengirim email pengaturan ulang kata sandi. Silakan coba beberapa saat lagi.",
      };
    }

    return neutralSuccess;
  } catch (error) {
    console.error("Request password reset error:", error);
    return {
      success: false,
      error: "Terjadi kesalahan sistem. Silakan coba kembali.",
    };
  }
}

export async function validateResetTokenAction(rawToken: string): Promise<{
  valid: boolean;
  error?: string;
}> {
  try {
    const trimmed = rawToken.trim();
    if (!trimmed || trimmed.length < 32) {
      return {
        valid: false,
        error: "Tautan atur ulang kata sandi tidak valid.",
      };
    }

    const tokenHash = hashResetToken(trimmed);
    const now = new Date();

    const [record] = await db
      .select({
        id: passwordResetTokens.id,
        expiresAt: passwordResetTokens.expiresAt,
        usedAt: passwordResetTokens.usedAt,
      })
      .from(passwordResetTokens)
      .where(eq(passwordResetTokens.tokenHash, tokenHash))
      .limit(1);

    if (!record) {
      return {
        valid: false,
        error: "Tautan atur ulang kata sandi tidak ditemukan.",
      };
    }

    if (record.usedAt) {
      return {
        valid: false,
        error:
          "Tautan ini sudah pernah digunakan. Silakan ajukan permintaan baru.",
      };
    }

    if (new Date(record.expiresAt).getTime() <= now.getTime()) {
      return {
        valid: false,
        error:
          "Tautan sudah kedaluwarsa (batas 30 menit). Silakan minta tautan baru.",
      };
    }

    return { valid: true };
  } catch (error) {
    console.error("Validate reset token error:", error);
    return {
      valid: false,
      error: "Gagal memverifikasi tautan reset kata sandi.",
    };
  }
}

export async function resetPasswordAction(input: {
  token: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<ResetActionResult> {
  try {
    const rawToken = input.token.trim();
    if (!rawToken || rawToken.length < 32) {
      return { success: false, error: "Token reset kata sandi tidak valid." };
    }
    if (!input.newPassword || input.newPassword.length < 6) {
      return { success: false, error: "Kata sandi baru minimal 6 karakter." };
    }
    if (input.newPassword !== input.confirmPassword) {
      return {
        success: false,
        error: "Konfirmasi kata sandi tidak cocok.",
      };
    }

    const tokenHash = hashResetToken(rawToken);
    const now = new Date();
    const hashedPassword = await bcrypt.hash(input.newPassword, 12);

    const result = await db.transaction(async (tx) => {
      const [record] = await tx
        .select({
          id: passwordResetTokens.id,
          userId: passwordResetTokens.userId,
        })
        .from(passwordResetTokens)
        .where(
          and(
            eq(passwordResetTokens.tokenHash, tokenHash),
            isNull(passwordResetTokens.usedAt),
            gt(passwordResetTokens.expiresAt, now),
          ),
        )
        .limit(1);

      if (!record) {
        return { ok: false as const };
      }

      const claimed = await tx
        .update(passwordResetTokens)
        .set({ usedAt: now })
        .where(
          and(
            eq(passwordResetTokens.id, record.id),
            isNull(passwordResetTokens.usedAt),
          ),
        )
        .returning({ id: passwordResetTokens.id });

      if (claimed.length === 0) {
        return { ok: false as const };
      }

      await tx
        .update(users)
        .set({ password: hashedPassword })
        .where(eq(users.id, record.userId));

      await tx
        .update(passwordResetTokens)
        .set({ usedAt: now })
        .where(
          and(
            eq(passwordResetTokens.userId, record.userId),
            isNull(passwordResetTokens.usedAt),
          ),
        );

      return { ok: true as const };
    });

    if (!result.ok) {
      return {
        success: false,
        error:
          "Tautan atur ulang sudah tidak berlaku atau telah digunakan. Silakan ajukan permintaan baru.",
      };
    }

    return {
      success: true,
      message: "Kata sandi berhasil diperbarui. Silakan masuk kembali.",
    };
  } catch (error) {
    console.error("Reset password error:", error);
    return {
      success: false,
      error: "Gagal menyimpan kata sandi baru. Silakan coba lagi.",
    };
  }
}
