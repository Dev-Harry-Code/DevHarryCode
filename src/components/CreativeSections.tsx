"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Asterisk, Code2, Layers3, Sparkles } from "lucide-react";
import styles from "./CreativeSections.module.css";

const principles = [
  { number: "01", icon: Sparkles, title: "Imagine", text: "Start with a question. Find the idea worth bringing to life." },
  { number: "02", icon: Layers3, title: "Shape", text: "Give the idea a visual language, a rhythm, and a reason to exist." },
  { number: "03", icon: Code2, title: "Build", text: "Turn experiments into interactive experiences, one detail at a time." },
];

function OrbitalArtwork() {
  return (
    <div className={styles.orbit} aria-hidden="true">
      <div className={styles.orbitGrid} />
      <div className={styles.orbitRing} />
      <div className={`${styles.orbitRing} ${styles.orbitRingTwo}`} />
      <div className={`${styles.orbitRing} ${styles.orbitRingThree}`} />
      <div className={styles.orbitCore}><Asterisk strokeWidth={0.8} /></div>
      <span className={styles.orbitDot} />
      <span className={styles.orbitLabel}>IDEAS IN MOTION <span>↗</span></span>
      <span className={styles.orbitCoordinates}>CREATIVE / ENGINEERING<br />DESIGN × CODE</span>
    </div>
  );
}

export function CreativePractice() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 65, damping: 28 });
  const artworkY = useTransform(progress, [0, 1], [60, -60]);
  const headingY = useTransform(progress, [0, 1], [28, -28]);
  return (
    <section id="approach" ref={sectionRef} className={styles.practice}>
      <div className={styles.practiceInner}>
        <div className={styles.sectionMeta}><span>THE SPACE BETWEEN</span><span>01 / CREATIVE PRACTICE</span></div>
        <div className={styles.practiceGrid}>
          <div className={styles.practiceCopy}>
            <motion.div style={reducedMotion ? undefined : { y: headingY }}>
              <p className={styles.eyebrow}><span /> A LITTLE ABOUT THE PROCESS</p>
              <h2>Where logic<br /><em>meets feeling.</em></h2>
              <p className={styles.intro}>Code is the material. Curiosity is the starting point. The interesting part happens when the two meet.</p>
              <a href="#projects" className={styles.inlineLink}>EXPLORE THE WORK <ArrowUpRight size={17} /></a>
            </motion.div>
          </div>
          <motion.div className={styles.orbitWrap} style={reducedMotion ? undefined : { y: artworkY }}><OrbitalArtwork /></motion.div>
        </div>
        <div className={styles.principles}>
          {principles.map(({ number, icon: Icon, title, text }) => (
            <article className={styles.principle} key={number}>
              <div className={styles.principleTop}><span>{number} /</span><Icon size={21} strokeWidth={1.3} /></div>
              <h3>{title}<span>.</span></h3><p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CreativeContact() {
  const ref = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 65, damping: 28 });
  const wordY = useTransform(progress, [0, 1], [55, -55]);
  return (
    <section ref={ref} className={styles.contact} id="contact">
      <div className={styles.contactGlow} aria-hidden="true" />
      <div className={styles.contactInner}>
        <div className={styles.sectionMeta}><span>HAVE AN IDEA?</span><span>02 / WHAT&apos;S NEXT</span></div>
        <div className={styles.contactBody}>
          <div className={styles.contactText}>
            <p className={styles.eyebrow}><span /> OPEN TO INTERESTING CONVERSATIONS</p>
            <h2>Good things start<br /><em>with a hello.</em></h2>
            <p>Have a curious idea, a creative challenge, or just want to talk about the web? Let’s make something interesting.</p>
            <a className={styles.contactLink} href="mailto:dev.harshalsharma@gmail.com">SAY HELLO <ArrowUpRight size={22} /></a>
          </div>
          <motion.div className={styles.contactGraphic} style={reducedMotion ? undefined : { y: wordY }} aria-hidden="true">
            <div className={styles.contactCircle}><ArrowDownRight strokeWidth={0.75} /></div>
            <span>THOUGHTS<br />BECOME<br /><i>THINGS.</i></span>
          </motion.div>
        </div>
        <div className={styles.contactBottom}><span>DEVHARRYCODE / CREATIVE ENGINEERING</span><span>DESIGNED TO BE EXPLORED ↗</span></div>
      </div>
    </section>
  );
}
