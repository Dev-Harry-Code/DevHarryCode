"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { X } from "lucide-react";
import { SCROLL_SPRING } from "@/lib/scroll-spring";
import { localImageFor } from "@/lib/local-images";
import { GlassSurface } from "@/components/LiquidGlass/LiquidGlass";
import AboutSection, { TerminalBackdrop } from "@/components/AboutSection";
import DotMeshBackground from "@/components/DotMeshBackground";
import HeroKeywordPreview, { type HeroKeyword } from "@/components/HeroKeywordPreview";
import { useIntroSequence } from "@/components/IntroSequenceProvider";
import { globePalettes, type SelectedGlobeCard } from "@/components/ProjectSphereCanvas";
import type { FocusEvent, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";

const ProjectSphereCanvas = dynamic(() => import("@/components/ProjectSphereCanvas"), { ssr: false });

interface PreviewState { keyword: HeroKeyword; x: number; y: number; }
interface CenterOffset { x: number; y: number; }
const EMAIL = "dev.harshalsharma@gmail.com";

function clampPreview(value: number, max: number, size: number) {
  return Math.max(16, Math.min(value, Math.max(16, max - size - 16)));
}

// Piecewise cubic Hermite interpolation keeps velocity continuous at each
// waypoint, rather than stopping and accelerating on every scroll segment.
function smoothPath(progress: number, stops: number[], values: number[]) {
  const p = Math.max(stops[0], Math.min(stops[stops.length - 1], progress));
  let i = 0;
  while (i < stops.length - 2 && p > stops[i + 1]) i++;
  const slope = (a: number, b: number) => (values[b] - values[a]) / (stops[b] - stops[a]);
  const tangent = (n: number) => {
    if (n === 0 || n === stops.length - 1) return 0;
    const before = slope(n - 1, n), after = slope(n, n + 1);
    return before * after <= 0 ? 0 : (before + after) / 2;
  };
  const span = stops[i + 1] - stops[i];
  const t = (p - stops[i]) / span;
  return (2 * t ** 3 - 3 * t ** 2 + 1) * values[i]
    + (t ** 3 - 2 * t ** 2 + t) * span * tangent(i)
    + (-2 * t ** 3 + 3 * t ** 2) * values[i + 1]
    + (t ** 3 - t ** 2) * span * tangent(i + 1);
}

function GlobeCardOverlay({
  card,
  reducedMotion,
  onClose,
}: {
  card: SelectedGlobeCard;
  reducedMotion: boolean;
  onClose: () => void;
}) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const colors = globePalettes[card.project.theme] ?? globePalettes.type;
  /* same local file the globe used for this card, at full size */
  const highResUrl = localImageFor(card.photoId);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-8">
      {/* Full-screen frosted blur over the hero background and centered 200% zoomed globe */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reducedMotion ? 0.15 : 0.35, ease: [0.22, 1, 0.36, 1] }}
        onClick={onClose}
        className="absolute inset-0 bg-black/45 backdrop-blur-2xl"
        aria-hidden="true"
      />

      {/* Sharp opened card flipping forward from the globe center */}
      <div className="relative z-10 w-full max-w-[min(42rem,90vw,108svh)]" style={{ perspective: 1200 }}>
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={card.project.title}
          initial={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.44, rotateX: -72, y: 12 }
          }
          animate={
            reducedMotion
              ? { opacity: 1 }
              : { opacity: 1, scale: 1, rotateX: 0, y: 0 }
          }
          exit={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.58, rotateX: -48, y: 8 }
          }
          transition={{ duration: reducedMotion ? 0.15 : 0.48, ease: [0.16, 1, 0.3, 1] }}
          className="w-full overflow-hidden rounded-3xl border border-white/20 bg-zinc-950/90 shadow-[0_32px_100px_rgba(0,0,0,0.85)]"
        >
          <div
            className="relative aspect-[640/420] w-full overflow-hidden"
            style={{
              background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={highResUrl}
              alt={card.project.title}
              loading="lazy"
              decoding="async"
              sizes="(max-width: 640px) 90vw, 640px"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageLoaded(true)}
              className={`h-full w-full object-cover transition-opacity duration-500 ${
                imageLoaded ? "opacity-100" : "opacity-0"
              }`}
            />

            <div className="absolute inset-0 pointer-events-none"><GlassSurface radius={24} imageUrl={highResUrl} /></div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close card preview"
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white/85 backdrop-blur-md transition hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-zinc-950/90 px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] text-cyan-200/80">
                {String(card.photoIndex + 1).padStart(2, "0")}
              </span>
              <h2 className="text-base font-semibold tracking-tight text-white sm:text-lg">
                {card.project.title}
              </h2>
            </div>
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-white/45 sm:inline">
              Click outside or Esc to return
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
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
  const heroRef = useRef<HTMLElement>(null);
  const globeExitRef = useRef<HTMLDivElement>(null);
  const selectionFrozenRef = useRef(false);
  const scrollProgress = useMotionValue(0);
  const easedProgress = useSpring(scrollProgress, SCROLL_SPRING);
  const terminalScroll = useMotionValue(0);
  const easedTerminalScroll = useSpring(terminalScroll, SCROLL_SPRING);
  const [viewportWidth, setViewportWidth] = useState(1440);
  const [viewportHeight, setViewportHeight] = useState(900);
  const [globeMetrics, setGlobeMetrics] = useState({ x: 1100, y: 450, radius: 250 });
  const exitCompleteRef = useRef(false);
  const [exitComplete, setExitComplete] = useState(false);
  const [terminalMounted, setTerminalMounted] = useState(false);
  const [terminalOpened, setTerminalOpened] = useState(false);
  const [transitionStarted, setTransitionStarted] = useState(false);
  const [transitionMoving, setTransitionMoving] = useState(false);
  const [terminalLeaving, setTerminalLeaving] = useState(false);
  const [selectionOuterScale, setSelectionOuterScale] = useState(1);

  useEffect(() => {
    let first = true;
    /* Scroll fires far faster than React can reconcile this subtree. Only push a
       state change when a value actually flips; the continuous motion lives in
       the motion values below, which update outside React's render loop. */
    const last = { w: -1, h: -1, started: false, moving: false, leaving: false };
    const sync = () => {
      const section = transitionRef.current;
      if (!section) return;
      if (selectionFrozenRef.current) return;
      const terminalDistance = window.innerHeight * 1.8;
      const distance = Math.max(1, section.offsetHeight - window.innerHeight - terminalDistance);
      const offset = window.scrollY - section.offsetTop;
      const progress = reducedMotion ? 0 : Math.max(0, Math.min(1, offset / distance));
      const terminalExit = reducedMotion ? 0 : Math.max(0, Math.min(1, (offset - distance) / Math.max(1, terminalDistance)));
      const started = progress > 0.015;
      const leaving = terminalExit > 0.02;
      if (window.innerWidth !== last.w) { last.w = window.innerWidth; setViewportWidth(last.w); }
      if (window.innerHeight !== last.h) { last.h = window.innerHeight; setViewportHeight(last.h); }
      if (started !== last.started) { last.started = started; if (started) setTransitionStarted(true); }
      if (started !== last.moving) { last.moving = started; setTransitionMoving(started); }
      if (leaving !== last.leaving) { last.leaving = leaving; setTerminalLeaving(leaving); }
      scrollProgress.set(progress);
      terminalScroll.set(terminalExit);
      if (first) { easedProgress.jump(progress); easedTerminalScroll.jump(terminalExit); first = false; }
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync, { passive: true });
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [scrollProgress, easedProgress, terminalScroll, easedTerminalScroll, reducedMotion]);
  const globeSlotRef = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const [centerOffset, setCenterOffset] = useState<CenterOffset | null>(null);
  const [selectedCard, setSelectedCard] = useState<SelectedGlobeCard | null>(null);
  const [cardOverlayVisible, setCardOverlayVisible] = useState(false);
  const [focusOffset, setFocusOffset] = useState<CenterOffset | null>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const slot = globeSlotRef.current;
    if (!hero || !slot) return;

    const measure = () => {
      const heroRect = hero.getBoundingClientRect();
      const slotRect = slot.getBoundingClientRect();
      if (!heroRect.width || !heroRect.height || !slotRect.width || !slotRect.height) return;
      // Match the responsive canvas CSS, rather than its transient default
      // 300px size before the WebGL canvas has completed its first resize.
      const canvasSize = Math.max(380, Math.min(window.innerWidth * 0.56, window.innerHeight * 0.95, 1104));
      setGlobeMetrics({ x: slotRect.left + slotRect.width / 2, y: slotRect.top + slotRect.height / 2, radius: canvasSize * 0.32 });
      const slotCenterInHeroX = slotRect.left - heroRect.left + slotRect.width / 2;
      const slotCenterInHeroY = slotRect.top - heroRect.top + slotRect.height / 2;
      const entryCenterInHeroX = window.innerWidth / 2 - heroRect.left;
      const entryCenterInHeroY = Math.min(heroRect.height / 2, window.innerHeight / 2);
      setCenterOffset({
        x: entryCenterInHeroX - slotCenterInHeroX,
        y: entryCenterInHeroY - slotCenterInHeroY,
      });
    };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(hero);
    resizeObserver.observe(slot);
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    if (!selectedCard) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Wait for the globe to center the clicked card at 200% zoom, then flip the card forward
    const timer = window.setTimeout(
      () => setCardOverlayVisible(true),
      reducedMotion ? 0 : 460,
    );

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCardOverlayVisible(false);
        setSelectedCard(null);
        selectionFrozenRef.current = false;
        easedProgress.set(scrollProgress.get());
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedCard, reducedMotion, easedProgress, scrollProgress]);

  const handleSelectCard = (card: SelectedGlobeCard) => {
    // Freeze the scroll-driven transform before measuring the moving globe.
    selectionFrozenRef.current = true;
    easedProgress.stop();
    const globe = globeExitRef.current;
    if (globe) {
      const rect = globe.getBoundingClientRect();
      const outerScale = globe.offsetWidth ? rect.width / globe.offsetWidth : 1;
      setSelectionOuterScale(outerScale);
      setFocusOffset({
        x: (window.innerWidth / 2 - (rect.left + rect.width / 2)) / outerScale,
        y: (window.innerHeight / 2 - (rect.top + rect.height / 2)) / outerScale,
      });
    }
    setPreview(null);
    setCardOverlayVisible(false);
    setSelectedCard(card);
  };

  const handleCloseCard = () => {
    setCardOverlayVisible(false);
    setSelectedCard(null);
    selectionFrozenRef.current = false;
    easedProgress.set(scrollProgress.get());
  };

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
  const isCardOpen = selectedCard !== null;

  const hiddenTextState = { opacity: 0, x: -16, y: 10, filter: "blur(14px)" };
  const visibleTextState = { opacity: 1, x: 0, y: 0, filter: "blur(0px)" };

  const activeFocusOffset = focusOffset ?? centerOffset ?? { x: 0, y: 0 };

  const globeAnimate = (() => {
    if (reducedMotion) {
      return {
        opacity: stageRevealed ? 1 : 0,
        x: isCardOpen ? activeFocusOffset.x : 0,
        y: isCardOpen ? activeFocusOffset.y : 0,
        scale: isCardOpen ? 2 / selectionOuterScale : 1,
      };
    }
    if (phase === "waiting-consent" || !centerOffset) {
      return { opacity: 0, x: centerOffset?.x ?? 0, y: centerOffset?.y ?? 0, scale: 1 };
    }
    if (isCardOpen) {
      // Shift back to viewport center at 200% zoom (motionGroup 2.0/1.66 * CSS 1.66 = 2.0x)
      return { opacity: 1, x: activeFocusOffset.x, y: activeFocusOffset.y, scale: 1.66 / selectionOuterScale };
    }
    if (phase === "globe-assembling") {
      return { opacity: 1, x: centerOffset.x, y: centerOffset.y, scale: 1 };
    }
    return { opacity: 1, x: 0, y: 0, scale: 1 };
  })();

  // The motion is driven by the same smoothed scroll value in both directions.
  const pathStops = [0, 0.22, 0.4, 0.58, 0.74, 0.9, 1];
  // Keep the rightward anticipation inside the viewport at each display scale.
  const firstNudge = Math.min(viewportWidth * 0.075, Math.max(0, viewportWidth - globeMetrics.x - globeMetrics.radius * 0.93 - 12));
  const secondNudge = Math.min(viewportWidth * 0.12, Math.max(firstNudge, viewportWidth - globeMetrics.x - globeMetrics.radius * 0.86 - 12));
  const xStops = [0, firstNudge, secondNudge, -viewportWidth * 0.64, -viewportWidth * 1.38, -viewportWidth * 2.3, -viewportWidth * 2.3];
  const exitX = useTransform(easedProgress, p => smoothPath(p, pathStops, xStops));
  const exitY = useTransform(easedProgress, p => smoothPath(p, pathStops,
    [0, viewportHeight * 0.025, viewportHeight * 0.12, viewportHeight * 0.12, -viewportHeight * 0.34, -viewportHeight * 1.5, -viewportHeight * 1.5]));
  const exitScale = useTransform(easedProgress, p => smoothPath(p, pathStops, [1, 0.93, 0.86, 1.35, 2.15, 2.8, 2.8]));
  useMotionValueEvent(easedProgress, "change", (progress) => {
    const x = smoothPath(progress, pathStops, xStops);
    const y = smoothPath(progress, pathStops,
      [0, viewportHeight * 0.025, viewportHeight * 0.12, viewportHeight * 0.12, -viewportHeight * 0.34, -viewportHeight * 1.5, -viewportHeight * 1.5]);
    const scale = smoothPath(progress, pathStops, [1, 0.93, 0.86, 1.35, 2.15, 2.8, 2.8]);
    // Trigger as soon as the entire spherical silhouette has left either edge.
    // A small safety margin prevents the terminal opening over the last card.
    const radius = globeMetrics.radius * scale * 1.08;
    const offscreen = progress > 0.5 && (globeMetrics.x + x + radius < -8 || globeMetrics.y + y + radius < -8);
    if (offscreen !== exitCompleteRef.current) {
      exitCompleteRef.current = offscreen;
      setExitComplete(offscreen);
      if (offscreen) {
        setTerminalMounted(true);
        setTerminalOpened(true);
      } else {
        setTerminalOpened(false);
      }
    }
  });

  const terminalY = useTransform(easedTerminalScroll, [0, 1], [0, -viewportHeight * 0.3]);
  const terminalTilt = useTransform(easedTerminalScroll, [0, 0.9], [0, 65]);
  const terminalOpacity = useTransform(easedTerminalScroll, [0.08, 0.9], [1, 0]);
  const backdropY = useTransform(easedTerminalScroll, [0, 1], [0, -viewportHeight * 0.08]);
  const heroFade = useTransform(easedProgress, [0.12, 0.45], [1, 0]);
  const backdropOpacity = useTransform(easedProgress, [0.43, 0.56], [0, 1]);
  const backdropMask = useTransform([exitX, exitY, exitScale], values => {
    const [x, y, scale] = values as number[];
    const cx = globeMetrics.x + x;
    const cy = globeMetrics.y + y;
    const radius = globeMetrics.radius * scale;
    // Reveal only behind the globe: a soft circular edge intersects a soft
    // left-to-right boundary, following the ball's actual animated position.
    return `radial-gradient(circle ${radius}px at ${cx}px ${cy}px, transparent 68%, black 120%), linear-gradient(to right, transparent ${cx}px, black ${cx + radius * 0.8}px)`;
  });

  const globeTransition = reducedMotion
    ? { duration: 0.25 }
    : phase === "waiting-consent"
      ? { duration: 0 }
      : isCardOpen
        ? { duration: 0.52, ease: [0.65, 0, 0.35, 1] as const }
        : phase === "globe-assembling"
          ? { opacity: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const }, x: { duration: 0 }, y: { duration: 0 }, scale: { duration: 0 } }
          : { duration: 0.95, ease: [0.65, 0, 0.35, 1] as const };

  return (
    <div ref={transitionRef} className={reducedMotion ? "relative" : "relative h-[1250svh]"}>
    {!reducedMotion && <div id="about" className="pointer-events-none absolute top-[calc(100%-280svh)] h-px w-px" aria-hidden="true" />}
    <section ref={heroRef} className={`${reducedMotion ? "relative min-h-svh" : "sticky top-0 h-svh"} isolate z-10 flex items-center overflow-hidden px-[clamp(1.25rem,4vw,5rem)] py-[clamp(4.5rem,7svh,6.5rem)] lg:py-[clamp(2.25rem,4.5svh,4.5rem)]`}>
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
          interactive={stageRevealed && !isCardOpen && !transitionMoving}
        />
        <div className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(circle_at_24%_48%,rgba(25,55,125,0.22),transparent_44%),linear-gradient(180deg,rgba(3,6,18,0.12),rgba(3,5,14,0.68))]" />
      </motion.div>

      {!reducedMotion && transitionStarted && (
        <motion.div
          data-terminal-background
          aria-hidden="true"
          style={{ opacity: backdropOpacity, maskImage: backdropMask, WebkitMaskImage: backdropMask, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden bg-[linear-gradient(to_bottom,transparent_0%,#03040a_22%,#03040a_78%,transparent_100%)]"
        >
          <motion.div className="absolute inset-[-12%]" style={{ y: backdropY }}>
            <TerminalBackdrop />
          </motion.div>
        </motion.div>
      )}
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
      <div className="relative mx-auto grid w-full max-w-[1760px] items-center gap-[clamp(1.5rem,4svh,3rem)] lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-6 xl:gap-4">
        <motion.div
          className="relative z-20 min-w-0 max-w-3xl text-left lg:max-w-[72rem]"
          inert={transitionMoving}
          style={{ opacity: reducedMotion ? 1 : heroFade, pointerEvents: heroTextVisible && !isCardOpen && !transitionMoving ? "auto" : "none" }}
        >
          <motion.div
            initial={false}
            animate={heroTextVisible ? visibleTextState : reducedMotion ? { opacity: stageRevealed ? 1 : 0, x: 0, y: 0, filter: "blur(0px)" } : hiddenTextState}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="inline-flex rounded-full border border-white/20 bg-white/[0.08] px-[clamp(0.75rem,1.1vw,1.25rem)] py-[clamp(0.35rem,0.55vw,0.5rem)] font-mono text-[clamp(9.5px,0.72vw,12px)] uppercase tracking-[0.16em] text-white/70 backdrop-blur-md">Polyglot Programmer <span className="mx-2 text-cyan-200/60">•</span> Full Stack <span className="mx-2 text-violet-200/60">•</span> Creative Engineering</span>
          </motion.div>
          <motion.h1
            initial={false}
            animate={heroTextVisible ? visibleTextState : reducedMotion ? { opacity: stageRevealed ? 1 : 0, x: 0, y: 0, filter: "blur(0px)" } : hiddenTextState}
            transition={{ duration: 0.7, delay: heroTextVisible && !reducedMotion ? 0.1 : 0, ease: [0.22, 1, 0.36, 1] }}
            className="mt-[clamp(1.25rem,3svh,2.25rem)] max-w-none overflow-visible text-[clamp(2.2rem,min(4.65vw,9.0svh),6.5rem)] font-extrabold leading-[0.94] tracking-[-0.055em]"
          >
            <span className="block font-sans font-semibold tracking-[-0.07em] text-white/90 lg:whitespace-nowrap">Hi! I&apos;m Harshal.</span>
            <span className="mt-[clamp(0.5rem,1.2svh,1rem)] block max-w-full overflow-visible bg-linear-to-r from-cyan-100 via-white/90 to-violet-200 bg-clip-text pb-2 font-serif text-[1.05em] font-normal italic leading-[1.08] tracking-[-0.055em] text-transparent [filter:drop-shadow(0_4px_16px_rgba(255,255,255,0.12))] lg:whitespace-nowrap lg:text-[0.84em]">
              <span className="hero-keyword inline-block cursor-pointer px-1 focus-visible:outline-2 focus-visible:outline-cyan-200" {...keywordProps("MaTriX")}>MaTriX</span>{" "}
              <span className="hero-keyword inline-block cursor-pointer px-1 focus-visible:outline-2 focus-visible:outline-cyan-200" {...keywordProps("programmer")}>programmer</span>
            </span>
          </motion.h1>
          <motion.div
            initial={false}
            animate={heroTextVisible ? visibleTextState : reducedMotion ? { opacity: stageRevealed ? 1 : 0, x: 0, y: 0, filter: "blur(0px)" } : hiddenTextState}
            transition={{ duration: 0.65, delay: heroTextVisible && !reducedMotion ? 0.2 : 0, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="mt-[clamp(1.1rem,2.6svh,2rem)] max-w-xl text-[clamp(0.95rem,min(1.15vw,2.1svh),1.15rem)] leading-[1.6] text-white/65">Modern interfaces powered by code, immersive visuals and elegant engineering.</p>
            <div className="mt-[clamp(1.25rem,3svh,2.25rem)] flex flex-wrap items-center gap-3">
              <a href="#projects" className="rounded-full bg-white px-[clamp(1.1rem,1.4vw,1.35rem)] py-[clamp(0.6rem,1.1svh,0.8rem)] text-[clamp(0.82rem,0.92vw,0.92rem)] font-semibold text-slate-950 shadow-[0_12px_40px_rgba(100,180,255,0.22)] transition hover:-translate-y-0.5 hover:bg-cyan-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200">View Projects</a>
              <a href={`mailto:${EMAIL}`} className="rounded-full border border-white/25 bg-white/[0.07] px-[clamp(1.1rem,1.4vw,1.35rem)] py-[clamp(0.6rem,1.1svh,0.8rem)] text-[clamp(0.82rem,0.92vw,0.92rem)] font-semibold text-white/90 backdrop-blur-md transition hover:-translate-y-0.5 hover:border-cyan-200/60 hover:bg-white/[0.13] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200">Let&apos;s Talk <span aria-hidden="true" className="ml-1 text-cyan-200">↗</span></a>
            </div>
          </motion.div>
        </motion.div>

        {/* Un-transformed slot for measuring resting position; inner canvas translates smoothly via translate3d */}
        <div
          ref={globeSlotRef}
          className="relative z-30 flex min-w-0 w-full items-center justify-center"
        >
          <motion.div ref={globeExitRef} data-globe-exit style={reducedMotion ? undefined : { x: exitX, y: exitY, scale: exitScale, willChange: "transform" }}>
          <motion.div
            initial={false}
            animate={globeAnimate}
            transition={globeTransition}
            style={{ willChange: "transform, opacity" }}
          >
            <ProjectSphereCanvas
              selectedCard={selectedCard}
              exitProgress={easedProgress}
              onSelectCard={handleSelectCard}
            />
          </motion.div>
          </motion.div>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-32 bg-linear-to-t from-black/75 to-transparent" />
      {preview && !isCardOpen && <HeroKeywordPreview {...preview} />}
      <AnimatePresence>
        {selectedCard && cardOverlayVisible && (
          <GlobeCardOverlay
            key={selectedCard.photoIndex}
            card={selectedCard}
            reducedMotion={reducedMotion}
            onClose={handleCloseCard}
          />
        )}
      </AnimatePresence>
    </section>
    {reducedMotion && <AboutSection />}
    </div>
  );
}
