"use client";

import Image from "next/image";
import { Canvas, useFrame, useLoader, type ThreeEvent } from "@react-three/fiber";
import { ArrowUpRight, MoveUpRight } from "lucide-react";
import * as THREE from "three";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import styles from "./SelectedWorksSection.module.css";

type Work = {
  id: string;
  title: string;
  category: string;
  industry: string;
  description: string;
  image: string;
  alt: string;
  media?: string;
  video?: boolean;
  href?: string;
  status: "Open source" | "Work in progress";
};

const workImage = (filename: string) => `/images/works/${filename}-p-1080.webp`;
const workVideo = (filename: string) => `/media/${filename}`;
const workPoster = (filename: string) => `/images/works/${filename}-poster.webp`;

const WORKS: Work[] = [
  {
    id: "something-potentially-absolute", title: "Something Potentially Absolute", category: "App design", industry: "Open source",
    description: "A local-first desktop coding agent built with Rust and Tauri 2.", image: "/projects/something-potentially-absolute.png",
    alt: "Something Potentially Absolute desktop coding agent workspace", href: "https://github.com/Dev-Harry-Code/somethingPotentiallyAbsolute", status: "Open source",
  },
  { id: "rus", title: "Rus", category: "Website", industry: "Fashion", description: "E-commerce website and Instagram post for a luxury fashion label.", image: workImage("rus"), alt: "Rus project visual", status: "Work in progress" },
  { id: "verden", title: "Verden", category: "Website", industry: "Energy", description: "Website, brand system and Instagram post for a renewable energy company.", image: workImage("verden"), alt: "Verden project visual", status: "Work in progress" },
  { id: "arcmail", title: "Arcmail", category: "Website", industry: "Email marketing", description: "Dark website for an email marketing platform that works from the CRM.", image: workImage("arcmail"), alt: "Arcmail project visual", status: "Work in progress" },
  { id: "james-holt", title: "James Holt", category: "Website", industry: "Portfolio", description: "Portfolio website and book page for an art director, with an Instagram carousel.", image: workImage("james-holt"), alt: "James Holt project visual", status: "Work in progress" },
  { id: "monolith", title: "Monolith", category: "Branding", industry: "Music", description: "Brutalist identity, gig posters, social media and website for a music label.", image: workImage("monolith"), alt: "Monolith project visual", status: "Work in progress" },
  { id: "montreval", title: "Montreval", category: "Branding", industry: "Golf club", description: "Brand identity, prospectus, social media and website for a heritage country club.", image: workImage("montreval-v2"), alt: "Montreval project visual", status: "Work in progress" },
  { id: "urbanova", title: "Urbanova", category: "Branding", industry: "Real estate", description: "Brand identity, website, brochure and social media for a real estate agency.", image: workImage("urbanova"), alt: "Urbanova project visual", status: "Work in progress" },
  { id: "kiosk", title: "KIOSK", category: "Website", industry: "Beverage", description: "Four-page website for a fruit soda in four flavours, loud pink, lime and yellow.", image: workPoster("kiosk"), media: workVideo("kiosk-home.mp4"), video: true, alt: "KIOSK video poster", status: "Work in progress" },
  { id: "auralee", title: "Auralee", category: "Website", industry: "Fashion", description: "Website for a Tokyo clothing label, with campaign pages and a responsive layout.", image: workImage("auralee"), alt: "Auralee project visual", status: "Work in progress" },
  { id: "aurel-vance", title: "Aurel Vance", category: "Website", industry: "Photography", description: "Portfolio website for a photographer, laid out like a printed contact sheet.", image: workImage("aurel-vance"), alt: "Aurel Vance project visual", status: "Work in progress" },
  { id: "stonehaven", title: "StoneHaven", category: "Website", industry: "Finance", description: "Website for a wealth manager, lit by teal glass and a classic serif.", image: workImage("stonehaven"), alt: "StoneHaven project visual", status: "Work in progress" },
  { id: "creagen-hayes", title: "Creagen Hayes", category: "Branding", industry: "Portfolio", description: "Personal brand and portfolio website for a creative director.", image: workImage("creagen-hayes"), alt: "Creagen Hayes project visual", status: "Work in progress" },
  { id: "lima-ai", title: "Lima AI", category: "Website", industry: "AI", description: "Marketing website and visual system for an AI productivity workspace.", image: workImage("lima-ai"), alt: "Lima AI project visual", status: "Work in progress" },
  { id: "ordin", title: "Ordin", category: "Branding", industry: "AI", description: "Logo, identity, deck and social feed for a government AI analytics company.", image: workPoster("ordin"), media: workVideo("27776031_Ordin.mp4"), video: true, alt: "Ordin video poster", status: "Work in progress" },
  { id: "weyve", title: "Weyve", category: "Branding", industry: "Wealth", description: "Brand identity, presentation deck and social media for a wealth platform that moves with you.", image: workImage("weyve"), alt: "Weyve project visual", status: "Work in progress" },
  { id: "floware", title: "Floware", category: "App design", industry: "Warehouse", description: "Dashboard and landing page for a robotic warehouse.", image: workImage("floware"), alt: "Floware project visual", status: "Work in progress" },
  { id: "outverge", title: "Outverge", category: "Branding", industry: "Sportswear", description: "Forest-green identity and Instagram feed for an outdoor sportswear brand.", image: workImage("outverge"), alt: "Outverge project visual", status: "Work in progress" },
  { id: "lago", title: "Lago", category: "Website", industry: "Interior", description: "Website for a modern interior and furniture studio, with an Instagram carousel.", image: workPoster("lago"), media: workVideo("27691125_LAGO.mp4"), video: true, alt: "Lago video poster", status: "Work in progress" },
  { id: "axiss", title: "AXISS", category: "Branding", industry: "Architecture", description: "Brand identity, presentation deck and social media for an architecture studio, drawn like a set of plans.", image: workImage("axiss"), alt: "AXISS project visual", status: "Work in progress" },
  { id: "aerium", title: "Aerium", category: "App design", industry: "Smart home", description: "Website and mobile app for a smart home climate system, in dark glass.", image: workImage("aerium"), alt: "Aerium project visual", status: "Work in progress" },
  { id: "fleetly", title: "Fleetly", category: "App design", industry: "Car rental", description: "Management dashboard for a car rental fleet, with an Instagram carousel.", image: workImage("fleetly"), alt: "Fleetly project visual", status: "Work in progress" },
  { id: "mavelle", title: "Mavelle", category: "Branding", industry: "Fragrance", description: "Visual identity and campaign for a perfume house and its first scent.", image: workPoster("mavelle"), media: workVideo("mavelle-slide-01.mp4"), video: true, alt: "Mavelle video poster", status: "Work in progress" },
  { id: "omni-agent", title: "Omni Agent", category: "Website", industry: "AI", description: "Website and dashboard for an AI copilot that works the way you ask: in a sentence.", image: workImage("omni-agent"), alt: "Omni Agent project visual", status: "Work in progress" },
  { id: "elios", title: "Elios", category: "Website", industry: "Logistics", description: "Website and visual system for a freight and shipping company, built from the container yard up.", image: workPoster("elios"), media: workVideo("27602125_Elios.mp4"), video: true, alt: "Elios video poster", status: "Work in progress" },
  { id: "nexwell", title: "Nexwell", category: "Website", industry: "Wellness", description: "Website and Instagram post for a daily supplement brand.", image: workImage("nexwell"), alt: "Nexwell project visual", status: "Work in progress" },
  { id: "loire", title: "Loire", category: "Website", industry: "Tennis", description: "Three-page website for a private tennis coaching studio: court green, motion-blurred photography, one thin headline.", image: workImage("loire"), alt: "Loire project visual", status: "Work in progress" },
  { id: "seon-clinic", title: "Seon Clinic", category: "Website", industry: "Skin clinic", description: "Three-page website for a skin clinic: warm photographs, plain headlines and a plan drawn as a circle.", image: workImage("seon-clinic"), alt: "Seon Clinic project visual", status: "Work in progress" },
  { id: "gravixpoint", title: "GravixPoint", category: "Website", industry: "Construction", description: "Website and Instagram post for an industrial construction company, drawn like a plan.", image: workImage("gravixpoint"), alt: "GravixPoint project visual", status: "Work in progress" },
  { id: "morgana", title: "Morgana", category: "Branding", industry: "Crypto", description: "Brand identity, website, pitch deck and social media for a crypto trading platform.", image: workImage("morgana"), alt: "Morgana project visual", status: "Work in progress" },
  { id: "syntra", title: "Syntra", category: "Website", industry: "AI", description: "Website, brand identity, pitch deck and social media for an AI agent platform.", image: workImage("syntra"), alt: "Syntra project visual", status: "Work in progress" },
  { id: "ovia", title: "OVIA", category: "Website", industry: "Wellness", description: "Website for a yoga and pilates studio: warm light, a flared serif and one olive green.", image: workPoster("ovia"), media: workVideo("ovia-home.mp4"), video: true, alt: "OVIA video poster", status: "Work in progress" },
  { id: "rushr", title: "RUSHR", category: "Branding", industry: "Energy drink", description: "Brand identity, can, six-pack carrier and social posts for an energy drink built for people who never sit still.", image: workImage("rushr"), alt: "RUSHR project visual", status: "Work in progress" },
];

