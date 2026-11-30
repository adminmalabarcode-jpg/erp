import type { NextConfig } from "next";

// GitHub Pages serves the site from /<repo>/, so the build passes PAGES_BASE_PATH (e.g. "/erp").
// Local `npm run dev` leaves it empty and the app runs at "/".
const basePath = process.env.PAGES_BASE_PATH || "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
