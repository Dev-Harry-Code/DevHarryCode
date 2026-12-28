"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Fragment, useLayoutEffect, useRef, useState } from "react";
import styles from "./AgencyAboutSection.module.css";

const leadText = "I’m Harshal Sharma, a developer who loves turning ambitious ideas into useful, thoughtful software. I build across full-stack web, AI, and interactive experiences, with a soft spot for the details that make technology feel human.";
const leadWords = leadText.split(/\s+/);

const capabilities = [
  { value: "WEB", label: "Full-stack products, built end to end" },
  { value: "AI", label: "Useful, human-centered AI" },
  { value: "3D", label: "Playful interactive experiences" },
  { value: "WHY", label: "Curiosity before convention" },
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
              <img className={styles.cardPortrait} src="/harshal-field-notes.png" alt="A hooded figure looking across a snowy mountain valley" />
              <span className={styles.cardIndex}>HARSHAL SHARMA / FIELD NOTES 001</span>
              <span className={styles.cardMark}>H<span>.</span></span>
              <span className={styles.cardRule} />
              <span className={styles.cardMeta}>CODE · CURIOSITY · CRAFT</span>
              <span className={styles.cardCorner}>DEVELOPER<br />ALWAYS BUILDING</span>
            </div>
            <p className={styles.artCaption}>“Make it useful. Make it feel alive.”</p>
          </motion.div>

          <div className={styles.leadWrap}>
            <p className={styles.kicker}>HARSHAL SHARMA / DEVELOPER · AI · CREATIVE TECHNOLOGY</p>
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
              <span>Explore what I’m building</span><span aria-hidden="true">↗</span>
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
            I’m drawn to ambitious product ideas, expressive interfaces, AI tools, and the engineering that makes them work in the real world.
          </p>
          <p className={styles.detailCopyMuted}>
            I like moving between design and code: shaping the experience, building the system, then polishing the small moments people remember.
          </p>
        </div>
        <div className={styles.capabilities}>
          {capabilities.map((item) => (
            <article className={styles.capability} key={item.value} tabIndex={0}>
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
        willChange: reducedMotion || isFirstLine ? "auto" : "transform, opacity",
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
