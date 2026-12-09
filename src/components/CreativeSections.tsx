"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import styles from "./CreativeSections.module.css";

type BuildPart = {
  title: string;
  label: string;
  note: string;
  href: string;
  image: string;
  alt: string;
  position: string;
};

const buildParts: BuildPart[] = [
  {
    title: "The globe",
    label: "Three.js, scroll-linked",
    note: "One object carries the whole opening. It turns on its own axis, follows the page, and still answers the pointer.",
    href: "#about",
    image: "/assets/matrix/matrix-07.jpg",
    position: "50% 50%",
    alt: "A circuit board lit in pale blue",
  },
  {
    title: "The terminal",
    label: "React, command line",
    note: "The about section opens a shell you can type into. Ask for a bio, a skill list, or the projects.",
    href: "#about",
    image: "/assets/programmer/programmer-03.jpg",
    position: "50% 45%",
    alt: "Source code on a dark screen",
  },
  {
    title: "The work",
    label: "Selected builds",
    note: "Project cards that tilt, lift and open in place, without leaving the page you were reading.",
    href: "#projects",
    image: "/assets/programmer/programmer-05.jpg",
    position: "50% 40%",
    alt: "A developer working at a laptop",
  },
];

export function CreativePractice() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 60, damping: 26 });
  const previewY = useTransform(progress, [0, 1], [30, -30]);
  return (
    <section id="approach" ref={sectionRef} className={styles.practice} aria-labelledby="approach-title">
      <div className={styles.inner}>
        <div className={styles.meta}>
          <span>DevHarryCode / Practice</span>
          <span>Built in the browser, one experiment at a time</span>
        </div>
        <div className={styles.practiceGrid}>
          <div className={styles.practiceCopy}>
            <h2 id="approach-title">Making the web feel less like a document.</h2>
            <p>
              I&apos;m Harshal. Most of what I learn starts as a small experiment, then grows into an interface
              someone can use. This site is the same idea at full size.
            </p>
            <a href="#about" className={styles.textLink}>
              Ask the terminal something <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </div>
          <motion.figure className={styles.preview} style={reducedMotion ? undefined : { y: previewY }}>
            <div className={styles.previewFrame}>
              {buildParts.map((part, index) => (
                <Image
                  key={part.title}
                  src={part.image}
                  alt={active === index ? part.alt : ""}
                  fill
                  sizes="(max-width: 1000px) 90vw, 44vw"
                  className={styles.previewImage}
                  style={{ opacity: active === index ? 1 : 0, objectPosition: part.position }}
                />
              ))}
            </div>
            <figcaption>
              <span>{buildParts[active].label}</span>
              <span>{String(active + 1).padStart(2, "0")} / {String(buildParts.length).padStart(2, "0")}</span>
            </figcaption>
          </motion.figure>
        </div>
        <div className={styles.index}>
          <p className={styles.indexLabel}>Three parts of the build</p>
          <ul>
            {buildParts.map((part, index) => (
              <li key={part.title}>
                <a
                  href={part.href}
                  className={styles.indexRow}
                  data-active={active === index}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                >
                  <span className={styles.indexNumber}>{String(index + 1).padStart(2, "0")}</span>
                  <span className={styles.indexTitle}>{part.title}</span>
                  <span className={styles.indexNote}>{part.note}</span>
                  <ArrowUpRight size={20} aria-hidden="true" className={styles.indexArrow} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function CreativeContact() {
  return (
    <section className={styles.contact} id="contact" aria-labelledby="contact-title">
      <div className={styles.inner}>
        <div className={styles.meta}>
          <span>DevHarryCode / Contact</span>
          <span>Open to messages from people who build things</span>
        </div>
        <div className={styles.contactGrid}>
          <div className={styles.contactText}>
            <h2 id="contact-title">Tell me what you are trying to make.</h2>
            <p>
              A site, a strange interaction, a project that needs a second pair of eyes. I read everything,
              and I like a problem I have not solved before.
            </p>
            <a className={styles.email} href="mailto:dev.harshalsharma@gmail.com">
              <span>dev.harshalsharma@gmail.com</span>
              <ArrowUpRight size={22} aria-hidden="true" />
            </a>
          </div>
          <figure className={styles.portrait}>
            <Image src="/profile.jpg" alt="Harshal Sharma" width={939} height={939} sizes="(max-width: 1000px) 45vw, 360px" />
            <figcaption>
              <span>Harshal Sharma</span>
              <span>Jaipur, India</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
