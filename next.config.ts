import type { NextConfig } from "next";

const CL_TARGET = process.env.CHARACTER_LIBRARY_URL || "http://127.0.0.1:3101";

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [
      {
        source: "/cl-proxy",
        destination: `${CL_TARGET}/`,
      },
      {
        source: "/cl-proxy/:path*",
        destination: `${CL_TARGET}/:path*`,
      },
    ];
  },
};

export default nextConfig;
