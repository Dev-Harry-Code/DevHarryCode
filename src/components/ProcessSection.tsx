"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useLenis } from "lenis/react";
import styles from "./ProcessSection.module.css";

type Phase = {
  id: string;
  number: string;
  title: string;
  items: readonly string[];
  /** Normalized world coordinates (0..1) inside the full-viewport route space. */
  nx: number;
  ny: number;
  /** Scroll range where the camera locks squarely onto this waypoint. */
  holdStart: number;
  holdEnd: number;
};

const PHASES: readonly Phase[] = [
  {
    id: "alignment",
    number: "01",
    title: "Alignment",
    items: [
      "Problem framing & goals",
      "Architecture & tech scope",
      "References & direction",
    ],
    nx: 0.125,
    ny: 0.74,
    holdStart: 0.11,
    holdEnd: 0.2,
  },
  {
    id: "build",
    number: "02",
    title: "Creative development",
    items: [
      "Concept & layout exploration",
      "Interactive motion prototyping",
      "Full-stack system build",
    ],
    nx: 0.405,
    ny: 0.42,
    holdStart: 0.3,
    holdEnd: 0.39,
  },
  {
    id: "refinement",
    number: "03",
    title: "Refinement",
    items: [
      "Frame-rate & scroll tuning",
      "Feedback integration",
      "Edge-case & detail QA",
    ],
    nx: 0.61,
    ny: 0.585,
    holdStart: 0.49,
    holdEnd: 0.58,
  },
  {
    id: "delivery",
    number: "04",
    title: "Final delivery",
    items: [
      "Production optimization",
      "Clean docs & codebase",
      "Deployment & handoff",
    ],
    nx: 0.775,
    ny: 0.365,
    holdStart: 0.68,
    holdEnd: 0.77,
  },
];

// Bottom-left stepped Gantt timeline ranges.
const TIMELINE_SEGMENTS: readonly [number, number][] = [
  [0, 26],
  [24, 28],
  [50, 26],
  [74, 26],
];

// Screen-space anchor where the active waypoint rests while zoomed in (slightly left of center so labels sit cleanly to its right).
const FOCUS_ANCHOR_X = 0.455;
const FOCUS_ANCHOR_Y = 0.52;
const FOCUS_ZOOM = 1.62;

type Vec2 = { x: number; y: number };
type Star = {
  x: number;
  y: number;
  size: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  isCross: boolean;
};

/** Evaluates a cubic Bezier segment for t in [0, 1]. */
function evalCubic(p0: Vec2, p1: Vec2, p2: Vec2, p3: Vec2, t: number): Vec2 {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x: mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
    y: mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y,
  };
}

/**
 * Builds a single high-resolution polyline connecting all 4 exact waypoints
 * using smooth cubic Beziers, plus returns the exact sample index of each waypoint
 * so the moving dot, white line, and camera ALWAYS lock onto the identical pixel.
 */
function buildRouteSamples() {
  const p0 = { x: PHASES[0].nx, y: PHASES[0].ny };
  const p1 = { x: PHASES[1].nx, y: PHASES[1].ny };
  const p2 = { x: PHASES[2].nx, y: PHASES[2].ny };
  const p3 = { x: PHASES[3].nx, y: PHASES[3].ny };

  const segments: Array<[Vec2, Vec2, Vec2, Vec2]> = [
    // 01 -> 02: smooth upward S-arch
    [p0, { x: 0.215, y: 0.58 }, { x: 0.305, y: 0.415 }, p1],
    // 02 -> 03: smooth dipping arch
    [p1, { x: 0.49, y: 0.425 }, { x: 0.52, y: 0.59 }, p2],
    // 03 -> 04: smooth upward climb
    [p2, { x: 0.675, y: 0.58 }, { x: 0.715, y: 0.43 }, p3],
  ];

  const stepsPerSegment = 90;
  const points: Vec2[] = [];
  const cumLen: number[] = [0];
  const nodeSampleIndices: number[] = [0];

  segments.forEach(([a, b, c, d], segIdx) => {
    for (let s = segIdx === 0 ? 0 : 1; s <= stepsPerSegment; s += 1) {
      const pt = evalCubic(a, b, c, d, s / stepsPerSegment);
      if (points.length > 0) {
        const prev = points[points.length - 1];
        const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
        cumLen.push(cumLen[cumLen.length - 1] + dist);
      }
      points.push(pt);
    }
    nodeSampleIndices.push(points.length - 1);
  });

  const totalLen = cumLen[cumLen.length - 1] || 1;
  const nodeFractions = nodeSampleIndices.map((idx) => cumLen[idx] / totalLen);
  return { points, cumLen, totalLen, nodeFractions };
}

