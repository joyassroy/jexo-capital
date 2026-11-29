"use client";

import React from "react";
import Header from "@/components/common/Header";
import CityFooter from "@/components/common/CityFooter";
import { HelpCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function FaqClient() {
  const { t } = useLanguage();

  const faqs = [
    { q: t("faq_q1"), a: t("faq_a1") },
    { q: t("faq_q2"), a: t("faq_a2") },
    { q: t("faq_q3"), a: t("faq_a3") },
    { q: t("faq_q4"), a: t("faq_a4") },
    { q: t("faq_q5"), a: t("faq_a5") },
    { q: t("faq_q6"), a: t("faq_a6") },
    { q: t("faq_q7"), a: t("faq_a7") },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#020a1f] via-[#051338] to-[#01081a] text-white flex flex-col justify-between pb-28">
      <div>
        <Header title={t("faq")} showBack={true} />

        <div className="p-4 space-y-3 max-w-[420px] mx-auto">
          {/* Header Icon */}
          <div className="flex flex-col items-center justify-center my-2">
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#ffe58f] via-[#f5ba31] to-[#d49002] text-[#020a1f] flex items-center justify-center shadow-[0_0_20px_rgba(245,186,49,0.4)] border-2 border-white/40">
              <HelpCircle size={32} />
            </div>
            <h2 className="text-xl font-black text-white mt-2 tracking-tight">
              {t("faq")}
            </h2>
          </div>

          {/* FAQ Cards */}
          <div className="space-y-2.5">
            {faqs.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[#04102e]/85 backdrop-blur-md border border-[#f5ba31]/30 shadow-lg space-y-1.5"
              >
                <h3 className="text-xs font-bold text-[#f5ba31]">{item.q}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  <span className="font-bold text-white">{t("faq_ans")}</span> {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <CityFooter />
    </div>
  );
}
