"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type IntroPhase =
  | "waiting-consent"
  | "globe-assembling"
  | "globe-docking"
  | "hero-text"
  | "nav-open"
  | "complete";

interface IntroSequenceContextValue {
  phase: IntroPhase;
  consentGranted: boolean;
  globeReady: boolean;
  reducedMotion: boolean;
  markGlobeReady: () => void;
}

const DEFAULT_CONTEXT: IntroSequenceContextValue = {
  phase: "complete",
  consentGranted: true,
  globeReady: true,
  reducedMotion: false,
  markGlobeReady: () => {},
};

const IntroSequenceContext = createContext<IntroSequenceContextValue>(DEFAULT_CONTEXT);

export function useIntroSequence() {
  return useContext(IntroSequenceContext);
}

const ASSEMBLY_DURATION_MS = 2150;
const GLOBE_READY_FALLBACK_MS = 1500;

export function IntroSequenceProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<IntroPhase>("waiting-consent");
  const [consentGranted, setConsentGranted] = useState(false);
  const [globeReady, setGlobeReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [assemblyFinished, setAssemblyFinished] = useState(false);

  const markGlobeReady = useCallback(() => {
    setGlobeReady(true);
  }, []);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(motionQuery.matches);
    syncMotion();
    motionQuery.addEventListener("change", syncMotion);

    const grantConsent = () => {
      setConsentGranted(true);
      if (motionQuery.matches || window.scrollY > 300) {
        setPhase("complete");
        setGlobeReady(true);
        return;
      }
      setPhase((prev) => (prev === "waiting-consent" ? "globe-assembling" : prev));
    };

    if (window.scrollY > 300 || motionQuery.matches) {
      grantConsent();
    }

    window.addEventListener("portfolio:media-consent", grantConsent);
    return () => {
      window.removeEventListener("portfolio:media-consent", grantConsent);
      motionQuery.removeEventListener("change", syncMotion);
    };
  }, []);

  // Fallback so the page never stalls if the 3D canvas fails to initialize
  useEffect(() => {
    if (!consentGranted || globeReady || reducedMotion) return;
    const fallbackId = window.setTimeout(() => {
      setGlobeReady(true);
    }, GLOBE_READY_FALLBACK_MS);
    return () => window.clearTimeout(fallbackId);
  }, [consentGranted, globeReady, reducedMotion]);

  // Hold the assembled globe at the center until the visitor scrolls.
  useEffect(() => {
    if (!consentGranted || !globeReady || reducedMotion) return;
    const timer = window.setTimeout(() => setAssemblyFinished(true), ASSEMBLY_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [consentGranted, globeReady, reducedMotion]);

  useEffect(() => {
    if (!consentGranted || reducedMotion || !assemblyFinished) return;
    const syncScroll = () => {
      const hero = document.getElementById("intro");
      if (!hero) return;
      const distance = Math.max(1, hero.offsetHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, (window.scrollY - hero.offsetTop) / distance));
      setPhase(progress < 0.02 ? "globe-assembling"
        : progress < 0.52 ? "globe-docking"
        : progress < 0.72 ? "hero-text"
        : progress < 0.9 ? "nav-open" : "complete");
    };
    syncScroll();
    window.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("resize", syncScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", syncScroll);
      window.removeEventListener("resize", syncScroll);
    };
  }, [consentGranted, reducedMotion, assemblyFinished]);

  return (
    <IntroSequenceContext.Provider
      value={{
        phase,
        consentGranted,
        globeReady,
        reducedMotion,
        markGlobeReady,
      }}
    >
      {children}
    </IntroSequenceContext.Provider>
  );
}
