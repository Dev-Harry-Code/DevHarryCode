import type { NextConfig } from "next";

/* Every image on the site is served from /public, so no remote patterns are
   needed: an accidental remote URL now fails loudly at build time instead of
   silently timing out in a sandboxed browser.

   deviceSizes is deliberately trimmed at the top. Next's default ladder runs to
   3840, and any <Image> whose `sizes` is a percentage gets resolved against a
   1440-1920px viewport: the browser then asks the optimiser for a 3840px-wide
   copy of a 1080px source, which is both a needless upscale and a multi-second
   decode on the main thread. Capping at 1920 keeps every request at or below
   2x of the source files, which is what these panels actually display at. */
const nextConfig: NextConfig = {
  images: {
    deviceSizes: [320, 420, 640, 768, 1024, 1280, 1600, 1920],
    imageSizes: [256, 384],
  },
};

export default nextConfig;
