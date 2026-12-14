import path from "path";
import { IMAGE_HOSTS } from "./lib/image-hosts";

/** @type {import('next').NextConfig} */

const nextConfig = {
  images: {
    remotePatterns: IMAGE_HOSTS.map((hostname) => ({
      protocol: "https" as const,
      hostname,
    })),
    // WebP only: AVIF is smaller but about twice as slow to generate on first view.
    formats: ["image/webp"] as "image/webp"[],
    // Uploaded files get a new name each time, so resized copies can be kept long.
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
};

module.exports = nextConfig;
