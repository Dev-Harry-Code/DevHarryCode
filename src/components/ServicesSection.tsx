"use client";

import { useCallback, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import type { MotionStyle } from "framer-motion";
import type { CSSProperties, KeyboardEvent } from "react";
import styles from "./ServicesSection.module.css";

type Service = {
  id: string;
  title: string;
  word: string;
  description: string;
  tags: readonly string[];
};

type Artwork = {
  service: number;
  title: string;
  image: string;
  imageAlt: string;
};

const SERVICES: readonly Service[] = [
  {
    id: "website",
    title: "Website design & development",
    word: "Website",
    description: "An open door to a world your audience wants to enter.",
    tags: ["UI / UX Design", "Development", "CMS", "E-commerce", "Webflow", "Framer"],
  },
  {
    id: "branding",
    title: "Logo & brand identity",
    word: "Branding",
    description: "Be unmistakable before anyone reads your name.",
    tags: ["Logo", "Visual identity", "Brand guidelines", "Typography", "Colour"],
  },
  {
    id: "app-design",
    title: "Dashboard & app design",
    word: "App design",
    description: "Turn complicated work into a clear next move.",
    tags: ["Mobile app", "Web app", "Dashboard", "SaaS", "Prototyping"],
  },
  {
    id: "social-media",
    title: "Social media design",
    word: "Social media",
    description: "Make the thumb pause. Give the brand a longer life.",
    tags: ["Instagram", "LinkedIn", "Meta ads", "Carousel", "Campaign"],
  },
  {
    id: "graphic-design",
    title: "Graphic design",
    word: "Graphic design",
    description: "Give good ideas a life beyond the screen.",
    tags: ["Print", "Packaging", "Mockups", "Presentations", "Pitch decks"],
  },
];

const ARTWORKS: readonly Artwork[] = [
  { service: 0, title: "Website visual 01", image: "/images/works/creagen-hayes-p-1080.webp", imageAlt: "Temporary website service reference image" },
  { service: 0, title: "Website visual 02", image: "/images/works/arcmail-p-1080.webp", imageAlt: "Temporary website service reference image" },
  { service: 1, title: "Brand visual 01", image: "/images/works/outverge-p-1080.webp", imageAlt: "Temporary branding service reference image" },
  { service: 1, title: "Brand visual 02", image: "/images/works/27569879_UN.webp", imageAlt: "Temporary brand collateral reference image" },
  { service: 2, title: "App visual 01", image: "/images/27005176_Aerium.webp", imageAlt: "Temporary app design service reference image" },
  { service: 2, title: "App visual 02", image: "/images/26427853_Omni.webp", imageAlt: "Temporary app design service reference image" },
  { service: 3, title: "Social visual 01", image: "/images/26421725_NeuroNest.webp", imageAlt: "Temporary social media service reference image" },
  { service: 3, title: "Social visual 02", image: "/images/27275535_Monolith.webp", imageAlt: "Temporary social media service reference image" },
  { service: 4, title: "Graphic visual 01", image: "/images/25690037_Archivr.webp", imageAlt: "Temporary graphic design service reference image" },
  { service: 4, title: "Graphic visual 02", image: "/images/27569879_UN.webp", imageAlt: "Temporary graphic design service reference image" },
];

const CARD_COUNT = ARTWORKS.length;
const GAP_VIEWPORTS = 0.43;
const STEP_DEGREES = 360 / CARD_COUNT;

export default function ServicesSection() {
  const trackRef = useRef<HTMLElement>(null);
  const [activeArtworkIndex, setActiveArtworkIndex] = useState(0);
  const activeService = ARTWORKS[activeArtworkIndex].service;
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 60,
    damping: 22,
    mass: 0.6,
  });
  const rise = useTransform(progress, (value) => {
    const gap = Math.max(260, windowHeight() * GAP_VIEWPORTS);
    return -value * CARD_COUNT * gap;
  });
  // Each card advances one 36° position as it reaches the center. The complete
  // stack therefore turns once while it travels through all ten artworks.
  const turn = useTransform(progress, [0, 1], [0, -360]);

  useMotionValueEvent(progress, "change", (value) => {
    const gap = Math.max(260, window.innerHeight * GAP_VIEWPORTS);
    const travel = CARD_COUNT * gap;
    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    ARTWORKS.forEach((_, index) => {
      const distance = Math.abs(index * gap - value * travel);
      if (distance < nearestDistance) {
        nearestIndex = index;
        nearestDistance = distance;
      }
    });

    setActiveArtworkIndex((current) => current === nearestIndex ? current : nearestIndex);
  });

  const scrollToCard = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;

    const range = track.offsetHeight - window.innerHeight;
    const target = track.getBoundingClientRect().top + window.scrollY +
      (index / CARD_COUNT) * range;
    window.scrollTo({
      top: target,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, []);

  const scrollToService = useCallback((serviceIndex: number) => {
    const firstCard = ARTWORKS.findIndex((artwork) => artwork.service === serviceIndex);
    scrollToCard(Math.max(0, firstCard));
  }, [scrollToCard]);

  const handleCardKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    scrollToCard(index);
  };

  return (
    <section
      ref={trackRef}
      id="services"
      className={styles.track}
      aria-label="Services"
    >
      <div className={styles.stage}>
        <div className={styles.grid} aria-hidden="true" />

        <div className={styles.wordStage} aria-hidden="true">
          {SERVICES.map((service, index) => (
            <span
              key={service.id}
              className={`${styles.word} ${index === activeService ? styles.wordActive : ""}`}
            >
              {service.word}
            </span>
          ))}
        </div>

        <div className={styles.artworkStage}>
          <motion.div className={styles.helix} style={{ y: rise, rotateY: turn }}>
            {ARTWORKS.map((artwork, index) => (
              <ArtworkCard
                key={`${artwork.service}-${artwork.title}`}
                artwork={artwork}
                index={index}
                progress={progress}
                onKeyDown={(event) => handleCardKeyDown(event, index)}
              />
            ))}
          </motion.div>
        </div>

        <header className={styles.topHud}>
          <p className={styles.eyebrow}>[ 03 / Services ]</p>
          <p className={styles.counter} aria-live="polite">
            SERVICE {String(activeService + 1).padStart(2, "0")} / 05
          </p>
        </header>

        <nav className={styles.serviceIndex} aria-label="Choose a service">
          {SERVICES.map((service, index) => (
            <button
              key={service.id}
              type="button"
              className={`${styles.indexButton} ${index === activeService ? styles.indexButtonActive : ""}`}
              aria-current={index === activeService ? "step" : undefined}
              onClick={() => scrollToService(index)}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              <span className={styles.indexTitle}>{service.word}</span>
            </button>
          ))}
        </nav>

        <aside className={styles.detail} aria-live="polite" aria-atomic="true">
          <p className={styles.detailNumber}>0{activeService + 1} / SERVICE</p>
          <h2>{SERVICES[activeService].title}</h2>
          <p className={styles.description}>{SERVICES[activeService].description}</p>
          <ul className={styles.tags}>
            {SERVICES[activeService].tags.map((tag) => <li key={tag}>{tag}</li>)}
          </ul>
          <a className={styles.workLink} href="#projects">Explore concept builds <span aria-hidden="true">↗</span></a>
        </aside>

        <div className={styles.bottomHud} aria-hidden="true">
          <span>{SERVICES[activeService].description}</span>
          <span>θ {String(Math.round(activeArtworkIndex * STEP_DEGREES)).padStart(3, "0")}° · Y {String((activeArtworkIndex * GAP_VIEWPORTS).toFixed(2)).padStart(5, "0")} · CARD {String(activeArtworkIndex + 1).padStart(2, "0")} / 10</span>
        </div>
      </div>

      <div className={styles.mobileList}>
        <div className={styles.mobileIntro}>
          <p className={styles.eyebrow}>[ 03 / Services ]</p>
          <h2>Design that carries through.</h2>
        </div>
        {SERVICES.map((service, index) => (
          <article className={styles.mobileCard} key={service.id}>
            <p className={styles.detailNumber}>0{index + 1} / SERVICE</p>
            <h3>{service.title}</h3>
            <p className={styles.description}>{service.description}</p>
            <ul className={styles.tags}>{service.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
          </article>
        ))}
      </div>
    </section>
  );
}

