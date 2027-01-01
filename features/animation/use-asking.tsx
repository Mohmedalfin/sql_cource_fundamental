/** Tombol "Alasan" di tiap baris atau nampan yang diuji. Satu perhentian Tab untuk semuanya, lalu pindah dengan panah. */
import { useRef, type KeyboardEvent } from "react";
import styles from "./living-stage.module.css";

type Asked = { key: string; name: string; /** Terlihat, jadi bisa ditekan. */ reachable: boolean; /** Hanya terhitung di "lainnya". */ tucked: boolean };

/** `onAsk` kosong berarti sedang tidak bisa ditanyakan. Urutan `items` harus sama dengan urutannya di layar. */
export function useAsking(items: Asked[], asked: string | undefined, onAsk: ((key: string) => void) | undefined) {
  const floor = useRef<HTMLDivElement>(null);
  const stop = asked ?? items.find((item) => item.reachable)?.key;

  const move = (event: KeyboardEvent, index: number) => {
    const next = index + (event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0);
    if (next === index || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (!items[next]) return;
    floor.current!.querySelectorAll<HTMLElement>("[data-ask]")[next]!.focus({ preventScroll: true });
    onAsk!(items[next].key);
  };

  /** `role`: kosongkan perannya kalau tombolnya tidak berada di dalam baris tabel. */
  const button = (key: string, role = "cell") => {
    const index = items.findIndex((item) => item.key === key);
    if (!onAsk || index < 0) return null;
    const { name, reachable } = items[index]!;
    return (
      <span role={role}>
        <button
          type="button"
          data-ask={reachable}
          aria-label={`Alasan ${name}`}
          aria-pressed={key === asked}
          tabIndex={key === stop ? 0 : -1}
          className={`${styles.ask} ${reachable ? "" : styles.away}`}
          onClick={() => onAsk(key)}
          onKeyDown={(event) => move(event, index)}
        />
      </span>
    );
  };

  /** Yang tidak kebagian tempat di kolam ditanyakan satu per satu. */
  const tucked = items.filter((item) => item.tucked);
  const rest = (noun: string, role = "cell") => onAsk && tucked.length > 0 && (
    <span role={role}>
      <button
        type="button"
        className={styles.ask}
        aria-label={`Alasan ${tucked.length} ${noun} lainnya di kolam, satu per satu`}
        onClick={() => onAsk(tucked[(tucked.findIndex((item) => item.key === asked) + 1) % tucked.length]!.key)}
      />
    </span>
  );
  return { floor, button, rest };
}
