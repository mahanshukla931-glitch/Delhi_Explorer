import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* ── Performance: Compress all responses ── */
  compress: true,

  /* ── Experimental: Speed up builds and reduce JS bundle ── */
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "react-leaflet",
      "leaflet",
    ],
  },

  /* ── Image optimization for local brand assets ── */
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 86400,
    remotePatterns: [],
  },

  /* ── Long-lived cache headers for static assets ── */
  async headers() {
    return [
      {
        source: "/brand/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/fonts/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/data/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=3600" },
        ],
      },
    ];
  },
};

export default nextConfig;
