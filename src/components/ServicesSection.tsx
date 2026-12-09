"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ComponentType } from "react";
import type { MotionValue } from "framer-motion";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import styles from "./ServicesSection.module.css";

/* ---------------------------------------------------------------- data ---- */

type ServiceVisual = "website" | "product" | "brand" | "creative" | "audit";

type Service = {
  readonly index: string;
  readonly title: string;
  readonly display: string;
  readonly description: string;
  readonly tags: readonly string[];
  readonly visual: ServiceVisual;
};

const SERVICES: readonly Service[] = [
  {
    index: "01",
    title: "Website design & development",
    display: "Website",
    description:
      "From concept to code. Fast, responsive websites built to convert and leave a lasting impression.",
    tags: ["UI/UX", "React", "Webflow", "Motion"],
    visual: "website",
  },
  {
    index: "02",
    title: "Product & app design",
    display: "App design",
    description:
      "Intuitive digital products, dashboards and mobile flows engineered for clarity and scale.",
    tags: ["Mobile apps", "SaaS", "Prototyping", "Design systems"],
    visual: "product",
  },
  {
    index: "03",
    title: "Brand identity",
    display: "Branding",
    description:
      "Distinctive visual systems, logos and guidelines built to scale from favicon to billboard.",
    tags: ["Logo design", "Typography", "Brand guidelines"],
    visual: "brand",
  },
  {
    index: "04",
    title: "Creative engineering",
    display: "Creative",
    description:
      "Interactive WebGL, micro-interactions and custom animation that lift how a product feels to use.",
    tags: ["GSAP", "Framer Motion", "Three.js"],
    visual: "creative",
  },
  {
    index: "05",
    title: "Design audits & consulting",
    display: "Audits",
    description:
      "Strategic UX reviews and frontend architecture improvements that unblock a product team.",
    tags: ["UX audit", "Performance", "Accessibility"],
    visual: "audit",
  },
] as const;

const CAPTIONS: Record<ServiceVisual, string> = {
  website: "Layout, type and motion, assembled in the browser",
  product: "Dashboards built around the decision, not the component",
  brand: "A mark that has to survive every size it is asked to be",
  creative: "Real-time scene, driven by scroll and pointer",
  audit: "A short list of what is actually blocking users",
};

const ease = [0.22, 1, 0.36, 1] as const;

/* ---------------------------------------------------------- card visuals ---- */

function BrowserCard() {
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
          <span className={styles.skeletonLine} style={{ width: "24%" }} />
          <span className={styles.skeletonLine} style={{ width: "14%" }} />
        </div>
        <span className={styles.skeletonLine} style={{ width: "88%", height: 16 }} />
        <span className={styles.skeletonLine} style={{ width: "64%", height: 16 }} />
        <span className={styles.skeletonLine} style={{ width: "40%", height: 6, marginTop: 12 }} />
        <span className={styles.skeletonPill} />
        <div className={styles.tileRow}>
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}

