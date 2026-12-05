"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface RegionNode {
  code: string;
  name: string;
  offset: string;
  overlap: string;
  x: number;
  y: number;
}

const REGIONS: RegionNode[] = [
  { code: "IN", name: "Jodhpur · HQ", offset: "UTC +05:30", overlap: "Primary Base", x: 64, y: 48 },
  { code: "US", name: "United States", offset: "UTC −05:00 / −08:00", overlap: "Async + Evening Sync", x: 22, y: 40 },
  { code: "UK", name: "United Kingdom", offset: "UTC +00:00", overlap: "5h+ Live Overlap", x: 44, y: 28 },
  { code: "EU", name: "Switzerland / EU", offset: "UTC +01:00", overlap: "6h+ Live Overlap", x: 50, y: 31 },
  { code: "AE", name: "United Arab Emirates", offset: "UTC +04:00", overlap: "Full Day Overlap", x: 58, y: 46 },
  { code: "AU", name: "Australia", offset: "UTC +10:00", overlap: "Morning Overlap", x: 82, y: 74 },
];

export default function ReachSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [selectedCode, setSelectedCode] = useState("IN");
  const [istTime, setIstTime] = useState("--:--:-- IST");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setVisible(entry?.isIntersecting ?? false),
      { rootMargin: "120px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const formatIST = () => {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(now);
        setIstTime(`${formatted} IST`);
      } catch {
        setIstTime("UTC +05:30");
      }
    };
    formatIST();
    const id = window.setInterval(formatIST, 1000);
    return () => window.clearInterval(id);
  }, [visible]);

  const activeRegion = REGIONS.find((r) => r.code === selectedCode) ?? REGIONS[0];
  const hq = REGIONS[0];

  return (
    <section
      ref={sectionRef}
      id="reach"
      aria-label="Global Reach & Availability"
      className="relative z-10 border-t border-white/10 bg-[#030303] px-[clamp(1.25rem,4vw,5rem)] py-[clamp(4rem,8svh,6.5rem)]"
    >
      <div className="mx-auto w-full max-w-7xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-white/55">
          <span>[ 08 // Reach ]</span>
          <span className="tabular-nums text-cyan-200/80">
            LAT +26.24° · LON +73.02° · {istTime}
          </span>
        </div>

        <div className="mt-[clamp(1.75rem,4svh,3rem)] grid items-center gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12">
          {/* Left: Editorial Copy + Region Pills */}
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              [ Now shipping · DevHarryCode → the world ]
            </div>

            <h2 className="mt-5 text-[clamp(1.85rem,min(3.6vw,5.6svh),3.5rem)] font-bold leading-[1.08] tracking-tight text-white">
              One engineer,
              <span className="block font-serif font-normal italic text-cyan-100">
                every time zone.
              </span>
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-6 text-white/65 sm:text-base sm:leading-7">
              Building from Jodhpur, Rajasthan for founders, studios, and product teams across North America, Europe, the Middle East, and APAC.
            </p>

            <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {REGIONS.map((region) => {
                const isActive = region.code === selectedCode;
                return (
                  <button
                    key={region.code}
                    type="button"
                    onClick={() => setSelectedCode(region.code)}
                    onMouseEnter={() => setSelectedCode(region.code)}
                    className={`border px-3.5 py-3 text-left transition-all duration-200 ${
                      isActive
                        ? "border-cyan-200/60 bg-white/[0.06] text-white"
                        : "border-white/10 bg-white/[0.015] text-white/60 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
                      <span className={isActive ? "text-cyan-300" : "text-white/40"}>
                        {region.code}
                      </span>
                      {region.code === "IN" && (
                        <span className="text-[9px] text-emerald-300">HQ</span>
                      )}
                    </div>
                    <div className="mt-1 truncate text-xs font-medium">{region.name}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Abstract Coordinate Radar Stage */}
          <div className="relative overflow-hidden border border-white/12 bg-[#05070d] p-5 sm:p-7">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-white/50">
              <span>{activeRegion.name}</span>
              <span className="text-cyan-200/80">{activeRegion.offset}</span>
            </div>

            <div className="relative my-5 aspect-[16/10] w-full overflow-hidden border border-white/[0.08] bg-[radial-gradient(circle_at_64%_48%,rgba(103,232,249,0.12),transparent_48%),#03050a]">
              {/* Subtle coordinate grid */}
              <svg viewBox="0 0 100 62" className="h-full w-full">
                {[15, 31, 47].map((y) => (
                  <line key={`h-${y}`} x1="0" y1={y} x2="100" y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth="0.25" />
                ))}
                {[20, 40, 60, 80].map((x) => (
                  <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="62" stroke="rgba(255,255,255,0.06)" strokeWidth="0.25" />
                ))}

                {/* Connection vector from HQ to selected region */}
                {activeRegion.code !== "IN" && (
                  <motion.line
                    key={activeRegion.code}
                    initial={reducedMotion ? false : { pathLength: 0, opacity: 0.2 }}
                    animate={{ pathLength: 1, opacity: 0.85 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    x1={hq.x}
                    y1={hq.y * 0.62}
                    x2={activeRegion.x}
                    y2={activeRegion.y * 0.62}
                    stroke="#67e8f9"
                    strokeWidth="0.45"
                    strokeDasharray="1.5 1.2"
                  />
                )}

                {REGIONS.map((region) => {
                  const cx = region.x;
                  const cy = region.y * 0.62;
                  const isActive = region.code === selectedCode;
                  const isHQ = region.code === "IN";
                  return (
                    <g key={region.code} onClick={() => setSelectedCode(region.code)} className="cursor-pointer">
                      {isActive && !reducedMotion && visible && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r="4.2"
                          fill="none"
                          stroke="#67e8f9"
                          strokeWidth="0.35"
                          opacity="0.45"
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isActive ? 1.8 : isHQ ? 1.5 : 1.15}
                        fill={isActive ? "#67e8f9" : isHQ ? "#34d399" : "rgba(255,255,255,0.5)"}
                      />
                      <text
                        x={cx + 2.4}
                        y={cy + 0.9}
                        fontSize="2.7"
                        fontFamily="monospace"
                        fill={isActive ? "#ffffff" : "rgba(255,255,255,0.45)"}
                      >
                        {region.code}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-white/50">
              <span>Sync Window: {activeRegion.overlap}</span>
              <span className="text-white/70">Remote · Worldwide</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
