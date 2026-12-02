"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Headphones, X, ExternalLink } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { extractSupportUrls } from "@/lib/support-links";

function OfficialTelegramIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.121l-6.871 4.326-2.962-.924c-.643-.204-.657-.643.136-.953l11.57-4.458c.538-.196 1.006.128.832.939z"/>
    </svg>
  );
}

interface CustomerServiceProps {
  whatsappUrl?: string;
  telegramGroupUrl?: string;
  telegramChannelUrl?: string;
}

export default function CustomerServiceModal({
  whatsappUrl = "https://wa.me/8801728967166",
  telegramGroupUrl = "https://t.me/jexocapital_group",
  telegramChannelUrl = "https://t.me/jexocapital_channel",
}: CustomerServiceProps) {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [urls, setUrls] = useState({
    whatsapp: whatsappUrl,
    telegramGroup: telegramGroupUrl,
    telegramChannel: telegramChannelUrl,
  });
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    fetch("/api/settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.settings) {
          setUrls(
            extractSupportUrls(data.settings, {
              whatsapp: whatsappUrl,
              telegramGroup: telegramGroupUrl,
              telegramChannel: telegramChannelUrl,
            })
          );
        }
      })
      .catch(() => {});
  }, [isOpen, whatsappUrl, telegramGroupUrl, telegramChannelUrl]);

  if (pathname.startsWith("/admin") || pathname === "/login" || pathname === "/register") {
    return null;
  }

  const isLight = mounted && theme === "light";

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 right-4 z-40 flex flex-col items-center justify-center w-14 h-14 rounded-full bg-gradient-to-b from-[#00A3FF] to-[#0057FF] text-white shadow-[0_4px_16px_rgba(0,102,255,0.45)] border-2 border-white animate-floating hover:scale-105 transition-transform"
        aria-label="Customer Service"
      >
        <Headphones size={22} className="stroke-[2.5]" />
        <span className="text-[8px] font-bold tracking-tighter uppercase mt-0.5 leading-none">
          Customer
        </span>
        <span className="text-[8px] font-bold tracking-tighter uppercase leading-none">
          Service
        </span>
      </button>

      {/* Modal Backdrop & Dialog */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
          <div
            className={`relative w-full max-w-[360px] rounded-3xl p-5 shadow-2xl border transition-all ${
              isLight
                ? "bg-white border-amber-300/80 text-slate-800 shadow-[0_15px_40px_rgba(0,0,0,0.18)]"
                : "bg-gradient-to-b from-[#081944] via-[#04102e] to-[#02091c] border-[#f5ba31]/50 text-white shadow-[0_0_40px_rgba(0,0,0,0.8)]"
            }`}
          >
            {/* Close Button top-right */}
            <button
              onClick={() => setIsOpen(false)}
              className={`absolute top-4 right-4 p-1.5 rounded-full transition-colors ${
                isLight
                  ? "bg-slate-100 hover:bg-slate-200 text-slate-600"
                  : "bg-white/10 hover:bg-white/20 text-white/80"
              }`}
            >
              <X size={18} />
            </button>

            {/* Modal Header with Support Avatar */}
            <div className="flex flex-col items-center text-center mt-1 mb-4">
              <div className="relative w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-[#f5ba31] via-[#ffe899] to-[#d49002] shadow-[0_0_20px_rgba(245,186,49,0.35)] mb-2">
                <div className="w-full h-full rounded-full overflow-hidden bg-slate-900 relative">
                  <Image
                    src="/support-agent.svg"
                    alt="24/7 Support Agent"
                    fill
                    className="object-cover p-1"
                    unoptimized
                  />
                </div>
                <div className="absolute -bottom-1 -right-1 bg-[#f5ba31] text-[#020a1f] px-2 py-0.5 rounded-full text-[9px] font-extrabold shadow flex items-center gap-1 border border-amber-300">
                  <Headphones size={10} /> 24/7 Live
                </div>
              </div>

              <h3
                className={`text-base font-bold tracking-tight ${
                  isLight ? "text-slate-900" : "text-white"
                }`}
              >
                Jexo Capital {t("customer_service")}
              </h3>
              <p
                className={`text-xs mt-0.5 ${
                  isLight ? "text-slate-500" : "text-slate-300/80"
                }`}
              >
                Our support team is available 24/7 to assist you
              </p>
            </div>

            {/* Support Channels List with Real Icons */}
            <div className="space-y-3">
              {/* Telegram Customer Service */}
              <a
                href={urls.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all group ${
                  isLight
                    ? "bg-slate-50/80 border-slate-200 hover:border-sky-500 hover:bg-sky-50/70"
                    : "bg-white/5 border-white/10 hover:border-sky-400 hover:bg-sky-500/10"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#229ED9] text-white flex items-center justify-center shadow-[0_2px_10px_rgba(34,158,217,0.4)] shrink-0">
                    <OfficialTelegramIcon className="w-6 h-6 text-white" />
                  </div>
                  <span
                    className={`text-sm font-semibold transition-colors ${
                      isLight
                        ? "text-slate-800 group-hover:text-sky-700"
                        : "text-white group-hover:text-sky-400"
                    }`}
                  >
                    Telegram Customer Service
                  </span>
                </div>
                <ExternalLink
                  size={16}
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
                className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all group ${
                  isLight
                    ? "bg-slate-50/80 border-slate-200 hover:border-sky-500 hover:bg-sky-50/70"
                    : "bg-white/5 border-white/10 hover:border-sky-400 hover:bg-sky-500/10"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#229ED9] text-white flex items-center justify-center shadow-[0_2px_10px_rgba(34,158,217,0.4)] shrink-0">
                    <OfficialTelegramIcon className="w-6 h-6 text-white" />
                  </div>
                  <span
                    className={`text-sm font-semibold transition-colors ${
                      isLight
                        ? "text-slate-800 group-hover:text-sky-700"
                        : "text-white group-hover:text-sky-400"
                    }`}
                  >
                    Telegram Official Group
                  </span>
                </div>
                <ExternalLink
                  size={16}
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
                className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all group ${
                  isLight
                    ? "bg-slate-50/80 border-slate-200 hover:border-cyan-500 hover:bg-cyan-50/70"
                    : "bg-white/5 border-white/10 hover:border-cyan-400 hover:bg-cyan-500/10"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0088cc] to-[#29b6f6] text-white flex items-center justify-center shadow-[0_2px_10px_rgba(0,136,204,0.4)] shrink-0">
                    <OfficialTelegramIcon className="w-6 h-6 text-white" />
                  </div>
                  <span
                    className={`text-sm font-semibold transition-colors ${
                      isLight
                        ? "text-slate-800 group-hover:text-cyan-700"
                        : "text-white group-hover:text-cyan-400"
                    }`}
                  >
                    Telegram Official Channel
                  </span>
                </div>
                <ExternalLink
                  size={16}
                  className={`transition-colors ${
                    isLight
                      ? "text-slate-400 group-hover:text-cyan-600"
                      : "text-slate-400 group-hover:text-cyan-400"
                  }`}
                />
              </a>
            </div>

            {/* Close Button */}
            <button
              onClick={() => setIsOpen(false)}
              className={`mt-5 w-full py-2.5 rounded-full font-bold text-sm active:scale-98 transition-all ${
                isLight
                  ? "border border-amber-400 text-amber-800 bg-amber-50 hover:bg-amber-100 shadow-sm"
                  : "border border-[#f5ba31] text-[#f5ba31] bg-[#f5ba31]/10 hover:bg-[#f5ba31]/20 shadow-[0_0_12px_rgba(245,186,49,0.2)]"
              }`}
            >
              {t("close")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