function ProductCard() {
  return (
    <div className={styles.product}>
      <div className={styles.productSide}>
        {Array.from({ length: 5 }, (_, index) => (
          <span key={index} className={styles.skeletonLine} style={{ width: `${76 - index * 9}%` }} />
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

function BrandCard() {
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

function CreativeCard() {
  return (
    <div className={styles.creative}>
      <div className={styles.orbitStage}>
        <span className={styles.orbitRingOuter} />
        <span className={styles.orbitRingInner} />
        <span className={styles.orbitCore} />
      </div>
      <div className={styles.creativeMeta}>
        <span>requestAnimationFrame</span>
        <span>60 fps</span>
      </div>
    </div>
  );
}

function AuditCard() {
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

const CARDS: Record<ServiceVisual, ComponentType> = {
  website: BrowserCard,
  product: ProductCard,
  brand: BrandCard,
  creative: CreativeCard,
  audit: AuditCard,
};

/* ------------------------------------------------------------- ring card ---- */

type RingCardProps = {
  service: Service;
  index: number;
  count: number;
  radius: number;
  rotation: MotionValue<number>;
  isActive: boolean;
  onSelect: () => void;
};

function RingCard({ service, index, count, radius, rotation, isActive, onSelect }: RingCardProps) {
  const step = 360 / count;
  const Card = CARDS[service.visual];

  /* Angular distance from the front of the cylinder -> focus falloff. */
  const focus = useTransform(rotation, (value) => {
    const angle = ((index * step + value) % 360 + 360) % 360;
    const distance = Math.abs(angle > 180 ? 360 - angle : angle);
    return Math.min(1, distance / 95);
  });

  const blur = useTransform(focus, [0, 1], [0, 6.5]);
  const shade = useTransform(focus, [0, 1], [0, 0.55]);
  const opacity = useTransform(focus, [0, 0.6, 1], [1, 0.7, 0.22]);

  return (
    <div
      className={styles.cardSlot}
      style={{ transform: `rotateY(${index * step}deg) translateZ(${radius}px)` }}
    >
      <motion.article
        className={styles.card}
        data-active={isActive}
        style={
          {
            opacity,
            "--focus-blur": blur,
            "--focus-shade": shade,
          } as unknown as CSSProperties
        }
        onClick={onSelect}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onSelect();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`Show service ${service.index}: ${service.title}`}
        aria-current={isActive ? "true" : undefined}
      >
        <Card />
        <span className={styles.cardShade} aria-hidden="true" />
      </motion.article>
    </div>
  );
}

/* ---------------------------------------------------------------- hero ---- */

export default function ServicesSection() {
  const trackRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 70, damping: 24, mass: 0.5 });
  const progress = reducedMotion ? scrollYProgress : smooth;

  const count = SERVICES.length;
  /* one full turn of the ring, plus a little so the last card lands front and centre */
  const rotation = useTransform(progress, [0, 1], [0, -360]);
  const wordX = useTransform(progress, [0, 1], ["6%", "-10%"]);

  useMotionValueEvent(smooth, "change", (value) => {
    const segment = 1 / count;
    const next = Math.min(count - 1, Math.max(0, Math.round(value / segment)));
    setActive((prev) => (prev === next ? prev : next));
  });

  /* -------- geometry -------- */
  const [radius, setRadius] = useState(330);
  useEffect(() => {
    const measure = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cardWidth = Math.min(440, Math.max(300, w * 0.28));
      const r = Math.max(cardWidth * 0.94, Math.min(h * 0.5, 460));
      setRadius(Math.round(r));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const cardStyle = useMemo(
    () => ({ "--card-w": "clamp(300px, 28vw, 440px)" }) as CSSProperties,
    []
  );

  const scrollToService = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const top = window.scrollY + track.getBoundingClientRect().top;
    const scrollable = track.offsetHeight - window.innerHeight;
    const target = top + (scrollable * index) / (count - 1);
    window.scrollTo({ top: target, behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <section ref={trackRef} id="services" className={styles.track} aria-labelledby="services-heading">
      <div className={styles.sticky}>
        <div className={styles.vignette} aria-hidden="true" />
        <div className={styles.grid} aria-hidden="true" />

        <div className={styles.paint} style={cardStyle}>
          {/* the giant word sits behind the cards; the ring passes in front of it */}
          <div className={styles.wordLayer} aria-hidden="true">
            <motion.span
              className={styles.word}
              key={SERVICES[active].display}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease }}
              style={reducedMotion ? undefined : { x: wordX }}
            >
              {SERVICES[active].display}
            </motion.span>
          </div>

          <div className={styles.stage}>
            <motion.div
              className={styles.ring}
              style={reducedMotion ? { rotateY: 0 } : { rotateY: rotation }}
            >
              {SERVICES.map((service, index) => (
                <RingCard
                  key={service.index}
                  service={service}
                  index={index}
                  count={count}
                  radius={radius}
                  rotation={rotation}
                  isActive={index === active}
                  onSelect={() => scrollToService(index)}
                />
              ))}
            </motion.div>
          </div>
        </div>

        {/* HUD lives outside the 3D context so it always paints above the ring */}
        <div className={styles.hud}>
          <header className={styles.meta}>
            <span className={styles.label}>[ Services ]</span>
            <span className={styles.counter} aria-live="polite">
              <span className={styles.counterLabel}>Service</span>
              <span className={styles.counterValue}>{SERVICES[active].index}</span>
              <span className={styles.counterTotal}>/ 05</span>
            </span>
          </header>

          <h2 id="services-heading" className={styles.srOnly}>
            Services
          </h2>

          <div className={styles.detail}>
            <motion.div
              key={`detail-${active}`}
              initial={reducedMotion ? false : { opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease }}
              className={styles.detailInner}
            >
              <p className={styles.detailIndex}>Service {SERVICES[active].index}</p>
              <h3 className={styles.detailTitle}>{SERVICES[active].title}</h3>
              <p className={styles.detailBody}>{SERVICES[active].description}</p>
              <ul className={styles.tags}>
                {SERVICES[active].tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </motion.div>
            <a className={styles.detailLink} href="#projects">
              See it in the work <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>

          <nav className={styles.rail} aria-label="Services">
            {SERVICES.map((service, index) => (
              <button
                key={service.index}
                type="button"
                className={styles.railItem}
                data-active={index === active}
                aria-current={index === active ? "true" : undefined}
                onClick={() => scrollToService(index)}
              >
                <span className={styles.railNumber}>{service.index}</span>
                <span className={styles.railTitle}>{service.title}</span>
              </button>
            ))}
          </nav>

          <div className={styles.footerMeta} aria-hidden="true">
            <span>{CAPTIONS[SERVICES[active].visual]}</span>
            <span className={styles.coords}>θ 000.{active + 1}° · Y +0.00</span>
          </div>
        </div>
      </div>

      {/* below 768px: plain stack, no sticky ring, no scroll trapping */}
      <div className={styles.mobile}>
        <div className={styles.mobileMeta}>
          <span className={styles.label}>[ Services ]</span>
          <span className={styles.counterTotal}>01 – 05</span>
        </div>
        {SERVICES.map((service) => {
          const Card = CARDS[service.visual];
          return (
            <motion.article
              key={service.index}
              className={styles.mobileCard}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease }}
            >
              <p className={styles.detailIndex}>Service {service.index}</p>
              <h3 className={styles.detailTitle}>{service.title}</h3>
              <p className={styles.detailBody}>{service.description}</p>
              <ul className={styles.tags}>
                {service.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <div className={styles.mobileVisual}>
                <Card />
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
