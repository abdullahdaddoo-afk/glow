import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Manrope } from "next/font/google";
import { getCachedSiteSettings } from "@/lib/settings/cached";
import { getAppUrl } from "@/lib/env";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

function safeUrl(value: string | undefined): URL {
  try {
    return new URL(value || getAppUrl());
  } catch {
    return new URL("http://localhost:3000");
  }
}

export const viewport: Viewport = {
  themeColor: "#0B0B0D",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedSiteSettings();
  const title = settings.seo.title;
  const description = settings.seo.description;
  const base = safeUrl(settings.websiteUrl || getAppUrl());

  return {
    metadataBase: base,
    title,
    description,
    applicationName: settings.brandName,
    keywords: [
      "GLOWRATIO",
      "facial analysis",
      "face analysis app",
      "jawline analysis",
      "canthal tilt",
      "face symmetry",
      "personal improvement",
      "skincare routines",
      "waitlist",
    ],
    authors: [{ name: settings.brandName }],
    creator: settings.brandName,
    publisher: settings.brandName,
    category: "beauty",
    openGraph: {
      type: "website",
      siteName: settings.brandName,
      title,
      description,
      url: "/",
      locale: "en_GB",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body className="min-h-screen bg-ink font-sans text-fg antialiased">
        {children}
      </body>
    </html>
  );
}
