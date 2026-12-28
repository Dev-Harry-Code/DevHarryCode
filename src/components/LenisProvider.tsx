"use client";

import type { ReactNode } from "react";
import { ReactLenis } from "lenis/react";

export default function LenisProvider({ children }: { children: ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        autoRaf: true,
        anchors: { offset: -90 },
        // Lower interpolation gives wheel input a longer, steadier glide.
        lerp: 0.075,
        smoothWheel: true,
        // Keep the works gallery on the same measured wheel pace as the rest
        // of the page; a section-only multiplier made the glide feel abrupt.
        wheelMultiplier: 1.05,
        syncTouch: false,
      }}
    >
      {children}
    </ReactLenis>
  );
}