const FILTERS = ["Website", "Branding", "App design", "Social media", "Graphic design"];
const imageForSphere = (work: Work) => work.image;

type SphereControls = { dragging: boolean; x: number; y: number; vx: number; vy: number; rotationX: number; rotationY: number };

function SphereCard({ work, index, onHover }: { work: Work; index: number; onHover: (work: Work | null) => void }) {
  const texture = useLoader(THREE.TextureLoader, imageForSphere(work));
  const displayTexture = useMemo(() => {
    const copy = texture.clone();
    copy.colorSpace = THREE.SRGBColorSpace;
    copy.anisotropy = 4;
    copy.needsUpdate = true;
    return copy;
  }, [texture]);
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const position = useMemo(() => {
    const rows = 4;
    const perRow = Math.ceil(WORKS.length / rows);
    const row = Math.floor(index / perRow);
    const col = index % perRow;
    const latitude = (row - 1.5) * 0.34;
    const longitude = ((col + (row % 2) * 0.48) / perRow) * Math.PI * 2;
    const radius = 9.4;
    const point = new THREE.Vector3(
      radius * Math.cos(latitude) * Math.sin(longitude),
      radius * Math.sin(latitude),
      -radius * Math.cos(latitude) * Math.cos(longitude),
    );
    return { point };
  }, [index]);

  useEffect(() => () => displayTexture.dispose(), [displayTexture]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const parentRotation = meshRef.current.parent?.quaternion ?? new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(parentRotation.clone().invert());
    const inward = position.point.clone().negate().normalize();
    up.addScaledVector(inward, -up.dot(inward)).normalize();
    const right = up.clone().cross(inward).normalize();
    meshRef.current.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, inward));
    const target = materialRef.current?.userData.hovered ? 1.08 : 1;
    meshRef.current.scale.lerp(new THREE.Vector3(target, target, 1), 1 - Math.exp(-delta * 10));
  });

  const handleOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    if (materialRef.current) materialRef.current.userData.hovered = true;
    onHover(work);
  };
  const handleOut = () => {
    if (materialRef.current) materialRef.current.userData.hovered = false;
    onHover(null);
  };

  return (
    <mesh ref={meshRef} position={position.point} onPointerOver={handleOver} onPointerOut={handleOut}>
      <planeGeometry args={[3.65, 2.45]} />
      <meshBasicMaterial ref={materialRef} map={displayTexture} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
}

