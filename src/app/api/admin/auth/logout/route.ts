import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME } from "@/lib/auth";
import { LEGACY_ADMIN_COOKIE_NAME } from "@/lib/constants";

export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: "Admin logged out successfully.",
  });

  response.cookies.delete(ADMIN_COOKIE_NAME);
  response.cookies.delete(LEGACY_ADMIN_COOKIE_NAME);
  return response;
}
