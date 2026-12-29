import Link from "next/link";

/** Tiga baris data, yang tengah sedang bergeser. */
export const Logo = ({ className }: { className?: string }) => (
  <Link href="/" className={className}>
    <svg width="30" height="24" viewBox="0 0 30 24" aria-hidden="true">
      <rect width="22" height="6" rx="3" fill="currentColor" />
      <rect x="8" y="9" width="22" height="6" rx="3" fill="var(--brand-focus)" />
      <rect y="18" width="22" height="6" rx="3" fill="currentColor" />
    </svg>
    <span>BarisSQL</span>
  </Link>
);
