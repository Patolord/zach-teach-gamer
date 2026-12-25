import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  async redirects() {
    return [
      // Product pages of the previous store, still visited from old links.
      { source: "/product/:slug*", destination: "/shop", permanent: true },
    ];
  },
  images: {
    // AVIF first (smaller), WebP fallback; both are cached after first render.
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ik.imagekit.io",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "pbcdn1.podbean.com",
      },
      {
        protocol: "https",
        hostname: "g.foolcdn.com",
      },
      {
        protocol: "https",
        hostname: "hundred.org",
      },
      {
        protocol: "https",
        hostname: "substackcdn.com",
      },
      {
        protocol: "https",
        hostname: "substack-post-media.s3.amazonaws.com",
      },
    ],
  },
};

export default withNextIntl(nextConfig);
