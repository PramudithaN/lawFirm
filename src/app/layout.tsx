import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Your Firm | Sri Lankan Legal Counsel in Colombo",
  description: "Practical Sri Lankan legal support for individuals, families and businesses at home and overseas. Based in Colombo.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
