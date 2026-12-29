import type { ReactNode } from "react";
import { lessons } from "../../../../content/modules";
import { seeds } from "../../../../content/seeds";
import { EngineProvider } from "./engine-provider";

type Props = { children: ReactNode; params: Promise<{ modul: string; pelajaran: string }> };

export default async function Layout({ children, params }: Props) {
  const { modul, pelajaran } = await params;
  const lesson = lessons.find((item) => item.id === `${modul}.${pelajaran}`);
  // Alamat yang tidak dikenal ditangani halamannya.
  return lesson ? <EngineProvider seed={seeds[lesson.seed].data}>{children}</EngineProvider> : children;
}
