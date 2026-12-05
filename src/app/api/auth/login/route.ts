import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq, or } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { signToken, COOKIE_NAME, TOKEN_EXPIRY_HOURS } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { username, password, portal } = body as {
      username?: string;
      password?: string;
      portal?: "customer" | "staff";
    };

    const trimmedUsername = username?.trim() ?? "";

    // 1. Validasi input
    if (!trimmedUsername || !password) {
      return NextResponse.json(
        { success: false, message: "Email/username dan kata sandi wajib diisi." },
        { status: 400 },
      );
    }

    // 2. Cari user di database berdasarkan email (case-insensitive) ATAU name
    const [user] = await db
      .select()
      .from(users)
      .where(
        or(
          eq(users.email, trimmedUsername.toLowerCase()),
          eq(users.name, trimmedUsername),
        ),
      )
      .limit(1);

    if (!user) {
      // Delay kecil untuk mencegah user enumeration via timing attack
      await new Promise((r) => setTimeout(r, 500));
      return NextResponse.json(
        { success: false, message: "Akun tidak terdaftar." },
        { status: 401 },
      );
    }

    // 3. Pastikan akun ini memiliki password (Admin/Gate), bukan akun Customer
    if (!user.password) {
      return NextResponse.json(
        { success: false, message: "Akun ini tidak memiliki akses login." },
        { status: 403 },
      );
    }

    // 4. Verifikasi password menggunakan bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      await new Promise((r) => setTimeout(r, 500));
      return NextResponse.json(
        { success: false, message: "Kata sandi salah." },
        { status: 401 },
      );
    }

    // 5. Normalisasi role ke huruf kecil untuk konsistensi di JWT & middleware
    const role = user.role.toLowerCase();

    // 5b. Validasi RBAC lintas portal (jika pemilih mode digunakan di /login)
    if (portal === "customer" && (role === "admin" || role === "gate")) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Akun ini terdaftar sebagai Staff. Silakan pilih tab Staff (Admin / Gate) untuk masuk.",
        },
        { status: 403 },
      );
    }
    if (portal === "staff" && role === "customer") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Akses ditolak. Akun Penonton harus masuk melalui tab Penonton.",
        },
        { status: 403 },
      );
    }

    // 6. Buat JWT token dengan email, role, userId, dan name
    const token = await signToken(user.email, role, {
      userId: user.id,
      name: user.name,
    });

    // 7. Set HttpOnly cookie
    const response = NextResponse.json({
      success: true,
      role,
      name: user.name,
    });
    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: TOKEN_EXPIRY_HOURS * 3600,
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server." },
      { status: 500 },
    );
  }
}
