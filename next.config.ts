import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  compiler: {
    removeConsole: isProd
      ? { exclude: ["error"] }
      : false,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
