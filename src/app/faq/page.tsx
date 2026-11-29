import React from "react";
import type { Metadata } from "next";
import FaqClient from "./FaqClient";

export const metadata: Metadata = {
  title: "FAQ & Help",
  description:
    "Frequently asked questions about Jexo Capital registration, deposits, VIP levels, orders, and withdrawals.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return <FaqClient />;
}
