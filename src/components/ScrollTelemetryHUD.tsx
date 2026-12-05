"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useIntroSequence } from "@/components/IntroSequenceProvider";

const SECTIONS = [
  { id: "hero", label: "01 // HERO" },
  { id: "manifesto", label: "02 // MANIFESTO" },
  { id: "capabilities", label: "03 // CAPABILITIES" },
  { id: "about", label: "04 // TERMINAL" },
  { id: "lab", label: "05 // LAB" },
  { id: "projects", label: "06 // WORKS" },
  { id: "process", label: "07 // PROCESS" },
  { id: "reach", label: "08 // REACH" },
];

export default function ScrollTelemetryHUD() {
  const { phase } = useIntroSequence();
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 34,
    mass: 0.25,
  });

  const [activeLabel, setActiveLabel] = useState(SECTIONS[0].label);
  const [bearing, setBearing] = useState("000.0°");
  const [percent, setPercent] = useState("00%");

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const clamped = Math.max(0, Math.min(1, latest));
    const deg = (clamped * 360).toFixed(1).padStart(5, "0");
    const pct = `${String(Math.round(clamped * 100)).padStart(2, "0")}%`;
    setBearing((prev) => (prev === `${deg}°` ? prev : `${deg}°`));
    setPercent((prev) => (prev === pct ? prev : pct));
  });

  useEffect(() => {
    const elements = SECTIONS.map((s) => ({
      label: s.label,
      el: document.getElementById(s.id),
    })).filter((item): item is { label: string; el: HTMLElement } => item.el !== null);

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let best: { label: string; ratio: number } | null = null;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const match = elements.find((item) => item.el === entry.target);
            if (match && (!best || entry.intersectionRatio > best.ratio)) {
              best = { label: match.label, ratio: entry.intersectionRatio };
            }
          }
        }
        if (best) setActiveLabel(best.label);
      },
      { rootMargin: "-30% 0px -45% 0px", threshold: [0, 0.25, 0.5] },
    );

    elements.forEach((item) => observer.observe(item.el));
    return () => observer.disconnect();
  }, []);

  if (phase === "waiting-consent") return null;

  return (
    <>
      {/* Top 1px hairline scroll progress bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2px] bg-white/[0.04]">
        <motion.div
          className="h-full origin-left bg-gradient-to-r from-cyan-300/80 via-white/90 to-violet-300/80"
          style={{ scaleX: reducedMotion ? scrollYProgress : smoothProgress }}
        />
      </div>

      {/* Bottom-right live telemetry readout (desktop) */}
      <aside
        aria-hidden="true"
        className="pointer-events-none fixed bottom-6 right-6 z-40 hidden items-center gap-3 rounded-full border border-white/12 bg-black/55 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/70 backdrop-blur-md lg:flex"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.85)]" />
        <span className="text-white/90">[ {activeLabel} ]</span>
        <span className="text-white/30">·</span>
        <span className="tabular-nums text-cyan-200/80">θ {bearing}</span>
        <span className="text-white/30">·</span>
        <span className="tabular-nums text-white/55">{percent}</span>
      </aside>
    </>
  );
}
