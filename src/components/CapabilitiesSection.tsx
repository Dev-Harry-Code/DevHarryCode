"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";

interface Capability {
  id: string;
  index: string;
  title: string;
  theta: number;
  yOffset: string;
  scope: string;
  summary: string;
  tags: string[];
  accent: string;
}

const CAPABILITIES: Capability[] = [
  {
    id: "web",
    index: "01",
    title: "Full-Stack Web Engineering",
    theta: 0,
    yOffset: "+0.00",
    scope: "Architecture · Production",
    summary:
      "End-to-end web platforms engineered from database schema to sub-second React & Next.js interfaces. Clean APIs, resilient state, and zero wasted pixels.",
    tags: ["Next.js", "TypeScript", "FastAPI", "PostgreSQL", "MongoDB"],
    accent: "#67e8f9",
  },
  {
    id: "ai",
    index: "02",
    title: "AI Assistants & Systems",
    theta: 90,
    yOffset: "+0.42",
    scope: "Intelligence · Inference",
    summary:
      "Applied AI pipelines, custom tooling, and intelligent assistants built for real workflows — combining Python inference backends with responsive streaming UI.",
    tags: ["Python", "LLM Pipelines", "Real-Time Inference", "Firebase", "Automation"],
    accent: "#34d399",
  },
  {
    id: "3d",
    index: "03",
    title: "Interactive 3D, Shaders & Motion",
    theta: 180,
    yOffset: "-0.18",
    scope: "WebGL · GLSL · Kinetics",
    summary:
      "Hardware-accelerated spatial scenes, custom GLSL fragment shaders, and scroll-choreographed motion calibrated for silky frame rates on desktop and mobile.",
    tags: ["Three.js", "GLSL Shaders", "Framer Motion", "Canvas 2D", "WebGPU"],
    accent: "#a78bfa",
  },
  {
    id: "ui",
    index: "04",
    title: "UI Systems & Product Design",
    theta: 270,
    yOffset: "+0.65",
    scope: "Design Systems · Craft",
    summary:
      "Modular component architectures, responsive fluid typography across every display scale, and tactile micro-interactions that feel native on any viewport.",
    tags: ["Design Systems", "Tailwind CSS", "Fluid Scale", "Accessibility", "Prototyping"],
    accent: "#60a5fa",
  },
];

export default function CapabilitiesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const manualOverrideRef = useRef(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start center", "end center"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (manualOverrideRef.current || reducedMotion) return;
    if (latest <= 0 || latest >= 1) return;
    const next = Math.min(CAPABILITIES.length - 1, Math.floor(latest * CAPABILITIES.length));
    setActiveIdx((prev) => (prev === next ? prev : next));
  });

  const handleSelect = (idx: number) => {
    manualOverrideRef.current = true;
    setActiveIdx(idx);
    window.setTimeout(() => {
      manualOverrideRef.current = false;
    }, 2400);
  };

  const active = CAPABILITIES[activeIdx];
  const formattedTheta = `${String(active.theta).padStart(3, "0")}.0°`;

  return (
    <section
      ref={sectionRef}
      id="capabilities"
      aria-label="Engineering Capabilities"
      className={`relative z-10 border-t border-white/10 bg-[#030303] overflow-x-clip ${
        reducedMotion ? "py-24" : "lg:min-h-[165svh]"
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
            <span>[ 03 // Capabilities ]</span>
            <span className="tabular-nums text-cyan-200/80">
              Discipline {active.index} / 0{CAPABILITIES.length}
            </span>
          </div>

          <div className="mt-[clamp(1.75rem,4.5svh,3.5rem)] grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:gap-14">
            {/* Left: Interactive Selector List */}
            <div className="space-y-2">
              {CAPABILITIES.map((cap, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={cap.id}
                    type="button"
                    onClick={() => handleSelect(idx)}
                    onMouseEnter={() => handleSelect(idx)}
                    className={`group flex w-full items-center justify-between border-b px-3 py-4 text-left transition-all duration-200 sm:px-4 sm:py-5 ${
                      isSelected
                        ? "border-cyan-200/60 bg-white/[0.04] text-white"
                        : "border-white/10 text-white/45 hover:border-white/25 hover:text-white/80"
                    }`}
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6">
                      <span
                        className={`font-mono text-xs transition-colors ${
                          isSelected ? "text-cyan-300" : "text-white/30 group-hover:text-white/60"
                        }`}
                      >
                        {cap.index}
                      </span>
                      <span className="text-[clamp(1.15rem,min(2.1vw,3.4svh),1.95rem)] font-semibold tracking-tight">
                        {cap.title}
                      </span>
                    </div>

                    <span
                      className={`font-mono text-[10px] uppercase tracking-[0.18em] transition-transform duration-200 ${
                        isSelected
                          ? "translate-x-0 text-cyan-200 opacity-100"
                          : "-translate-x-2 text-white/30 opacity-0 group-hover:translate-x-0 group-hover:opacity-70"
                      }`}
                    >
                      [ Active ]
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right: Orbital Telemetry Dial + Detail Card */}
            <div className="relative flex flex-col justify-between border border-white/12 bg-white/[0.02] p-6 sm:p-8">
              {/* Top Telemetry */}
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-white/50">
                <span>{active.scope}</span>
                <span className="tabular-nums text-cyan-200/85">
                  θ {formattedTheta} · Y {active.yOffset}
                </span>
              </div>

              {/* Orbital SVG Dial */}
              <div className="my-6 flex items-center justify-center sm:my-8">
                <div className="relative flex h-44 w-44 items-center justify-center sm:h-52 sm:w-52">
                  <svg viewBox="0 0 200 200" className="h-full w-full text-white/20">
                    <circle cx="100" cy="100" r="88" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5" />
                    <circle cx="100" cy="100" r="62" fill="none" stroke="currentColor" strokeWidth="1" />
                    <line x1="100" y1="6" x2="100" y2="20" stroke="currentColor" strokeWidth="1.5" />
                    <line x1="194" y1="100" x2="180" y2="100" stroke="currentColor" strokeWidth="1.5" />
                    <line x1="100" y1="194" x2="100" y2="180" stroke="currentColor" strokeWidth="1.5" />
                    <line x1="6" y1="100" x2="20" y2="100" stroke="currentColor" strokeWidth="1.5" />
                  </svg>

                  {/* Rotating orbital vector needle */}
                  <motion.div
                    animate={{ rotate: active.theta }}
                    transition={
                      reducedMotion
                        ? { duration: 0.1 }
                        : { type: "spring", stiffness: 220, damping: 24 }
                    }
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="relative h-full w-full">
                      <div
                        className="absolute left-1/2 top-2.5 h-[calc(50%-10px)] w-[1.5px] -translate-x-1/2 origin-bottom"
                        style={{
                          background: `linear-gradient(to top, transparent, ${active.accent})`,
                        }}
                      />
                      <span
                        className="absolute left-1/2 top-2 h-2.5 w-2.5 -translate-x-1/2 rounded-full"
                        style={{
                          backgroundColor: active.accent,
                          boxShadow: `0 0 14px ${active.accent}`,
                        }}
                      />
                    </div>
                  </motion.div>

                  {/* Center index readout */}
                  <div className="relative z-10 text-center">
                    <div className="font-mono text-2xl font-bold tracking-tight text-white">
                      {active.index}
                    </div>
                    <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/45">
                      {formattedTheta}
                    </div>
                  </div>
                </div>
              </div>

              {/* Active Description & Tags */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                >
                  <h3 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                    {active.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-6 text-white/65">
                    {active.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {active.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-white/75"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
