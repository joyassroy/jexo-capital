import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  USER_COOKIE_NAME,
  ADMIN_COOKIE_NAME,
  LEGACY_USER_COOKIE_NAME,
  LEGACY_ADMIN_COOKIE_NAME,
} from "./lib/constants";

function hasLiveJwtShape(token?: string): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { exp?: number };
    if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // 0. Always allow SEO & PWA files directly without auth redirect
  if (
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt" ||
    pathname === "/sw.js" ||
    pathname === "/manifest.json"
  ) {
    return NextResponse.next();
  }

  // 1. Admin Routes Protection
  if (pathname.startsWith("/admin")) {
    const rawAdminToken = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    const adminTokenValid = hasLiveJwtShape(rawAdminToken);
    const hasLegacyAdminCookie = request.cookies.has(LEGACY_ADMIN_COOKIE_NAME);
    const isLoginPage = pathname === "/admin/login";

    if (!adminTokenValid && !isLoginPage) {
      const url = new URL("/admin/login", request.url);
      url.searchParams.set("from", pathname);
      const res = NextResponse.redirect(url);
      if (rawAdminToken) res.cookies.delete(ADMIN_COOKIE_NAME);
      if (hasLegacyAdminCookie) res.cookies.delete(LEGACY_ADMIN_COOKIE_NAME);
      return res;
    }

    if (adminTokenValid && isLoginPage) {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }

    const res = NextResponse.next();
    if (hasLegacyAdminCookie) res.cookies.delete(LEGACY_ADMIN_COOKIE_NAME);
    if (rawAdminToken && !adminTokenValid) res.cookies.delete(ADMIN_COOKIE_NAME);
    return res;
  }

  // 2. Public routes accessible without authentication
  const isPublicAuthRoute =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/app-download" ||
    pathname === "/support" ||
    pathname === "/company-info" ||
    pathname === "/faq";

  const rawUserToken = request.cookies.get(USER_COOKIE_NAME)?.value;
  const userTokenValid = hasLiveJwtShape(rawUserToken);
  const hasLegacyUserCookie = request.cookies.has(LEGACY_USER_COOKIE_NAME);

  // 3. New / Unauthenticated User Gate
  if (!userTokenValid) {
    if (isPublicAuthRoute) {
      const res = NextResponse.next();
      if (hasLegacyUserCookie) res.cookies.delete(LEGACY_USER_COOKIE_NAME);
      if (rawUserToken) res.cookies.delete(USER_COOKIE_NAME);
      return res;
    }

    // Check if user arrived via an invitation/referral link
    const refCode =
      searchParams.get("ref") ||
      searchParams.get("code") ||
      searchParams.get("invite") ||
      searchParams.get("referral") ||
      searchParams.get("invitation") ||
      searchParams.get("referralCode");

    if (refCode) {
      const registerUrl = new URL("/register", request.url);
      registerUrl.searchParams.set("ref", refCode);
      const res = NextResponse.redirect(registerUrl);
      if (hasLegacyUserCookie) res.cookies.delete(LEGACY_USER_COOKIE_NAME);
      if (rawUserToken) res.cookies.delete(USER_COOKIE_NAME);
      return res;
    }

    // Redirect all unauthenticated visitors directly to /login
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/") {
      loginUrl.searchParams.set("redirect", pathname);
    }
    const res = NextResponse.redirect(loginUrl);
    if (hasLegacyUserCookie) res.cookies.delete(LEGACY_USER_COOKIE_NAME);
    if (rawUserToken) res.cookies.delete(USER_COOKIE_NAME);
    return res;
  }

  // 4. Logged-in user visiting /login or /register redirects to Home /
  if (userTokenValid && (pathname === "/login" || pathname === "/register")) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const res = NextResponse.next();
  if (hasLegacyUserCookie) res.cookies.delete(LEGACY_USER_COOKIE_NAME);
  return res;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|manifest.json|sitemap.xml|robots.txt|sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|ttf|woff|woff2)$).*)",
  ],
};