const ROUTE = buildRouteSamples();

function sampleRouteAtFraction(frac: number): { x: number; y: number; index: number } {
  const target = Math.max(0, Math.min(1, frac)) * ROUTE.totalLen;
  const { points, cumLen } = ROUTE;
  // Binary search for exact segment
  let lo = 0;
  let hi = cumLen.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (cumLen[mid] <= target) lo = mid;
    else hi = mid;
  }
  const span = Math.max(1e-6, cumLen[hi] - cumLen[lo]);
  const localT = (target - cumLen[lo]) / span;
  return {
    x: points[lo].x + (points[hi].x - points[lo].x) * localT,
    y: points[lo].y + (points[hi].y - points[lo].y) * localT,
    index: lo,
  };
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeInOutSine(t: number) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

const [F0, F1, F2, F3] = ROUTE.nodeFractions;

const CAMERA_STOPS = [
  // Wide establish (normal, level horizon)
  { p: 0.0, pathF: F0, zoom: 1.0, ax: PHASES[0].nx, ay: PHASES[0].ny, pitch: 0.0, yaw: 0.0, roll: 0.0 },
  { p: 0.045, pathF: F0, zoom: 1.0, ax: PHASES[0].nx, ay: PHASES[0].ny, pitch: 0.0, yaw: 0.0, roll: 0.0 },
  // Dive into 01 and hold with a level, restrained camera.
  { p: 0.11, pathF: F0, zoom: FOCUS_ZOOM, ax: FOCUS_ANCHOR_X, ay: FOCUS_ANCHOR_Y, pitch: 0, yaw: 0, roll: 0 },
  { p: 0.2, pathF: F0, zoom: FOCUS_ZOOM, ax: FOCUS_ANCHOR_X, ay: FOCUS_ANCHOR_Y, pitch: 0, yaw: 0, roll: 0 },
  // 01 -> 02 follow and arrive at 02.
  { p: 0.25, pathF: (F0 + F1) * 0.5, zoom: FOCUS_ZOOM * 1.025, ax: 0.5, ay: 0.52, pitch: 0, yaw: 0, roll: 0 },
  { p: 0.3, pathF: F1, zoom: FOCUS_ZOOM, ax: FOCUS_ANCHOR_X, ay: FOCUS_ANCHOR_Y, pitch: 0, yaw: 0, roll: 0 },
  { p: 0.39, pathF: F1, zoom: FOCUS_ZOOM, ax: FOCUS_ANCHOR_X, ay: FOCUS_ANCHOR_Y, pitch: 0, yaw: 0, roll: 0 },
  // 02 -> 03 follow and arrive at 03.
  { p: 0.44, pathF: (F1 + F2) * 0.5, zoom: FOCUS_ZOOM * 1.025, ax: 0.5, ay: 0.48, pitch: 0, yaw: 0, roll: 0 },
  { p: 0.49, pathF: F2, zoom: FOCUS_ZOOM, ax: FOCUS_ANCHOR_X, ay: FOCUS_ANCHOR_Y, pitch: 0, yaw: 0, roll: 0 },
  { p: 0.58, pathF: F2, zoom: FOCUS_ZOOM, ax: FOCUS_ANCHOR_X, ay: FOCUS_ANCHOR_Y, pitch: 0, yaw: 0, roll: 0 },
  // 03 -> 04 settle smoothly back to normal flat view & HOLD at 04
  { p: 0.68, pathF: F3, zoom: FOCUS_ZOOM, ax: FOCUS_ANCHOR_X, ay: FOCUS_ANCHOR_Y, pitch: 0.0, yaw: 0.0, roll: 0.0 },
  { p: 0.77, pathF: F3, zoom: FOCUS_ZOOM, ax: FOCUS_ANCHOR_X, ay: FOCUS_ANCHOR_Y, pitch: 0.0, yaw: 0.0, roll: 0.0 },
  // Long, silky slow cinematic setback to dead-level wide constellation overview
  { p: 0.96, pathF: F3, zoom: 1.0, ax: PHASES[3].nx, ay: PHASES[3].ny, pitch: 0.0, yaw: 0.0, roll: 0.0 },
  { p: 1.0, pathF: F3, zoom: 1.0, ax: PHASES[3].nx, ay: PHASES[3].ny, pitch: 0.0, yaw: 0.0, roll: 0.0 },
] as const;

