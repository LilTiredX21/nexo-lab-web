import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    imageSizes: [80, 128, 160, 240, 320, 480],
  },
};

export default nextConfig;

