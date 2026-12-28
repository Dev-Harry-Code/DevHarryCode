"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Mesh, Program, Renderer, Transform, Triangle } from "ogl";
import { BRAND_ORBIT_READY_EVENT, BRAND_ORBIT_REEL_SRC, BRAND_ORBIT_SOURCES, PRELOAD_BRAND_ORBIT_EVENT } from "@/lib/brandOrbitManifest";
import { SERVICE_ARTWORKS, SERVICE_ARTWORK_ORIGIN } from "@/lib/serviceArtwork";

const MIN_LOAD_MS = 1400;
const MAX_WAIT_MS = 6500;
const SCENE_READY_TIMEOUT_MS = 15000;
const SPILL_DURATION_MS = 1180;
const FULL_PROGRESS_HOLD_MS = 300;
const WORDMARK_ASSET = "/assets/brand-orbit/devharrycode.glb";

export default function LiquidPreloader() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const [dismissed, setDismissed] = useState(false);
  const [displayPercent, setDisplayPercent] = useState(0);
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

  // Warm section artwork and wait for the panel wall's first rendered frame.
  useEffect(() => {
    if (dismissed || window.scrollY > 300) return;

    const serviceImageUrls = [...new Set(
      SERVICE_ARTWORKS.map((artwork) => `${SERVICE_ARTWORK_ORIGIN}${artwork.image}`),
    )];
    const shouldWarmBrandOrbit =
      window.matchMedia("(min-width: 900px)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tasks: Promise<void>[] = [];
    let completedTasks = 0;
    let finished = false;
    const startTime = performance.now();
    let sceneTimeout = 0;
    let minLoadTimeout = 0;
    let maxWaitTimeout = 0;
    let resolveSceneReady: (() => void) | null = null;

    const bumpProgress = () => {
      if (finished) return;
      completedTasks += 1;
      const ratio = Math.min(0.98, completedTasks / Math.max(tasks.length, 1));
      if (ratio > progressTargetRef.current) {
        progressTargetRef.current = ratio;
      }
      if (completedTasks >= tasks.length) {
        markComplete();
      }
    };

    const track = (task: Promise<unknown>) => {
      const settled = task.catch(() => undefined).then(() => {
        bumpProgress();
      });
      tasks.push(settled);
    };

    const markComplete = () => {
      if (finished) return;
      finished = true;
      progressTargetRef.current = 1;
      const elapsed = performance.now() - startTime;
      const remaining = Math.max(0, MIN_LOAD_MS - elapsed);
      minLoadTimeout = window.setTimeout(() => {
        readyToSpillRef.current = true;
      }, remaining);
    };

    const onBrandOrbitReady = () => {
      window.clearTimeout(sceneTimeout);
      resolveSceneReady?.();
    };
    if (shouldWarmBrandOrbit) {
      window.addEventListener(BRAND_ORBIT_READY_EVENT, onBrandOrbitReady, { once: true });
      track(new Promise<void>((resolve) => {
        resolveSceneReady = resolve;
        sceneTimeout = window.setTimeout(resolve, SCENE_READY_TIMEOUT_MS);
      }));
      window.dispatchEvent(new Event(PRELOAD_BRAND_ORBIT_EVENT));
    }

    // Pre-warm the same scene chunk used by the panel wall and start the GLTF loader cache.
    track(import("@/components/BrandOrbitCanvas")
      .then(({ preloadBrandOrbitModel }) => {
        preloadBrandOrbitModel();
      }));

    // Fetch the GLB while the scene chunk is loading so parsing can start from the cache later.
    track(fetch(WORDMARK_ASSET, { cache: "force-cache" })
      .then((response) => {
        if (!response.ok) throw new Error("Could not preload the brand wordmark model");
        return response.arrayBuffer();
      }));

    // Wait for fonts, then decode every image already present in the page as well
    // as the images used by the below-the-fold galleries.
    if (document.fonts?.ready) {
      track(document.fonts.ready.then(() => undefined));
    } else {
      bumpProgress();
    }

    const imageSources = new Set<string>();
    const addImageSource = (src: string | null | undefined) => {
      if (!src || src.startsWith("data:") || src.startsWith("blob:")) return;
      imageSources.add(new URL(src, window.location.href).href);
    };

    document.querySelectorAll<HTMLImageElement>("img").forEach((image) => {
      addImageSource(image.currentSrc || image.getAttribute("src"));
    });
    BRAND_ORBIT_SOURCES.forEach((source) => addImageSource(source.src));
    serviceImageUrls.forEach(addImageSource);

    // Decode one copy of each image. This includes lazy gallery images so they
    // are ready before the overlay lets the visitor scroll into those sections.
    const images: HTMLImageElement[] = [];
    imageSources.forEach((src) => {
      const img = new Image();
      img.decoding = "async";
      let resolveImage: () => void = () => {};
      const loaded = new Promise<void>((resolve) => {
        resolveImage = resolve;
        img.onload = () => {
          if (typeof img.decode === "function") void img.decode().catch(() => undefined).then(resolve);
          else resolve();
        };
        img.onerror = () => resolve();
      });
      img.src = src;
      if (img.complete && img.naturalWidth > 0) {
        if (typeof img.decode === "function") void img.decode().catch(() => undefined).then(resolveImage);
        else resolveImage();
      }
      images.push(img);
      track(loaded);
    });

    // Wait until each video can render its first frame, rather than only its
    // metadata. Full video files continue streaming normally after the reveal.
    const videoSources = new Set<string>([BRAND_ORBIT_REEL_SRC]);
    document.querySelectorAll<HTMLVideoElement>("video[src]").forEach((video) => {
      const src = video.currentSrc || video.getAttribute("src");
      if (src) videoSources.add(new URL(src, window.location.href).href);
    });
    const videos: HTMLVideoElement[] = [];
    videoSources.forEach((src) => {
      const video = document.createElement("video");
      video.preload = "auto";
      video.muted = true;
      const loaded = new Promise<void>((resolve) => {
        video.onloadeddata = () => resolve();
        video.onerror = () => resolve();
      });
      video.src = src;
      video.load();
      videos.push(video);
      track(loaded);
    });

    // Slow or blocked external media must never hold the preloader open indefinitely.
    maxWaitTimeout = window.setTimeout(() => {
      markComplete();
    }, MAX_WAIT_MS);

    return () => {
      window.clearTimeout(sceneTimeout);
      window.clearTimeout(minLoadTimeout);
      window.clearTimeout(maxWaitTimeout);
      window.removeEventListener(BRAND_ORBIT_READY_EVENT, onBrandOrbitReady);
      images.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
      videos.forEach((video) => {
        video.onloadeddata = null;
        video.onerror = null;
        video.removeAttribute("src");
        video.load();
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
        let fullProgressAt = 0;
        const step = () => {
          const elapsed = performance.now() - start;
          if (elapsed >= MAX_WAIT_MS && !readyToSpillRef.current) {
            progressTargetRef.current = 1;
            readyToSpillRef.current = true;
          }
          const pct = readyToSpillRef.current
            ? 100
            : Math.min(99, Math.round(progressTargetRef.current * 100));
          setDisplayPercent(pct);
          if (readyToSpillRef.current && pct >= 100) {
            if (fullProgressAt === 0) {
              fullProgressAt = performance.now() + FULL_PROGRESS_HOLD_MS;
            } else if (performance.now() >= fullProgressAt) {
              triggerConsent();
              setDismissed(true);
              return;
            }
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

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 345.45));
          p += dot(p, p + 34.345);
          return fract(p.x * p.y);
        }

        float noise21(vec2 p) {
          vec2 cell = floor(p);
          vec2 local = fract(p);
          local = local * local * (3.0 - 2.0 * local);
          float a = hash21(cell);
          float b = hash21(cell + vec2(1.0, 0.0));
          float c = hash21(cell + vec2(0.0, 1.0));
          float d = hash21(cell + vec2(1.0, 1.0));
          return mix(mix(a, b, local.x), mix(c, d, local.x), local.y);
        }

        void main() {
          vec2 uv = vUv;
          vec2 st = (uv - 0.5) * vec2(uAspect, 1.0);
          vec2 ptr = (uPointer - 0.5) * vec2(uAspect, 1.0);

          // A restrained pointer wake, kept local to the water surface.
          float ptrDist = length(st - ptr);
          float ptrWave = sin(ptrDist * 17.0 - uTime * 3.2) * exp(-ptrDist * 4.0) * 0.005;

          // The waterline rises as loading advances, then swells into one connected sheet.
          float surge = smoothstep(0.0, 0.38, uSpill);
          float baseFront = mix(-0.08, 0.56, smoothstep(0.0, 1.0, uProgress));
          float front = mix(baseFront, 1.27, surge);
          float surfaceGrain = noise21(vec2(uv.x * 5.8 + uTime * 0.22, uTime * 0.075));
          float surfaceWave =
            (surfaceGrain - 0.5) * 0.046 +
            sin(uv.x * 2.7 - uTime * 0.38) * 0.008 +
            ptrWave;
          float dPool = uv.y - (front + surfaceWave);
          float dSurface = dPool;

          // The filled sheet peels away from the top and pours down off-screen.
          float drain = smoothstep(0.36, 1.0, uSpill);
          float drainGrain = noise21(vec2(uv.x * 5.0 - uTime * 0.18, uTime * 0.06));
          float drainWave =
            (drainGrain - 0.5) * 0.054 +
            sin(uv.x * 2.4 + uTime * 0.26) * 0.009;
          float drainFront = mix(1.26, -0.26, drain) + drainWave * (1.0 - smoothstep(0.86, 1.0, drain));

          // Ordered smoothstep edges keep the meniscus stable across WebGL drivers.
          float liquidMask = 1.0 - smoothstep(-0.012, 0.012, dSurface);
          float drainMask = uSpill > 0.36
            ? 1.0 - smoothstep(drainFront - 0.018, drainFront + 0.018, uv.y)
            : 1.0;

          // Thin meniscus and a second soft reflection make the sheet read as liquid glass.
          float poolRim = (1.0 - smoothstep(0.0, 0.026, abs(dSurface))) * (1.0 - smoothstep(0.15, 0.38, uSpill));
          float innerReflection = (1.0 - smoothstep(0.012, 0.07, abs(dSurface))) * (1.0 - smoothstep(0.2, 0.42, uSpill));
          float spillRim = uSpill > 0.34
            ? (1.0 - smoothstep(0.0, 0.032, abs(uv.y - drainFront))) * (1.0 - smoothstep(0.88, 1.0, drain))
            : 0.0;

          // Slow caustic bands move through the body, not along with the silhouette.
          float caustic =
            sin(st.x * 6.4 + sin(uv.y * 7.2 - uTime * 0.48)) *
            cos(uv.y * 8.0 + st.x * 1.3 + uTime * 0.38) * 0.5 + 0.5;

          vec3 voidBg = vec3(0.008, 0.011, 0.018);
          vec3 liquidDeep = vec3(0.018, 0.038, 0.072);
          vec3 liquidMid = vec3(0.045, 0.115, 0.19);
          vec3 cyanRim = vec3(0.34, 0.82, 0.94);
          vec3 violetRim = vec3(0.52, 0.48, 0.82);

          float depth = clamp(front - uv.y, 0.0, 1.0);
          vec3 liquidColor = mix(liquidDeep, liquidMid, caustic * 0.5 + depth * 0.34);
          liquidColor += vec3(0.04, 0.12, 0.16) * caustic * (1.0 - smoothstep(0.15, 0.9, depth));
          liquidColor += cyanRim * (poolRim * 0.78 + spillRim * 0.86);
          liquidColor += violetRim * (poolRim * 0.22 + spillRim * 0.2);
          liquidColor += vec3(0.88, 0.96, 1.0) * (innerReflection * 0.24 + spillRim * spillRim * 0.28);

          // Before spill finishes, screen stays solid (void above pool, liquid inside pool)
          vec3 preSpillColor = mix(voidBg, liquidColor, liquidMask);

          // Once draining starts (uSpill > 0.36), background clears to transparent where water drained
          float outAlpha = uSpill > 0.36 ? clamp(drainMask + spillRim * 0.48, 0.0, 1.0) : 1.0;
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
    let spillBegan = false;
    let spillFinished = false;
    let lastShownPct = -1;

    const tick = (now: number) => {
      const elapsedSec = (now - startTime) * 0.001;
      const dt = 0.016;

      // Keep the shader path self-contained if browser timers are throttled.
      if (elapsedSec * 1000 >= MAX_WAIT_MS && !readyToSpillRef.current) {
        progressTargetRef.current = 1;
        readyToSpillRef.current = true;
      }

      // Smoothly chase real preload target
      const target = readyToSpillRef.current
        ? 1
        : progressTargetRef.current;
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
          // Keep the complete percentage visible for a beat before the wipe starts.
          spillStart = now + FULL_PROGRESS_HOLD_MS;
        }
        if (now >= spillStart) {
          if (!spillBegan) {
            spillBegan = true;
            setIsSpilling(true);
          }
          const rawSpill = Math.min(1, (now - spillStart) / SPILL_DURATION_MS);
          uSpill = rawSpill * rawSpill * (3.0 - 2.0 * rawSpill);

          // Once surge wave covers viewport (~36%), start hero intro & video behind the spill
          if (uSpill >= 0.36) {
            triggerConsent();
          }
          spillFinished = rawSpill >= 1;
        }
      }

      program.uniforms.uTime.value = elapsedSec + dt * 0;
      program.uniforms.uProgress.value = smoothProgress;
      program.uniforms.uSpill.value = uSpill;
      program.uniforms.uPointer.value = currPtr;

      renderer?.render({ scene, camera });
      if (spillFinished) {
        // Render the fully drained frame once before removing the transparent canvas.
        window.setTimeout(() => setDismissed(true), 48);
        return;
      }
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
        <div className="mt-3 flex items-baseline gap-3">
          <span className="font-nav text-2xl font-semibold tracking-[-0.045em] text-white sm:text-3xl">
            DevHarryCode<span className="text-cyan-300">.</span>
          </span>
        </div>

        <div className="mt-4 font-nav text-[clamp(2.5rem,6vw,4.25rem)] font-semibold leading-none tracking-[-0.04em] text-white tabular-nums">
          {String(displayPercent).padStart(2, "0")}
          <span className="ml-0.5 text-lg text-cyan-200/80 sm:text-2xl">%</span>
        </div>
      </div>
    </div>
  );
}
