"use client";

/* eslint-disable @next/next/no-img-element */
import { useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import styles from "./InfiniteProfileCarousel.module.css";

const images = [
  { src: "/profile.jpg", alt: "Harshal Sharma" },
  { src: "/assets/matrix/matrix-01.jpg", alt: "Circuit board" },
  { src: "/assets/programmer/programmer-01.jpg", alt: "Code on a screen" },
  { src: "/profile.jpg", alt: "Harshal Sharma" },
  { src: "/assets/programmer/programmer-02.jpg", alt: "Developer workspace" },
  { src: "/assets/matrix/matrix-02.jpg", alt: "Programming hardware" },
  { src: "/profile.jpg", alt: "Harshal Sharma" },
  { src: "/assets/programmer/programmer-03.jpg", alt: "Developer writing code" },
  { src: "/assets/matrix/matrix-03.jpg", alt: "Laptop and code" },
  { src: "/profile.jpg", alt: "Harshal Sharma" },
  { src: "/assets/programmer/programmer-04.jpg", alt: "Terminal code" },
  { src: "/assets/matrix/matrix-04.jpg", alt: "Laptop workspace" },
  { src: "/profile.jpg", alt: "Harshal Sharma" },
  { src: "/assets/programmer/programmer-05.jpg", alt: "Developer hardware" },
  { src: "/assets/matrix/matrix-05.jpg", alt: "Artificial intelligence concept" },
];

const STEP = 360 / images.length;
const floatDurations = [7.2, 8.6, 6.9, 9.4, 7.8, 10.1, 8.1, 6.7, 9.8, 7.5, 8.9, 10.4, 7.1, 9.1, 8.3];
const floatDelays = [0, -2.4, -4.1, -1.2, -5.3, -3.5, -6.2, -1.8, -4.8, -2.9, -5.9, -.8, -3.9, -6.7, -2.1];

export default function InfiniteProfileCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const wheelLock = useRef(false);

  const move = (direction: 1 | -1) => {
    setActiveIndex((current) => (current + direction + images.length) % images.length);
  };

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(event.deltaY) < 8) return;
    event.preventDefault();
    if (wheelLock.current) return;
    wheelLock.current = true;
    move(event.deltaY > 0 ? 1 : -1);
    window.setTimeout(() => { wheelLock.current = false; }, 460);
  };

  const cards = useMemo(() => images.map((image, index) => ({ ...image, index })), []);

  return (
    <div className={styles.wrap} onWheel={handleWheel}>
      <div className={styles.stage} aria-label="Revolving profile image gallery">
        <div className={styles.barrel} style={{ transform: `rotateY(${-activeIndex * STEP}deg)` }}>
          {cards.map((image) => (
            <button
              type="button"
              key={`${image.src}-${image.index}`}
              className={`${styles.card} ${image.index === activeIndex ? styles.active : ""}`}
              onClick={() => setActiveIndex(image.index)}
              aria-label={`Bring ${image.alt} to the front`}
              style={{ "--card-angle": `${image.index * STEP}deg`, "--float-duration": `${floatDurations[image.index]}s`, "--float-delay": `${floatDelays[image.index]}s`, "--float-distance": `${3 + (image.index % 3)}px` } as CSSProperties}
            >
              <img src={image.src} alt={image.alt} loading="lazy" decoding="async" draggable={false} />
              <span className={styles.scanline} aria-hidden="true" />
            </button>
          ))}
        </div>
        <div className={styles.orbit} aria-hidden="true" />
      </div>
    </div>
  );
}
