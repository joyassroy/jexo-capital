"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Header from "@/components/common/Header";
import CityFooter from "@/components/common/CityFooter";
import { Headphones, ExternalLink, HelpCircle } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";
import { DEFAULT_SUPPORT_URLS, extractSupportUrls } from "@/lib/support-links";

function OfficialTelegramIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.121l-6.871 4.326-2.962-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.833.926z" />
    </svg>
  );
}

export default function SupportPage() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const [urls, setUrls] = useState(DEFAULT_SUPPORT_URLS);

  useEffect(() => {
    setMounted(true);
    fetch("/api/settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.settings) {
          setUrls(extractSupportUrls(data.settings));
        }
      })
      .catch(() => {});
  }, []);

  const isLight = mounted && theme === "light";

  return (
    <div
      className={`min-h-screen flex flex-col justify-between pb-28 transition-colors duration-200 ${
        isLight
          ? "bg-[#f1f5f9] text-[#0f172a]"
          : "bg-gradient-to-b from-[#020a1f] via-[#051338] to-[#01081a] text-white"
      }`}
    >
      <div>
        <Header title={t("support")} showBack={true} />

        <div className="p-4 space-y-4 max-w-[420px] mx-auto">
          {/* Agent Avatar */}
          <div className="flex flex-col items-center text-center mt-2">
            <div className="relative w-28 h-28 rounded-full p-1 bg-gradient-to-tr from-[#ffe58f] via-[#f5ba31] to-[#e69e05] shadow-[0_0_25px_rgba(245,186,49,0.4)] mb-3">
              <div className="w-full h-full rounded-full overflow-hidden bg-slate-900 relative">
                <Image
                  src="/support-agent.svg"
                  alt="24/7 Support Agent"
                  fill
                  className="object-cover p-1"
                  unoptimized
                />
              </div>
              <div className="absolute -bottom-1 -right-1 bg-[#f5ba31] text-[#020a1f] px-2.5 py-0.5 rounded-full text-[10px] font-black shadow flex items-center gap-1 border border-white">
                <Headphones size={11} /> 24/7
              </div>
            </div>

            <h2
              className={`text-lg font-black tracking-tight ${
                isLight ? "text-slate-900" : "text-white"
              }`}
            >
              Jexo Capital Customer Service
            </h2>
            <p
              className={`text-xs mt-1.5 leading-relaxed font-semibold ${
                isLight ? "text-slate-600" : "text-slate-300"
              }`}
            >
              Need assistance or account recovery? Our 24/7 official support team is here to help you.
            </p>
          </div>

          {/* Quick Notice Card */}
          <div
            className={`p-3.5 rounded-2xl text-xs flex items-center gap-2.5 border shadow-sm transition-all ${
              isLight
                ? "bg-amber-50/95 border-amber-300 text-amber-950 font-bold"
                : "bg-amber-950/40 border-amber-500/40 text-amber-200 font-semibold"
            }`}
          >
            <HelpCircle size={18} className="text-amber-500 flex-shrink-0" />
            <span>
              Contact our official WhatsApp or Telegram channel below for fast 24/7 assistance.
            </span>
          </div>

          {/* Channels List with Official Vectors */}
          <div className="space-y-3">
            {/* WhatsApp */}
            <a
              href={urls.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center justify-between p-4 rounded-2xl border transition-all group ${
                isLight
                  ? "bg-white border-slate-200/90 hover:border-sky-500 shadow-sm hover:bg-sky-50/50"
                  : "bg-[#04102e]/85 backdrop-blur-md border-white/10 hover:border-sky-400 hover:bg-sky-500/10 shadow-lg"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#229ED9] text-white flex items-center justify-center shadow-[0_2px_12px_rgba(34,158,217,0.4)] shrink-0">
                  <OfficialTelegramIcon className="w-7 h-7 text-white" />
                </div>
                <div>
                  <span
                    className={`block text-sm font-black group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors ${
                      isLight ? "text-slate-900" : "text-white"
                    }`}
                  >
                    Telegram Customer Service
                  </span>
                  <span className="text-[11px] font-bold text-sky-600 dark:text-sky-400">
                    24/7 Instant Support &amp; Recovery
                  </span>
                </div>
              </div>
              <ExternalLink
                size={18}
                className={`transition-colors ${
                  isLight
                    ? "text-slate-400 group-hover:text-sky-600"
                    : "text-slate-400 group-hover:text-sky-400"
                }`}
              />
            </a>

            {/* Telegram Official Group */}
            <a
              href={urls.telegramGroup}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center justify-between p-4 rounded-2xl border transition-all group ${
                isLight
                  ? "bg-white border-slate-200/90 hover:border-sky-500 shadow-sm hover:bg-sky-50/50"
                  : "bg-[#04102e]/85 backdrop-blur-md border-white/10 hover:border-sky-400 hover:bg-sky-500/10 shadow-lg"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#229ED9] text-white flex items-center justify-center shadow-[0_2px_12px_rgba(34,158,217,0.4)] shrink-0">
                  <OfficialTelegramIcon className="w-7 h-7 text-white" />
                </div>
                <div>
                  <span
                    className={`block text-sm font-black group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors ${
                      isLight ? "text-slate-900" : "text-white"
                    }`}
                  >
                    Telegram Official Group
                  </span>
                  <span className="text-[11px] font-bold text-sky-600 dark:text-sky-400">
                    Community, Chat &amp; Discussions
                  </span>
                </div>
              </div>
              <ExternalLink
                size={18}
                className={`transition-colors ${
                  isLight
                    ? "text-slate-400 group-hover:text-sky-600"
                    : "text-slate-400 group-hover:text-sky-400"
                }`}
              />
            </a>

            {/* Telegram Official Channel */}
            <a
              href={urls.telegramChannel}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center justify-between p-4 rounded-2xl border transition-all group ${
                isLight
                  ? "bg-white border-slate-200/90 hover:border-cyan-500 shadow-sm hover:bg-cyan-50/50"
                  : "bg-[#04102e]/85 backdrop-blur-md border-white/10 hover:border-cyan-400 hover:bg-cyan-500/10 shadow-lg"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#0088cc] to-[#29b6f6] text-white flex items-center justify-center shadow-[0_2px_12px_rgba(0,136,204,0.4)] shrink-0">
                  <OfficialTelegramIcon className="w-7 h-7 text-white" />
                </div>
                <div>
                  <span
                    className={`block text-sm font-black group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors ${
                      isLight ? "text-slate-900" : "text-white"
                    }`}
                  >
                    Telegram Official Channel
                  </span>
                  <span className="text-[11px] font-bold text-cyan-600 dark:text-cyan-400">
                    Official VIP News &amp; Announcements
                  </span>
                </div>
              </div>
              <ExternalLink
                size={18}
                className={`transition-colors ${
                  isLight
                    ? "text-slate-400 group-hover:text-cyan-600"
                    : "text-slate-400 group-hover:text-cyan-400"
                }`}
              />
            </a>
          </div>
        </div>
      </div>

      <CityFooter />
    </div>
  );
}
