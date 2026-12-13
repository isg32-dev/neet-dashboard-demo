import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Baked into the bundle at build time, so a `build:mock` deploy (Vercel) stays in mock mode at
  // runtime without any env vars set. Real builds leave it empty.
  env: { APP_MODE: process.env.APP_MODE === "mock" ? "mock" : "" },
  partialPrefetching: true,
  images: {
    // YouTube's own video thumbnails (local /mock/thumbs need no entry). Add Cloudinary here when wired.
    remotePatterns: [new URL("https://i.ytimg.com/vi/**")],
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
