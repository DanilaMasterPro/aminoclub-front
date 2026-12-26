import type { Metadata } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import ScrollMotion from "@/components/ScrollMotion";
import CartProvider from "@/components/cart/CartProvider";
import ReferralTracker from "@/components/ReferralTracker";
import CookieBanner from "@/components/CookieBanner";
import SiteNotice from "@/components/SiteNotice";
import YandexMetrika from "@/components/YandexMetrika";
import { resolveMediaUrl } from "@/api/media";
import { getSiteSettings } from "@/api/site-settings";
import "./globals.css";

// Variable font: one file per subset covers every weight. Italics are synthesised by the browser (only CMS text has them).
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

// Headings of the inner pages use this single weight. Not preloaded: the home page does not need it.
const helveticaNeue = localFont({
  variable: "--font-helvetica-neue",
  display: "swap",
  preload: false,
  src: "../fonts/helvetica-neue/HelveticaNeueRoman.woff2",
  weight: "400",
  style: "normal",
});

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSiteSettings();
  const imageUrl = seo.imageUrl ? resolveMediaUrl(seo.imageUrl) : undefined;

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    openGraph: {
      title: seo.title,
      description: seo.description,
      siteName: "AMINOCLUB",
      locale: "ru_RU",
      type: "website",
      images: imageUrl ? [imageUrl] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Same cached request as in generateMetadata. An API older than this build has no notice yet.
  const { notice } = await getSiteSettings();

  return (
    <html
      lang="ru"
      className={`${inter.variable} ${helveticaNeue.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <CartProvider>
          <ScrollMotion />
          <ReferralTracker />
          {children}
          <CookieBanner />
          {notice?.enabled && <SiteNotice notice={notice} />}
        </CartProvider>
        <YandexMetrika />
      </body>
    </html>
  );
}
