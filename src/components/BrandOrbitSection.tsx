"use client";

import dynamic from "next/dynamic";
import { useInView, useReducedMotion, useScroll } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useIntroSequence } from "@/components/IntroSequenceProvider";
import styles from "./BrandOrbitSection.module.css";
import { BRAND_ORBIT_READY_EVENT, PRELOAD_BRAND_ORBIT_EVENT } from "@/lib/brandOrbitManifest";
import { handleImageError } from "@/lib/mediaFallback";
import {
  BRAND_ORBIT_SOURCES,
  BRAND_ORBIT_PANEL_COUNT,
  BRAND_ORBIT_REEL_SRC,
} from "@/lib/brandOrbitManifest";

const BrandOrbitCanvas = dynamic(() => import("./BrandOrbitCanvas"), {
  ssr: false,
  loading: () => <div className={styles.sceneLoading} aria-hidden="true" />,
});

export default function BrandOrbitSection() {
  const sectionRef = useRef<HTMLElement>(null);
  // Let the hero finish its own WebGL intro before mounting this second scene.
  // Start preparing it well before it reaches the viewport so its assets can settle.
  const isNearViewport = useInView(sectionRef, { margin: "120% 0px" });
  const isActivelyVisible = useInView(sectionRef, { margin: "30% 0px" });
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const prefersReducedMotion = useReducedMotion();
  const { phase } = useIntroSequence();
  const [isDesktop, setIsDesktop] = useState(false);
  const [preloadRequested, setPreloadRequested] = useState(false);

  useEffect(() => {
    const requestPreload = () => setPreloadRequested(true);
    window.addEventListener(PRELOAD_BRAND_ORBIT_EVENT, requestPreload);
    return () => window.removeEventListener(PRELOAD_BRAND_ORBIT_EVENT, requestPreload);
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 900px)");
    const sync = () => setIsDesktop(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const showScene = isDesktop && !prefersReducedMotion && (
    preloadRequested || (phase === "complete" && isNearViewport)
  );
  const notifySceneReady = useCallback(() => {
    window.dispatchEvent(new Event(BRAND_ORBIT_READY_EVENT));
  }, []);

  return (
    <>
      <div className={styles.transitionBreath} aria-hidden="true" />
      <section
        ref={sectionRef}
        id="brand-orbit"
        className={`${styles.section} ${showScene ? styles.isScene : ""}`}
        aria-label="DevHarryCode visual identity"
      >
        <span className={styles.srOnly}>DEVHARRYCODE</span>
        {isDesktop && !prefersReducedMotion ? (
          <div className={styles.track}>
            <div className={styles.stickyStage}>
              <div className={styles.grid} aria-hidden="true" />
              {showScene ? (
                <BrandOrbitCanvas
                  videoSrc={BRAND_ORBIT_REEL_SRC}
                  progress={scrollYProgress}
                  active={isActivelyVisible}
                  onReady={notifySceneReady}
                />
              ) : (
                <div className={styles.sceneLoading} aria-hidden="true" />
              )}
              <div className={styles.edgeFade} aria-hidden="true" />
            </div>
          </div>
        ) : (
          <div className={styles.fallback}>
            <p className={styles.fallbackEyebrow}>DEVHARRYCODE / CREATIVE ENGINEERING</p>
            <h2>Creative code.<br />Thoughtful interfaces.</h2>
            <p className={styles.fallbackCopy}>
              A moving study in image, material, and interaction.
            </p>
            <div className={styles.fallbackGallery} aria-label="Selected visual references">
              {BRAND_ORBIT_SOURCES.slice(0, 3).map((source) => (
                <figure key={source.src}>
                  {/* External reference imagery is decorative; the figure caption names each piece. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={source.src} alt="" loading="lazy" onError={handleImageError} />
                  <figcaption>{source.title}</figcaption>
                </figure>
              ))}
            </div>
            <p className={styles.fallbackCount}>{BRAND_ORBIT_PANEL_COUNT} images · one point of view</p>
          </div>
        )}
      </section>
    </>
  );
}
