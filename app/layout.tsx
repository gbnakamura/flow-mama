import type { Metadata } from "next";
import { Gabarito, Hanken_Grotesk, Newsreader } from "next/font/google";
import { SiteAnalytics } from "@/components/site-analytics";
import "./globals.css";
import "./site-pages.css";

const gabarito = Gabarito({ subsets: ["latin"], variable: "--font-gabarito", display: "swap" });
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], style: ["italic"], weight: ["300", "400"], variable: "--font-newsreader", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.flowmamanorthfields.com"),
  title: {
    default: "Flow Mama Northfields",
    template: "%s · Flow Mama Northfields",
  },
  description:
    "Book Flow Mama mother and baby movement and social sessions in Northfields.",
  openGraph: {
    type: "website",
    siteName: "Flow Mama Northfields",
    locale: "en_GB",
    images: [
      {
        url: "/brand/flowmama-share-image.jpg",
        width: 1200,
        height: 630,
        alt: "Flow Mama: a morning that feels like yours again. Mother & baby fitness classes in Northfields, W13",
      },
    ],
  },
  twitter: { card: "summary_large_image", images: ["/brand/flowmama-share-image.jpg"] },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg?v=2", type: "image/svg+xml" },
      { url: "/favicon-32.png?v=2", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16.png?v=2", sizes: "16x16", type: "image/png" },
    ],
    shortcut: [{ url: "/favicon-48.png?v=2", sizes: "48x48", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${gabarito.variable} ${hanken.variable} ${newsreader.variable}`}>
      <body>{children}<SiteAnalytics /></body>
    </html>
  );
}
