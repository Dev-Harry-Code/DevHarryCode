"use client";

import { useRef, useState, useEffect } from "react";
import { Play, Pause } from "lucide-react";

const videos = [
  "/media/hero-programming.mp4",
  "/media/hero-code.mp4",
];

export default function VideoBackground() {
  const videoRef0 = useRef<HTMLVideoElement>(null);
  const videoRef1 = useRef<HTMLVideoElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);
  const isPausedByScrollRef = useRef(false);

  const [activeIdx, setActiveIdx] = useState<0 | 1>(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [mediaUnlocked, setMediaUnlocked] = useState(false);

  const stateRef = useRef({ activeIdx, isPlaying, mediaUnlocked });
  useEffect(() => {
    stateRef.current = { activeIdx, isPlaying, mediaUnlocked };
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const unlockMedia = () => {
      setMediaUnlocked(true);
      setIsPlaying(!mediaQuery.matches);
    };

    if (window.scrollY > 300) {
      unlockMedia();
    }

    const handleVisibility = () => {
      const { activeIdx: currIdx, isPlaying: currPlaying, mediaUnlocked: currUnlocked } = stateRef.current;
      const currentRef = currIdx === 0 ? videoRef0.current : videoRef1.current;
      if (!currentRef) return;
      if (document.visibilityState === "hidden") {
        if (!currentRef.paused) currentRef.pause();
      } else if (currUnlocked && currPlaying && window.scrollY <= 550) {
        currentRef.play().catch(() => {});
      }
    };

    window.addEventListener("portfolio:media-consent", unlockMedia);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.removeEventListener("portfolio:media-consent", unlockMedia);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  // Fade the fixed video background out on scroll without re-rendering on every frame
  useEffect(() => {
    let rafId: number | null = null;

    const updateFade = () => {
      rafId = null;
      const el = fadeRef.current;
      const scrollY = window.scrollY;
      const opacity = Math.max(0, 1 - scrollY / 500);
      if (el) {
        el.style.opacity = String(opacity);
      }

      // When scrolled past hero, pause video decoding to eliminate GPU fill and video decode overhead
      const { activeIdx: currIdx, isPlaying: currPlaying, mediaUnlocked: currUnlocked } = stateRef.current;
      const currentRef = currIdx === 0 ? videoRef0.current : videoRef1.current;
      if (scrollY > 550) {
        if (currentRef && !currentRef.paused) currentRef.pause();
        isPausedByScrollRef.current = true;
      } else if (isPausedByScrollRef.current) {
        if (currUnlocked && currPlaying && currentRef && currentRef.paused) {
          currentRef.play().catch(() => {});
        }
        isPausedByScrollRef.current = false;
      }
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updateFade);
    };

    updateFade();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  // Begin loading the first muted clip under the loader, but only play after
  // the intro starts. Never restart a clip merely because play was toggled.
  useEffect(() => {
    const active = activeIdx === 0 ? videoRef0.current : videoRef1.current;
    const inactive = activeIdx === 0 ? videoRef1.current : videoRef0.current;
    let cancelled = false;
    inactive?.pause();
    if (!active) return;
    active.playbackRate = 0.8;
    if (active.ended) active.currentTime = 0;
    if (!mediaUnlocked || !isPlaying || window.scrollY > 550 || document.hidden) {
      active.pause();
    } else {
      active.play().catch((error: DOMException) => {
        // Interrupted play promises are expected when changing clips or tabs.
        if (!cancelled && error.name !== "AbortError") setIsPlaying(false);
      });
    }
    return () => { cancelled = true; };
  }, [activeIdx, isPlaying, mediaUnlocked]);

  const togglePlayback = () => {
    if (!mediaUnlocked) return;
    setIsPlaying((playing) => !playing);
  };

  const handleVideoEnded = () => {
    setActiveIdx((prev) => (prev === 0 ? 1 : 0));
  };

  return (
    <>
      <div
        ref={fadeRef}
        className="fixed inset-0 z-0 h-screen w-full overflow-hidden pointer-events-none opacity-55 md:blur-[5px]"
      >
        {/* Video 1 */}
        <video
          ref={videoRef0}
          src={videos[0]}
          muted
          playsInline
          preload="auto"
          poster="/media/hero-poster.jpg"
          onEnded={handleVideoEnded}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 saturate-[0.7] ${
            activeIdx === 0 ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Video 2 */}
        <video
          ref={videoRef1}
          src={videos[1]}
          muted
          playsInline
          preload={mediaUnlocked ? "auto" : "none"}
          onEnded={handleVideoEnded}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 saturate-[0.7] ${
            activeIdx === 1 ? "opacity-100" : "opacity-0"
          }`}
        />

        <div className="absolute inset-0 bg-linear-to-b from-black/80 via-black/70 to-black/95" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_12%,rgba(0,0,0,0.55)_78%,rgba(0,0,0,0.9))]" />
      </div>

      <button
        onClick={togglePlayback}
        aria-label={isPlaying ? "Pause video background" : "Play video background"}
        title="Toggle ambient video texture"
        className="fixed bottom-24 left-4 z-50 sm:bottom-6 sm:left-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/25 px-3 py-2 text-white/65 backdrop-blur-xl transition hover:border-cyan-200/40 hover:bg-black/40 hover:text-white sm:bottom-8 sm:left-8"
      >
        {isPlaying ? <Pause size={15} /> : <Play size={15} />}
        <span className="font-mono text-[9px] uppercase tracking-[0.16em]">Texture</span>
      </button>
    </>
  );
}
