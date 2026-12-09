"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import styles from "./ServicesSection.module.css";

const SERVICES = [
  {
    stageWords: ["Frontends", "with a pulse"],
    index: "01",
    title: "Immersive frontends",
    summary: "Sites that behave like objects instead of pages: scroll-linked scenes, WebGL, and type that holds the frame.",
    deliverables: ["Next.js", "Three.js", "Framer Motion"],
  },
  {
    index: "02",
    stageWords: ["Interfaces", "that decide"],
    title: "Product interfaces",
    summary: "Screens built around the actual decision someone has to make, not around a component library's defaults.",
    deliverables: ["React", "Design systems", "Data-heavy UI"],
  },
  {
    index: "03",
    stageWords: ["Models,", "made useful"],
    title: "AI-assisted tools",
    summary: "Wire a model into a product so it feels like part of the interface, with the loading, error and fallback states worked out.",
    deliverables: ["Python", "FastAPI", "LLM integration"],
  },
  {
    index: "04",
    stageWords: ["The layer", "underneath"],
    title: "Backend and data",
    summary: "The unglamorous layer that keeps the front end honest: schemas, endpoints, auth and whatever has to stay online.",
    deliverables: ["Firebase", "MongoDB", "REST APIs"],
  },
  {
    index: "05",
    stageWords: ["Motion,", "with a reason"],
    title: "Interaction and motion",
    summary: "Scroll choreography and micro-interactions that explain the interface rather than decorate it, with a reduced-motion path for everyone who asks.",
    deliverables: ["Scroll choreography", "Micro-interactions", "Reduced motion"],
  },
];

const BRANCHES = [
  "M50 54 Q 36 32 18 24",
  "M50 54 Q 66 28 80 20",
  "M50 54 Q 74 46 88 56",
  "M50 54 Q 70 74 66 88",
  "M50 54 Q 32 66 16 68",
];

const TWIGS = [
  "M18 24 Q 10 30 6 40",
  "M80 20 Q 88 26 92 33",
  "M88 56 Q 89 66 82 73",
  "M66 88 Q 56 92 47 91",
  "M16 68 Q 12 80 21 88",
];

const NODES = [
  [50, 54, 4.4],
  [18, 24, 2.2],
  [80, 20, 2.8],
  [88, 56, 1.9],
  [66, 88, 2.9],
  [16, 68, 1.9],
  [6, 40, 1.4],
  [92, 33, 1.4],
  [82, 73, 1.4],
  [47, 91, 1.4],
  [21, 88, 1.4],
];

