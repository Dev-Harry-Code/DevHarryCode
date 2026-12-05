"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";

interface Phase {
  step: string;
  title: string;
  timeline: string;
  ra: string;
  dec: string;
  items: string[];
}

const PHASES: Phase[] = [
  {
    step: "01",
    title: "Alignment & Scope",
    timeline: "Day 1–2",
    ra: "06h 14m 08s",
    dec: "+18° 42′",
    items: [
      "Problem framing & architecture goals",
      "Moodboard & visual direction alignment",
      "Technical stack & constraint audit",
    ],
  },
  {
    step: "02",
    title: "Prototype & Motion",
    timeline: "Week 1",
    ra: "11h 38m 22s",
    dec: "+26° 24′",
    items: [
      "Interactive wireframes & spatial layout",
      "Custom shader & motion studies",
      "Early live preview for rapid feedback",
    ],
  },
  {
    step: "03",
    title: "Systems & Optimization",
    timeline: "Week 2–3",
    ra: "17h 52m 41s",
    dec: "+09° 15′",
    items: [
      "Full-stack API & database integration",
      "GPU, mobile FPS & DPI scale calibration",
      "Accessibility & keyboard/touch polish",
    ],
  },
  {
    step: "04",
    title: "Ship & Scale",
    timeline: "Launch",
    ra: "23h 59m 59s",
    dec: "+00° 00′",
    items: [
      "Production build & edge deployment",
      "Clean typed repository & documentation",
      "Post-launch iteration & handoff",
    ],
  },
];

export default function ProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [activePhase, setActivePhase] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 80%", "end 35%"],
  });

  const routeScale = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (reducedMotion) return;
    const idx = Math.min(PHASES.length - 1, Math.max(0, Math.floor(latest * PHASES.length)));
    setActivePhase((prev) => (prev === idx ? prev : idx));
  });

  const current = PHASES[activePhase];

  return (
    <section
      ref={sectionRef}
      id="process"
      aria-label="Engineering Process"
      className="relative z-10 border-t border-white/10 bg-[#030303] px-[clamp(1.25rem,4vw,5rem)] py-[clamp(4rem,8svh,6.5rem)]"
    >
      <div className="mx-auto w-full max-w-7xl">
        {/* Telemetry header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-white/55">
          <span>[ 07 // Process ]</span>
          <span className="tabular-nums text-cyan-200/80">
            Route {current.step} / 0{PHASES.length} · RA {current.ra} · DEC {current.dec}
          </span>
        </div>

        <div className="mt-[clamp(1.75rem,4svh,3rem)] flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/45">
              04 Phases · One Route
            </p>
            <h2 className="mt-2 text-[clamp(1.85rem,min(3.6vw,5.6svh),3.5rem)] font-bold tracking-tight text-white">
              From first spark to final pixel.
            </h2>
          </div>
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-200/75">
            Active: {current.title}
          </span>
        </div>

        {/* Scroll-drawn route bar */}
        <div className="relative mt-10 h-[2px] w-full overflow-hidden bg-white/10">
          <motion.div
            style={{ scaleX: reducedMotion ? 1 : routeScale }}
            className="h-full origin-left bg-gradient-to-r from-cyan-300 via-white to-violet-300"
          />
        </div>

        {/* 4-Phase Grid */}
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {PHASES.map((phase, idx) => {
            const unlocked = idx <= activePhase;
            const isCurrent = idx === activePhase;
            return (
              <motion.button
                key={phase.step}
                type="button"
                onClick={() => setActivePhase(idx)}
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: Math.min(idx * 0.06, 0.2), duration: 0.35, ease: "easeOut" }}
                className={`group flex flex-col justify-between border p-5 text-left transition-all duration-200 ${
                  isCurrent
                    ? "border-cyan-200/60 bg-white/[0.055] shadow-[0_12px_40px_rgba(103,232,249,0.08)]"
                    : unlocked
                      ? "border-white/20 bg-white/[0.025] hover:border-white/35"
                      : "border-white/10 bg-white/[0.01] opacity-70 hover:border-white/25 hover:opacity-100"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em]">
                    <span className={isCurrent ? "text-cyan-300" : "text-white/45"}>
                      {phase.step}
                    </span>
                    <span className="text-white/40">{phase.timeline}</span>
                  </div>

                  <h3 className="mt-4 text-lg font-semibold tracking-tight text-white">
                    {phase.title}
                  </h3>

                  <ul className="mt-4 space-y-2 border-t border-white/10 pt-3.5 text-xs leading-5 text-white/65">
                    {phase.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className={`mt-1.5 h-1 w-1 shrink-0 rounded-full ${isCurrent ? "bg-cyan-300" : "bg-white/35"}`} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-3 font-mono text-[9px] uppercase tracking-[0.18em] text-white/40">
                  <span>{phase.ra}</span>
                  <span className={isCurrent ? "text-cyan-200" : ""}>
                    {isCurrent ? "[ Active ]" : unlocked ? "[ Ready ]" : "[ Queued ]"}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
