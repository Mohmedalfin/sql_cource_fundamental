import type { Metadata } from "next";
import { EngineTester } from "./engine-tester";

export const metadata: Metadata = { title: "Uji mesin — BarisSQL" };

export default function Page() {
  return (
    <main className="engine-test">
      <h1>Uji mesin</h1>
      <p>
        Data Kedai Senja: <code>menu</code>, <code>pelanggan</code>, <code>pesanan</code>,{" "}
        <code>item_pesanan</code>. Tekan Ctrl+Enter untuk menjalankan query.
      </p>
      <EngineTester />
    </main>
  );
}
