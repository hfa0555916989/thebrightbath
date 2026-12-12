import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  // forms that upload images (2–3 MB) or spreadsheets (10 MB) post through Server Actions
  experimental: { serverActions: { bodySizeLimit: "11mb" } },
};

export default config;
