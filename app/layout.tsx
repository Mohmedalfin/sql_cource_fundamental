import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "BarisSQL — belajar SQL lewat animasi",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // Ekstensi browser sering menambah atribut ke <html> sebelum React siap. Hanya tag ini yang diabaikan.
    <html lang="id" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
