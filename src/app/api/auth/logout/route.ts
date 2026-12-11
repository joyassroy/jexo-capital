import { NextResponse } from "next/server";
import { USER_COOKIE_NAME } from "@/lib/auth";
import { LEGACY_USER_COOKIE_NAME } from "@/lib/constants";

export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: "Logged out successfully.",
  });

  response.cookies.delete(USER_COOKIE_NAME);
  response.cookies.delete(LEGACY_USER_COOKIE_NAME);
  return response;
}
