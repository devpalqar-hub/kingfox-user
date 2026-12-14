import { IMAGE_HOSTS } from "./image-hosts";

/** True for local files and for hosts the Next image optimizer accepts. */
export const isOptimizable = (src: string) => {
  if (src.startsWith("/")) return !src.startsWith("//");
  try {
    const url = new URL(src);
    return url.protocol === "https:" && IMAGE_HOSTS.includes(url.hostname);
  } catch {
    return false;
  }
};

/**
 * Resized WebP/AVIF version of an image, for places that need a plain <img>.
 * `width` must be one of Next's sizes (96, 128, 256, 384, 640, 750, 828,
 * 1080, 1200, 1920). Anything that can't be optimized is returned unchanged.
 */
export const optimizedImage = (src: string | undefined, width: number) => {
  if (!src || !isOptimizable(src) || /\.(svg|gif)(\?|$)/i.test(src)) return src;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;
};
