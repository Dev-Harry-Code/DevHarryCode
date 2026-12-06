"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { X } from "lucide-react";
import { GlassSurface } from "@/components/LiquidGlass/LiquidGlass";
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
  const highResUrl = `https://images.pexels.com/photos/${card.photoId}/pexels-photo-${card.photoId}.jpeg?auto=compress&cs=tinysrgb&w=1400`;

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
              onLoad={() => setImageLoaded(true)}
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
  const reducedMotion = Boolean(framerReducedMotion || contextReducedMotion);

  const scrollSectionRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const scrollYProgress = useMotionValue(0);
  useEffect(() => {
    const updateProgress = () => {
      const section = scrollSectionRef.current;
      if (!section) return;
      const distance = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, (window.scrollY - section.offsetTop) / distance));
      scrollProgressRef.current = progress;
      scrollYProgress.set(progress);
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [scrollYProgress]);
  const [openingScale, setOpeningScale] = useState(1);
  const [harShift, setHarShift] = useState({ x: 0, y: 0 });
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
      const slotCenterInHeroX = slotRect.left - heroRect.left + slotRect.width / 2;
      const slotCenterInHeroY = slotRect.top - heroRect.top + slotRect.height / 2;
      const entryCenterInHeroX = window.innerWidth / 2 - heroRect.left;
      const entryCenterInHeroY = Math.min(heroRect.height / 2, window.innerHeight / 2);
      const canvasWidth = slot.firstElementChild?.getBoundingClientRect().width ?? slotRect.width;
      setHarShift({ x: -Math.min(window.innerWidth * 0.16, 220), y: Math.min(window.innerHeight * 0.2, 180) });
      setOpeningScale(Math.max(1, Math.min(2, Math.min(window.innerWidth * 0.86, window.innerHeight * 0.86) / Math.max(1, canvasWidth))));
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
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedCard, reducedMotion]);

  const handleSelectCard = (card: SelectedGlobeCard) => {
    const slot = globeSlotRef.current;
    if (slot) {
      const slotRect = slot.getBoundingClientRect();
      setFocusOffset({
        x: window.innerWidth / 2 - (slotRect.left + slotRect.width / 2),
        y: window.innerHeight / 2 - (slotRect.top + slotRect.height / 2),
      });
    }
    setPreview(null);
    setCardOverlayVisible(false);
    setSelectedCard(card);
  };

  const handleCloseCard = () => {
    setCardOverlayVisible(false);
    setSelectedCard(null);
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

  // The scroll distance is reversible: moving back up restores the opening globe.
  const globeX = useTransform(scrollYProgress, [0, 0.7, 1], [centerOffset?.x ?? 0, 0, 0]);
  const globeY = useTransform(scrollYProgress, [0, 0.7, 1], [centerOffset?.y ?? 0, 0, 0]);
  const globeScale = useTransform(scrollYProgress, [0, 0.7, 1], [openingScale, 1, 1]);
  const wordmarkOpacity = useTransform(scrollYProgress, [0.04, 0.16, 0.43, 0.62], [0, 1, 1, 0]);
  const wordmarkSidesOpacity = useTransform(scrollYProgress, [0.28, 0.52], [1, 0]);
  const harY = useTransform(scrollYProgress, [0.3, 0.58], [0, harShift.y]);
  const harX = useTransform(scrollYProgress, [0.3, 0.58], [0, harShift.x]);
  const harScale = useTransform(scrollYProgress, [0.3, 0.58], [1, 0.72]);
  const scrollHintOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0]);
  const globeAnimate = isCardOpen
    ? { opacity: 1, x: activeFocusOffset.x, y: activeFocusOffset.y, scale: reducedMotion ? 2 : 1.66 }
    : { opacity: stageRevealed ? 1 : 0, x: 0, y: 0, scale: 1 };
  const globeTransition = { duration: reducedMotion ? 0.2 : 0.52, ease: [0.65, 0, 0.35, 1] as const };

  return (
    <section id="intro" ref={scrollSectionRef} className={reducedMotion ? "relative z-10" : "relative z-10 h-[230svh]"}>
      <div ref={heroRef} className={reducedMotion
        ? "relative isolate flex min-h-svh items-center overflow-hidden px-[clamp(1.25rem,4vw,5rem)] py-[clamp(4.5rem,7svh,6.5rem)]"
        : "sticky top-0 isolate flex h-svh items-center overflow-hidden px-[clamp(1.25rem,4vw,5rem)] py-[clamp(4.5rem,7svh,6.5rem)] lg:py-[clamp(2.25rem,4.5svh,4.5rem)]"}>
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
          interactive={stageRevealed && !isCardOpen}
        />
        <div className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(circle_at_24%_48%,rgba(25,55,125,0.22),transparent_44%),linear-gradient(180deg,rgba(3,6,18,0.12),rgba(3,5,14,0.68))]" />
      </motion.div>

      {!reducedMotion && stageRevealed && (
        <>
          <motion.div aria-hidden="true" style={{ opacity: wordmarkOpacity }} className="pointer-events-none absolute inset-x-0 top-[12%] z-30 flex justify-center whitespace-nowrap text-[clamp(2rem,9vw,9rem)] font-black leading-none tracking-[-0.075em] text-white">
            <motion.span style={{ opacity: wordmarkSidesOpacity }}>Dev</motion.span>
            <motion.span style={{ x: harX, y: harY, scale: harScale }} className="origin-center text-cyan-200">Har</motion.span>
            <motion.span style={{ opacity: wordmarkSidesOpacity }}>ryCode</motion.span>
          </motion.div>
          <motion.div aria-hidden="true" style={{ opacity: scrollHintOpacity }} className="pointer-events-none absolute inset-x-0 bottom-8 z-30 text-center font-mono text-[10px] uppercase tracking-[0.25em] text-white/65">Scroll to explore ↓</motion.div>
        </>
      )}
      <div className="relative z-10 mx-auto grid w-full max-w-[1760px] items-center gap-[clamp(1.5rem,4svh,3rem)] lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-6 xl:gap-4">
        <div
          className="relative z-20 min-w-0 max-w-3xl text-left lg:max-w-[72rem]"
          style={{ pointerEvents: heroTextVisible && !isCardOpen ? "auto" : "none" }}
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
        </div>

        {/* Un-transformed slot for measuring resting position; inner canvas translates smoothly via translate3d */}
        <div
          ref={globeSlotRef}
          className="relative z-10 flex min-w-0 w-full items-center justify-center"
        >
          <motion.div style={reducedMotion ? undefined : { x: globeX, y: globeY, scale: globeScale }}>
          <motion.div
            initial={false}
            animate={globeAnimate}
            transition={globeTransition}
            style={{ willChange: "transform, opacity" }}
          >
            <ProjectSphereCanvas
              selectedCard={selectedCard}
              scrollProgressRef={scrollProgressRef}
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
      </div>
    </section>
  );
}
