import type { Metadata, Viewport } from "next";
import { DM_Sans, Plus_Jakarta_Sans } from "next/font/google";
import ChatWidget from "@/src/components/ChatWidget";
import DisplayCurrencySync from "@/src/components/DisplayCurrencySync";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Glowbe Nexus | Build your financial future with intention",
  description:
    "Explore investment portfolios, track your financial growth, and build your understanding of the markets with tools designed to support more informed decisions.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${dmSans.variable} h-full antialiased`}>
      <body className={`${plusJakarta.className} flex min-h-full flex-col text-foreground`}>
        <DisplayCurrencySync />
        {children}
        <ChatWidget />
      </body>
    </html>
  );
}
