import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { connectDB } from "./mongodb";
import { Admin } from "@/models/Admin";
import { USER_COOKIE_NAME, ADMIN_COOKIE_NAME } from "./constants";

export { USER_COOKIE_NAME, ADMIN_COOKIE_NAME };

function deriveJwtSecret(envSecret: string | undefined, scope: "user" | "admin"): string {
  const clean = envSecret?.trim();
  // Never trust legacy leaked default prefixes
  if (clean && !clean.startsWith("zexo_")) {
    return `${clean}:${scope}:v2`;
  }
  const dbSecret = process.env.MONGODB_URI || "local_jexo_dev_only";
  return crypto.createHmac("sha256", dbSecret).update(`jexo_${scope}_jwt_v2`).digest("hex");
}

function getUserJwtSecret(): string {
  return deriveJwtSecret(process.env.USER_JWT_SECRET, "user");
}

function getAdminJwtSecret(): string {
  return deriveJwtSecret(process.env.ADMIN_JWT_SECRET, "admin");
}

export interface UserTokenPayload {
  userId: string;
  phone: string;
  nickname: string;
  role: "user";
}

export interface AdminTokenPayload {
  adminId: string;
  username: string;
  role: "superadmin" | "admin" | "support";
  permissions: string[];
  tokenVersion?: number;
}

// Password utilities
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(
  password: string,
  hashed: string
): Promise<boolean> {
  return bcrypt.compare(password, hashed);
}

// Generate unique referral code (6 digits)
export function generateReferralCode(): string {
  const chars = "0123456789";
  let result = "";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// User JWT functions
export function signUserToken(payload: UserTokenPayload, rememberMe = true): string {
  return jwt.sign(payload, getUserJwtSecret(), {
    expiresIn: rememberMe ? "30d" : "1d",
  });
}

export function verifyUserToken(token: string): UserTokenPayload | null {
  try {
    return jwt.verify(token, getUserJwtSecret()) as UserTokenPayload;
  } catch {
    return null;
  }
}

// Admin JWT functions
export function signAdminToken(payload: AdminTokenPayload): string {
  return jwt.sign(payload, getAdminJwtSecret(), {
    expiresIn: "7d",
  });
}

export function verifyAdminToken(token: string): AdminTokenPayload | null {
  try {
    return jwt.verify(token, getAdminJwtSecret()) as AdminTokenPayload;
  } catch {
    return null;
  }
}

// Server Component / API helper to get current user from cookies
export async function getCurrentUser(): Promise<UserTokenPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(USER_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyUserToken(token);
}

// Server Component / API helper to get current admin from cookies AND verify live DB tokenVersion
export async function getCurrentAdmin(): Promise<AdminTokenPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = verifyAdminToken(token);
  if (!payload || !payload.adminId) return null;

  try {
    await connectDB();
    const admin = await Admin.findById(payload.adminId)
      .select("username role permissions tokenVersion")
      .lean();
    if (!admin) return null;

    const currentVersion = admin.tokenVersion ?? 1;
    if ((payload.tokenVersion ?? 1) !== currentVersion) {
      return null;
    }

    return {
      adminId: admin._id.toString(),
      username: admin.username,
      role: admin.role,
      permissions: admin.permissions,
      tokenVersion: currentVersion,
    };
  } catch {
    return null;
  }
}

// Request header token extractor (for Edge middleware / API routes)
export function getUserTokenFromRequest(req: NextRequest): UserTokenPayload | null {
  const token = req.cookies.get(USER_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyUserToken(token);
}

export function getAdminTokenFromRequest(req: NextRequest): AdminTokenPayload | null {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}
