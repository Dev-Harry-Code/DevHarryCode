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
        lerp: 0.18,
        smoothWheel: true,
        virtualScroll: (data) => {
          if (
            typeof WheelEvent !== "undefined" &&
            data.event instanceof WheelEvent &&
            (data.event.deltaMode !== WheelEvent.DOM_DELTA_PIXEL || Math.abs(data.deltaY) >= 80)
          ) {
            // Discrete mouse-wheel notches arrive much larger than trackpad deltas.
            data.deltaX *= 0.4;
            data.deltaY *= 0.4;
          }
          return true;
        },
        wheelMultiplier: 1,
        syncTouch: false,
      }}
    >
      {children}
    </ReactLenis>
  );
}
