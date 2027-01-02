import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  experimental: { optimizePackageImports: ["@phosphor-icons/react"] },
  turbopack: {
    root: process.cwd()
  },
};

export default nextConfig;
