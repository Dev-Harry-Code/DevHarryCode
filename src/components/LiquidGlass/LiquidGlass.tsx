"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/** A decorative shader layer. The library can only sample children of its own
 * root, so the gradient is a local scene, not a capture of the page behind it. */
export function GlassSurface({ radius = 24, imageUrl }: { radius?: number; imageUrl?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const glass = glassRef.current;
    if (!root || !glass) return;
    let disposed = false;
    let visible = false;
    let starting = false;
    let instance: import("@ybouane/liquidglass").LiquidGlass | null = null;

    const update = async () => {
      if (disposed || !visible || document.hidden || starting || instance) return;
      starting = true;
      try {
        const { LiquidGlass } = await import("@ybouane/liquidglass");
        if (disposed || !visible || document.hidden) return;
        const next = await LiquidGlass.init({ root, glassElements: [glass], defaults: {
          cornerRadius: radius, blurAmount: 0.25, refraction: 0.69,
          chromAberration: 0.05, edgeHighlight: 0.1, shadowOpacity: 0,
          floating: false, button: false,
        } });
        if (disposed || !visible || document.hidden) next.destroy();
        else instance = next;
      } catch (error) {
        console.warn("Liquid glass unavailable; using CSS fallback", error);
      } finally {
        starting = false;
      }
    };
    const stop = () => { instance?.destroy(); instance = null; };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) void update(); else stop();
    });
    observer.observe(root);
    const onVisibility = () => { if (document.hidden) stop(); else void update(); };
    document.addEventListener("visibilitychange", onVisibility);
    return () => { disposed = true; observer.disconnect(); document.removeEventListener("visibilitychange", onVisibility); stop(); };
  }, [radius]);

  return (
    <div ref={rootRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      {imageUrl && (
        // The image is a sibling of the glass so the library can sample it.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} crossOrigin="anonymous" alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(130,190,255,0.14),rgba(255,255,255,0.02)_45%,rgba(135,105,255,0.1))]" />
      <div ref={glassRef} className="absolute inset-0 isolate" />
    </div>
  );
}

interface LiquidGlassProps {
  children?: React.ReactNode;
  className?: string;
  blurAmount?: string;
  enabled?: boolean;
}

export default function LiquidGlass({ children, className = "", blurAmount = "16px", enabled = true }: LiquidGlassProps) {
  return (
    <div className={cn("relative isolate overflow-hidden transition-all duration-300", className)}
      style={enabled ? { backdropFilter: `blur(${blurAmount})`, WebkitBackdropFilter: `blur(${blurAmount})` } : undefined}>
      {enabled && <GlassSurface radius={100} />}
      <div className="relative z-10 flex h-full w-full items-center justify-between whitespace-nowrap">{children}</div>
    </div>
  );
}
