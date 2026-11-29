import type { Metadata, Viewport } from "next";
import "./globals.css";
import AppShell from "@/components/layout/AppShell";
import { ThemeProvider } from "@/context/ThemeContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { ToastProvider } from "@/context/ToastContext";

export const metadata: Metadata = {
  metadataBase: new URL("https://jexocapital.com"),
  title: {
    default: "Jexo Capital | Official International Investment Platform",
    template: "%s | Jexo Capital",
  },
  description:
    "Jexo Capital (jexocapital.com) is a premier USA-based International Investment & Wealth Management Platform. Invest, grow, and earn daily rewards securely.",
  keywords: [
    "Jexo Capital",
    "JexoCapital",
    "jexocapital.com",
    "Jexo Capital Official",
    "Jexo Capital Investment",
    "Jexo Capital Login",
    "Jexo Capital Register",
    "Jexo",
  ],
  applicationName: "Jexo Capital",
  authors: [{ name: "Jexo Capital", url: "https://jexocapital.com" }],
  creator: "Jexo Capital",
  publisher: "Jexo Capital",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://jexocapital.com",
    siteName: "Jexo Capital",
    title: "Jexo Capital | Official International Investment Platform",
    description:
      "Jexo Capital is a USA-based International Investment & Wealth Management Platform. Invest • Grow • Prosper.",
    images: [
      {
        url: "/homepage-banner.jpg",
        width: 1200,
        height: 630,
        alt: "Jexo Capital Official Platform",
      },
      {
        url: "/icon-512.png",
        width: 512,
        height: 512,
        alt: "Jexo Capital Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Jexo Capital | Invest • Grow • Prosper",
    description:
      "Jexo Capital is a USA-based International Investment & Wealth Management Platform.",
    images: ["/homepage-banner.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "zBlYeyJ4W907P1tD5Q7btqhp7XLJQkquOuwFbdVzyoI",
  },
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Jexo Capital",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#05143a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var isAdm = window.location.pathname.indexOf('/admin') === 0;
                var t = localStorage.getItem('jexo_theme') || localStorage.getItem('zexo_theme');
                if (isAdm || t === 'dark') {
                  document.documentElement.classList.add('dark');
                  document.documentElement.classList.remove('light');
                  document.documentElement.setAttribute('data-theme', 'dark');
                } else {
                  // Default initial theme is White / Light Mode!
                  document.documentElement.classList.add('light');
                  document.documentElement.classList.remove('dark');
                  document.documentElement.setAttribute('data-theme', 'light');
                }
              } catch (e) {}

              try {
                var p = new URLSearchParams(window.location.search);
                var r = p.get('ref') || p.get('code') || p.get('invite') || p.get('referral') || p.get('invitation') || p.get('referralCode');
                if (r && r.trim()) {
                  var c = r.trim();
                  localStorage.setItem('jexo_referral_code', c);
                  sessionStorage.setItem('jexo_referral_code', c);
                  document.cookie = 'jexo_ref=' + encodeURIComponent(c) + '; path=/; max-age=2592000; SameSite=Lax';
                }
              } catch (e) {}

              try {
                window.addEventListener('beforeinstallprompt', function(e) {
                  e.preventDefault();
                  window.__jexoInstallPrompt = e;
                  window.dispatchEvent(new Event('jexo-install-ready'));
                });
                if ('serviceWorker' in navigator) {
                  window.addEventListener('load', function() {
                    navigator.serviceWorker.register('/sw.js').catch(function() {});
                  });
                }
              } catch (e) {}
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": "https://jexocapital.com/#organization",
                  name: "Jexo Capital",
                  alternateName: ["JexoCapital", "Jexo"],
                  url: "https://jexocapital.com",
                  logo: {
                    "@type": "ImageObject",
                    url: "https://jexocapital.com/icon-512.png",
                    width: 512,
                    height: 512,
                  },
                  description:
                    "Jexo Capital is a USA-based International Investment & Wealth Management Platform.",
                },
                {
                  "@type": "WebSite",
                  "@id": "https://jexocapital.com/#website",
                  url: "https://jexocapital.com",
                  name: "Jexo Capital",
                  alternateName: "JexoCapital",
                  publisher: {
                    "@id": "https://jexocapital.com/#organization",
                  },
                },
              ],
            }),
          }}
        />
      </head>
      <body className="antialiased min-h-screen bg-[#f1f5f9] text-[#0f172a] flex justify-center items-start transition-colors duration-300">
        <ThemeProvider>
          <LanguageProvider>
            <ToastProvider>
              <AppShell>{children}</AppShell>
            </ToastProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
