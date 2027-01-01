import type { ReactNode } from "react";
import { lessonAt } from "@/content/outline";
import { seeds } from "@/content/seeds";
import { EngineProvider } from "@/features/lesson/engine-provider";

type Props = { children: ReactNode; params: Promise<{ bab: string; pelajaran: string }> };

export default async function Layout({ children, params }: Props) {
  const { bab, pelajaran } = await params;
  const lesson = lessonAt(`${bab}/${pelajaran}`);
  // Alamat yang tidak dikenal ditangani halamannya.
  return lesson ? <EngineProvider seed={seeds[lesson.seed].data}>{children}</EngineProvider> : children;
}
