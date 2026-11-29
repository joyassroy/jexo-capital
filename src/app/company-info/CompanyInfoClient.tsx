"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Header from "@/components/common/Header";
import CityFooter from "@/components/common/CityFooter";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  Calendar,
  MapPin,
  Target,
  TrendingUp,
  Eye,
  Compass,
  Briefcase,
  Globe,
  ShieldCheck,
  HeartHandshake,
  CheckCircle2,
} from "lucide-react";

export default function CompanyInfoClient() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isLight = mounted && theme === "light";

  const cardClass = isLight
    ? "p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-2.5 text-xs text-slate-700 leading-relaxed"
    : "p-5 rounded-3xl bg-[#04102e]/85 backdrop-blur-md border border-[#f5ba31]/30 shadow-lg space-y-2.5 text-xs text-slate-300 leading-relaxed";

  const headingClass = isLight
    ? "text-sm font-black text-slate-900 flex items-center gap-2"
    : "text-sm font-black text-[#f5ba31] flex items-center gap-2";

  const businessAreas = [
    t("ci_business_1"),
    t("ci_business_2"),
    t("ci_business_3"),
    t("ci_business_4"),
    t("ci_business_5"),
    t("ci_business_6"),
    t("ci_business_7"),
    t("ci_business_8"),
  ];

  const coreValues = [
    { label: t("ci_val_integrity_label"), desc: t("ci_val_integrity_desc") },
    { label: t("ci_val_transparency_label"), desc: t("ci_val_transparency_desc") },
    { label: t("ci_val_innovation_label"), desc: t("ci_val_innovation_desc") },
    { label: t("ci_val_excellence_label"), desc: t("ci_val_excellence_desc") },
    { label: t("ci_val_responsibility_label"), desc: t("ci_val_responsibility_desc") },
    { label: t("ci_val_growth_label"), desc: t("ci_val_growth_desc") },
  ];

  return (
    <div
      className={`min-h-screen flex flex-col justify-between pb-28 transition-colors duration-200 ${
        isLight
          ? "bg-[#f1f5f9] text-[#0f172a]"
          : "bg-gradient-to-b from-[#020a1f] via-[#051338] to-[#01081a] text-white"
      }`}
    >
      <div>
        <Header title={t("company_info")} showBack={true} />

        <div className="p-4 space-y-4 max-w-[440px] mx-auto">
          {/* Company Building Image with Gold Frame */}
          <div className="relative h-52 w-full rounded-3xl overflow-hidden shadow-[0_0_20px_rgba(245,186,49,0.25)] border-2 border-[#f5ba31]/60">
            <Image
              src="/profile-banner-hq.jpg"
              alt="Jexo Capital Building"
              fill
              className="object-cover opacity-90"
              unoptimized
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#020a1f] via-[#020a1f]/55 to-transparent flex items-end p-4">
              <div className="text-white">
                <span className="text-xl font-black tracking-wide bg-gradient-to-r from-[#ffe58f] via-[#f5ba31] to-[#e69e05] bg-clip-text text-transparent">
                  JEXO CAPITAL
                </span>
                <span className="text-[11px] block text-[#ffe58f] font-bold mt-0.5">
                  {t("ci_tagline_1")}
                </span>
                <span className="text-[10.5px] block text-slate-200 font-medium">
                  {t("ci_tagline_2")}
                </span>
              </div>
            </div>
          </div>

          {/* Company Profile */}
          <div className={cardClass}>
            <h2 className={headingClass}>
              <Briefcase size={16} className="text-[#f5ba31] shrink-0" />
              <span>{t("ci_profile_title")}</span>
            </h2>
            <p>{t("ci_profile_p1")}</p>
            <p>{t("ci_profile_p2")}</p>
            <p>{t("ci_profile_p3")}</p>
          </div>

          {/* Our Vision & Our Mission */}
          <div className={cardClass}>
            <h2 className={headingClass}>
              <Eye size={16} className="text-[#f5ba31] shrink-0" />
              <span>{t("ci_vision_title")}</span>
            </h2>
            <p>{t("ci_vision_desc")}</p>

            <div className={`pt-2 border-t ${isLight ? "border-slate-100" : "border-white/10"}`} />

            <h2 className={headingClass}>
              <Compass size={16} className="text-[#f5ba31] shrink-0" />
              <span>{t("ci_mission_title")}</span>
            </h2>
            <p>{t("ci_mission_desc")}</p>
          </div>

          {/* Core Business Areas */}
          <div className={cardClass}>
            <h2 className={headingClass}>
              <Target size={16} className="text-[#f5ba31] shrink-0" />
              <span>{t("ci_business_title")}</span>
            </h2>
            <ul className="space-y-1.5 pt-0.5">
              {businessAreas.map((area, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2
                    size={14}
                    className={`shrink-0 mt-0.5 ${
                      isLight ? "text-amber-600" : "text-[#f5ba31]"
                    }`}
                  />
                  <span className="font-semibold">{area}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Our Global Presence */}
          <div className={cardClass}>
            <h2 className={headingClass}>
              <Globe size={16} className="text-[#f5ba31] shrink-0" />
              <span>{t("ci_global_title")}</span>
            </h2>
            <p>{t("ci_global_desc")}</p>
          </div>

          {/* Our Core Values */}
          <div className={cardClass}>
            <h2 className={headingClass}>
              <ShieldCheck size={16} className="text-[#f5ba31] shrink-0" />
              <span>{t("ci_values_title")}</span>
            </h2>
            <div className="space-y-2 pt-0.5">
              {coreValues.map((val, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-xl border ${
                    isLight
                      ? "bg-slate-50 border-slate-200/80"
                      : "bg-white/5 border-white/10"
                  }`}
                >
                  <span
                    className={`font-black ${
                      isLight ? "text-amber-700" : "text-[#f5ba31]"
                    }`}
                  >
                    {val.label}
                  </span>{" "}
                  <span>{val.desc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Our Commitment */}
          <div className={cardClass}>
            <h2 className={headingClass}>
              <HeartHandshake size={16} className="text-[#f5ba31] shrink-0" />
              <span>{t("ci_commitment_title")}</span>
            </h2>
            <p>{t("ci_commitment_desc")}</p>
            <div
              className={`pt-2 border-t text-center font-bold ${
                isLight
                  ? "border-slate-100 text-amber-700"
                  : "border-white/10 text-[#ffe58f]"
              }`}
            >
              JEXO CAPITAL — {t("ci_tagline_1")} {t("ci_tagline_2")}
            </div>
          </div>

          {/* Structured Key Facts Card */}
          <div className={cardClass}>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#f5ba31]/15 text-[#f5ba31] border border-[#f5ba31]/30 flex items-center justify-center flex-shrink-0">
                <Calendar size={18} />
              </div>
              <div>
                <span className="font-extrabold text-[#f5ba31]">
                  {t("ci_founded_label")}
                </span>{" "}
                {t("ci_founded_val")}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#f5ba31]/15 text-[#f5ba31] border border-[#f5ba31]/30 flex items-center justify-center flex-shrink-0">
                <MapPin size={18} />
              </div>
              <div>
                <span className="font-extrabold text-[#f5ba31]">
                  {t("ci_hq_label")}
                </span>{" "}
                {t("ci_hq_val")}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#f5ba31]/15 text-[#f5ba31] border border-[#f5ba31]/30 flex items-center justify-center flex-shrink-0">
                <Target size={18} />
              </div>
              <div>
                <span className="font-extrabold text-[#f5ba31]">
                  {t("ci_focus_label")}
                </span>{" "}
                {t("ci_focus_val")}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#f5ba31]/15 text-[#f5ba31] border border-[#f5ba31]/30 flex items-center justify-center flex-shrink-0">
                <TrendingUp size={18} />
              </div>
              <div>
                <span className="font-extrabold text-[#f5ba31]">
                  {t("ci_philosophy_label")}
                </span>{" "}
                {t("ci_philosophy_val")}
              </div>
            </div>
          </div>
        </div>
      </div>

      <CityFooter />
    </div>
  );
}
