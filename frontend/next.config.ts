import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: { cpus: 2 },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
