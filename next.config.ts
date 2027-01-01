import type { NextConfig } from "next";

/** Halaman uji (`page.uji.tsx`) hanya ada saat pengembangan dan saat Playwright berjalan, tidak di situs yang dipublikasikan. */
const withTestPages = process.env.NODE_ENV === "development" || process.env.TEST_PAGES === "1";

const nextConfig: NextConfig = {
  // Semua halaman ditulis ke `out/` sebagai berkas biasa. Tidak ada kode yang berjalan di server.
  output: "export",
  pageExtensions: ["tsx", "ts", ...(withTestPages ? ["uji.tsx"] : [])],
  transpilePackages: ["@electric-sql/pglite"],
  // Jangan biarkan `next dev` menulis AGENTS.md; aturan proyek ada di CLAUDE.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