function GlobeScene({ controls, onHover }: { controls: React.MutableRefObject<SphereControls>; onHover: (work: Work | null) => void }) {
  const globeRef = useRef<THREE.Group>(null);
  const controlsState = useRef(controls.current);
  const lineMaterial = useMemo(() => new THREE.LineBasicMaterial({ color: "#818187", transparent: true, opacity: 0.13 }), []);
  const guideGeometry = useMemo(() => new THREE.SphereGeometry(9.35, 48, 28), []);

  useFrame((_, delta) => {
    const globe = globeRef.current;
    const state = controlsState.current;
    if (!globe) return;
    if (!state.dragging) {
      state.rotationY += state.vx * delta;
      state.rotationX += state.vy * delta;
      state.vx *= Math.exp(-delta * 2.3);
      state.vy *= Math.exp(-delta * 2.6);
      state.rotationY += delta * 0.035;
    }
    state.rotationX = THREE.MathUtils.clamp(state.rotationX, -0.68, 0.68);
    globe.rotation.set(state.rotationX, state.rotationY, 0);
  });

  return (
    <group ref={globeRef}>
      <mesh geometry={guideGeometry}>
        <meshBasicMaterial color="#a0a0a7" wireframe transparent opacity={0.055} />
      </mesh>
      {WORKS.map((work, index) => <SphereCard key={work.id} work={work} index={index} onHover={onHover} />)}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[9.35, 0.007, 4, 96]} />
        <primitive object={lineMaterial} attach="material" />
      </mesh>
      <mesh rotation={[0, 0, 0]}>
        <torusGeometry args={[9.35, 0.007, 4, 96]} />
        <primitive object={lineMaterial} attach="material" />
      </mesh>
    </group>
  );
}

