/**
 * Gambar tokoh yang bergerak terus, misalnya berkedip. Dibungkus, karena SVG yang menjadi anak langsung flex atau grid
 * membuat browser menghitung ulang letak seluruh halaman di tiap geraknya. Ukurannya diatur lewat `className`.
 */
import type { ReactNode } from "react";
import styles from "./drawing.module.css";

type Props = { viewBox: string; className?: string; children: ReactNode };

export function Drawing({ viewBox, className, children }: Props) {
  const [, , width, height] = viewBox.split(" ");
  return (
    <div className={className} style={{ aspectRatio: `${width} / ${height}` }} aria-hidden="true">
      <svg className={styles.picture} viewBox={viewBox}>{children}</svg>
    </div>
  );
}
