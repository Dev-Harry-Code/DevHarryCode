"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Mesh, Program, Renderer, Transform, Triangle } from "ogl";
import { pexelsPhotoIds } from "@/lib/globe-data";

const PRELOAD_IMAGE_COUNT = 20;
const MIN_LOAD_MS = 1050;
const MAX_WAIT_MS = 2800;
const SPILL_DURATION_MS = 940;

export default function LiquidPreloader() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const [dismissed, setDismissed] = useState(false);
  const [displayPercent, setDisplayPercent] = useState(0);
  const [statusLabel, setStatusLabel] = useState("PRELOADING WEBGL & ASSETS");
  const [isSpilling, setIsSpilling] = useState(false);

  const progressTargetRef = useRef(0);
  const readyToSpillRef = useRef(false);
  const consentDispatchedRef = useRef(false);

  // Skip loader completely when reloading deep down the page
  useEffect(() => {
    if (window.scrollY > 300) {
      consentDispatchedRef.current = true;
      window.dispatchEvent(new Event("portfolio:media-consent"));
      const timer = window.setTimeout(() => setDismissed(true), 0);
      return () => window.clearTimeout(timer);
    }
  }, []);

  // Lock body scroll while the preloader covers the viewport
  useEffect(() => {
    if (dismissed) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [dismissed]);

  // Real background asset preloading (Three.js globe chunk + fonts + initial Pexels card textures)
  useEffect(() => {
    if (dismissed || window.scrollY > 300) return;

    const isMobile =
      window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
    const widthParam = isMobile ? 300 : 400;
    const totalTasks = PRELOAD_IMAGE_COUNT + 2; // +1 dynamic globe chunk, +1 fonts
    let completedTasks = 0;
    let finished = false;
    const startTime = performance.now();

    const bumpProgress = () => {
      if (finished) return;
      completedTasks += 1;
      const ratio = Math.min(0.98, completedTasks / totalTasks);
      if (ratio > progressTargetRef.current) {
        progressTargetRef.current = ratio;
      }
      if (completedTasks >= totalTasks) {
        markComplete();
      }
    };

    const markComplete = () => {
      if (finished) return;
      finished = true;
      progressTargetRef.current = 1;
      const elapsed = performance.now() - startTime;
      const remaining = Math.max(0, MIN_LOAD_MS - elapsed);
      window.setTimeout(() => {
        readyToSpillRef.current = true;
      }, remaining);
    };

    // 1. Pre-warm dynamic ProjectSphereCanvas + Three.js chunk
    import("@/components/ProjectSphereCanvas")
      .then(() => bumpProgress())
      .catch(() => bumpProgress());

    // 2. Wait for web fonts
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => bumpProgress()).catch(() => bumpProgress());
    } else {
      bumpProgress();
    }

    // 3. Pre-cache initial globe card photos into browser memory
    const images: HTMLImageElement[] = [];
    for (let i = 0; i < PRELOAD_IMAGE_COUNT; i += 1) {
      const id = pexelsPhotoIds[i];
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.onload = bumpProgress;
      img.onerror = bumpProgress;
      img.src = `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${widthParam}`;
      images.push(img);
    }

    // Safety ceiling so slow or offline networks never block entry
    const maxTimer = window.setTimeout(() => {
      markComplete();
    }, MAX_WAIT_MS);

    return () => {
      window.clearTimeout(maxTimer);
      images.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
    };
  }, [dismissed]);

  // WebGL Liquid Spill Shader (ogl) + smooth animation timeline
  useEffect(() => {
    if (dismissed || window.scrollY > 300) return;

    const host = canvasHostRef.current;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const triggerConsent = () => {
      if (consentDispatchedRef.current) return;
      consentDispatchedRef.current = true;
      window.dispatchEvent(new Event("portfolio:media-consent"));
    };

    // Reduced-motion or missing host fallback
    if (!host || motionQuery.matches) {
      let rafId = 0;
      const start = performance.now();
      const step = () => {
        const elapsed = performance.now() - start;
        const pct = Math.min(100, Math.round(Math.max(progressTargetRef.current * 100, (elapsed / MIN_LOAD_MS) * 100)));
        setDisplayPercent(pct);
        if (readyToSpillRef.current && pct >= 100) {
          setStatusLabel("READY");
          triggerConsent();
          window.setTimeout(() => setDismissed(true), 220);
          return;
        }
        rafId = requestAnimationFrame(step);
      };
      rafId = requestAnimationFrame(step);
      return () => cancelAnimationFrame(rafId);
    }

    const isMobile =
      window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;

    let renderer: Renderer | null = null;
    try {
      renderer = new Renderer({
        alpha: true,
        dpr: isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5),
        antialias: !isMobile,
        powerPreference: isMobile ? "low-power" : "high-performance",
      });
    } catch {
      triggerConsent();
      const timer = window.setTimeout(() => setDismissed(true), 100);
      return () => window.clearTimeout(timer);
    }

    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    host.appendChild(gl.canvas);
    gl.canvas.style.width = "100%";
    gl.canvas.style.height = "100%";
    gl.canvas.style.display = "block";

    const camera = new Camera(gl);
    camera.position.z = 1;
    const scene = new Transform();
    const geometry = new Triangle(gl);

    const program = new Program(gl, {
      vertex: /* glsl */ `
        attribute vec2 position;
        attribute vec2 uv;
        varying vec2 vUv;

        void main() {
          vUv = uv;
          gl_Position = vec4(position, 0.0, 1.0);
        }
      `,
      fragment: /* glsl */ `
        precision mediump float;

        uniform float uTime;
        uniform float uAspect;
        uniform float uProgress;
        uniform float uSpill;
        uniform vec2 uPointer;

        varying vec2 vUv;

        float smin(float a, float b, float k) {
          float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
          return mix(b, a, h) - k * h * (1.0 - h);
        }

        void main() {
          vec2 uv = vUv;
          vec2 st = (uv - 0.5) * vec2(uAspect, 1.0);
          vec2 ptr = (uPointer - 0.5) * vec2(uAspect, 1.0);

          // Pointer disturbance on the surface
          float ptrDist = length(st - ptr);
          float ptrWave = sin(ptrDist * 14.0 - uTime * 5.0) * exp(-ptrDist * 3.2) * 0.014;

          // Stage 1: Rising floor pool + coalescing SDF droplets
          float surge = smoothstep(0.0, 0.38, uSpill);
          float baseFloor = mix(-0.06, 0.56, smoothstep(0.0, 1.0, uProgress));
          float floorY = mix(baseFloor, 1.28, surge);

          float wave =
            sin(uv.x * 6.5 + uTime * 2.4) * 0.024 +
            cos(uv.x * 12.5 - uTime * 1.8) * 0.012 +
            sin(uv.x * 3.2 - uTime * 1.1) * 0.015 +
            ptrWave;

          float dPool = uv.y - (floorY + wave);

          // 4 liquid drops falling/merging into the floor
          float t1 = fract(uTime * 0.42);
          float t2 = fract(uTime * 0.34 + 0.37);
          float t3 = fract(uTime * 0.49 + 0.71);

          vec2 c1 = vec2(sin(uTime * 0.8) * 0.24 * uAspect, mix(0.95, floorY - 0.08, t1 * t1));
          vec2 c2 = vec2(cos(uTime * 0.65 + 1.4) * 0.32 * uAspect, mix(0.98, floorY - 0.08, t2 * t2));
          vec2 c3 = vec2(sin(uTime * 0.9 - 2.1) * 0.14 * uAspect, mix(0.92, floorY - 0.08, t3 * t3));
          vec2 c4 = vec2(ptr.x * 0.45, floorY + 0.04 + sin(uTime * 2.2) * 0.04);

          float dropFade = 1.0 - smoothstep(0.0, 0.25, uSpill);
          float d1 = length(vec2(st.x - c1.x, uv.y - c1.y)) - (0.045 * dropFade);
          float d2 = length(vec2(st.x - c2.x, uv.y - c2.y)) - (0.038 * dropFade);
          float d3 = length(vec2(st.x - c3.x, uv.y - c3.y)) - (0.032 * dropFade);
          float d4 = length(vec2(st.x - c4.x, uv.y - c4.y)) - (0.052 * dropFade);

          float dDrops = min(min(d1, d2), min(d3, d4));
          float dSurface = smin(dPool, dDrops, 0.11);

          // Stage 2: Floor-clearing water spill wave (drains top -> bottom)
          float drain = smoothstep(0.36, 1.0, uSpill);
          float drainWave =
            sin(uv.x * 5.2 + 0.9 + uTime * 3.0) * 0.11 +
            cos(uv.x * 10.4 - uTime * 2.3) * 0.055 +
            sin(uv.x * 2.4 + uv.y * 3.5) * 0.065;
          float drainFront = mix(1.26, -0.26, drain) + drainWave * (1.0 - smoothstep(0.86, 1.0, drain));

          // Combine rising mask with receding spill drain mask
          float liquidMask = smoothstep(0.012, -0.012, dSurface);
          float drainMask = uSpill > 0.36 ? smoothstep(drainFront + 0.018, drainFront - 0.018, uv.y) : 1.0;

          // Surface meniscus highlight on rising pool and receding spill front
          float poolRim = smoothstep(0.032, 0.0, abs(dSurface)) * (1.0 - smoothstep(0.15, 0.38, uSpill));
          float spillRim = uSpill > 0.34
            ? smoothstep(0.055, 0.0, abs(uv.y - drainFront)) * (1.0 - smoothstep(0.88, 1.0, drain))
            : 0.0;

          // Subtle internal caustic sheen inside the liquid
          float caustic =
            sin(st.x * 9.0 + uTime * 1.9 + sin(uv.y * 7.0 - uTime)) *
            cos(uv.y * 8.0 - uTime * 1.4) * 0.5 + 0.5;

          vec3 voidBg = vec3(0.012, 0.014, 0.022);
          vec3 liquidDeep = vec3(0.028, 0.052, 0.095);
          vec3 liquidMid = vec3(0.06, 0.14, 0.24);
          vec3 cyanRim = vec3(0.42, 0.91, 0.98);
          vec3 violetRim = vec3(0.66, 0.55, 0.98);

          vec3 liquidColor = mix(liquidDeep, liquidMid, caustic * 0.65 + (1.0 - uv.y) * 0.35);
          liquidColor += cyanRim * (poolRim * 0.85 + spillRim * 1.15);
          liquidColor += violetRim * (poolRim * 0.32 + spillRim * 0.38) * (0.5 + 0.5 * sin(uv.x * 6.0));
          liquidColor += vec3(0.95) * (spillRim * spillRim * 0.45);

          // Before spill finishes, screen stays solid (void above pool, liquid inside pool)
          vec3 preSpillColor = mix(voidBg, liquidColor, liquidMask);

          // Once draining starts (uSpill > 0.36), background clears to transparent where water drained
          float outAlpha = uSpill > 0.36 ? clamp(drainMask + spillRim * 0.65, 0.0, 1.0) : 1.0;
          vec3 outColor = uSpill > 0.36 ? liquidColor : preSpillColor;

          gl_FragColor = vec4(outColor, outAlpha);
        }
      `,
      uniforms: {
        uTime: { value: 0 },
        uAspect: { value: 1 },
        uProgress: { value: 0 },
        uSpill: { value: 0 },
        uPointer: { value: [0.5, 0.5] },
      },
      transparent: true,
      depthTest: false,
    });

    const mesh = new Mesh(gl, { geometry, program });
    mesh.setParent(scene);

    const resize = () => {
      if (!renderer || !host) return;
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      renderer.setSize(w, h);
      program.uniforms.uAspect.value = w / Math.max(h, 1);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const targetPtr = [0.5, 0.5];
    const currPtr = [0.5, 0.5];
    const onPointerMove = (e: PointerEvent) => {
      targetPtr[0] = e.clientX / Math.max(window.innerWidth, 1);
      targetPtr[1] = 1 - e.clientY / Math.max(window.innerHeight, 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let rafId = 0;
    const startTime = performance.now();
    let smoothProgress = 0;
    let spillStart = 0;
    let lastShownPct = -1;

    const tick = (now: number) => {
      const elapsedSec = (now - startTime) * 0.001;
      const dt = 0.016;

      // Smoothly chase real preload target
      const minRamp = Math.min(0.96, (now - startTime) / MIN_LOAD_MS);
      const target = readyToSpillRef.current
        ? 1
        : Math.max(progressTargetRef.current, minRamp * 0.85);
      smoothProgress += (target - smoothProgress) * (readyToSpillRef.current ? 0.16 : 0.09);
      if (readyToSpillRef.current && smoothProgress > 0.992) {
        smoothProgress = 1;
      }

      const pct = Math.min(100, Math.round(smoothProgress * 100));
      if (pct !== lastShownPct) {
        lastShownPct = pct;
        setDisplayPercent(pct);
      }

      currPtr[0] += (targetPtr[0] - currPtr[0]) * 0.08;
      currPtr[1] += (targetPtr[1] - currPtr[1]) * 0.08;

      let uSpill = 0;
      if (readyToSpillRef.current && smoothProgress >= 0.995) {
        if (spillStart === 0) {
          spillStart = now;
          setIsSpilling(true);
          setStatusLabel("SPILLING");
        }
        const rawSpill = Math.min(1, (now - spillStart) / SPILL_DURATION_MS);
        uSpill = rawSpill;

        // Once surge wave covers viewport (~36%), start hero intro & video behind the spill
        if (rawSpill >= 0.36) {
          triggerConsent();
        }
        if (rawSpill >= 1) {
          setDismissed(true);
          return;
        }
      }

      program.uniforms.uTime.value = elapsedSec + dt * 0;
      program.uniforms.uProgress.value = smoothProgress;
      program.uniforms.uSpill.value = uSpill;
      program.uniforms.uPointer.value = currPtr;

      renderer?.render({ scene, camera });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      if (gl.canvas.parentNode) {
        gl.canvas.parentNode.removeChild(gl.canvas);
      }
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [dismissed]);

  if (dismissed) return null;

  return (
    <div
      ref={containerRef}
      aria-busy="true"
      aria-label="Loading portfolio"
      className="fixed inset-0 z-[110] flex items-center justify-center overflow-hidden select-none"
    >
      {/* WebGL Liquid Spill Canvas */}
      <div ref={canvasHostRef} className="pointer-events-none absolute inset-0" />

      {/* Centered Minimal Telemetry Overlay */}
      <div
        className={`relative z-10 flex flex-col items-center text-center transition-all duration-300 ${
          isSpilling ? "scale-105 opacity-0 blur-sm" : "scale-100 opacity-100"
        }`}
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-cyan-200/70">
          {statusLabel}
        </p>

        <div className="mt-3 flex items-baseline gap-3">
          <span className="text-2xl font-bold tracking-[-0.06em] text-white sm:text-3xl">
            DevHarryCode<span className="text-cyan-300">.</span>
          </span>
        </div>

        <div className="mt-4 font-mono text-[clamp(2.5rem,6vw,4.25rem)] font-semibold leading-none tracking-[-0.04em] text-white tabular-nums">
          {String(displayPercent).padStart(2, "0")}
          <span className="ml-0.5 text-lg text-cyan-200/80 sm:text-2xl">%</span>
        </div>
      </div>
    </div>
  );
}
