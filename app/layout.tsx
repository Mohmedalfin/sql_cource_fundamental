import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "@/components/brand.css";
import "@/components/characters/characters.css";
import "@/components/theme.css";
import { CharacterSprites } from "@/components/characters/sprites";
import { AnimationSpeed } from "@/components/settings/animation-speed";
import { settingsScript } from "@/components/settings/settings";

export const metadata: Metadata = {
  title: "BarisSQL — belajar SQL lewat animasi",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // settingsScript dan ekstensi browser menambah atribut ke <html> sebelum React siap. Hanya tag ini yang diabaikan.
    <html lang="id" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: settingsScript }} /></head>
      <body><CharacterSprites />{children}<AnimationSpeed /></body>
    </html>
  );
}
