import type { Metadata } from "next";
import { LessonDemo } from "./lesson-demo";

export const metadata: Metadata = {
  title: "Kenapa totalnya dobel? — BarisSQL",
  description: "Lihat bagaimana JOIN menyalin baris pesanan sehingga total penjualan membesar.",
};

export default function Page() {
  return <LessonDemo />;
}
