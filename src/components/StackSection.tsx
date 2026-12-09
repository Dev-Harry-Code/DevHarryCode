"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { SCROLL_SPRING } from "@/lib/scroll-spring";
import type { CSSProperties } from "react";
import styles from "./StackSection.module.css";

const images = [
  { src: "/assets/programmer/programmer-01.jpg", alt: "Code scrolling on a dark screen" },
  { src: "/assets/matrix/matrix-01.jpg", alt: "Circuitry lit in pale blue" },
  { src: "/assets/programmer/programmer-04.jpg", alt: "A developer typing at a keyboard" },
  { src: "/assets/matrix/matrix-02.jpg", alt: "Close-up of a motherboard" },
  { src: "/assets/programmer/programmer-06.jpg", alt: "Source code on a monitor" },
  { src: "/assets/matrix/matrix-04.jpg", alt: "Detail of a circuit board" },
  { src: "/assets/programmer/programmer-07.jpg", alt: "A workspace with a laptop" },
  { src: "/assets/matrix/matrix-05.jpg", alt: "Electronic components in low light" },
  { src: "/assets/programmer/programmer-09.jpg", alt: "A screen filled with code" },
  { src: "/assets/matrix/matrix-06.jpg", alt: "Patterned circuitry" },
  { src: "/assets/programmer/programmer-10.jpg", alt: "Developer workspace at night" },
  { src: "/assets/matrix/matrix-08.jpg", alt: "Abstract circuitry detail" },
];

const branding = ["D", "E", "V", "H", "A", "R", "R", "Y", "C", "O", "D", "E"];

export default function StackSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const progress = useSpring(scrollYProgress, SCROLL_SPRING);
  const y = useTransform(progress, [0, 0.35, 0.65, 1], [80, 0, 0, -70]);
  const rotateX = useTransform(progress, [0, 0.35, 0.65, 1], [-7, 0, 0, 8]);
  const opacity = useTransform(progress, [0, 0.3, 0.7, 1], [0.55, 1, 1, 0.55]);

  /* only start fetching the gallery once it is close to the viewport */
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id="stack" data-scroll-scene className={styles.section} aria-label="Selected stack imagery">
      <motion.nav
        data-stack-parallax
        className={styles.gallery}
        style={
          {
            "--max-p": images.length,
            "--max-z": 9,
            ...(reducedMotion ? {} : { y, rotateX, opacity, transformPerspective: 1400 }),
          } as CSSProperties
        }
        aria-label="Stack gallery"
      >
        {images.map((image, index) => (
          <a
            key={`${image.src}-${index}`}
            href="#stack"
            className={styles.panel}
            style={{ "--i": index } as CSSProperties}
            aria-label={image.alt}
          >
            <span className={styles.image} aria-hidden="true">
              {visible && (
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 120px, 190px"
                  className={styles.imageInner}
                />
              )}
            </span>
            <span className={styles.brandChar} aria-hidden="true">
              {branding[index]}
            </span>
            <span className={styles.hoverZone} aria-hidden="true">
              {Array.from({ length: 9 }, (_, zone) => <i key={zone} />)}
            </span>
          </a>
        ))}
      </motion.nav>
    </section>
  );
}
