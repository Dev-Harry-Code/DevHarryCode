"use client";

import { useRef, useState } from "react";
import type { ComponentType } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import styles from "./ServicesSection.module.css";

/* ---------------------------------------------------------------- data ---- */

type ServiceVisual =
  | "website"
  | "product"
  | "brand"
  | "creative"
  | "audit";

type Service = {
  readonly index: string;
  readonly title: string;
  readonly description: string;
  readonly tags: readonly string[];
  readonly visual: ServiceVisual;
};

const SERVICES: readonly Service[] = [
  {
    index: "01",
    title: "Website design & development",
    description:
      "From concept to code. Fast, responsive websites built to convert and leave a lasting impression.",
    tags: ["UI/UX", "React", "Webflow", "Motion"],
    visual: "website",
  },
  {
    index: "02",
    title: "Product & app design",
    description:
      "Intuitive digital products, dashboards and mobile flows engineered for clarity and scale.",
    tags: ["Mobile apps", "SaaS", "Prototyping", "Design systems"],
    visual: "product",
  },
  {
    index: "03",
    title: "Brand identity",
    description:
      "Distinctive visual systems, logos and guidelines built to scale from favicon to billboard.",
    tags: ["Logo design", "Typography", "Brand guidelines"],
    visual: "brand",
  },
  {
    index: "04",
    title: "Creative engineering",
    description:
      "Interactive WebGL, micro-interactions and custom animation that lift how a product feels to use.",
    tags: ["GSAP", "Framer Motion", "Three.js"],
    visual: "creative",
  },
  {
    index: "05",
    title: "Design audits & consulting",
    description:
      "Strategic UX reviews and frontend architecture improvements that unblock a product team.",
    tags: ["UX audit", "Performance", "Accessibility"],
    visual: "audit",
  },
] as const;

const ease = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------- preview art ---- */

