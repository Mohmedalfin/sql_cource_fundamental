import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>BarisSQL</h1>
      <p>Belajar SQL lewat animasi. Versi ini baru berisi mesinnya.</p>
      <p>
        <Link href="/coba">Buka tempat uji mesin</Link>
      </p>
    </main>
  );
}
