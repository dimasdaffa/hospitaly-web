import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  async rewrites() {
    const base = process.env.HOSPITALY_API_BASE_URL || "http://127.0.0.1:8081";
    return [{ source: "/uploads/:path*", destination: new URL("/uploads/:path*", base).href }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
