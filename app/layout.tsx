import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./_ui/brand.css";
import "./_ui/theme.css";
import { themeScript } from "./_ui/theme";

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