export default function ServicesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [swept, setSwept] = useState(false);
  const [sweepPlayed, setSweepPlayed] = useState(false);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 55, damping: 26 });
  const wordY = useTransform(progress, [0, 1], [40, -40]);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const tiltX = useSpring(pointerX, { stiffness: 90, damping: 20 });
  const tiltY = useSpring(pointerY, { stiffness: 90, damping: 20 });

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSwept(true);
          window.setTimeout(() => setSweepPlayed(true), 1200);
        }
      },
      { threshold: 0 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - rect.left) / rect.width - 0.5) * 12);
    pointerY.set(((event.clientY - rect.top) / rect.height - 0.5) * -12);
  };

  const resetPointer = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const current = SERVICES[active];

  return (
    <section ref={sectionRef} id="services" className={styles.section} aria-labelledby="services-title">
      {!reducedMotion && !sweepPlayed && (
        <div className={styles.sweep} data-swept={swept} aria-hidden="true">
          {Array.from({ length: 12 }, (_, index) => (
            <span
              key={index}
              data-from={index % 2 === 0 ? "top" : "bottom"}
              style={{ transitionDelay: `${index * 58}ms` }}
            />
          ))}
        </div>
      )}

      <div className={styles.inner}>
        <div className={styles.topBar}>
          <span>[ Services ]</span>
          <span>Service {current.index} / 05</span>
        </div>

        <div className={styles.header}>
          <h2 id="services-title">
            Built to be used,
            <br />
            not just <em>looked at.</em>
          </h2>
          <p>
            Five ways I can help. Every one of them ends with something running in a browser, not a deck
            about what could be running.
          </p>
        </div>

        <div
          className={styles.board}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetPointer}
        >
          <motion.div
            className={styles.treeWrap}
            style={reducedMotion ? undefined : { rotateX: tiltY, rotateY: tiltX, transformPerspective: 900 }}
          >
            <svg className={styles.tree} viewBox="0 0 100 100" role="img" aria-label="A swirl tree: five curved branches growing from one trunk">
              <defs>
                <radialGradient id="services-trunk" cx="38%" cy="32%" r="72%">
                  <stop offset="0%" stopColor="#f2fdf8" />
                  <stop offset="45%" stopColor="#9fe3c9" />
                  <stop offset="100%" stopColor="#2c7a63" />
                </radialGradient>
                <filter id="services-glow" x="-80%" y="-80%" width="260%" height="260%">
                  <feGaussianBlur stdDeviation="2.4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {[0, 1, 2].map((ring) => (
                <circle
                  key={ring}
                  className={styles.orbit}
                  cx="50"
                  cy="54"
                  r={16 + ring * 14}
                  style={{ animationDelay: `${ring * -6}s` }}
                />
              ))}
              {BRANCHES.map((d, index) => (
                <g key={d}>
                  <path className={styles.branch} d={d} data-active={index === active} />
                  <path className={styles.twig} d={TWIGS[index]} data-active={index === active} />
                  <circle className={styles.particle} r="0.85" data-active={index === active}>
                    <animateMotion dur={`${6 + index * 0.7}s`} repeatCount="indefinite" path={d} />
                  </circle>
                </g>
              ))}
              {NODES.map(([cx, cy, r], index) => (
                <circle
                  key={`${cx}-${cy}`}
                  className={styles.node}
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={index === 0 ? "url(#services-trunk)" : undefined}
                  filter={index === 0 ? "url(#services-glow)" : undefined}
                  data-active={index === 0 || index === active + 1}
                />
              ))}
            </svg>
            <span className={styles.treeCaption}>Swirl tree / every branch comes back to the same trunk</span>
          </motion.div>

          <div className={styles.stageWord} aria-hidden="true">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={current.index}
                initial={reducedMotion ? undefined : { opacity: 0, y: 26 }}
                animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -26 }}
                transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
              >
                {current.stageWords[0]}
                <br />
                <em>{current.stageWords[1]}</em>
              </motion.span>
            </AnimatePresence>
          </div>

          <div className={styles.specs}>
            <span>[ θ 047.2° / Y +0.00 ]</span>
            <span>Lat 26.91 · Lon 75.78</span>
          </div>

          <motion.div className={styles.panel} style={reducedMotion ? undefined : { y: wordY }}>
            <p className={styles.panelIndex}>Service {current.index}</p>
            <h3>{current.title}</h3>
            <p className={styles.summary}>{current.summary}</p>
            <ul className={styles.deliverables}>
              {current.deliverables.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <a href="#projects" className={styles.panelLink}>
              See it in the work <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </motion.div>

          <div className={styles.fragments} aria-hidden="true">
            <div className={`${styles.fragment} ${styles.fragmentOne}`}>
              <span className={styles.fragmentLabel}>01</span>
              <span className={styles.fragmentSwitch} />
              <span>Scroll-linked motion</span>
            </div>
            <div className={`${styles.fragment} ${styles.fragmentTwo}`}>
              <span className={styles.fragmentBars}>
                <i style={{ height: "38%" }} />
                <i style={{ height: "62%" }} />
                <i style={{ height: "84%" }} />
                <i style={{ height: "54%" }} />
              </span>
              <span>Transform / opacity only</span>
            </div>
            <div className={`${styles.fragment} ${styles.fragmentThree}`}>
              <span className={styles.fragmentDot} />
              <span>Next.js / Three.js / SVG</span>
            </div>
          </div>

          <span className={`${styles.corner} ${styles.cornerTl}`} aria-hidden="true" />
          <span className={`${styles.corner} ${styles.cornerTr}`} aria-hidden="true" />
          <span className={`${styles.corner} ${styles.cornerBl}`} aria-hidden="true" />
          <span className={`${styles.corner} ${styles.cornerBr}`} aria-hidden="true" />
        </div>

        <ol className={styles.tabs}>
          {SERVICES.map((service, index) => (
            <li key={service.index}>
              <button
                type="button"
                className={styles.tab}
                data-active={index === active}
                aria-pressed={index === active}
                onClick={() => setActive(index)}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
              >
                <span>{service.index}</span>
                <span className={styles.tabLabel}>{service.title}</span>
                <ArrowRight size={16} aria-hidden="true" className={styles.tabArrow} />
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
