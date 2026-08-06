import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@saas-gorette/domain", "@saas-gorette/shared"]
};

export default nextConfig;
