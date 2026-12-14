import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
<<<<<<< HEAD
  experimental: {
    turbopackPluginRuntimeStrategy: 'workerThreads',
  },
=======
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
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
