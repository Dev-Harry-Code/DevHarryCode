"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";

interface LabStage {
  index: string;
  label: string;
  tag: string;
  title: string;
  caption: string;
}

const LAB_STAGES: LabStage[] = [
  {
    index: "01",
    label: "Wireframe",
    tag: "01 · Construction",
    title: "Structural Grid & Spatial Balance",
    caption: "Every build starts stripped down to pure geometry, proportions, and alignment before a single shader or surface is painted.",
  },
  {
    index: "02",
    label: "Tokens",
    tag: "02 · Visual System",
    title: "Type Ladder & Signal Palette",
    caption: "Disciplined contrast ratios, fluid min(vw, svh) typography, and restrained cyan/violet accents tuned for zero clipping across 100%–175% DPI.",
  },
  {
    index: "03",
    label: "Motion Code",
    tag: "03 · Kinetics & GLSL",
    title: "Spring Physics & Demand Shaders",
    caption: "GPU-composited scroll transforms paired with demand-driven WebGL loops that sleep at zero idle frames when offscreen or static.",
  },
  {
    index: "04",
    label: "Live Render",
    tag: "04 · Interactive Output",
    title: "Production Interface, Shipped",
    caption: "Tokens, geometry, and motion converge into a fast, tactile component ready for real users on desktop and mobile.",
  },
];

function WireframePreview() {
  return (
    <div className="relative grid h-full min-h-[290px] grid-cols-12 gap-3 border border-dashed border-white/20 bg-[#05070d] p-4 font-mono text-[10px] text-white/45 sm:min-h-[340px] sm:p-6">
      <div className="col-span-12 flex items-center justify-between border border-dashed border-white/20 px-3 py-2">
        <span>[ NAV · LIQUID_GLASS ]</span>
        <span>1200 × 72</span>
      </div>
      <div className="col-span-12 flex flex-col justify-between border border-dashed border-white/20 p-4 sm:col-span-7">
        <div className="space-y-2.5">
          <div className="inline-block border border-dashed border-cyan-300/40 px-2 py-0.5 text-cyan-200/70">
            [ BADGE ]
          </div>
          <div className="border border-dashed border-white/25 px-3 py-4 text-xs text-white/70">
            H1 · CLAMP(2.2rem, MIN(4.65vw, 9svh), 6.5rem)
          </div>
          <div className="h-3 w-3/4 border border-dashed border-white/15" />
          <div className="h-3 w-1/2 border border-dashed border-white/15" />
        </div>
        <div className="mt-4 flex gap-2">
          <div className="border border-dashed border-white/30 px-3 py-1.5 text-white/65">[ CTA_01 ]</div>
          <div className="border border-dashed border-white/20 px-3 py-1.5">[ CTA_02 ]</div>
        </div>
      </div>
      <div className="col-span-12 flex flex-col items-center justify-center border border-dashed border-cyan-200/30 p-4 sm:col-span-5">
        <div className="flex h-28 w-28 items-center justify-center rounded-full border border-dashed border-cyan-300/45 sm:h-36 sm:w-36">
          <span className="text-center text-[10px] text-cyan-200/75">
            SPHERE_MESH
            <br />
            56 CARDS
          </span>
        </div>
        <span className="mt-3 text-[9px] text-white/35">FOV 48 · Z 15.4</span>
      </div>
    </div>
  );
}