function sampleCamera(p: number) {
  const clamped = Math.max(0, Math.min(1, p));
  for (let i = 0; i < CAMERA_STOPS.length - 1; i += 1) {
    const a = CAMERA_STOPS[i];
    const b = CAMERA_STOPS[i + 1];
    if (clamped >= a.p && clamped <= b.p) {
      const span = Math.max(0.0001, b.p - a.p);
      // Use extra-gentle sine easing during the long final pull-back setback.
      const t = i >= 11 ? easeInOutSine((clamped - a.p) / span) : easeInOutCubic((clamped - a.p) / span);
      return {
        pathF: a.pathF + (b.pathF - a.pathF) * t,
        zoom: a.zoom + (b.zoom - a.zoom) * t,
        ax: a.ax + (b.ax - a.ax) * t,
        ay: a.ay + (b.ay - a.ay) * t,
        pitch: a.pitch + (b.pitch - a.pitch) * t,
        yaw: a.yaw + (b.yaw - a.yaw) * t,
        roll: a.roll + (b.roll - a.roll) * t,
      };
    }
  }
  const last = CAMERA_STOPS[CAMERA_STOPS.length - 1];
  return {
    pathF: last.pathF,
    zoom: last.zoom,
    ax: last.ax,
    ay: last.ay,
    pitch: last.pitch,
    yaw: last.yaw,
    roll: last.roll,
  };
}