function ArtworkCard({
  artwork,
  index,
  progress,
  onKeyDown,
}: {
  artwork: Artwork;
  index: number;
  progress: ReturnType<typeof useSpring>;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}) {
  const focusDistance = useTransform(progress, (value) => {
    const viewport = windowHeight();
    const gap = Math.max(260, viewport * GAP_VIEWPORTS);
    return Math.abs(index * gap - value * CARD_COUNT * gap) / viewport;
  });
  const blur = useTransform(focusDistance, [0, 0.16, 0.28], [0, 0, 9], { clamp: true });
  const opacity = useTransform(focusDistance, [0, 0.16, 0.45], [1, 0.7, 0.32], { clamp: true });
  const shade = useTransform(focusDistance, [0, 0.16, 0.45], [0, 0.16, 0.5], { clamp: true });
  const filter = useTransform(blur, (value) => `blur(${value}px)`);
  const overlay = useTransform(shade, (value) => `rgba(4, 5, 4, ${value})`);
  const angle = index * STEP_DEGREES;
  const viewport = windowHeight();
  const gap = Math.max(260, viewport * GAP_VIEWPORTS);
  const radius = Math.max(460, Math.min(viewport * 0.52, windowWidth() * 0.332));
  const placementStyle = {
    "--ring-y": `${index * gap}px`,
    "--ring-angle": `${angle}deg`,
    "--ring-radius": `${radius}px`,
  } as CSSProperties;
  const cardStyle = {
    "--art-image": `url("https://lainagency.com${artwork.image}")`,
    filter,
    opacity,
    "--shade": overlay,
  } as unknown as MotionStyle;

  return (
    <div className={styles.cardPlacement} style={placementStyle}>
      <motion.button
        type="button"
        className={styles.artworkCard}
        style={cardStyle}
        aria-label={`Service ${String(artwork.service + 1).padStart(2, "0")}: ${artwork.title}`}
        onKeyDown={onKeyDown}
      >
        <span className={styles.artworkImage} role="img" aria-label={artwork.imageAlt} />
        <span className={styles.artworkTopline} aria-hidden="true">
          <span>VISUAL REFERENCE</span>
          <span>SERVICE STUDY · {String(index + 1).padStart(2, "0")}</span>
        </span>
        <span className={styles.artworkCaption} aria-hidden="true">
          <span>{artwork.title}</span>
          <span>{SERVICES[artwork.service].word.toUpperCase()} · REFERENCE</span>
        </span>
        <span className={styles.shade} aria-hidden="true" />
      </motion.button>
    </div>
  );
}

function windowHeight() {
  return typeof window === "undefined" ? 900 : window.innerHeight;
}

function windowWidth() {
  return typeof window === "undefined" ? 1440 : window.innerWidth;
}
