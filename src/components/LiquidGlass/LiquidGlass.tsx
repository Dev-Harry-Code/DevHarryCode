"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/** A decorative shader layer. The library can only sample children of its own
 * root, so the dark canvas is a local scene, not a capture of the page behind it.
 *
 * Two modes, chosen by whether there is artwork to refract:
 *
 * - `imageUrl` present (hero card overlay): keep the real WebGL shader, because
 *   it samples and distorts the photo.
 * - no `imageUrl` (project cards): the shader would only ever sample a flat
 *   gradient we paint ourselves. Each instance is a full WebGL context with its
 *   own requestAnimationFrame loop, so five of them on the project grid cost far
 *   more than they show. This path paints the identical gradient in CSS instead:
 *   no GL context, no loop, no per-frame getBoundingClientRect, same pixels.
 */
export function GlassSurface({ radius = 24, imageUrl }: { radius?: number; imageUrl?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLCanvasElement>(null);
  const shaderEnabled = Boolean(imageUrl);

  useEffect(() => {
    if (!shaderEnabled) return;
    const root = rootRef.current;
    const glass = glassRef.current;
    const scene = sceneRef.current;
    if (!root || !glass || !scene) return;

    // The library initializes its compositor to white. Supply an opaque,
    // dark canvas as the first scene contributor so empty/transparent DOM
    // captures cannot turn the entire glass panel white. The source canvas is
    // invisible in the DOM but remains available to the renderer's drawImage.
    const ctx = scene.getContext("2d");
    if (ctx) {
      const gradient = ctx.createLinearGradient(0, 0, scene.width, scene.height);
      gradient.addColorStop(0, "#253c55");
      gradient.addColorStop(0.5, "#111827");
      gradient.addColorStop(1, "#242039");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, scene.width, scene.height);
    }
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
          chromAberration: 0.05, edgeHighlight: 0.3, specular: 0.12,
          opacity: 0.28, shadowOpacity: 0,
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
  }, [radius, shaderEnabled]);

  return (
    <div ref={rootRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      {shaderEnabled ? (
        <canvas ref={sceneRef} width={256} height={168} className="absolute inset-0 z-0 h-full w-full opacity-0" />
      ) : (
        // Same 135deg scene the shader used to sample, at the same 0.6 cap.
        <div
          className="absolute inset-0 z-0 opacity-60"
          style={{
            background:
              "linear-gradient(135deg, #253c55 0%, #111827 50%, #242039 100%)",
          }}
        />
      )}
      {imageUrl && (
        // The image is a sibling of the glass so the library can sample it.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} crossOrigin="anonymous" alt="" className="absolute inset-0 z-0 h-full w-full object-cover opacity-0" />
      )}
      {/* A CSS opacity cap also protects contrast if WebGL ignores shader alpha. */}
      {shaderEnabled && <div ref={glassRef} className="absolute inset-0 z-10 isolate opacity-60" />}
      <div className="absolute inset-0 z-20 rounded-[inherit] border border-white/10 bg-[linear-gradient(135deg,rgba(180,215,255,0.07),transparent_38%,rgba(150,130,255,0.04))]" />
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
