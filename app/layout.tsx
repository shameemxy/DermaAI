import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Noto_Serif_Display } from "next/font/google";
import "./globals.css";

const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-sans" });

const serif = Noto_Serif_Display({ subsets: ["latin"], axes: ["wdth"], variable: "--font-serif" });

const description =
  "Paste a skincare ingredient list or photograph the label, and see how each ingredient suits your skin.";

export const metadata: Metadata = {
  title: "DermaAI | Check skincare ingredients against your skin",
  description,
  openGraph: { title: "DermaAI", description, siteName: "DermaAI", type: "website" },
  appleWebApp: { title: "DermaAI", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#E9DFD1" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body className="min-h-dvh bg-beige font-sans text-base leading-normal text-espresso antialiased">{children}</body>
    </html>
  );
}
