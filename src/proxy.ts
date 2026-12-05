/**
 * src/proxy.ts — Implementasi Next.js 16 Proxy
 *
 * Memproteksi route /admin/*, /api/admin/*, /dashboard/*, /checkout/*, /payment/*, /e-tiket/*, dan /tiket/*
 * serta menerapkan RBAC tegas untuk role 'admin', 'gate', dan 'customer'.
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";

const ADMIN_PATHS = ["/admin", "/api/admin"];
const USER_PROTECTED_PATHS = ["/dashboard", "/checkout", "/payment", "/e-tiket"];
const STAFF_RESTRICTED_CATALOG = ["/tiket"];
const AUTH_PAGES = ["/login", "/register"];
const PUBLIC_ADMIN_PATHS = ["/admin/login", "/api/auth"];

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublicAdmin = PUBLIC_ADMIN_PATHS.some((path) =>
    pathname.startsWith(path),
  );
  if (isPublicAdmin) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get(COOKIE_NAME);
  const payload = sessionCookie?.value
    ? await verifyToken(sessionCookie.value)
    : null;

  // Redirect user yang sudah login jika membuka /login atau /register
  if (AUTH_PAGES.some((path) => pathname.startsWith(path))) {
    if (payload) {
      if (payload.role === "admin") {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
      if (payload.role === "gate") {
        return NextResponse.redirect(new URL("/admin/scanner", request.url));
      }
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  // Cegah staff (admin/gate) masuk ke katalog pemesanan penonton (/tiket)
  if (STAFF_RESTRICTED_CATALOG.some((path) => pathname.startsWith(path))) {
    if (payload?.role === "admin") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    if (payload?.role === "gate") {
      return NextResponse.redirect(new URL("/admin/scanner", request.url));
    }
    return NextResponse.next();
  }

  const isAdminPath = ADMIN_PATHS.some((path) => pathname.startsWith(path));
  const isUserProtectedPath = USER_PROTECTED_PATHS.some((path) =>
    pathname.startsWith(path),
  );

  if (!isAdminPath && !isUserProtectedPath) {
    return NextResponse.next();
  }

  if (!payload) {
    return redirectToLogin(request, pathname, isAdminPath);
  }

  const role = payload.role;

  // Redirect staff jika mengakses halaman khusus customer
  if (isUserProtectedPath) {
    if (role === "admin") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    if (role === "gate") {
      return NextResponse.redirect(new URL("/admin/scanner", request.url));
    }
  }

  // RBAC untuk route /admin/* dan /api/admin/*
  if (isAdminPath) {
    if (role === "customer") {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { success: false, message: "Akses ditolak. Fitur ini hanya untuk Admin." },
          { status: 403 },
        );
      }
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    if (role === "gate") {
      const isAllowedForGate =
        pathname === "/admin/scanner" ||
        pathname === "/api/auth/logout" ||
        pathname === "/admin/login";

      if (!isAllowedForGate) {
        if (pathname.startsWith("/api/")) {
          return NextResponse.json(
            { success: false, message: "Akses ditolak. Fitur ini hanya untuk Admin." },
            { status: 403 },
          );
        }
        return NextResponse.redirect(new URL("/admin/scanner", request.url));
      }
    }
  }

  return NextResponse.next();
}

function redirectToLogin(
  request: NextRequest,
  from: string,
  isAdminPath: boolean,
) {
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json(
      { success: false, message: "Unauthorized. Silakan login terlebih dahulu." },
      { status: 401 },
    );
  }

  const loginUrl = new URL(isAdminPath ? "/admin/login" : "/login", request.url);
  loginUrl.searchParams.set("from", from);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/dashboard/:path*",
    "/checkout/:path*",
    "/payment/:path*",
    "/e-tiket/:path*",
    "/tiket/:path*",
    "/login",
    "/register",
  ],
};
