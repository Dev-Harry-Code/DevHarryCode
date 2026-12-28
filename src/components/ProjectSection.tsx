"use client";
import React, { useRef, useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { GlassSurface } from '@/components/LiquidGlass/LiquidGlass';
import { handleImageError } from '@/lib/mediaFallback';
import { StaggerReveal } from '@/components/TransitionMotion';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { motion, AnimatePresence, useMotionValue, useSpring, useMotionTemplate, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';

export interface Project {
  id: number;
  title: string;
  category: string;
  description: string;
  fullDetails: string;
  tags: string[];
  imageUrl: string;
  bentoSpan: string;
  hoverVariant: 'tilt' | 'borderPulse' | 'verticalLift' | 'scaleRotate' | 'colorSweep';
}

const PROJECTS: Project[] = [
  {
    id: 1,
    title: 'Neural Vision Engine',
    category: 'AI / Machine Learning',
    description: 'A browser-based computer vision concept focused on responsive, local inference.',
    fullDetails: 'Concept direction for an in-browser vision tool that explores local, responsive inference across camera feeds.',
    tags: ['WebGPU', 'TypeScript', 'TensorFlow.js', 'Three.js'],
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop',
    bentoSpan: 'col-span-12 lg:col-span-8 row-span-2',
    hoverVariant: 'tilt',
  },
  {
    id: 2,
    title: 'Aetherium Protocol',
    category: 'Web3 & Security',
    description: 'A privacy-first identity concept built around zero-knowledge proofs and multi-chain access.',
    fullDetails: 'Concept direction for a privacy-first identity layer using zero-knowledge proofs across multiple chains.',
    tags: ['Solidity', 'ZK-SNARKs', 'Next.js', 'Ethers.js'],
    imageUrl: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?q=80&w=1000&auto=format&fit=crop',
    bentoSpan: 'col-span-12 lg:col-span-4 row-span-1',
    hoverVariant: 'borderPulse',
  },
  {
    id: 3,
    title: 'Chronos Design System',
    category: 'UI / UX Framework',
    description: 'A component-system concept for dense, real-time financial dashboards.',
    fullDetails: 'Concept direction for a compact interface system for dense, real-time financial dashboards.',
    tags: ['React', 'TailwindCSS', 'Radix UI', 'Storybook'],
    imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1000&auto=format&fit=crop',
    bentoSpan: 'col-span-12 md:col-span-6 lg:col-span-4 row-span-1',
    hoverVariant: 'verticalLift',
  },
  {
    id: 4,
    title: 'Vortex Audio Synthesizer',
    category: 'WebAudio & WASM',
    description: 'A spatial sound-design concept exploring browser audio and WebAssembly.',
    fullDetails: 'Concept direction for spatial sound creation built around browser audio and WebAssembly.',
    tags: ['WebAssembly', 'C++', 'WebAudio API', 'Three.js'],
    imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1000&auto=format&fit=crop',
    bentoSpan: 'col-span-12 md:col-span-6 lg:col-span-6 row-span-1',
    hoverVariant: 'scaleRotate',
  },
  {
    id: 5,
    title: 'Solstice Generative Engine',
    category: 'Generative Art',
    description: 'A generative-art concept shaped by fluid movement and shader-based visuals.',
    fullDetails: 'Concept direction for a generative art tool using fluid motion and custom shader effects.',
    tags: ['GLSL', 'Canvas API', 'Math Physics', 'React'],
    imageUrl: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?q=80&w=1000&auto=format&fit=crop',
    bentoSpan: 'col-span-12 lg:col-span-6 row-span-1',
    hoverVariant: 'colorSweep',
  },
];

const ShaderPlane: React.FC<{
  targetMouse: React.MutableRefObject<THREE.Vector2>;
  pointerInside: React.MutableRefObject<boolean>;
  invalidateRef: React.MutableRefObject<(() => void) | null>;
}> = ({ targetMouse, pointerInside, invalidateRef }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const { viewport, size, invalidate } = useThree();

  useEffect(() => {
    invalidateRef.current = invalidate;
    invalidate();
    return () => {
      invalidateRef.current = null;
    };
  }, [invalidate, invalidateRef]);

  const uniforms = useMemo(
    () => ({
      u_aspect: { value: size.width / Math.max(size.height, 1) },
      u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
      u_pointerVisibility: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const lastSizeRef = useRef({ w: 0, h: 0 });

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const mat = meshRef.current.material as THREE.ShaderMaterial;
    mat.uniforms.u_mouse.value.copy(targetMouse.current);
    const visibilityTarget = pointerInside.current ? 1 : 0;
    const currentVis = mat.uniforms.u_pointerVisibility.value;
    const nextVis = THREE.MathUtils.damp(currentVis, visibilityTarget, 10, Math.min(delta, 0.05));
    mat.uniforms.u_pointerVisibility.value = nextVis;

    if (lastSizeRef.current.w !== size.width || lastSizeRef.current.h !== size.height) {
      lastSizeRef.current.w = size.width;
      lastSizeRef.current.h = size.height;
      mat.uniforms.u_aspect.value = size.width / Math.max(size.height, 1);
    }

    if (pointerInside.current || nextVis > 0.003) {
      invalidate();
    } else if (nextVis !== 0) {
      mat.uniforms.u_pointerVisibility.value = 0;
    }
  });

  const vertexShader = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    precision mediump float;

    uniform float u_aspect;
    uniform vec2 u_mouse;
    uniform float u_pointerVisibility;
    varying vec2 vUv;

    void main() {
      vec2 st = vUv;
      st.x *= u_aspect;

      vec2 gridCoord = st * 32.0;
      vec2 gridUv = fract(gridCoord);

      float intensity = 0.0;
      if (u_pointerVisibility > 0.003) {
        vec2 m = u_mouse;
        m.x *= u_aspect;
        vec2 tileCenter = (floor(gridCoord) + 0.5) / 32.0;
        vec2 diff = tileCenter - m;
        float distSq = dot(diff, diff);
        float glowRadius = mix(0.08, 0.5, u_pointerVisibility);
        float glowRadiusSq = glowRadius * glowRadius;
        if (distSq < glowRadiusSq) {
          float t = sqrt(distSq) / glowRadius;
          intensity = smoothstep(1.0, 0.0, t);
          intensity = intensity * intensity * u_pointerVisibility;
        }
      }

      float border = step(0.03, gridUv.x) * step(0.03, gridUv.y) * step(gridUv.x, 0.97) * step(gridUv.y, 0.97);

      vec3 baseColor = vec3(0.02, 0.02, 0.05);
      vec3 activeColor = vec3(0.5, 0.65, 1.0);

      vec3 finalColor = mix(baseColor, activeColor, intensity);
      float alpha = (1.0 - border) * 0.08 + intensity * 0.55;

      gl_FragColor = vec4(finalColor, alpha);
    }
  `;

  return (
    <mesh ref={meshRef} scale={[viewport.width, viewport.height, 1]}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
};

export const ProjectSection: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const targetMouse = useRef(new THREE.Vector2(0.5, 0.5));
  const pointerInside = useRef(false);
  const invalidateRef = useRef<(() => void) | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const contentY = useTransform(scrollYProgress, [0, 0.22, 0.72, 1], [90, 0, 0, -90]);
  const contentTilt = useTransform(scrollYProgress, [0, 0.22, 0.75, 1], [-6, 0, 0, 7]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.14, 0.82, 1], [0, 1, 1, 0.72]);
  const backgroundY = useTransform(scrollYProgress, [0, 1], [-55, 55]);
  const backgroundOpacity = useTransform(scrollYProgress, [0, 0.16, 0.82, 1], [0, 0.72, 0.72, 0.3]);
  const headingY = useTransform(scrollYProgress, [0, 1], [32, -32]);
  const [canvasVisible, setCanvasVisible] = useState(false);
  const [isMobileDevice, setIsMobileDevice] = useState(false);
  const isScrolling = useRef(false);
  const scrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(pointer: coarse)");
    const updateMobile = () => {
      setIsMobileDevice(mobileQuery.matches || window.innerWidth < 768);
    };
    updateMobile();
    mobileQuery.addEventListener("change", updateMobile);
    return () => mobileQuery.removeEventListener("change", updateMobile);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      isScrolling.current = true;
      if (scrollTimer.current) clearTimeout(scrollTimer.current);
      scrollTimer.current = setTimeout(() => {
        isScrolling.current = false;
      }, 90);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (scrollTimer.current) clearTimeout(scrollTimer.current);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => setCanvasVisible(entry.isIntersecting),
      { rootMargin: '120px 0px', threshold: 0.01 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isScrolling.current || e.pointerType === "touch") return;
    pointerInside.current = true;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = 1.0 - (e.clientY - rect.top) / rect.height;
    targetMouse.current.set(x, y);
    invalidateRef.current?.();
  };

  const handlePointerLeave = () => {
    pointerInside.current = false;
    invalidateRef.current?.();
  };

  return (
    <section 
      ref={sectionRef}
      id="projects"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="dark relative min-h-screen w-full scroll-mt-24 bg-[#05070b] px-6 py-24 text-foreground select-none [mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)] [WebkitMaskImage:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)] md:px-10"
    >
      <motion.div data-project-background style={reducedMotion ? undefined : { y: backgroundY, opacity: backgroundOpacity }} className="absolute inset-x-0 -inset-y-16 pointer-events-none z-0">
        <Canvas
          frameloop={canvasVisible ? "demand" : "never"}
          dpr={isMobileDevice ? 1 : [1, 1.25]}
          camera={{ position: [0, 0, 1] }}
          gl={{
            alpha: true,
            antialias: false,
            powerPreference: isMobileDevice ? "low-power" : "default",
          }}
          style={{ display: "block" }}
        >
          <ShaderPlane
            targetMouse={targetMouse}
            pointerInside={pointerInside}
            invalidateRef={invalidateRef}
          />
        </Canvas>
      </motion.div>

      <div className="relative z-10 mx-auto max-w-[1440px]">
        <motion.div data-project-heading style={reducedMotion ? undefined : { y: headingY, opacity: contentOpacity }} className="mb-[clamp(3rem,7vw,6rem)] grid max-w-6xl gap-8 border-b border-white/12 pb-8 md:grid-cols-[minmax(0,1fr)_minmax(18rem,.62fr)] md:items-end">
          <div>
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[.22em] text-cyan-200/70">02 / Planned builds · 05 directions</p>
            <motion.h2
              className="font-nav text-[clamp(3.5rem,7vw,7rem)] font-semibold leading-[.92] tracking-[-.055em] text-white"
            >
              <StaggerReveal>
                <span className="t-stagger-line t-stagger-line--1">Featured works</span>
              </StaggerReveal>
            </motion.h2>
          </div>
          <motion.p 
            className="max-w-xl text-[clamp(1rem,1.25vw,1.2rem)] leading-relaxed text-white/70 md:justify-self-end"
          >
            <StaggerReveal>
              <span className="t-stagger-line t-stagger-line--1">
                Five ideas on the build list, spanning AI, product interfaces, sound, and generative art.
              </span>
            </StaggerReveal>
          </motion.p>
        </motion.div>

        <motion.div data-project-parallax style={reducedMotion ? undefined : { y: contentY, rotateX: contentTilt, opacity: contentOpacity, transformPerspective: 1400 }} className="grid grid-cols-12 gap-[clamp(1rem,2vw,1.5rem)] auto-rows-[clamp(200px,27svh,280px)]">
          {PROJECTS.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              reducedMotion={reducedMotion}
              onSelect={() => setSelectedProject(project)}
            />
          ))}
        </motion.div>
      </div>

      <AnimatePresence>
        {selectedProject && (
          <Modal project={selectedProject} onClose={() => setSelectedProject(null)} />
        )}
      </AnimatePresence>
    </section>
  );
};

interface CardProps {
  project: Project;
  index: number;
  reducedMotion: boolean | null;
  onSelect: () => void;
}

const ProjectCard: React.FC<CardProps> = ({ project, index, reducedMotion, onSelect }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const compactContent = index === 2;

  // High-performance hardware accelerated Framer Motion Values
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth springs for fluid, physical tilt motion
  const rotateX = useSpring(useMotionValue(0), { stiffness: 220, damping: 22 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 220, damping: 22 });

  // Dynamic radial gradient background evaluated purely on GPU layer
  const glowBg = useMotionTemplate`radial-gradient(350px circle at ${mouseX}px ${mouseY}px, rgba(255, 255, 255, 0.18), transparent 80%)`;

  const handleBurstEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType === "touch") return;
    const cardBounds = event.currentTarget.getBoundingClientRect();
    const centerX = cardBounds.left + cardBounds.width / 2;
    const centerY = cardBounds.top + cardBounds.height / 2;

    event.currentTarget.querySelectorAll<HTMLElement>("[data-hover-burst]").forEach((element) => {
      const bounds = element.getBoundingClientRect();
      const directionX = (bounds.left + bounds.width / 2 - centerX) / Math.max(cardBounds.width / 2, 1);
      const directionY = (bounds.top + bounds.height / 2 - centerY) / Math.max(cardBounds.height / 2, 1);
      const distance = Math.min(1, Math.hypot(directionX, directionY));

      element.style.setProperty("--burst-x", `${Math.round(directionX * 10)}px`);
      element.style.setProperty("--burst-y", `${Math.round(directionY * 10)}px`);
      element.style.setProperty("--burst-z", `${Math.round(22 + distance * 10)}px`);
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || !cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    mouseX.set(x);
    mouseY.set(y);

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    rotateX.set(((y - centerY) / centerY) * -7);
    rotateY.set(((x - centerX) / centerX) * 7);
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerEnter={handleBurstEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handleMouseLeave}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Open details for ${project.title}`}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ delay: Math.min(index * 0.05, 0.2), duration: 0.45, ease: 'easeOut' }}
      whileHover={reducedMotion ? undefined : {
        scale: 1.012,
        zIndex: 30,
        transition: { type: 'spring', stiffness: 220, damping: 24 },
      }}
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
        perspective: 950,
      }}
      className={`
        ${project.bentoSpan}
        focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-100
        liquid-glass-3d relative group cursor-pointer overflow-visible rounded-2xl border border-white/15 bg-[#07090d] flex flex-col justify-between
        transition-[border-color,box-shadow] duration-500 ease-out
        hover:border-cyan-100/60 hover:shadow-[0_34px_100px_rgba(16,185,220,0.18),0_24px_80px_rgba(0,0,0,0.6)]
      `}
    >
      <div 
        className="absolute inset-0 z-0 overflow-hidden transition-transform duration-500 ease-out group-hover:[transform:translateZ(-20px)]"
        style={{
          transformStyle: 'preserve-3d',
          clipPath: 'inset(0 round 1rem)',
          willChange: 'transform',
        }}
      >
        <Image
          src={project.imageUrl}
          alt={project.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 66vw, 900px"
          className="w-full h-full object-cover object-center opacity-40 saturate-[.78] group-hover:opacity-60 group-hover:scale-[1.04] transition-all duration-700 ease-out"
          onError={handleImageError}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#05070b] via-[#05070b]/65 to-transparent" />
      </div>

      <div className="pointer-events-none absolute inset-0 z-10 rounded-2xl"><GlassSurface radius={20} /></div>

      <motion.div
        className="pointer-events-none absolute -inset-px z-10 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 [transform:translateZ(10px)]"
        style={{ background: glowBg }}
      />

      <div 
        className={`relative z-20 flex items-start justify-between ${compactContent ? "p-4 sm:p-5" : "p-5 sm:p-7"}`}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div data-hover-burst className="grid justify-items-start gap-2 font-mono text-[9px] uppercase tracking-[.15em] text-white/70 transition-transform duration-500 ease-out group-hover:[transform:translate3d(var(--burst-x),var(--burst-y),var(--burst-z))] sm:text-[10px]" style={{ transformStyle: 'preserve-3d' }}>
          <span className="text-cyan-100/85">Concept · {String(index + 1).padStart(2, '0')} / 05</span>
          <span className="rounded-full border border-white/15 bg-black/45 px-3 py-1">{project.category}</span>
        </div>
        
        <div 
          data-hover-burst
          className="rounded-full border border-white/25 p-2.5 text-white/80 transition-all duration-500 ease-out group-hover:border-cyan-100 group-hover:bg-cyan-100 group-hover:text-black group-hover:[transform:translate3d(var(--burst-x),var(--burst-y),var(--burst-z))_rotate(5deg)]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>

      <div 
        className={`relative z-20 mt-auto ${compactContent ? "p-4 pt-0 sm:p-5 sm:pt-0" : "p-5 pt-0 sm:p-7 sm:pt-0"}`}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <h3 data-hover-burst className={`mb-2 font-nav font-semibold tracking-[-.035em] text-white drop-shadow-lg transition-transform duration-500 ease-out group-hover:[transform:translate3d(var(--burst-x),var(--burst-y),var(--burst-z))] ${compactContent ? "max-w-none text-[clamp(1.2rem,1.65vw,1.7rem)] leading-[1.05]" : "max-w-[16ch] text-[clamp(1.55rem,2.2vw,2.25rem)] leading-[1.02]"}`} style={{ transformStyle: 'preserve-3d' }}>
          {project.title}
        </h3>

        <p data-hover-burst className={`mb-4 line-clamp-2 text-xs leading-relaxed text-white/75 drop-shadow-md transition-transform duration-500 ease-out group-hover:[transform:translate3d(var(--burst-x),var(--burst-y),var(--burst-z))] ${compactContent ? "mb-2 sm:text-xs" : "sm:text-sm"}`} style={{ transformStyle: 'preserve-3d' }}>
          {project.description}
        </p>

        <div 
          className={`flex flex-wrap ${compactContent ? "gap-1.5" : "gap-2"}`}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {project.tags.map((tag, tagIndex) => (
            <span
              key={tag}
              data-hover-burst
              className={`rounded-full border border-white/15 bg-black/45 font-mono text-[9px] uppercase tracking-[.08em] text-white/65 transition-[transform,border-color,color] duration-500 ease-out group-hover:border-cyan-100/50 group-hover:text-white group-hover:[transform:translate3d(var(--burst-x),var(--burst-y),var(--burst-z))] ${compactContent ? "px-2 py-0.5" : "px-2.5 py-1"}`}
              style={{
                transformStyle: 'preserve-3d',
                transitionDelay: `${tagIndex * 20}ms`,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

interface ModalProps {
  project: Project;
  onClose: () => void;
}

const Modal: React.FC<ModalProps> = ({ project, onClose }) => {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div className="dark fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/85 backdrop-blur-md"
      />

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`project-dialog-${project.id}`}
        data-lenis-prevent
        className="relative z-10 max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#080b10] shadow-[0_30px_120px_rgba(0,0,0,.7)]"
      >
        <div className="relative h-48 w-full overflow-hidden">
          <Image src={project.imageUrl} alt={project.title} fill sizes="(max-width: 768px) 100vw, 672px" className="object-cover" onError={handleImageError} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#030303] via-[#030303]/50 to-transparent" />
          
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${project.title} details`}
            className="absolute right-4 top-4 rounded-full border border-white/35 bg-black/55 p-2 text-white transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 pt-3 sm:p-9 sm:pt-4">
          <span className="rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[.15em] text-white/75">
            {project.category}
          </span>

          <h3 id={`project-dialog-${project.id}`} className="mb-4 mt-4 font-nav text-4xl font-semibold tracking-[-.045em] text-white sm:text-5xl">{project.title}</h3>

          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-200/70">Concept direction · Planned build</p>
          <p className="text-muted-foreground text-base leading-relaxed mb-6">
            {project.fullDetails}
          </p>

          <div className="flex flex-wrap gap-2 mb-8">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[.08em] text-white/70"
              >
                {tag}
              </span>
            ))}
          </div>

        </div>
      </motion.div>
    </div>
  );
};

export default ProjectSection;
