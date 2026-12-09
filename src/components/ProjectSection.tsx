"use client";
import React, { useRef, useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { GlassSurface } from '@/components/LiquidGlass/LiquidGlass';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { motion, AnimatePresence, useMotionValue, useSpring, useMotionTemplate, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { SCROLL_SPRING } from '@/lib/scroll-spring';
import { ExternalLink, ArrowUpRight, X } from 'lucide-react';
import { FaGithub as Github } from 'react-icons/fa';

export interface Project {
  id: number;
  title: string;
  category: string;
  description: string;
  fullDetails: string;
  tags: string[];
  imageUrl: string;
  imageAlt: string;
  githubUrl?: string;
  liveUrl?: string;
  bentoSpan: string;
  hoverVariant: 'tilt' | 'borderPulse' | 'verticalLift' | 'scaleRotate' | 'colorSweep';
}

const PROJECTS: Project[] = [
  {
    id: 1,
    title: 'Neural Vision Engine',
    category: 'AI / Machine Learning',
    description: 'Real-time predictive computer vision framework running at sub-10ms neural inferencing time.',
    fullDetails: 'Engineered a real-time computer vision pipeline utilizing WebGL and WebGPU bindings. Processes up to 120 FPS camera feeds locally in-browser with sub-10ms neural inferencing time.',
    tags: ['WebGPU', 'TypeScript', 'TensorFlow.js', 'Three.js'],
    imageUrl: "/assets/programmer/programmer-03.jpg",
    imageAlt: "Source code on a dark screen",
    githubUrl: 'https://github.com',
    liveUrl: 'https://example.com',
    bentoSpan: 'col-span-12 lg:col-span-8 row-span-2',
    hoverVariant: 'tilt',
  },
  {
    id: 2,
    title: 'Aetherium Protocol',
    category: 'Web3 & Security',
    description: 'Decentralized identity verification powered by zero-knowledge cryptographic proofs.',
    fullDetails: 'A Privacy-first Web3 authentication kit enabling zero-knowledge identity validation across multi-chain ecosystems without leaking private user metrics.',
    tags: ['Solidity', 'ZK-SNARKs', 'Next.js', 'Ethers.js'],
    imageUrl: "/assets/matrix/matrix-07.jpg",
    imageAlt: "A circuit board lit in pale blue",
    githubUrl: 'https://github.com',
    liveUrl: 'https://example.com',
    bentoSpan: 'col-span-12 lg:col-span-4 row-span-1',
    hoverVariant: 'borderPulse',
  },
  {
    id: 3,
    title: 'Chronos Design System',
    category: 'UI / UX Framework',
    description: 'High-density component library tailored for fast financial dashboards.',
    fullDetails: 'An ultra-lightweight UI system built on Tailwind CSS and Radix Primitives, optimized for canvas rendering, live websocket streams, and heavy state updates.',
    tags: ['React', 'TailwindCSS', 'Radix UI', 'Storybook'],
    imageUrl: "/assets/programmer/programmer-05.jpg",
    imageAlt: "A developer working at a laptop",
    githubUrl: 'https://github.com',
    liveUrl: 'https://example.com',
    bentoSpan: 'col-span-12 md:col-span-6 lg:col-span-4 row-span-1',
    hoverVariant: 'verticalLift',
  },
  {
    id: 4,
    title: 'Vortex Audio Synthesizer',
    category: 'WebAudio & WASM',
    description: 'Spatial 3D audio synthesizer and visualizer compiled inside WebAssembly.',
    fullDetails: 'Leverages C++ compiled into WebAssembly for digital signal processing (DSP), coupled with Three.js node visualizers for spatial 3D audio graph representation.',
    tags: ['WebAssembly', 'C++', 'WebAudio API', 'Three.js'],
    imageUrl: "/assets/matrix/matrix-03.jpg",
    imageAlt: "Abstract circuitry in low light",
    githubUrl: 'https://github.com',
    liveUrl: 'https://example.com',
    bentoSpan: 'col-span-12 md:col-span-6 lg:col-span-6 row-span-1',
    hoverVariant: 'scaleRotate',
  },
  {
    id: 5,
    title: 'Solstice Generative Engine',
    category: 'Generative Art',
    description: 'Algorithmic artwork generator driven by dynamic user interaction and physical simulation.',
    fullDetails: 'An interactive canvas generator using fluid dynamics and custom GLSL fragment shaders to synthesize organic visual outputs downloadable in vector formats.',
    tags: ['GLSL', 'Canvas API', 'Math Physics', 'React'],
    imageUrl: "/assets/programmer/programmer-08.jpg",
    imageAlt: "A screen filled with code",
    githubUrl: 'https://github.com',
    liveUrl: 'https://example.com',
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
  const smoothProgress = useSpring(scrollYProgress, SCROLL_SPRING);
  const contentY = useTransform(smoothProgress, [0, 0.22, 0.72, 1], [90, 0, 0, -90]);
  const contentTilt = useTransform(smoothProgress, [0, 0.22, 0.75, 1], [-6, 0, 0, 7]);
  const contentOpacity = useTransform(smoothProgress, [0, 0.18, 0.82, 1], [0.65, 1, 1, 0.55]);
  const backgroundY = useTransform(smoothProgress, [0, 1], [-55, 55]);
  const headingY = useTransform(smoothProgress, [0, 1], [32, -32]);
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
      data-scroll-scene
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="dark relative min-h-screen w-full scroll-mt-24 bg-[#030303] py-20 px-6 text-foreground select-none [mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)] [WebkitMaskImage:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)]"
    >
      <motion.div data-project-background style={reducedMotion ? undefined : { y: backgroundY }} className="absolute inset-x-0 -inset-y-16 pointer-events-none z-0">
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

      <div className="relative z-10 max-w-7xl mx-auto">
        <motion.div data-project-heading style={reducedMotion ? undefined : { y: headingY }} className="mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-3"
          >
            Featured Works
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground text-lg max-w-xl"
          >
            An interactive bento showcase styled with liquid glass elements and WebGL dynamics.
          </motion.p>
        </motion.div>

        <motion.div data-project-parallax style={reducedMotion ? undefined : { y: contentY, rotateX: contentTilt, opacity: contentOpacity, transformPerspective: 1400 }} className="grid grid-cols-12 gap-[clamp(1rem,2vw,1.5rem)] auto-rows-[clamp(200px,27svh,280px)]">
          {PROJECTS.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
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
  onSelect: () => void;
}

const ProjectCard: React.FC<CardProps> = ({ project, index, onSelect }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  // High-performance hardware accelerated Framer Motion Values
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth springs for fluid, physical tilt motion
  const rotateX = useSpring(useMotionValue(0), { stiffness: 300, damping: 25 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 300, damping: 25 });

  // Dynamic radial gradient background evaluated purely on GPU layer
  const glowBg = useMotionTemplate`radial-gradient(350px circle at ${mouseX}px ${mouseY}px, rgba(255, 255, 255, 0.18), transparent 80%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || !cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    mouseX.set(x);
    mouseY.set(y);

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    rotateX.set(((y - centerY) / centerY) * -12);
    rotateY.set(((x - centerX) / centerX) * 12);
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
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
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
        perspective: 1000,
      }}
      className={`
        ${project.bentoSpan}
        liquid-glass-3d
        relative group cursor-pointer rounded-2xl
        bg-zinc-950/80 md:bg-transparent md:backdrop-blur-md flex flex-col justify-between
        transition-shadow duration-300 ease-out
        hover:shadow-[0_30px_60px_rgba(0,0,0,0.9),0_0_50px_rgba(255,255,255,0.15)]
      `}
    >
      <div 
        className="absolute inset-0 z-0 rounded-2xl overflow-hidden transition-transform duration-500 ease-out group-hover:[transform:translateZ(-20px)]"
        style={{
          transformStyle: 'preserve-3d',
          clipPath: 'inset(0 round 1rem)',
          willChange: 'transform',
        }}
      >
        <Image
          src={project.imageUrl}
          alt={project.imageAlt || project.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 66vw, 900px"
          className="w-full h-full object-cover object-center opacity-25 group-hover:opacity-40 group-hover:scale-110 transition-all duration-700 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#030303] via-[#030303]/80 to-transparent" />
      </div>

      <div className="pointer-events-none absolute inset-0 z-10 rounded-2xl"><GlassSurface radius={16} /></div>

      <motion.div
        className="pointer-events-none absolute -inset-px z-10 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 [transform:translateZ(10px)]"
        style={{ background: glowBg }}
      />

      <div 
        className="relative z-20 p-6 flex items-center justify-between transition-transform duration-500 ease-out group-hover:[transform:translateZ(50px)]"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <span className="text-xs font-semibold uppercase tracking-wider text-foreground/80 border border-white/10 bg-zinc-900/80 rounded-full px-3 py-1 shadow-md">
          {project.category}
        </span>
        
        <div 
          className="p-2.5 rounded-full text-foreground bg-white/10 border border-white/20 transition-all duration-300 ease-out group-hover:[transform:translateZ(40px)_scale(1.1)] group-hover:bg-white group-hover:text-black magnetic-btn-glow"
        >
          <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>

      <div 
        className="relative z-20 p-6 pt-0 transition-transform duration-500 ease-out group-hover:[transform:translateZ(70px)]"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <h3 className="text-2xl font-bold text-foreground mb-2 group-hover:text-white transition-colors drop-shadow-lg">
          {project.title}
        </h3>

        <p className="text-muted-foreground text-sm leading-relaxed mb-4 line-clamp-2 drop-shadow-md">
          {project.description}
        </p>

        <div 
          className="flex flex-wrap gap-2 transition-transform duration-500 ease-out group-hover:[transform:translateZ(25px)]"
        >
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs px-2.5 py-1 rounded-full text-muted-foreground border border-white/10 bg-zinc-900/70 shadow-sm"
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
        className="liquid-glass-3d relative z-10 max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-2xl shadow-2xl backdrop-blur-2xl"
      >
        <div className="relative h-48 w-full overflow-hidden">
          <Image src={project.imageUrl} alt={project.imageAlt || project.title} fill sizes="(max-width: 768px) 100vw, 672px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#030303] via-[#030303]/50 to-transparent" />
          
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${project.title} details`}
            className="absolute top-4 right-4 p-2 rounded-full border border-white/20 bg-white/10 text-white hover:bg-white hover:text-black transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8 pt-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-foreground/80 border border-border/40 bg-secondary/30 backdrop-blur-md rounded-full px-3 py-1">
            {project.category}
          </span>

          <h3 id={`project-dialog-${project.id}`} className="text-3xl font-bold text-foreground mt-3 mb-4">{project.title}</h3>

          <p className="text-muted-foreground text-base leading-relaxed mb-6">
            {project.fullDetails}
          </p>

          <div className="flex flex-wrap gap-2 mb-8">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs px-3 py-1.5 rounded-full text-foreground border border-border/40 bg-secondary/30"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-4">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/30 bg-white text-black font-semibold text-sm hover:scale-105 transition-transform"
              >
                <ExternalLink className="w-4 h-4" /> Live Demo
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/20 bg-white/10 text-white font-semibold text-sm hover:bg-white/20 transition-colors"
              >
                <Github className="w-4 h-4" /> Source Code
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ProjectSection;
