import type { NextConfig } from "next";

const apiUrl = process.env.NEXT_PUBLIC_API_URL;
const uploadPattern = apiUrl ? new URL("/uploads/**", new URL(apiUrl).origin) : undefined;

const nextConfig: NextConfig = {
  experimental: {
    // First visit: the page is painted without waiting for render-blocking CSS files. Production builds only.
    inlineCss: true,
  },
  images: {
    // Uploads have unique names and a changed file in public/ gets a new one, so optimized copies can live long.
    minimumCacheTTL: 2678400, // 31 days
    remotePatterns: uploadPattern ? [uploadPattern] : [],
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
  },
};

export default nextConfig;
