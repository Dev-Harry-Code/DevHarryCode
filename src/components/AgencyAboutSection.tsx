"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Fragment, useLayoutEffect, useRef, useState } from "react";
import styles from "./AgencyAboutSection.module.css";

const leadText = "We are more than just a design studio, we're your partners in digital transformation and innovation. We strip away the unnecessary spectacle to focus on rigorous, scalable design systems that serve a definitive purpose.";
const leadWords = leadText.split(/\s+/);

const capabilities = [
  { value: "01", label: "One focused creative developer" },
  { value: "3D", label: "Spatial, interactive experiences" },
  { value: "AI", label: "Intelligent tools and interfaces" },
  { value: "∞", label: "Curiosity from start to finish" },
];

export default function AgencyAboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const introTrackRef = useRef<HTMLDivElement>(null);
  const leadRef = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useReducedMotion();
  const [wordLayout, setWordLayout] = useState<Array<{ line: number; order: number }>>([]);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const { scrollYProgress: introProgress } = useScroll({
    target: introTrackRef,
    offset: ["start end", "end end"],
  });
  const firstLineWords = wordLayout.filter((item) => item.line === 0).length;
  const artY = useTransform(introProgress, (value) => {
    const drop = Math.max(0, Math.min(1, value / 0.72));
    const easedDrop = drop * drop * (3 - 2 * drop);
    return `${-120 * (1 - easedDrop)}svh`;
  });

  useLayoutEffect(() => {
    const heading = leadRef.current;
    if (!heading) return;

    let active = true;
    const measureLines = () => {
      if (!active) return;
      const words = Array.from(heading.querySelectorAll<HTMLElement>("[data-word-index]"));
      const lineTops: number[] = [];
      const lineIndices = words.map((word) => {
        const top = word.getBoundingClientRect().top;
        let line = lineTops.findIndex((lineTop) => Math.abs(lineTop - top) < 3);
        if (line === -1) {
          line = lineTops.length;
          lineTops.push(top);
        }
        return line;
      });
      const orders = Array.from({ length: lineTops.length }, () => 0);
      const nextLayout = lineIndices.map((line) => ({
        line,
        order: orders[line]++,
      }));

      setWordLayout((current) =>
        current.length === nextLayout.length && current.every((item, index) =>
          item.line === nextLayout[index].line && item.order === nextLayout[index].order
        ) ? current : nextLayout
      );
    };

    const observer = new ResizeObserver(measureLines);
    observer.observe(heading);
    measureLines();
    void document.fonts?.ready.then(measureLines);

    return () => {
      active = false;
      observer.disconnect();
    };
  }, []);

  return (
    <section ref={sectionRef} id="studio-about" className={styles.section} aria-labelledby="studio-about-title">
      <div className={styles.grid} aria-hidden="true" />
      <div ref={introTrackRef} className={styles.aboutIntroTrack}>
        <div className={styles.aboutTop}>
          <p className={styles.label}>[ ABOUT ]</p>
          <motion.div
            className={styles.artRail}
            style={reducedMotion ? undefined : { y: artY }}
            aria-hidden="true"
          >
            <div className={styles.studioCard}>
              <span className={styles.cardIndex}>DHC / FIELD NOTES 001</span>
              <span className={styles.cardMark}>D<span>H</span></span>
              <span className={styles.cardRule} />
              <span className={styles.cardMeta}>DESIGN · TECHNOLOGY · MOTION</span>
              <span className={styles.cardCorner}>CREATIVE ENGINEERING<br />INDEPENDENT STUDIO</span>
            </div>
            <p className={styles.artCaption}>A small studio for ambitious digital ideas.</p>
          </motion.div>

          <div className={styles.leadWrap}>
            <p className={styles.kicker}>DEVHARRYCODE / INDEPENDENT DIGITAL STUDIO</p>
            <h2 ref={leadRef} id="studio-about-title" className={styles.lead}>
              {leadWords.map((word, index) => (
                <Fragment key={`${word}-${index}`}>
                  <RevealWord
                    word={word}
                    index={index}
                    lineLayout={wordLayout[index]}
                    firstLineWords={firstLineWords}
                    totalWords={leadWords.length}
                    progress={scrollYProgress}
                    reducedMotion={reducedMotion}
                  />
                  {index < leadWords.length - 1 ? " " : null}
                </Fragment>
              ))}
            </h2>
            <a className={styles.moreLink} href="#reach">
              <span>More about the studio</span><span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>

      <div className={styles.details}>
        <div className={styles.detailsIntro}>
          <h3>Hands-on,<br />start to finish.</h3>
          <span className={styles.detailIndex}>[ 01 — 04 ]</span>
        </div>
        <div className={styles.detailsBody}>
          <p className={styles.detailCopy}>
            A focused creative developer building websites, brands, and interactive experiences for people around the world.
          </p>
          <p className={styles.detailCopyMuted}>
            Every project is shaped from the first idea to the final detail, with design and engineering working at one table.
          </p>
        </div>
        <div className={styles.capabilities}>
          {capabilities.map((item) => (
            <article className={styles.capability} key={item.value}>
              <span className={styles.capabilityValue}>{item.value}</span>
              <span className={styles.capabilityLabel}>{item.label}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function RevealWord({
  word,
  index,
  lineLayout,
  firstLineWords,
  totalWords,
  progress,
  reducedMotion,
}: {
  word: string;
  index: number;
  lineLayout?: { line: number; order: number };
  firstLineWords: number;
  totalWords: number;
  progress: MotionValue<number>;
  reducedMotion: boolean | null;
}) {
  const line = lineLayout?.line ?? 0;
  const firstWordInLine = index - (lineLayout?.order ?? 0);
  const lineStart = line === 0 ? 0 : Math.max(0, highlightStart(firstWordInLine, firstLineWords, totalWords) - 0.025);
  const wordStart = highlightStart(index, firstLineWords, totalWords);
  const lineY = useTransform(progress, [lineStart, lineStart + 0.07], [14, 0]);
  const lineOpacity = useTransform(progress, [lineStart, lineStart + 0.05], [0.64, 1]);
  const color = useTransform(
    progress,
    [wordStart, wordStart + 0.016, wordStart + 0.035],
    ["#a5a8ae", "#555a62", "#111317"]
  );
  const wordDrift = useTransform(progress, [wordStart, wordStart + 0.025], [-8, 0]);
  const ghostTrail = useTransform(
    progress,
    [wordStart, wordStart + 0.018, wordStart + 0.04],
    ["-5px 2px 12px rgba(34, 48, 66, .22)", "-2px 0 8px rgba(34, 48, 66, .12)", "0 0 0 rgba(34, 48, 66, 0)"]
  );
  const isFirstLine = line === 0;

  return (
    <motion.span
      data-word-index={index}
      style={{
        display: "inline-block",
        y: reducedMotion || isFirstLine ? 0 : lineY,
        x: reducedMotion || isFirstLine ? 0 : wordDrift,
        opacity: reducedMotion || isFirstLine ? 1 : lineOpacity,
        color: reducedMotion || isFirstLine ? "#111317" : color,
        textShadow: reducedMotion || isFirstLine ? "none" : ghostTrail,
      }}
    >
      {word}
    </motion.span>
  );
}

function highlightStart(index: number, firstLineWords: number, totalWords: number) {
  const revealWordCount = Math.max(1, totalWords - firstLineWords);
  const revealWordIndex = Math.max(0, index - firstLineWords);
  return 0.03 + (revealWordIndex / Math.max(1, revealWordCount - 1)) * 0.55;
}