function SphereView({ hovered, setHovered, onClose }: { hovered: Work | null; setHovered: (work: Work | null) => void; onClose: () => void }) {
  const hoveredIndex = hovered ? WORKS.findIndex((work) => work.id === hovered.id) + 1 : 0;
  const controls = useRef<SphereControls>({ dragging: false, x: 0, y: 0, vx: 0, vy: 0, rotationX: 0, rotationY: 0 });
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.target instanceof HTMLElement && event.target.closest("button, a")) return;
    controls.current.dragging = true;
    controls.current.x = event.clientX;
    controls.current.y = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = controls.current;
    if (!state.dragging) return;
    const dx = event.clientX - state.x;
    const dy = event.clientY - state.y;
    state.x = event.clientX;
    state.y = event.clientY;
    state.rotationY += dx * 0.004;
    state.rotationX += dy * 0.003;
    state.vx = dx * 0.018;
    state.vy = dy * 0.013;
  };
  const stopDragging = () => { controls.current.dragging = false; };

  return (
    <div className={styles.sphere} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={stopDragging} onPointerCancel={stopDragging}>
      <div className={styles.sphereTop}>
        <p className={styles.sphereLabel}>Selected works · {WORKS.length} projects</p>
        <button type="button" className={styles.sphereClose} onClick={onClose}>Close 360° <span aria-hidden="true">×</span></button>
      </div>
      <div className={styles.globe} aria-hidden="true">
        <Canvas camera={{ position: [0, 0, 0], fov: 66, near: 0.1, far: 80 }} dpr={[1, 1.35]} gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}>
          <Suspense fallback={null}>
            <GlobeScene controls={controls} onHover={setHovered} />
          </Suspense>
        </Canvas>
      </div>
      <div className={styles.orbitReticle} aria-hidden="true"><span /><i /></div>
      <p className={styles.sphereHint}>DRAG TO EXPLORE</p>
      {hovered && (
        <div className={styles.sphereReadout}>
          <p>PROJECT {String(hoveredIndex).padStart(2, "0")} / {WORKS.length} · {hovered.category.toUpperCase()}</p>
          <strong>{hovered.title}</strong>
          <span>{hovered.description}</span>
          {hovered.href && <a href={hovered.href} target="_blank" rel="noreferrer">Open project <ArrowUpRight size={14} /></a>}
          {!hovered.href && <small>WORK IN PROGRESS</small>}
        </div>
      )}
    </div>
  );
}

