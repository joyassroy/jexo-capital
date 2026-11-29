"use client";

import React, { useEffect, useState } from "react";
import Header from "@/components/common/Header";
import CityFooter from "@/components/common/CityFooter";
import { Gift, CheckCircle2, AlertCircle } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";

export default function GiftReceivePage() {
  const { toast } = useToast();
  const { t } = useLanguage();
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [claimedReward, setClaimedReward] = useState<{
    usdt: number;
    bdt: number;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isLight = mounted && theme === "light";

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setClaimedReward(null);

    if (!code || code.trim() === "") {
      setError(t("gift_enter_code_err"));
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/user/gift/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to redeem code.");
        setLoading(false);
        return;
      }

      const amountUSDT = Number(data.amount || 0);
      const amountBDT = Number(data.amountBDT || (amountUSDT * 127).toFixed(2));
      setClaimedReward({ usdt: amountUSDT, bdt: amountBDT });

      const successMsg =
        data.message ||
        `${t("gift_bonus_credited")} +${amountUSDT} USDT (≈ ${amountBDT} TK)`;
      setSuccess(successMsg);
      toast.success(successMsg);
      setCode("");
      setLoading(false);
    } catch {
      setError("An unexpected error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col justify-between pb-28 transition-colors duration-200 ${
        isLight
          ? "bg-[#f1f5f9] text-[#0f172a]"
          : "bg-gradient-to-b from-[#020a1f] via-[#051338] to-[#01081a] text-white"
      }`}
    >
      <div>
        <Header title={t("gift_receive")} showBack={true} />

        <div className="p-4 space-y-4 max-w-[400px] mx-auto">
          {/* 3D Gift Box illustration */}
          <div className="flex flex-col items-center justify-center my-3">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-[#ffe58f] via-[#f5ba31] to-[#d49002] p-2 flex items-center justify-center shadow-[0_0_25px_rgba(245,186,49,0.4)] border-2 border-white/40 animate-floating">
              <Gift size={56} className="text-[#020a1f] drop-shadow" />
            </div>
            <h2
              className={`text-xl font-black mt-3 tracking-tight ${
                isLight ? "text-slate-900" : "text-white"
              }`}
            >
              {t("gift_receive")}
            </h2>
          </div>

          {error && (
            <div className="p-3.5 bg-rose-50 dark:bg-red-950/70 border border-rose-300 dark:border-red-500/60 text-rose-800 dark:text-red-100 text-xs font-bold rounded-xl text-center shadow-sm flex items-center justify-center gap-2">
              <AlertCircle size={18} className="shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div
              className={`p-4 rounded-2xl border text-center shadow-sm space-y-1.5 ${
                isLight
                  ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                  : "bg-emerald-950/70 border-emerald-500/60 text-emerald-100"
              }`}
            >
              <div className="flex items-center justify-center gap-2 text-xs font-bold">
                <CheckCircle2
                  size={18}
                  className={`shrink-0 ${isLight ? "text-emerald-600" : "text-emerald-400"}`}
                />
                <span>{t("gift_bonus_credited")}</span>
              </div>
              {claimedReward && (
                <div className="pt-1">
                  <div
                    className={`text-lg font-black font-mono ${
                      isLight ? "text-emerald-700" : "text-[#00e676]"
                    }`}
                  >
                    +{claimedReward.usdt} USDT
                  </div>
                  <div
                    className={`text-xs font-bold font-mono ${
                      isLight ? "text-amber-700" : "text-[#ffd369]"
                    }`}
                  >
                    ≈ {claimedReward.bdt.toFixed(2)} TK
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Form */}
          <form
            onSubmit={handleClaim}
            className={`p-5 rounded-3xl border shadow-lg space-y-3 transition-all ${
              isLight
                ? "bg-white border-slate-200 shadow-sm"
                : "bg-[#04102e]/85 backdrop-blur-md border-[#f5ba31]/30"
            }`}
          >
            <div
              className={`rounded-2xl border-2 px-4 py-1.5 focus-within:border-[#f5ba31] ${
                isLight
                  ? "bg-slate-50 border-slate-200"
                  : "bg-[#020a1f] border-slate-700"
              }`}
            >
              <input
                type="text"
                placeholder={t("gift_secret_code_placeholder")}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className={`w-full py-2 bg-transparent text-sm font-mono font-bold outline-none uppercase tracking-wider ${
                  isLight
                    ? "text-slate-900 placeholder-slate-400"
                    : "text-white placeholder-slate-500"
                }`}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-gold-premium w-full py-4 rounded-2xl text-base disabled:opacity-50"
            >
              {loading ? t("gift_claiming") : t("gift_receive_reward_btn")}
            </button>
          </form>

          {/* Instructions Box */}
          <div
            className={`p-4 rounded-3xl border shadow-lg text-xs leading-relaxed space-y-3 transition-all ${
              isLight
                ? "bg-white border-slate-200 text-slate-700 shadow-sm"
                : "bg-[#04102e]/85 border-[#f5ba31]/30 text-slate-300"
            }`}
          >
            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#f5ba31] text-[#020a1f] flex items-center justify-center font-bold text-[11px] flex-shrink-0 mt-0.5">
                1
              </span>
              <p className="font-medium">{t("gift_step_1")}</p>
            </div>

            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#f5ba31] text-[#020a1f] flex items-center justify-center font-bold text-[11px] flex-shrink-0 mt-0.5">
                2
              </span>
              <p className="font-medium">{t("gift_step_2")}</p>
            </div>

            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#f5ba31] text-[#020a1f] flex items-center justify-center font-bold text-[11px] flex-shrink-0 mt-0.5">
                3
              </span>
              <p className="font-medium">{t("gift_step_3")}</p>
            </div>
          </div>
        </div>
      </div>

      <CityFooter />
    </div>
  );
}
