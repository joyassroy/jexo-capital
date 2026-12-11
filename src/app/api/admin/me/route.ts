import { NextRequest, NextResponse } from "next/server";
import {
  getCurrentAdmin,
  verifyPassword,
  hashPassword,
  signAdminToken,
  ADMIN_COOKIE_NAME,
} from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Admin } from "@/models/Admin";
import { LEGACY_ADMIN_COOKIE_NAME } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const adminPayload = await getCurrentAdmin();
    if (!adminPayload) {
      const res = NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      res.cookies.delete(ADMIN_COOKIE_NAME);
      res.cookies.delete(LEGACY_ADMIN_COOKIE_NAME);
      return res;
    }

    await connectDB();
    const admin = await Admin.findById(adminPayload.adminId).select("-passwordHash");
    if (!admin) {
      const res = NextResponse.json({ error: "Admin not found" }, { status: 404 });
      res.cookies.delete(ADMIN_COOKIE_NAME);
      res.cookies.delete(LEGACY_ADMIN_COOKIE_NAME);
      return res;
    }

    return NextResponse.json({
      success: true,
      admin,
    });
  } catch (error: unknown) {
    console.error("Admin Me Error:", error);
    const message = error instanceof Error ? error.message : "Failed to load admin.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const adminPayload = await getCurrentAdmin();
    if (!adminPayload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const admin = await Admin.findById(adminPayload.adminId);
    if (!admin) {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }

    const body = await req.json();
    const {
      currentPassword,
      newUsername,
      newEmail,
      newPassword,
      confirmPassword,
    } = body;

    if (!currentPassword || typeof currentPassword !== "string") {
      return NextResponse.json(
        { error: "Current password is required to update admin credentials." },
        { status: 400 }
      );
    }

    const isPasswordValid = await verifyPassword(currentPassword, admin.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 400 }
      );
    }

    const trimmedUsername =
      typeof newUsername === "string" ? newUsername.trim() : admin.username;
    const trimmedEmail =
      typeof newEmail === "string" ? newEmail.trim().toLowerCase() : admin.email;

    if (!trimmedUsername || trimmedUsername.length < 3 || /\s/.test(trimmedUsername)) {
      return NextResponse.json(
        { error: "Admin ID / username must be at least 3 characters with no spaces." },
        { status: 400 }
      );
    }

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid admin email address." },
        { status: 400 }
      );
    }

    // Ensure uniqueness across other admin accounts
    const duplicate = await Admin.findOne({
      _id: { $ne: admin._id },
      $or: [{ username: trimmedUsername }, { email: trimmedEmail }],
    });
    if (duplicate) {
      return NextResponse.json(
        { error: "Username or email is already in use by another admin." },
        { status: 409 }
      );
    }

    if (newPassword && typeof newPassword === "string" && newPassword.trim().length > 0) {
      if (newPassword.length < 6) {
        return NextResponse.json(
          { error: "New password must be at least 6 characters long." },
          { status: 400 }
        );
      }
      if (newPassword !== confirmPassword) {
        return NextResponse.json(
          { error: "New password and confirmation password do not match." },
          { status: 400 }
        );
      }
      admin.passwordHash = await hashPassword(newPassword);
    }

    admin.username = trimmedUsername;
    admin.email = trimmedEmail;
    // Increment tokenVersion so all other logged-in admin sessions are immediately invalidated
    admin.tokenVersion = (admin.tokenVersion || 1) + 1;
    await admin.save();

    // Refresh admin JWT cookie with updated username and tokenVersion
    const token = signAdminToken({
      adminId: admin._id.toString(),
      username: admin.username,
      role: admin.role,
      permissions: admin.permissions,
      tokenVersion: admin.tokenVersion,
    });

    const response = NextResponse.json({
      success: true,
      message: "Admin login ID and password updated successfully!",
      admin: {
        _id: admin._id,
        username: admin.username,
        email: admin.email,
        role: admin.role,
        permissions: admin.permissions,
      },
    });

    response.cookies.set({
      name: ADMIN_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return response;
  } catch (error: unknown) {
    console.error("Admin Update Credentials Error:", error);
    const message = error instanceof Error ? error.message : "Failed to update credentials.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
