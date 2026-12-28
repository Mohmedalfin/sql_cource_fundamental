import Link from "next/link";

export default function Home() {
  return (
    <main className="engine-test">
      <h1>BarisSQL</h1>
      <p>Belajar SQL lewat animasi. Versi ini baru berisi mesin dan satu contoh animasi.</p>
      <p>
        <Link href="/contoh/total-dobel">Lihat contoh animasi: Kenapa totalnya dobel?</Link>
      </p>
      <p>
        <Link href="/coba">Buka tempat uji mesin</Link>
      </p>
    </main>
  );
}
