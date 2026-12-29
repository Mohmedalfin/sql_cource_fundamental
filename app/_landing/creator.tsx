/** Pembuat BarisSQL, menuju Instagram-nya. */
import styles from "./creator.module.css";

export const creator = { handle: "@mohmedalfin_", href: "https://www.instagram.com/mohmedalfin_/" };

export const CreatorLink = () => (
  <a href={creator.href} target="_blank" rel="noreferrer" className={styles.link}>
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="1.5" y="1.5" width="17" height="17" rx="5" /><circle cx="10" cy="10" r="3.8" /><circle cx="14.6" cy="5.4" r="0.6" />
    </svg>
    <span className={styles.srOnly}>Instagram pembuat BarisSQL, </span>
    <span className={styles.handle}>{creator.handle}</span>
  </a>
);
