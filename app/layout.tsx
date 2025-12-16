import type { Metadata } from "next";
import { Inter } from "next/font/google"; // Modern, temiz font
import "./globals.css";

// Fontu yüklüyoruz
const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MedPulse",
  description: "Medical Study Station",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      {/* Fontu body'e uyguluyoruz */}
      <body className={inter.className}>{children}</body>
    </html>
  );
}