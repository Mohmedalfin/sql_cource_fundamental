import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "@/components/brand.css";
import "@/components/theme.css";
import { themeScript } from "@/components/theme";

export const metadata: Metadata = {
  title: "BarisSQL — belajar SQL lewat animasi",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // themeScript dan ekstensi browser menambah atribut ke <html> sebelum React siap. Hanya tag ini yang diabaikan.
    <html lang="id" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
