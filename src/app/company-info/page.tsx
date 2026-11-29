import React from "react";
import type { Metadata } from "next";
import CompanyInfoClient from "./CompanyInfoClient";

export const metadata: Metadata = {
  title: "About Jexo Capital",
  description:
    "Jexo Capital — Building Wealth. Creating Opportunities. Established in 1980 in the United States, expanding across 30 countries worldwide.",
  alternates: { canonical: "/company-info" },
};

export default function CompanyInfoPage() {
  return <CompanyInfoClient />;
}
