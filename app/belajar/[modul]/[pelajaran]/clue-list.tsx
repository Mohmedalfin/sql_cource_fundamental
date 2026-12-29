/** Catatan kata: kata di pertanyaan sehari-hari, dan perintah yang biasanya cocok. */
import type { Clue } from "../../../../content/schema";
import styles from "./clue-list.module.css";

export const ClueList = ({ clues }: { clues: Clue[] }) => (
  <table className={styles.clues}>
    <thead>
      <tr><th scope="col">Kata di pertanyaan</th><th scope="col">Biasanya</th></tr>
    </thead>
    <tbody>
      {clues.map(({ words, commands }) => (
        <tr key={commands.join()}>
          <td>{words.map((word) => `“${word}”`).join(", ")}</td>
          <td>{commands.map((command) => <code key={command}>{command}</code>)}</td>
        </tr>
      ))}
    </tbody>
  </table>
);