function BrowserFrame() {
  return (
    <div className={styles.browser}>
      <div className={styles.browserBar}>
        <span className={styles.browserDots}>
          <i />
          <i />
          <i />
        </span>
        <span className={styles.browserUrl}>devharrycode.com</span>
      </div>
      <div className={styles.browserBody}>
        <div className={styles.skeletonNav}>
          <span className={styles.skeletonLine} style={{ width: "22%" }} />
          <span className={styles.skeletonLine} style={{ width: "12%" }} />
        </div>
        <div className={styles.heroSkeleton}>
          <span className={styles.skeletonLine} style={{ width: "86%", height: 14 }} />
          <span className={styles.skeletonLine} style={{ width: "62%", height: 14 }} />
          <span className={styles.skeletonLine} style={{ width: "38%", height: 6 }} />
          <span className={styles.skeletonPill} />
        </div>
        <div className={styles.tileRow}>
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}

function ProductFrame() {
  return (
    <div className={styles.product}>
      <div className={styles.productSide}>
        {Array.from({ length: 4 }, (_, index) => (
          <span key={index} className={styles.skeletonLine} style={{ width: `${72 - index * 8}%` }} />
        ))}
      </div>
      <div className={styles.productMain}>
        <div className={styles.statRow}>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Sessions</span>
            <span className={styles.statValue}>24.8k</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Retention</span>
            <span className={styles.statValue}>68%</span>
          </div>
        </div>
        <div className={styles.chart}>
          {[42, 68, 55, 84, 62, 92, 74].map((height, index) => (
            <span key={index} style={{ height: `${height}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function BrandFrame() {
  return (
    <div className={styles.brand}>
      <span className={styles.brandMark}>DH</span>
      <div className={styles.brandSwatches}>
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className={styles.brandType}>
        <span className={styles.brandTypeA}>Aa</span>
        <span className={styles.brandTypeB}>Aa</span>
      </div>
    </div>
  );
}

function CreativeFrame() {
  return (
    <div className={styles.creative}>
      <div className={styles.orbitStage}>
        <span className={styles.orbitRingOuter} />
        <span className={styles.orbitRingInner} />
        <span className={styles.orbitCore} />
        <span className={styles.orbitSatellite} />
      </div>
      <div className={styles.creativeMeta}>
        <span>requestAnimationFrame</span>
        <span>60 fps</span>
      </div>
    </div>
  );
}

function AuditFrame() {
  const rows = [
    { label: "Contrast", score: "AA" },
    { label: "Focus order", score: "Fixed" },
    { label: "LCP", score: "1.8s" },
    { label: "Reduced motion", score: "Pass" },
  ];
  return (
    <div className={styles.audit}>
      <span className={styles.auditTitle}>Audit / homepage</span>
      <ul>
        {rows.map((row) => (
          <li key={row.label}>
            <span>{row.label}</span>
            <span className={styles.auditScore}>{row.score}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const VISUALS: Record<ServiceVisual, ComponentType> = {
  website: BrowserFrame,
  product: ProductFrame,
  brand: BrandFrame,
  creative: CreativeFrame,
  audit: AuditFrame,
};

/* ------------------------------------------------------ sub components ---- */

function Odometer({ value }: { value: string }) {
  const digits = value.split("");
  return (
    <>
      <span className={styles.srOnly}>{value}</span>
      <span className={styles.odometer} aria-hidden="true">
        {digits.map((digit, index) => (
          <span key={index} className={styles.odometerWindow}>
            <motion.span
              className={styles.odometerTrack}
              initial={false}
              animate={{ y: `-${Number(digit) * 10}%` }}
              transition={{ duration: 0.5, ease }}
            >
              {Array.from({ length: 10 }, (_, n) => (
                <span key={n}>{n}</span>
              ))}
            </motion.span>
          </span>
        ))}
      </span>
    </>
  );
}

function ServiceCopy({ service }: { service: Service }) {
  const Visual = VISUALS[service.visual];
  return (
    <>
      <div className={styles.copyColumn}>
        <div className={styles.masked}>
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -18, opacity: 0 }}
            transition={{ duration: 0.45, ease }}
          >
            <p className={styles.copyKicker}>Service {service.index}</p>
            <h3 className={styles.copyTitle}>{service.title}</h3>
            <p className={styles.copyBody}>{service.description}</p>
            <ul className={styles.tags}>
              {service.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </motion.div>
        </div>
        <a className={styles.copyLink} href="#projects">
          See it in the work <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
      <div className={styles.visualColumn}>
        <div className={styles.visualFrame}>
          <motion.div
            className={styles.visualInner}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.5, ease }}
          >
            <Visual />
          </motion.div>
        </div>
        <p className={styles.visualCaption}>
          {service.visual === "website" && "Layout, type and motion assembled in the browser"}
          {service.visual === "product" && "Dashboards built around the decision, not the component"}
          {service.visual === "brand" && "A mark that survives every size it is asked to be"}
          {service.visual === "creative" && "Real-time scene, driven by scroll and pointer"}
          {service.visual === "audit" && "A short list of what is actually blocking users"}
        </p>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- main ---- */

export default function ServicesSection() {
  const trackRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.35,
  });
  const progress = reducedMotion ? scrollYProgress : smoothProgress;

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.min(SERVICES.length - 1, Math.max(0, Math.floor(value * SERVICES.length)));
    setActive((prev) => (prev === next ? prev : next));
  });

  const scrollToStep = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const scrollable = track.offsetHeight - window.innerHeight;
    const target = trackTop + (scrollable * (index + 0.5)) / SERVICES.length;
    window.scrollTo({ top: target, behavior: reducedMotion ? "auto" : "smooth" });
  };

  const service = SERVICES[active];

  return (
    <section
      ref={trackRef}
      id="services"
      className={styles.track}
      aria-labelledby="services-heading"
      style={{ "--step-count": SERVICES.length } as React.CSSProperties}
    >
      <div className={styles.sticky}>
        <div className={styles.glow} aria-hidden="true" />

        <div className={styles.stickyInner}>
          <header className={styles.metaBar}>
            <span className={styles.eyebrow}>[ Services ]</span>
            <span className={styles.counter} aria-live="polite">
              <span>Service</span>
              <Odometer value={service.index} />
              <span aria-hidden="true">/ 05</span>
              <span className={styles.srOnly}>of 5</span>
            </span>
          </header>
          <div className={styles.progressTrack} aria-hidden="true">
            <motion.span className={styles.progressBar} style={{ scaleX: progress }} />
          </div>

          <h2 id="services-heading" className={styles.srHeading}>
            Services
          </h2>

          <div className={styles.stage}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={service.index}
                className={styles.copyGrid}
                initial={false}
                exit={{ opacity: 1 }}
              >
                <ServiceCopy service={service} />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className={styles.bottomBar}>
            <ol className={styles.steps}>
              {SERVICES.map((item, index) => (
                <li key={item.index}>
                  <button
                    type="button"
                    className={styles.step}
                    data-active={index === active}
                    aria-current={index === active ? "step" : undefined}
                    aria-label={`Go to service ${item.index}: ${item.title}`}
                    onClick={() => scrollToStep(index)}
                  >
                    <span className={styles.stepNumber}>{item.index}</span>
                    <span className={styles.stepLabel}>{item.title}</span>
                  </button>
                </li>
              ))}
            </ol>
            <span className={styles.scrollHint} aria-hidden="true">
              Scroll to move through
            </span>
          </div>
        </div>
      </div>

      {/* Mobile & tablet: plain stack, no sticky, no scroll trapping */}
      <div className={styles.mobileList}>
        <div className={styles.mobileMeta}>
          <span className={styles.eyebrow}>[ Services ]</span>
          <span className={styles.counter}>01 – 05</span>
        </div>
        {SERVICES.map((item) => {
          const Visual = VISUALS[item.visual];
          return (
            <motion.article
              key={item.index}
              className={styles.mobileCard}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease }}
            >
              <p className={styles.copyKicker}>Service {item.index}</p>
              <h3 className={styles.copyTitle}>{item.title}</h3>
              <p className={styles.copyBody}>{item.description}</p>
              <ul className={styles.tags}>
                {item.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <div className={styles.mobileVisual}>
                <Visual />
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
