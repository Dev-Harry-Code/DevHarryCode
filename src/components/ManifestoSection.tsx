"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

const MANIFESTO_WORDS: { text: string; accent?: "cyan" | "violet" }[] = [
  { text: "We" },
  { text: "strip" },
  { text: "away" },
  { text: "unnecessary" },
  { text: "spectacle" },
  { text: "to" },
  { text: "engineer" },
  { text: "intelligent", accent: "cyan" },
  { text: "systems,", accent: "cyan" },
  { text: "tactile" },
  { text: "motion,", accent: "violet" },
  { text: "and" },
  { text: "scalable", accent: "cyan" },
  { text: "software" },
  { text: "that" },
  { text: "perform" },
  { text: "with" },
  { text: "unmistakable" },
  { text: "intent.", accent: "violet" },
];

const METRICS = [
  { value: "20+", label: "Builds & Experiments", code: "SYS.01" },
  { value: "10+", label: "Core Technologies", code: "STK.02" },
  { value: "04", label: "Engineering Pillars", code: "ARCH.03" },
  { value: "<24h", label: "Direct Response", code: "SLA.04" },
];

function ManifestoWord({
  word,
  accent,
  index,
  total,
  progress,
}: {
  word: string;
  accent?: "cyan" | "violet";
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const start = 0.06 + (index / total) * 0.56;
  const end = Math.min(0.76, start + 0.12);
  const opacity = useTransform(progress, [start, end], [0.16, 1]);
  const y = useTransform(progress, [start, end], [6, 0]);

  const colorClass =
    accent === "cyan"
      ? "text-cyan-200"
      : accent === "violet"
        ? "text-violet-200"
        : "text-white";

  return (
    <motion.span
      style={{ opacity, y }}
      className={`mr-[0.26em] inline-block will-change-[opacity,transform] ${colorClass}`}
    >
      {word}
    </motion.span>
  );
}

export default function ManifestoSection() {
  const trackRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const ringRotate = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const ringScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.82, 1.04, 1.18]);
  const ribbonTopX = useTransform(scrollYProgress, [0, 1], ["-8%", "6%"]);
  const ribbonBottomX = useTransform(scrollYProgress, [0, 1], ["6%", "-10%"]);
  const metricsOpacity = useTransform(scrollYProgress, [0.58, 0.8], [0, 1]);
  const metricsY = useTransform(scrollYProgress, [0.58, 0.8], [24, 0]);
  const lineScale = useTransform(scrollYProgress, [0.05, 0.72], [0, 1]);

  return (
    <section
      ref={trackRef}
      id="manifesto"
      aria-label="Engineering Manifesto"
      className={`relative z-10 border-t border-white/10 bg-[#030303] overflow-x-clip ${
        reducedMotion ? "py-24" : "min-h-[185svh]"
      }`}
    >
      <div
        className={`${
          reducedMotion ? "relative" : "sticky top-0 flex min-h-svh flex-col justify-center"
        } overflow-hidden px-[clamp(1.25rem,4vw,5rem)] py-[clamp(3.5rem,7svh,5.5rem)]`}
      >
        {/* Scrubbed abstract coordinate rings */}
        <motion.div
          aria-hidden="true"
          style={
            reducedMotion
              ? undefined
              : { rotate: ringRotate, scale: ringScale }
          }
          className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-[min(78vw,720px)] w-[min(78vw,720px)] -translate-x-1/2 -translate-y-1/2 opacity-[0.14]"
        >
          <svg viewBox="0 0 400 400" className="h-full w-full text-cyan-200">
            <circle cx="200" cy="200" r="190" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="4 6" />
            <circle cx="200" cy="200" r="138" fill="none" stroke="currentColor" strokeWidth="0.7" />
            <circle cx="200" cy="200" r="82" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 4" />
            <line x1="200" y1="0" x2="200" y2="400" stroke="currentColor" strokeWidth="0.5" />
            <line x1="0" y1="200" x2="400" y2="200" stroke="currentColor" strokeWidth="0.5" />
          </svg>
        </motion.div>

        {/* Opposing kinetic background ribbons */}
        {!reducedMotion && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 -z-0 -translate-y-1/2 select-none space-y-4 opacity-[0.045]">
            <motion.div style={{ x: ribbonTopX }} className="whitespace-nowrap font-mono text-[clamp(2.4rem,6vw,5.5rem)] font-bold uppercase tracking-[0.12em] text-white">
              SYSTEMS · MOTION · INTELLIGENCE · ARCHITECTURE · PRECISION ·
            </motion.div>
            <motion.div style={{ x: ribbonBottomX }} className="whitespace-nowrap font-mono text-[clamp(2.4rem,6vw,5.5rem)] font-bold uppercase tracking-[0.12em] text-cyan-200">
              FULL STACK · SHADERS · AI PIPELINES · INTERFACES · CRAFT ·
            </motion.div>
          </div>
        )}

        <div className="relative z-10 mx-auto w-full max-w-7xl">
          {/* LAIN-style telemetry header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-white/55">
            <span>[ 02 // Manifesto ]</span>
            <span className="text-cyan-200/75">Out of the ordinary · Built to perform</span>
          </div>

          {/* Scroll-driven horizontal indicator */}
          <div className="h-[1px] w-full bg-white/[0.06]">
            <motion.div
              style={{ scaleX: reducedMotion ? 1 : lineScale }}
              className="h-full origin-left bg-gradient-to-r from-cyan-300/75 via-white/75 to-violet-300/75"
            />
          </div>

          {/* Word-by-word scrubbed editorial statement */}
          <h2 className="mt-[clamp(1.75rem,4.5svh,3.5rem)] max-w-5xl text-[clamp(1.65rem,min(3.5vw,5.8svh),3.6rem)] font-semibold leading-[1.18] tracking-[-0.035em]">
            {reducedMotion
              ? MANIFESTO_WORDS.map((item, i) => (
                  <span
                    key={i}
                    className={`mr-[0.26em] inline-block ${
                      item.accent === "cyan"
                        ? "text-cyan-200"
                        : item.accent === "violet"
                          ? "text-violet-200"
                          : "text-white"
                    }`}
                  >
                    {item.text}
                  </span>
                ))
              : MANIFESTO_WORDS.map((item, i) => (
                  <ManifestoWord
                    key={i}
                    word={item.text}
                    accent={item.accent}
                    index={i}
                    total={MANIFESTO_WORDS.length}
                    progress={scrollYProgress}
                  />
                ))}
          </h2>

          {/* Metrics grid */}
          <motion.div
            style={reducedMotion ? undefined : { opacity: metricsOpacity, y: metricsY }}
            className="mt-[clamp(2rem,5svh,4rem)] grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
          >
            {METRICS.map((metric) => (
              <div
                key={metric.code}
                className="group relative border border-white/10 bg-white/[0.02] p-4 transition-colors duration-300 hover:border-cyan-200/40 hover:bg-white/[0.04] sm:p-5"
              >
                <span aria-hidden="true" className="absolute right-2.5 top-2 font-mono text-[9px] text-white/30 transition-colors group-hover:text-cyan-200/70">
                  {metric.code}
                </span>
                <div className="font-sans text-[clamp(1.65rem,min(2.8vw,4.5svh),2.75rem)] font-bold tracking-tight text-white">
                  {metric.value}
                </div>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/55 sm:text-[11px]">
                  {metric.label}
                </p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
