export interface SupportUrls {
  whatsapp: string;
  telegramGroup: string;
  telegramChannel: string;
}

export const DEFAULT_SUPPORT_URLS: SupportUrls = {
  whatsapp: "https://wa.me/8801728967166",
  telegramGroup: "https://t.me/jexocapital_group",
  telegramChannel: "https://t.me/jexocapital_channel",
};

/**
 * Normalize a support link or handle entered in admin settings into a valid URL.
 */
export function normalizeSupportUrl(
  value: string | undefined | null,
  type: "whatsapp" | "telegram",
  fallback: string
): string {
  const val = typeof value === "string" ? value.trim() : "";
  if (!val) return fallback;
  if (/^https?:\/\//i.test(val)) return val;

  if (type === "whatsapp") {
    if (/^wa\.me\//i.test(val)) return `https://${val}`;
    const digits = val.replace(/[^0-9]/g, "");
    return digits ? `https://wa.me/${digits}` : fallback;
  }

  if (/^t\.me\//i.test(val)) return `https://${val}`;
  const handle = val.startsWith("@") ? val.slice(1) : val;
  return handle ? `https://t.me/${handle}` : fallback;
}

/**
 * Map `/api/settings` payload into normalized support URLs.
 */
export function extractSupportUrls(
  settings: {
    whatsappUrl?: string;
    whatsappNumber?: string;
    telegramGroupUrl?: string;
    telegramChannelUrl?: string;
  } | null | undefined,
  fallbacks: SupportUrls = DEFAULT_SUPPORT_URLS
): SupportUrls {
  if (!settings) return fallbacks;
  return {
    whatsapp: normalizeSupportUrl(
      settings.whatsappUrl || settings.whatsappNumber,
      "whatsapp",
      fallbacks.whatsapp
    ),
    telegramGroup: normalizeSupportUrl(
      settings.telegramGroupUrl,
      "telegram",
      fallbacks.telegramGroup
    ),
    telegramChannel: normalizeSupportUrl(
      settings.telegramChannelUrl,
      "telegram",
      fallbacks.telegramChannel
    ),
  };
}
