"use client";

import dynamic from "next/dynamic";
import { useInView, useReducedMotion, useScroll } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useIntroSequence } from "@/components/IntroSequenceProvider";
import styles from "./BrandOrbitSection.module.css";
import {
  BRAND_ORBIT_SOURCES,
  BRAND_ORBIT_PANEL_COUNT,
} from "@/lib/brandOrbitManifest";

const BrandOrbitCanvas = dynamic(() => import("./BrandOrbitCanvas"), {
  ssr: false,
  loading: () => null,
});

const LAIN_REEL = "https://lainagency.com/media/lain-reel.mp4";

export default function BrandOrbitSection() {
  const sectionRef = useRef<HTMLElement>(null);
  // Let the hero finish its own WebGL intro before mounting this second scene.
  // Start preparing it well before it reaches the viewport so its assets can settle.
  const isNearViewport = useInView(sectionRef, { margin: "70% 0px" });
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const prefersReducedMotion = useReducedMotion();
  const { phase } = useIntroSequence();
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 900px)");
    const sync = () => setIsDesktop(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const showScene = isDesktop && !prefersReducedMotion && phase === "complete" && isNearViewport;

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
                <BrandOrbitCanvas videoSrc={LAIN_REEL} progress={scrollYProgress} />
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
                  <img src={source.src} alt="" loading="lazy" />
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
