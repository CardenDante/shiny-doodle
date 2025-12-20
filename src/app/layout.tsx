import type { Metadata } from "next";
import { Sora } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const sora = Sora({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sora",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: {
    default: "Chacha Technologies - Business Management Software Solutions",
    template: "%s | Software Solutions for Modern Businesses",
  },
  description: "Leading software development company in Africa. We provide innovative business management solutions, ERP systems, inventory management, and custom enterprise software for modern businesses.",
  keywords: [
    "Chacha Technologies",
    "software development",
    "business management software",
    "ERP systems Africa",
    "inventory management system",
    "production management",
    "enterprise software solutions"
  ],
  authors: [{ name: "Chacha Technologies", url: "https://chach-a.com" }],
  creator: "Chacha Technologies",
  metadataBase: new URL("https://chach-a.com"),
  alternates: {
    canonical: "/",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#2563eb",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${sora.variable} font-sora antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