function WorkCard({ work, index }: { work: Work; index: number }) {
  const media = work.video && work.media ? (
    <video className={styles.cardImage} src={work.media} autoPlay muted loop playsInline poster={work.image} />
  ) : (
    <Image src={work.image} alt={work.alt} fill unoptimized={work.image.startsWith("https://")} sizes="(max-width: 700px) 100vw, 45vw" className={styles.cardImage} />
  );
  const content = (
    <>
      <div className={styles.cardMedia}>
        {media}
        <canvas className={styles.pixelCanvas} aria-hidden="true" data-pixel-canvas />
        <span className={styles.conceptFrame} aria-hidden="true" />
        <span className={styles.cardStatus}>{work.status}</span>
        <span className={styles.cardDetail}>{work.href ? "See detail" : "In progress"}{work.href && <MoveUpRight aria-hidden="true" />}</span>
      </div>
      <div className={styles.cardMeta}>
        <h3 className={styles.cardName}>{work.title}</h3>
        <div className={styles.tags}><span>{work.category}</span><span>{work.industry}</span></div>
        <p className={styles.cardDescription}>{work.description}</p>
      </div>
    </>
  );
  const className = `${styles.card} ${index % 2 ? styles.cardOffset : ""}`;
  return work.href ? <a className={className} href={work.href} target="_blank" rel="noreferrer" aria-label={`Open ${work.title} repository on GitHub`}>{content}</a> : <article className={className}>{content}</article>;
}

function startPixelReveal(card: HTMLElement): (() => void) | undefined {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = card.querySelector<HTMLCanvasElement>("[data-pixel-canvas]");
  const media = card.querySelector<HTMLImageElement | HTMLVideoElement>("img, video");
  if (!canvas || !media) return;

  const context = canvas.getContext("2d", { alpha: false });
  if (!context) return;

  let frame = 0;
  let cancelled = false;
  let startedAt = 0;
  let lastStep = -1;
  const duration = 1600;
  const pixelSteps = [18, 26, 38, 54, 76, 104, 142, 192, 260, 340, 440, 560, 720];

  const draw = (step: number) => {
    const sourceWidth = media instanceof HTMLVideoElement ? media.videoWidth : media.naturalWidth;
    const sourceHeight = media instanceof HTMLVideoElement ? media.videoHeight : media.naturalHeight;
    if (!sourceWidth || !sourceHeight || (media instanceof HTMLVideoElement && media.readyState < HTMLMediaElement.HAVE_CURRENT_DATA)) return false;

    const bounds = canvas.getBoundingClientRect();
    if (bounds.width < 1 || bounds.height < 1) return false;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);
    const targetWidth = Math.max(1, Math.round(bounds.width * pixelRatio));
    const targetHeight = Math.max(1, Math.round(bounds.height * pixelRatio));
    const width = Math.min(targetWidth, pixelSteps[step]);
    const height = Math.min(targetHeight, Math.max(1, Math.round(width * bounds.height / bounds.width)));
    const targetRatio = bounds.width / bounds.height;
    const sourceRatio = sourceWidth / sourceHeight;
    let cropX = 0;
    let cropY = 0;
    let cropWidth = sourceWidth;
    let cropHeight = sourceHeight;

    if (sourceRatio > targetRatio) {
      cropWidth = sourceHeight * targetRatio;
      cropX = (sourceWidth - cropWidth) * 0.5;
    } else {
      cropHeight = sourceWidth / targetRatio;
      cropY = (sourceHeight - cropHeight) * 0.5;
    }

    canvas.width = width;
    canvas.height = height;
    context.imageSmoothingEnabled = false;
    context.drawImage(media, cropX, cropY, cropWidth, cropHeight, 0, 0, width, height);
    return true;
  };

  const animate = (time: number) => {
    if (cancelled) return;
    if (!startedAt) startedAt = time;
    const progress = Math.min((time - startedAt) / duration, 1);
    const step = Math.min(pixelSteps.length - 1, Math.floor(progress * (pixelSteps.length - 1)));

    if (step !== lastStep && draw(step)) {
      lastStep = step;
      canvas.dataset.active = "true";
    }

    if (progress < 1) {
      frame = requestAnimationFrame(animate);
    } else {
      draw(pixelSteps.length - 1);
      canvas.dataset.active = "false";
    }
  };

  const begin = () => {
    if (cancelled || lastStep !== -1) return;
    if (!draw(0)) return;
    lastStep = 0;
    canvas.dataset.active = "true";
    frame = requestAnimationFrame(animate);
  };

  const loadEvent = media instanceof HTMLVideoElement ? "loadeddata" : "load";
  media.addEventListener(loadEvent, begin, { once: true });
  media.addEventListener("error", () => { canvas.dataset.active = "false"; }, { once: true });
  begin();

  return () => {
    cancelled = true;
    cancelAnimationFrame(frame);
    media.removeEventListener(loadEvent, begin);
    canvas.dataset.active = "false";
  };
}