export default function ProcessSection() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const readoutRef = useRef<HTMLParagraphElement>(null);
  const overviewRefs = useRef<Array<HTMLDivElement | null>>([]);
  const lenis = useLenis();
  const reducedMotion = useReducedMotion();
  const isNearViewport = useInView(trackRef, { margin: "40% 0px" });

  const [focusedPhase, setFocusedPhase] = useState(0); // 0 = wide/moving, 1..4 = locked on node
  const [reachedCount, setReachedCount] = useState(0); // 0..4
  const [isOverview, setIsOverview] = useState(false);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  // Use the section's scroll progress directly so the route never trails wheel or trackpad input.
  const smoothScroll = scrollYProgress;

  // Bottom-left timeline progress mapped directly to the 4 phase holds.
  const routeBarProgress = useTransform(smoothScroll, [0.11, 0.77], [0, 1], { clamp: true });

  // Sync integer UI states & RA/DEC readout without per-frame React renders.
  useMotionValueEvent(smoothScroll, "change", (val) => {
    const cam = sampleCamera(val);

    if (readoutRef.current) {
      const totalSeconds = Math.round(cam.pathF * 1650);
      const mins = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
      const secs = String(totalSeconds % 60).padStart(2, "0");
      const decDeg = String(Math.round(cam.pathF * 42)).padStart(2, "0");
      const decMin = String(Math.round(((cam.pathF * 42) % 1) * 60)).padStart(2, "0");
      readoutRef.current.textContent = `RA 00h ${mins}m ${secs}s · DEC +${decDeg}° ${decMin}′`;
    }

    let nextFocused = 0;
    let nextReached = 0;
    for (let i = 0; i < PHASES.length; i += 1) {
      const ph = PHASES[i];
      if (val >= ph.holdStart - 0.02) nextReached = i + 1;
      // Show label cleanly while holding and slightly entering/exiting the node.
      if (val >= ph.holdStart - 0.02 && val <= ph.holdEnd + 0.02) {
        nextFocused = i + 1;
      }
    }
    const nextOverview = val >= 0.905;
    setFocusedPhase((prev) => (prev === nextFocused ? prev : nextFocused));
    setReachedCount((prev) => (prev === nextReached ? prev : nextReached));
    setIsOverview((prev) => (prev === nextOverview ? prev : nextOverview));
  });

  // Unified high-DPI canvas: stars + crosshairs + dotted route + solid glowing line + reticle + head dot
  // ALL live inside ONE mathematically exact coordinate system so nothing can ever misalign.
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage || reducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let raf = 0;
    let running = false;

    const seedStars = () => {
      const count = Math.min(200, Math.max(110, Math.round((width * height) / 9500)));
      stars = Array.from({ length: count }, (_, index) => {
        const r1 = Math.abs(Math.sin((index + 1) * 12.9898) * 43758.5453) % 1;
        const r2 = Math.abs(Math.sin((index + 1) * 78.233) * 43758.5453) % 1;
        const r3 = Math.abs(Math.sin((index + 1) * 39.425) * 43758.5453) % 1;
        return {
          x: r1,
          y: r2,
          size: r3 > 0.88 ? 1.5 : 0.65 + r3 * 0.65,
          baseAlpha: 0.14 + r3 * 0.44,
          phase: r1 * Math.PI * 2,
          speed: 0.35 + r2 * 0.6,
          isCross: index % 10 === 0,
        };
      });
    };

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedStars();
      draw(performance.now());
    };

    const draw = (now: number) => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      const t = now * 0.001;
      const scrollVal = smoothScroll.get();
      const cam = sampleCamera(scrollVal);
      const head = sampleRouteAtFraction(cam.pathF);

      // Flat camera projection keeps the route aligned without tilting or parallax.
      const blend = Math.min(1, (cam.zoom - 1) / 0.3);
      const focal = Math.max(width, height) * 0.85;
      const worldHeadX = head.x * width;
      const worldHeadY = head.y * height;
      const anchorX = worldHeadX + (cam.ax * width - worldHeadX) * blend;
      const anchorY = worldHeadY + (cam.ay * height - worldHeadY) * blend;

      const cosY = 1;
      const sinY = 0;
      const cosP = 1;
      const sinP = 0;
      const cosR = 1;
      const sinR = 0;

      const project3D = (nx: number, ny: number, depthZ = 0) => {
        const rx = (nx - head.x) * width;
        const ry = (ny - head.y) * height;
        const rz = depthZ * focal;

        const x1 = rx * cosY + rz * sinY;
        const z1 = -rx * sinY + rz * cosY;

        const y2 = ry * cosP - z1 * sinP;
        const z2 = ry * sinP + z1 * cosP;

        const x3 = x1 * cosR - y2 * sinR;
        const y3 = x1 * sinR + y2 * cosR;

        const denom = Math.max(focal * 0.35, focal - z2);
        const pScale = focal / denom;
        const finalScale = pScale * cam.zoom;

        return {
          x: anchorX + x3 * finalScale,
          y: anchorY + y3 * finalScale,
          pScale,
          scale: finalScale,
        };
      };

      // 1) Fixed deep-space starfield & '+' crosshairs. Keeping these in screen space
      // preserves the background while the route moves, without a parallax effect.
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const sp = { x: s.x * width, y: s.y * height };
        if (sp.x < -24 || sp.x > width + 24 || sp.y < -24 || sp.y > height + 24) continue;

        const twinkle = 0.68 + 0.32 * Math.sin(t * s.speed + s.phase);
        const alpha = Math.min(1, s.baseAlpha * twinkle);

        if (s.isCross) {
          const arm = 3.0;
          ctx.fillStyle = `rgba(238, 242, 250, ${(alpha * 0.86).toFixed(3)})`;
          ctx.fillRect(sp.x - arm, sp.y - 0.5, arm * 2, 1);
          ctx.fillRect(sp.x - 0.5, sp.y - arm, 1, arm * 2);
        } else {
          const r = s.size;
          ctx.fillStyle = `rgba(238, 242, 250, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2) Full dotted route guide curve (3D projected -> razor sharp at ANY zoom & tilt!).
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < ROUTE.points.length; i += 1) {
        const pt = ROUTE.points[i];
        const sp = project3D(pt.x, pt.y, 0);
        if (i === 0) ctx.moveTo(sp.x, sp.y);
        else ctx.lineTo(sp.x, sp.y);
      }
      ctx.strokeStyle = "rgba(244, 244, 240, 0.24)";
      ctx.lineWidth = 1.15;
      ctx.setLineDash([2, 7]);
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();

      // 3) Solid crisp white active line ending EXACTLY at the moving glowing dot (zero drift!).
      const headProj = project3D(head.x, head.y, 0);
      const headSx = headProj.x;
      const headSy = headProj.y;

      if (cam.pathF > 0.0005) {
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= head.index; i += 1) {
          const pt = ROUTE.points[i];
          const sp = project3D(pt.x, pt.y, 0);
          if (i === 0) ctx.moveTo(sp.x, sp.y);
          else ctx.lineTo(sp.x, sp.y);
        }
        ctx.lineTo(headSx, headSy);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // Soft outer glow
        ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
        ctx.lineWidth = 5;
        ctx.stroke();

        // Crisp core line
        ctx.strokeStyle = "rgba(255, 255, 255, 0.96)";
        ctx.lineWidth = 1.45;
        ctx.stroke();
        ctx.restore();
      }

      // 4) Waypoint nodes, numbers, and active reticle ring.
      for (let i = 0; i < PHASES.length; i += 1) {
        const ph = PHASES[i];
        const wp = project3D(ph.nx, ph.ny, 0);
        const wx = wp.x;
        const wy = wp.y;
        const nodeScale = Math.max(0.75, Math.min(1.45, wp.pScale));
        const isReached = cam.pathF + 0.002 >= ROUTE.nodeFractions[i];
        const isFocused = scrollVal >= ph.holdStart - 0.02 && scrollVal <= ph.holdEnd + 0.02;

        // Position screen-space overview labels directly under each exact star coordinate.
        const labelEl = overviewRefs.current[i];
        if (labelEl) {
          labelEl.style.transform = `translate3d(${(wx + 12).toFixed(1)}px, ${(wy + 12).toFixed(1)}px, 0)`;
        }

        // Waypoint reticle ring when locked onto this phase.
        if (isFocused) {
          const pulse = 1 + Math.sin(t * 2.4) * 0.06;
          ctx.beginPath();
          ctx.arc(wx, wy, 15 * pulse * nodeScale, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(255, 255, 255, 0.52)";
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(wx, wy, 23 * pulse * nodeScale, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Node dot
        ctx.beginPath();
        ctx.arc(
          wx,
          wy,
          (isFocused ? 4.2 : isReached ? 3.2 : 2.5) * nodeScale,
          0,
          Math.PI * 2,
        );
        ctx.fillStyle = isReached || isFocused ? "#ffffff" : "rgba(244, 244, 240, 0.5)";
        ctx.fill();

        // Compact world index number above-right (hidden while zoomed headline or overview labels are shown)
        if (!isFocused && scrollVal < 0.905) {
          ctx.font = '500 11px "IBM Plex Mono", ui-monospace, monospace';
          ctx.fillStyle = isReached ? "rgba(255, 255, 255, 0.85)" : "rgba(244, 244, 240, 0.45)";
          ctx.fillText(ph.number, wx + 10, wy - 9);
        }
      }

      // 5) Glowing moving head star (dead-center on the exact tip of the solid white line!).
      const glow = ctx.createRadialGradient(headSx, headSy, 0, headSx, headSy, 18);
      glow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      glow.addColorStop(0.28, "rgba(235, 242, 255, 0.35)");
      glow.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(headSx, headSy, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(headSx, headSy, 3.6, 0, Math.PI * 2);
      ctx.fill();
    };

    const tick = (now: number) => {
      if (!running) return;
      draw(now);
      raf = window.requestAnimationFrame(tick);
    };

    const sync = () => {
      const shouldRun = isNearViewport && document.visibilityState === "visible";
      if (shouldRun && !running) {
        running = true;
        raf = window.requestAnimationFrame(tick);
      } else if (!shouldRun && running) {
        running = false;
        window.cancelAnimationFrame(raf);
      }
    };

    resize();
    sync();

    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    document.addEventListener("visibilitychange", sync);

    return () => {
      running = false;
      window.cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [isNearViewport, reducedMotion, smoothScroll]);

  const scrollToPhase = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;
      const range = track.offsetHeight - window.innerHeight;
      const targetProgress = (PHASES[index].holdStart + PHASES[index].holdEnd) * 0.5;
      const targetTop = track.getBoundingClientRect().top + window.scrollY + targetProgress * range;
      if (lenis) {
        lenis.scrollTo(targetTop, {
          duration: 1.15,
          easing: (v) => 1 - Math.pow(1 - v, 3),
        });
      } else {
        window.scrollTo({ top: targetTop, behavior: "smooth" });
      }
    },
    [lenis],
  );

  const counterText = `${String(reachedCount).padStart(2, "0")} / 04`;

  return (
    <section
      ref={trackRef}
      id="process"
      className={styles.track}
      aria-labelledby="process-title"
    >
      <div ref={stageRef} className={styles.stage}>
        <div className={styles.grid} aria-hidden="true" />
        <canvas ref={canvasRef} className={styles.sceneCanvas} aria-hidden="true" />

        <header className={styles.topHud}>
          <p className={styles.eyebrow}>[ 04 / Process ]</p>
          <p className={styles.counter} aria-live="polite">
            PHASE {counterText}
          </p>
        </header>

        <div className={styles.headlineWrap}>
          <h2 id="process-title" className={styles.headline}>
            From first spark
            <br />
            to final pixel.
          </h2>
          <p className={styles.subEyebrow}>04 PHASES · ONE ROUTE</p>
        </div>

        {/* Floating editorial detail shown cleanly next to the centered reticle when locked onto a phase. */}
        <div className={styles.phaseDetailOverlay} aria-live="polite">
          {PHASES.map((phase, index) => {
            const isActive = focusedPhase === index + 1;
            return (
              <article
                key={phase.id}
                className={`${styles.phaseDetail} ${isActive ? styles.phaseDetailActive : ""}`}
                aria-hidden={!isActive}
              >
                <p className={styles.phaseDetailNum}>{phase.number}</p>
                <h3 className={styles.phaseDetailTitle}>{phase.title}</h3>
                <div className={styles.phaseDetailRule} />
                <ul className={styles.phaseDetailList}>
                  {phase.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        {/* Final wide overview labels anchored straight to each star's exact pixel position. */}
        <div className={styles.overviewLayer} aria-hidden={!isOverview}>
          {PHASES.map((phase, index) => (
            <div
              key={phase.id}
              ref={(el) => {
                overviewRefs.current[index] = el;
              }}
              className={`${styles.overviewItem} ${isOverview ? styles.overviewItemVisible : ""}`}
            >
              <span>{phase.number}</span>
              <strong>{phase.title}</strong>
            </div>
          ))}
        </div>

        <div className={styles.bottomHud}>
          <div className={styles.routePanel} aria-label="Process route progress">
            <div className={styles.routeHeader}>
              <span className={styles.routeLabel}>ROUTE</span>
              <span className={styles.routeCount}>{counterText}</span>
            </div>
            <div className={styles.routeRows}>
              {PHASES.map((phase, index) => {
                const [leftPct, widthPct] = TIMELINE_SEGMENTS[index];
                const isCurrent = focusedPhase === index + 1 || (isOverview && index === 3);
                return (
                  <TimelineRow
                    key={phase.id}
                    number={phase.number}
                    title={phase.title}
                    leftPct={leftPct}
                    widthPct={widthPct}
                    start={index * 0.25}
                    end={(index + 1) * 0.25}
                    progress={routeBarProgress}
                    active={isCurrent}
                    onSelect={() => scrollToPhase(index)}
                  />
                );
              })}
            </div>
          </div>

          <p ref={readoutRef} className={styles.readout} aria-hidden="true">
            RA 00h 00m 00s · DEC +00° 00′
          </p>
        </div>
      </div>

      <div className={styles.mobileList}>
        <p className={styles.eyebrow}>[ 04 / Process ]</p>
        <h2 className={styles.mobileHeadline}>From first spark to final pixel.</h2>
        <p className={styles.subEyebrow}>04 PHASES · ONE ROUTE</p>
        <div className={styles.mobilePhases}>
          {PHASES.map((phase) => (
            <article key={phase.id} className={styles.mobilePhase}>
              <span className={styles.mobilePhaseNum}>{phase.number}</span>
              <div>
                <h3>{phase.title}</h3>
                <ul>
                  {phase.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function TimelineRow({
  number,
  title,
  leftPct,
  widthPct,
  start,
  end,
  progress,
  active,
  onSelect,
}: {
  number: string;
  title: string;
  leftPct: number;
  widthPct: number;
  start: number;
  end: number;
  progress: MotionValue<number>;
  active: boolean;
  onSelect: () => void;
}) {
  const scaleX = useTransform(progress, [start, end], [0, 1], { clamp: true });

  return (
    <button
      type="button"
      className={`${styles.routeRow} ${active ? styles.routeRowActive : ""}`}
      onClick={onSelect}
      aria-label={`Jump to phase ${number}: ${title}`}
    >
      <span className={styles.routeRowNum}>{number}</span>
      <span className={styles.routeBarTrack}>
        <span
          className={styles.routeBarSegment}
          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
        >
          <motion.span className={styles.routeBarFill} style={{ scaleX }} />
        </span>
      </span>
    </button>
  );
}
