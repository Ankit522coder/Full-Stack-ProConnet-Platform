import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.resolve(__dirname, ".."),
  experimental: {
    cpus: 1,
  },
  turbopack: {},
  webpack: (config) => {
    // The persistent webpack cache can exhaust memory on small/low-memory Windows hosts.
    // Disable it so dev/builds never attempt to allocate or serialize a large cache pack.
    config.cache = false;
    return config;
  },
};

export default nextConfig;