export default function SelectedWorksSection() {
  const [filter, setFilter] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"grid" | "sphere">("grid");
  const [hovered, setHovered] = useState<Work | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const visibleWorks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return WORKS.filter((work) => {
      const matchesCategory = !filter || work.category === filter;
      const searchText = `${work.title} ${work.category} ${work.industry} ${work.description}`.toLowerCase();
      return matchesCategory && (!normalizedQuery || searchText.includes(normalizedQuery));
    });
  }, [filter, query]);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const pixelRevealCleanups: Array<() => void> = [];
    const nodes = root.querySelectorAll<HTMLElement>("[data-reveal]");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const node = entry.target as HTMLElement;
          node.dataset.visible = "true";
          const cleanup = startPixelReveal(node);
          if (cleanup) pixelRevealCleanups.push(cleanup);
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -4% 0px" });
    nodes.forEach((node, index) => {
      node.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 75}ms`);
      observer.observe(node);
    });
    return () => {
      observer.disconnect();
      pixelRevealCleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  const leftColumn = visibleWorks.filter((_, index) => index % 2 === 0);
  const rightColumn = visibleWorks.filter((_, index) => index % 2 === 1);
  const releasedCount = visibleWorks.filter((work) => work.href).length;

  return (
    <section ref={sectionRef} id="selected-works" className={styles.section} aria-labelledby="selected-works-title">
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow} data-reveal>[ Works ]</p>
          <h2 id="selected-works-title" className={styles.title} data-reveal><span>Selected</span><span>works.</span></h2>
          <p className={styles.intro} data-reveal>Websites, brand identities and apps, each one built to set its owner apart.</p>
          <div className={styles.toolbar} data-reveal>
            <div className={styles.filters} aria-label="Filter works by category">
              {FILTERS.map((item) => (
                <button key={item} type="button" className={`${styles.filter} ${filter === item ? styles.filterActive : ""}`} aria-pressed={filter === item} onClick={() => setFilter(filter === item ? null : item)}>{item}</button>
              ))}
              <label className={styles.searchLabel}>
                <span className={styles.srOnly}>Search works</span>
                <input className={styles.search} type="search" placeholder="Search works" value={query} onChange={(event) => setQuery(event.target.value)} />
              </label>
            </div>
            <div className={styles.views} aria-label="Choose works view">
              <button type="button" className={view === "grid" ? styles.viewActive : ""} aria-pressed={view === "grid"} onClick={() => setView("grid")}>Grid</button>
              <button type="button" className={view === "sphere" ? styles.viewActive : ""} aria-pressed={view === "sphere"} onClick={() => { setHovered(null); setView("sphere"); }}>360° view</button>
            </div>
          </div>
        </header>

        <div className={styles.workGrid}>
          <div className={styles.workColumn}>{leftColumn.map((work) => <div key={work.id} data-reveal><WorkCard work={work} index={WORKS.indexOf(work)} /></div>)}</div>
          <div className={`${styles.workColumn} ${styles.workColumnRight}`}>{rightColumn.map((work) => <div key={work.id} data-reveal><WorkCard work={work} index={WORKS.indexOf(work)} /></div>)}</div>
          {visibleWorks.length === 0 && <p className={styles.empty}>No projects match this filter — try another one.</p>}
        </div>
        <p className={styles.count}>{String(visibleWorks.length).padStart(2, "0")} PROJECTS · {String(releasedCount).padStart(2, "0")} RELEASED / {String(visibleWorks.length - releasedCount).padStart(2, "0")} IN PROGRESS</p>
      </div>
      {view === "sphere" && <SphereView hovered={hovered} setHovered={setHovered} onClose={() => { setHovered(null); setView("grid"); }} />}
    </section>
  );
}