function TokensPreview() {
  const palette = [
    { name: "Void", hex: "#030303", swatch: "#030303" },
    { name: "Surface", hex: "#0A0D16", swatch: "#0A0D16" },
    { name: "Signal Cyan", hex: "#67E8F9", swatch: "#67E8F9" },
    { name: "Shift Violet", hex: "#A78BFA", swatch: "#A78BFA" },
  ];

  return (
    <div className="grid h-full min-h-[290px] gap-4 border border-white/12 bg-[#06080f] p-4 sm:min-h-[340px] sm:grid-cols-2 sm:p-6">
      <div className="flex flex-col justify-between border border-white/10 bg-white/[0.02] p-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
          Type Scale
        </span>
        <div className="my-3 space-y-2.5">
          <div className="border-b border-white/10 pb-2 text-2xl font-bold tracking-tight text-white">
            Display · 6.5rem
          </div>
          <div className="border-b border-white/10 pb-2 font-serif text-lg italic text-cyan-100">
            Editorial · Serif
          </div>
          <div className="font-mono text-xs uppercase tracking-[0.18em] text-white/60">
            HUD Label · 11px
          </div>
        </div>
        <span className="font-mono text-[10px] text-cyan-200/75">Ratio 1.333 · Scale-Safe</span>
      </div>

      <div className="flex flex-col justify-between border border-white/10 bg-white/[0.02] p-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
          Color System
        </span>
        <div className="my-3 grid grid-cols-2 gap-2.5">
          {palette.map((item) => (
            <div key={item.name} className="border border-white/10 bg-black/40 p-2.5">
              <div
                className="h-7 w-full border border-white/15"
                style={{ backgroundColor: item.swatch }}
              />
              <div className="mt-2 font-mono text-[10px] text-white/85">{item.name}</div>
              <div className="font-mono text-[9px] text-white/45">{item.hex}</div>
            </div>
          ))}
        </div>
        <span className="font-mono text-[10px] text-white/45">sRGB · High Contrast</span>
      </div>
    </div>
  );
}

