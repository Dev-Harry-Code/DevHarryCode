"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, useTransform } from "framer-motion";
import AboutSection from "@/components/AboutSection";
import VoidSpaceBackground from "@/components/VoidSpaceBackground";
import DotMeshBackground from "@/components/DotMeshBackground";
import HeroKeywordPreview, { type HeroKeyword } from "@/components/HeroKeywordPreview";
import EdgerunnersMoon from "@/components/EdgerunnersMoon";
import { useIntroSequence } from "@/components/IntroSequenceProvider";
import type { FocusEvent, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";

interface PreviewState { keyword: HeroKeyword; x: number; y: number; }

function clampPreview(value: number, max: number, size: number) {
  return Math.max(16, Math.min(value, Math.max(16, max - size - 16)));
}

export default function HeroSection() {
  const framerReducedMotion = useReducedMotion();
  const { phase, reducedMotion: contextReducedMotion } = useIntroSequence();
  const [compactLayout, setCompactLayout] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 1023px)");
    const update = () => setCompactLayout(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  // On smaller screens use the same accessible, normal-flow layout as the
  // reduced-motion experience rather than pinning a desktop-sized canvas.
  const reducedMotion = Boolean(framerReducedMotion || contextReducedMotion || compactLayout);

  const transitionRef = useRef<HTMLDivElement>(null);
  const scrollProgress = useMotionValue(0);
  // Lenis already smooths scroll; keep the follow-spring crisp so it doesn't feel double-lagged.
  const easedProgress = useSpring(scrollProgress, { stiffness: 220, damping: 34, mass: 0.35, restDelta: 0.0005 });
  const terminalScroll = useMotionValue(0);
  const easedTerminalScroll = useSpring(terminalScroll, { stiffness: 220, damping: 34, mass: 0.35, restDelta: 0.0005 });
  const [viewportHeight, setViewportHeight] = useState(900);
  const exitCompleteRef = useRef(false);
  const [exitComplete, setExitComplete] = useState(false);
  const [terminalMounted, setTerminalMounted] = useState(false);
  const [terminalOpened, setTerminalOpened] = useState(false);
  const [transitionStarted, setTransitionStarted] = useState(false);
  const [transitionMoving, setTransitionMoving] = useState(false);
  const [terminalLeaving, setTerminalLeaving] = useState(false);

  useEffect(() => {
    let first = true;
    const sync = () => {
      const section = transitionRef.current;
      if (!section) return;
      const terminalDistance = window.innerHeight * 1.2;
      const distance = Math.max(1, section.offsetHeight - window.innerHeight - terminalDistance);
      const offset = window.scrollY - section.offsetTop;
      const progress = reducedMotion ? 0 : Math.max(0, Math.min(1, offset / distance));
      const terminalExit = reducedMotion ? 0 : Math.max(0, Math.min(1, (offset - distance) / Math.max(1, terminalDistance)));
      setViewportHeight(window.innerHeight);
      if (progress > 0.015) setTransitionStarted(true);
      setTransitionMoving(progress > 0.015);
      setTerminalLeaving(terminalExit > 0.02);
      scrollProgress.set(progress);
      terminalScroll.set(terminalExit);
      if (first) {
        // Hydrate the transition state for direct #about loads and restored
        // scroll positions, where the motion-value listener may miss its
        // initial change event.
        const terminalReady = progress >= 0.6;
        setTerminalMounted(progress >= 0.54);
        exitCompleteRef.current = terminalReady;
        setExitComplete(terminalReady);
        setTerminalOpened(terminalReady);
        easedProgress.jump(progress);
        easedTerminalScroll.jump(terminalExit);
        first = false;
      }
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync, { passive: true });
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [scrollProgress, easedProgress, terminalScroll, easedTerminalScroll, reducedMotion]);
  const [preview, setPreview] = useState<PreviewState | null>(null);

  const positionPreview = (clientX: number, clientY: number, keyword: HeroKeyword) => {
    const width = window.innerWidth; const height = window.innerHeight;
    setPreview({ keyword, x: clampPreview(clientX + 20, width, width < 640 ? 256 : 288), y: clampPreview(clientY + 72, height, 150) });
  };
  const showPreview = (keyword: HeroKeyword, clientX: number, clientY: number) => positionPreview(clientX, clientY, keyword);
  const handleKeywordMove = (event: ReactPointerEvent<HTMLSpanElement>, keyword: HeroKeyword) => {
    if (event.pointerType === "touch") return;
    positionPreview(event.clientX, event.clientY, keyword);
  };
  const handleKeywordFocus = (event: FocusEvent<HTMLSpanElement>, keyword: HeroKeyword) => { const rect = event.currentTarget.getBoundingClientRect(); showPreview(keyword, rect.left, rect.bottom); };
  const handleKeywordKeyDown = (event: ReactKeyboardEvent<HTMLSpanElement>, keyword: HeroKeyword) => {
    if (event.key !== "Enter" && event.key !== " ") return; event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect(); showPreview(keyword, rect.left, rect.bottom);
  };
  const keywordProps = (keyword: HeroKeyword) => ({
    tabIndex: 0, role: "button" as const, "aria-label": `Definition of ${keyword}`,
    onPointerMove: (event: ReactPointerEvent<HTMLSpanElement>) => handleKeywordMove(event, keyword),
    onClick: (event: React.MouseEvent<HTMLSpanElement>) => {
      if (event.detail === 0) return;
      const rect = event.currentTarget.getBoundingClientRect();
      setPreview((current) => current?.keyword === keyword ? null : { keyword, x: clampPreview(rect.left, window.innerWidth, window.innerWidth < 640 ? 256 : 288), y: clampPreview(rect.bottom + 8, window.innerHeight, 150) });
    },
    onKeyDown: (event: ReactKeyboardEvent<HTMLSpanElement>) => handleKeywordKeyDown(event, keyword),
    onFocus: (event: FocusEvent<HTMLSpanElement>) => handleKeywordFocus(event, keyword),
    onBlur: () => setPreview(null),
    onPointerLeave: (event: ReactPointerEvent<HTMLSpanElement>) => { if (event.pointerType !== "touch") setPreview(null); },
  });

  const stageRevealed = phase !== "waiting-consent";
  const heroTextVisible = reducedMotion
    ? stageRevealed
    : phase === "hero-text" || phase === "nav-open" || phase === "complete";

  const hiddenTextState = { opacity: 0, x: -16, y: 10, filter: "blur(14px)" };
  const visibleTextState = { opacity: 1, x: 0, y: 0, filter: "blur(0px)" };

  useMotionValueEvent(easedProgress, "change", (progress) => {
    const terminalReady = progress >= 0.6;
    if (progress >= 0.54) setTerminalMounted(true);
    if (terminalReady !== exitCompleteRef.current) {
      exitCompleteRef.current = terminalReady;
      setExitComplete(terminalReady);
    }
    setTerminalOpened(terminalReady);
  });

  const terminalY = useTransform(easedTerminalScroll, [0, 1], [0, -viewportHeight * 0.3]);
  const terminalTilt = useTransform(easedTerminalScroll, [0, 0.9], [0, 65]);
  const terminalOpacity = useTransform(easedTerminalScroll, [0.08, 0.9], [1, 0]);
  const terminalBlackoutOpacity = useTransform(easedTerminalScroll, [0, 0.82, 0.96, 1], [0, 0, 1, 1]);
  const backdropY = useTransform(easedTerminalScroll, [0, 1], [0, -viewportHeight * 0.08]);
  const heroTextY = useTransform(easedProgress, [0, 0.45], [0, -viewportHeight * 1.12]);
  const heroTextX = useTransform(easedProgress, [0, 0.45], [0, -Math.min(90, viewportHeight * 0.09)]);
  const heroTextRotation = useTransform(easedProgress, [0, 0.45], [0, -4]);
  const heroTextOpacity = useTransform(easedProgress, [0, 0.18, 0.4, 0.5], [1, 1, 0.35, 0]);
  const backdropOpacity = useTransform(easedProgress, [0.43, 0.56], [0, 1]);

  return (
    <div id="hero" ref={transitionRef} className={reducedMotion ? "relative" : "relative h-[750svh]"}>
    {!reducedMotion && <div id="about" className="pointer-events-none absolute top-[calc(100%-220svh)] h-px w-px" aria-hidden="true" />}
    <section className={`${reducedMotion ? "relative min-h-svh" : "sticky top-0 h-svh"} isolate z-10 flex items-center overflow-hidden px-[clamp(1.25rem,4vw,5rem)] py-[clamp(4.5rem,7svh,6.5rem)] lg:py-[clamp(2.25rem,4.5svh,4.5rem)]`}>
      <motion.div
        initial={false}
        animate={{ opacity: stageRevealed ? 1 : 0 }}
        transition={{ duration: 0.75, ease: "easeOut" }}
        className="pointer-events-none absolute inset-0"
      >
        <DotMeshBackground
          className="opacity-90"
          dotSpacing={34}
          interactionRadius={210}
          accentColor="75, 146, 255"
          interactive={stageRevealed && !transitionMoving}
        />
        <div className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(circle_at_24%_48%,rgba(25,55,125,0.22),transparent_44%),linear-gradient(180deg,rgba(3,6,18,0.12),rgba(3,5,14,0.68))]" />
      </motion.div>

      {!reducedMotion && transitionStarted && (
        <motion.div
          data-terminal-background
          aria-hidden="true"
          style={{ opacity: backdropOpacity }}
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden bg-[#010204]"
        >
          <motion.div className="absolute inset-0" style={{ y: backdropY }}>
            <VoidSpaceBackground />
          </motion.div>
        </motion.div>
      )}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={heroTextVisible && !transitionMoving ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.94, y: 24 }}
        transition={{ duration: 1.05, delay: heroTextVisible ? 0.12 : 0, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-0 z-[5] hidden overflow-hidden lg:block"
        style={{ maskImage: "linear-gradient(90deg, transparent 0%, rgba(0,0,0,.18) 23%, #000 48%, #000 94%, transparent 100%)", WebkitMaskImage: "linear-gradient(90deg, transparent 0%, rgba(0,0,0,.18) 23%, #000 48%, #000 94%, transparent 100%)" }}
      >
        <EdgerunnersMoon />
      </motion.div>
      {!reducedMotion && terminalMounted && (
        <motion.div
          data-terminal-parallax
          style={{ y: terminalY, rotateX: terminalTilt, opacity: terminalOpacity, transformPerspective: 1200 }}
          className="absolute inset-0 z-20 flex items-center justify-center"
        >
        <motion.div
          data-terminal-opening
          initial={{ opacity: 0, y: 24, scale: 0.985, filter: "blur(8px)" }}
          animate={terminalOpened && exitComplete
            ? { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
            : { opacity: 0, y: 12, scale: 0.99, filter: "blur(4px)" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          inert={!terminalOpened || !exitComplete || terminalLeaving}
          aria-hidden={!terminalOpened || !exitComplete || terminalLeaving}
          className="absolute inset-0 flex items-center justify-center"
        >
          <AboutSection anchor={false} showBackdrop={false} />
        </motion.div>
        </motion.div>
      )}
      <div className="relative mx-auto w-full max-w-6xl lg:ml-[5vw] lg:mr-0">
        <motion.div
          className="relative z-20 min-w-0 max-w-3xl text-left lg:max-w-[72rem]"
          inert={transitionMoving}
          style={{
            y: reducedMotion ? 0 : heroTextY,
            x: reducedMotion ? 0 : heroTextX,
            rotate: reducedMotion ? 0 : heroTextRotation,
            opacity: reducedMotion ? 1 : heroTextOpacity,
            pointerEvents: heroTextVisible && !transitionMoving ? "auto" : "none",
            willChange: "transform, opacity",
          }}
        >
          <motion.div
            initial={false}
            animate={heroTextVisible ? visibleTextState : reducedMotion ? { opacity: stageRevealed ? 1 : 0, x: 0, y: 0, filter: "blur(0px)" } : hiddenTextState}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.07] px-4 py-2 font-mono text-[clamp(9.5px,0.72vw,12px)] uppercase tracking-[0.16em] text-white/75 backdrop-blur-md">01 <span className="text-cyan-100/60">/</span> Developer <span className="text-cyan-100/60">/</span> Creative engineer</span>
          </motion.div>
          <motion.h1
            initial={false}
            animate={heroTextVisible ? visibleTextState : reducedMotion ? { opacity: stageRevealed ? 1 : 0, x: 0, y: 0, filter: "blur(0px)" } : hiddenTextState}
            transition={{ duration: 0.7, delay: heroTextVisible && !reducedMotion ? 0.1 : 0, ease: [0.22, 1, 0.36, 1] }}
            className="mt-[clamp(1.25rem,3svh,2.25rem)] max-w-none overflow-visible text-[clamp(2.2rem,min(4.65vw,9.0svh),6.5rem)] font-extrabold leading-[0.94] tracking-[-0.035em]"
          >
            <span className="block font-display text-[1.14em] font-normal uppercase leading-[0.86] tracking-[0.015em] text-white/90 lg:whitespace-nowrap">Hi! I&apos;m Harshal.</span>
            <span className="mt-[clamp(0.5rem,1.2svh,1rem)] block max-w-full overflow-visible pb-2 font-serif text-[1.05em] font-normal italic leading-[1.08] tracking-[-0.035em] text-cyan-50 lg:whitespace-nowrap lg:text-[0.84em]">
              <span className="hero-keyword inline-block cursor-pointer px-1 focus-visible:outline-2 focus-visible:outline-cyan-200" {...keywordProps("MaTriX")}>MaTriX</span>{" "}
              <span className="hero-keyword inline-block cursor-pointer px-1 focus-visible:outline-2 focus-visible:outline-cyan-200" {...keywordProps("programmer")}>programmer</span>
            </span>
          </motion.h1>
          <motion.div
            initial={false}
            animate={heroTextVisible ? visibleTextState : reducedMotion ? { opacity: stageRevealed ? 1 : 0, x: 0, y: 0, filter: "blur(0px)" } : hiddenTextState}
            transition={{ duration: 0.65, delay: heroTextVisible && !reducedMotion ? 0.2 : 0, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="mt-[clamp(1.1rem,2.6svh,2rem)] max-w-xl text-[clamp(0.95rem,min(1.15vw,2.1svh),1.15rem)] leading-[1.6] text-white/75">I build expressive software with clear interfaces and curious details.</p>
            <div className="mt-[clamp(1.25rem,3svh,2.25rem)] flex flex-wrap items-center gap-3">
              <a href="#services" className="rounded-full border border-white/25 bg-white/[0.07] px-[clamp(1.1rem,1.4vw,1.35rem)] py-[clamp(0.7rem,1.1svh,0.9rem)] text-[clamp(0.82rem,0.92vw,0.92rem)] font-semibold text-white/90 backdrop-blur-md transition hover:-translate-y-0.5 hover:border-cyan-200/60 hover:bg-white/[0.13] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200">Explore Services <span aria-hidden="true" className="ml-1 text-cyan-200">↗</span></a>
              <a href="#selected-works" className="rounded-full border border-white/15 bg-black/20 px-[clamp(1.1rem,1.4vw,1.35rem)] py-[clamp(0.7rem,1.1svh,0.9rem)] text-[clamp(0.82rem,0.92vw,0.92rem)] font-semibold text-white/75 backdrop-blur-md transition hover:-translate-y-0.5 hover:border-cyan-200/60 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200">View Projects <span aria-hidden="true" className="ml-1 text-cyan-200">↗</span></a>
            </div>
          </motion.div>
        </motion.div>
i
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-32 bg-linear-to-t from-black/75 to-transparent" />
      {preview && <HeroKeywordPreview {...preview} />}\
      {!reducedMotion && (
        <motion.div
          data-about-blackout
          aria-hidden="true"
          style={{ opacity: terminalBlackoutOpacity }}
          className="pointer-events-none absolute inset-0 z-[40] bg-black"
        />
      )}
    </section>
    {reducedMotion && <AboutSection />}
    </div>
  );
}
