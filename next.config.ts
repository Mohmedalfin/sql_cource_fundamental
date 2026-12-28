import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@electric-sql/pglite"],
  // Jangan biarkan `next dev` menulis AGENTS.md; aturan proyek ada di CLAUDE.md.
  agentRules: false,
};

export default nextConfig;