function CodePreview() {
  const lines = [
    { num: "01", code: "const progress = useScroll({ target: ref });", accent: false },
    { num: "02", code: "const theta = useTransform(progress, [0, 1], [0, 180]);", accent: true },
    { num: "03", code: "const scale = useSpring(1.0, { stiffness: 260, damping: 28 });", accent: false },
    { num: "04", code: "// GLSL demand shader: sleep when idle", accent: false },
    { num: "05", code: "if (u_pointerVisibility > 0.003) {", accent: true },
    { num: "06", code: "  float distSq = dot(tileCenter - m, tileCenter - m);", accent: false },
    { num: "07", code: "  intensity = smoothstep(1.0, 0.0, sqrt(distSq) / r);", accent: true },
    { num: "08", code: "}", accent: false },
  ];

  return (
    <div className="flex h-full min-h-[290px] flex-col justify-between border border-white/12 bg-[#05060b] p-4 font-mono text-xs sm:min-h-[340px] sm:p-6">
      <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-[10px] uppercase tracking-[0.18em] text-white/50">
        <span>kinetics.ts · grid.glsl</span>
        <span className="text-emerald-300/80">60 FPS · 0 IDLE DRAW</span>
      </div>

      <div className="my-4 space-y-1.5 overflow-x-auto">
        {lines.map((line) => (
          <div
            key={line.num}
            className={`flex items-center gap-3 rounded px-2 py-1 ${
              line.accent ? "bg-cyan-400/10 text-cyan-100" : "text-white/65"
            }`}
          >
            <span className="select-none text-[10px] text-white/30">{line.num}</span>
            <span className="whitespace-pre text-[11px] sm:text-xs">{line.code}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-[10px] text-white/45">
        <span>GPU COMPOSITED</span>
        <span className="text-cyan-200/75">TRANSFORM + OPACITY ONLY</span>
      </div>
    </div>
  );
}

function LiveRenderPreview() {
  const [pulseCount, setPulseCount] = useState(1);

  return (
    <div className="relative flex h-full min-h-[290px] flex-col justify-between overflow-hidden border border-cyan-200/30 bg-[radial-gradient(circle_at_75%_25%,rgba(103,232,249,0.18),transparent_48%),radial-gradient(circle_at_20%_85%,rgba(167,139,250,0.16),transparent_45%),#060913] p-5 sm:min-h-[340px] sm:p-6">
      <div className="flex items-center justify-between">
        <span className="rounded-full border border-cyan-200/30 bg-cyan-300/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-100">
          Live Component · Interactive
        </span>
        <span className="font-mono text-[10px] tabular-nums text-white/55">
          SIGNAL #{String(pulseCount).padStart(2, "0")}
        </span>
      </div>

      <div className="my-auto py-4">
        <h4 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Crafted from code,
          <span className="block font-serif font-normal italic text-cyan-100">
            calibrated for motion.
          </span>
        </h4>
        <p className="mt-2.5 max-w-md text-xs leading-5 text-white/65 sm:text-sm">
          Tap the trigger to test real-time spring response inside the blueprint output.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={() => setPulseCount((c) => c + 1)}
          className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-950 transition hover:scale-105 hover:bg-cyan-50 active:scale-95"
        >
          Trigger Pulse ({pulseCount})
        </button>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
          Ready for Production
        </span>
      </div>
    </div>
  );
}

export default function LabSection() {
  const trackRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [activeStage, setActiveStage] = useState(0);
  const manualPinRef = useRef(false);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const progressWidth = useTransform(scrollYProgress, [0, 1], [0.25, 1]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (manualPinRef.current || reducedMotion) return;
    if (latest <= 0.02 || latest >= 0.98) return;
    const next = Math.min(LAB_STAGES.length - 1, Math.floor(latest * LAB_STAGES.length));
    setActiveStage((prev) => (prev === next ? prev : next));
  });

  const selectStage = (idx: number) => {
    manualPinRef.current = true;
    setActiveStage(idx);
    window.setTimeout(() => {
      manualPinRef.current = false;
    }, 2200);
  };

  const current = LAB_STAGES[activeStage];

  return (
    <section
      ref={trackRef}
      id="lab"
      aria-label="Engineering Lab Dissector"
      className={`relative z-10 border-t border-white/10 bg-[#030303] overflow-x-clip ${
        reducedMotion ? "py-24" : "lg:min-h-[205svh]"
      }`}
    >
      <div
        className={`${
          reducedMotion ? "relative" : "lg:sticky lg:top-0 lg:flex lg:min-h-svh lg:items-center"
        } px-[clamp(1.25rem,4vw,5rem)] py-[clamp(3.5rem,7svh,5.5rem)]`}
      >
        <div className="mx-auto w-full max-w-7xl">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-white/55">
            <span>[ 05 // Lab · Dissection ]</span>
            <span className="tabular-nums text-cyan-200/80">
              Stage {current.index} / 0{LAB_STAGES.length}
            </span>
          </div>

          <div className="h-[1px] w-full bg-white/[0.06]">
            <motion.div
              style={{
                scaleX: reducedMotion
                  ? (activeStage + 1) / LAB_STAGES.length
                  : progressWidth,
              }}
              className="h-full origin-left bg-gradient-to-r from-cyan-300/80 to-violet-300/80"
            />
          </div>

          <div className="mt-[clamp(1.5rem,4svh,3rem)] grid items-start gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-12">
            {/* Left: Stage selector & explanation */}
            <div className="space-y-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-200/75">
                  {current.tag}
                </p>
                <h2 className="mt-2 text-[clamp(1.75rem,min(3.2vw,5svh),3rem)] font-bold tracking-tight text-white">
                  From raw grid to live motion.
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
                {LAB_STAGES.map((stage, idx) => {
                  const isActive = idx === activeStage;
                  return (
                    <button
                      key={stage.index}
                      type="button"
                      onClick={() => selectStage(idx)}
                      className={`border px-3.5 py-3 text-left transition-all duration-200 ${
                        isActive
                          ? "border-cyan-200/60 bg-white/[0.06] text-white"
                          : "border-white/10 bg-white/[0.015] text-white/50 hover:border-white/25 hover:text-white/85"
                      }`}
                    >
                      <div className="font-mono text-[10px] text-cyan-200/80">{stage.index}</div>
                      <div className="mt-0.5 text-sm font-semibold">{stage.label}</div>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.index}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="border-l-2 border-cyan-300/60 pl-4"
                >
                  <h3 className="text-lg font-semibold text-white">{current.title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-white/65">{current.caption}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right: Morphing Blueprint Stage */}
            <div className="relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.index}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985, y: 8 }}
                  animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  {activeStage === 0 && <WireframePreview />}
                  {activeStage === 1 && <TokensPreview />}
                  {activeStage === 2 && <CodePreview />}
                  {activeStage === 3 && <LiveRenderPreview />}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
