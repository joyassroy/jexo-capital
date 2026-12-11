import { connectDB } from "./mongodb";
import { Setting } from "@/models/Setting";
import { Admin } from "@/models/Admin";
import { hashPassword } from "./auth";
import crypto from "node:crypto";

let isInitialized = false;

export async function ensureDbInitialized() {
  if (isInitialized) return;

  try {
    await connectDB();

    // 1. Ensure default settings exist
    const existingSettings = await Setting.findOne({ key: "default_settings" });
    if (!existingSettings) {
      const todayBD = new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
      const fixedAccounts = [
        {
          number: "01728137141",
          type: "personal",
          dailyLimitBDT: 5000000,
          usedTodayBDT: 0,
          lastResetDate: todayBD,
          isActive: true,
        },
        {
          number: "01814627226",
          type: "personal",
          dailyLimitBDT: 500000,
          usedTodayBDT: 0,
          lastResetDate: todayBD,
          isActive: true,
        },
      ];
      await Setting.create({
        key: "default_settings",
        bkashNumber: "01728137141",
        bkashType: "personal",
        bkashAccounts: fixedAccounts,
        nagadNumber: "01728137141",
        nagadType: "personal",
        nagadAccounts: fixedAccounts,
        usdtBep20Address: "0xc919c200e299ff56b03c2e50c00fb38fed17a7db",
        usdtQrCodeUrl:
          "https://res.cloudinary.com/leohetsx/image/upload/v1796052354/zexo_capital/admin/qr_1796052354318.jpg",
        usdtRateBDT: 127,
        whatsappNumber: "+8801728967166",
        whatsappUrl: "https://wa.me/8801728967166",
        telegramGroupUrl: "https://t.me/jexocapital_group",
        telegramChannelUrl: "https://t.me/jexocapital_channel",
        homeTickerText: "Jexo Capital is a USA-based International Investment Platform.",
        noticeItems: [
          "1. Our manager will never send you any messages. If someone sends you a message, please block them.",
          "2. Do not share your personal information with anyone.",
          "3. Do not send money to anyone outside of the website.",
          "4. Keep your account number and password secure.",
          "5. For any assistance, please contact Customer Service.",
          "6. Withdrawal hours are Sunday to Thursday, from 9:00 AM to 5:00 PM (17:00).",
          "7. Deposits can be made at any time.",
          "8. The Telegram group is open from 9:00 AM to 10:00 PM.",
        ],
        minWithdrawBDT: 250,
        minWithdrawUSDT: 5,
        withdrawFeePercent: 15,
        withdrawStartTime: "10:00",
        withdrawEndTime: "18:00",
        withdrawAllowedDays: [0, 1, 2, 3, 4], // Sun, Mon, Tue, Wed, Thu
      });
      console.log("Default Jexo settings seeded.");
    }

    // 2. Ensure initial Admin account exists ONLY when Admin collection is completely empty
    const adminCount = await Admin.countDocuments();

    if (adminCount === 0) {
      const adminUsername = process.env.INITIAL_ADMIN_USERNAME || "superadmin";
      const adminEmail = process.env.INITIAL_ADMIN_EMAIL || "admin@localhost.localdomain";
      const adminPassword =
        process.env.INITIAL_ADMIN_PASSWORD || crypto.randomBytes(16).toString("hex");
      const passwordHash = await hashPassword(adminPassword);
      await Admin.create({
        username: adminUsername,
        email: adminEmail,
        passwordHash,
        role: "superadmin",
        permissions: ["all", "deposits", "withdrawals", "users", "settings", "kyc"],
      });
      console.log(`Initial Admin seeded: ${adminUsername}`);
    }

    isInitialized = true;
  } catch (error) {
    console.error("Error initializing DB:", error);
  }
}

