import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the resized pictures for a month instead of making them again every few hours.
  images: { minimumCacheTTL: 60 * 60 * 24 * 31 },
};

export default nextConfig;
