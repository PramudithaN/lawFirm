import type { Metadata } from "next";
import {
  Inter,
  Noto_Sans_Sinhala,
  Noto_Sans_Tamil,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const display = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const sinhala = Noto_Sans_Sinhala({
  subsets: ["sinhala"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sinhala",
  display: "swap",
  preload: false,
});

const tamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-tamil",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Faiz Law | Colombo Legal Counsel",
  description: "Sri Lankan legal counsel based in Colombo.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${sinhala.variable} ${tamil.variable}`}>
      <body className="antialiased selection:bg-[#2563EB] selection:text-white">{children}</body>
    </html>
  );
}
