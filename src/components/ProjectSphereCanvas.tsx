"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { MotionValue } from "framer-motion";
import { useInertiaDrag } from "@/components/useInertiaDrag";
import { useIntroSequence, type IntroPhase } from "@/components/IntroSequenceProvider";
import { globePalettes, pexelsPhotoIds, type GlobeProject } from "@/lib/globe-data";
import styles from "./ProjectSphereCanvas.module.css";

export { globePalettes, pexelsPhotoIds, type GlobeProject };

export interface SelectedGlobeCard {
  project: GlobeProject;
  photoIndex: number;
  photoId: number;
  position: [number, number, number];
}

const projects: GlobeProject[] = [
  { title: "Voice Orb", theme: "orb" },
  { title: "PREDZ", theme: "predz" },
  { title: "Isometric Room", theme: "room" },
  { title: "Northstar", theme: "north" },
  { title: "Forma", theme: "forma" },
  { title: "Afterhours", theme: "after" },
  ...[
    "Monogram",
    "Soft Systems",
    "Morrow",
    "Orbit Finance",
    "Field Notes",
    "Kindred",
    "Studio No. 8",
    "Lowkey",
    "Common Ground",
    "Signal",
    "Daybreak",
    "Elsewhere",
    "Goodform",
    "Parallel",
    "New Ritual",
    "Open House",
  ].map((title, index) => ({ title, theme: ["type", "green", "warm", "blue"][index % 4] })),
];

function getPhotoUrl(index: number, isMobile: boolean) {
  const id = pexelsPhotoIds[index];
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${isMobile ? 300 : 400}`;
}

const PHOTO_COUNT = pexelsPhotoIds.length;

function makeSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutQuint(t: number) {
  return 1 - Math.pow(1 - t, 5);
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function makeSharedBackTexture(): THREE.CanvasTexture {
  const backCanvas = document.createElement("canvas");
  backCanvas.width = 192;
  backCanvas.height = 126;
  const backContext = backCanvas.getContext("2d");
  if (!backContext) throw new Error("Unable to create the globe card back canvas");
  backContext.beginPath();
  backContext.roundRect(0, 0, 192, 126, 18);
  backContext.fillStyle = "#d3d2cd";
  backContext.fill();

  const backTexture = new THREE.CanvasTexture(backCanvas);
  backTexture.colorSpace = THREE.SRGBColorSpace;
  backTexture.generateMipmaps = false;
  backTexture.minFilter = THREE.LinearFilter;
  backTexture.magFilter = THREE.LinearFilter;
  return backTexture;
}

function makeFrontTexture(
  project: GlobeProject,
  index: number,
  isMobile: boolean,
  enqueueUpload: (task: () => void) => void,
): { texture: THREE.CanvasTexture; cancel: () => void } {
  const texW = isMobile ? 256 : 384;
  const texH = isMobile ? 168 : 252;
  const texRadius = isMobile ? 22 : 34;
  const canvas = document.createElement("canvas");
  canvas.width = texW;
  canvas.height = texH;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create the globe artwork canvas");

  const colors = globePalettes[project.theme] ?? globePalettes.type;
  context.beginPath();
  context.roundRect(0, 0, texW, texH, texRadius);
  context.clip();

  const background = context.createLinearGradient(0, 0, texW, texH);
  background.addColorStop(0, colors[0]);
  background.addColorStop(1, colors[1]);
  context.fillStyle = background;
  context.fillRect(0, 0, texW, texH);

  const sx = texW / 640;
  const sy = texH / 420;
  context.save();
  context.scale(sx, sy);

  if (project.theme === "orb") {
    context.fillStyle = "#f7f5f1";
    context.fillRect(0, 0, 640, 420);
    const gradient = context.createRadialGradient(300, 175, 8, 330, 205, 130);
    gradient.addColorStop(0, "#fff");
    gradient.addColorStop(0.32, "#92a7ff");
    gradient.addColorStop(0.62, "#7554e9");
    gradient.addColorStop(1, "#ef9fba");
    context.fillStyle = gradient;
    context.beginPath();
    context.arc(330, 200, 112, 0, Math.PI * 2);
    context.fill();
  } else if (project.theme === "predz") {
    context.fillStyle = "#111820";
    context.fillRect(0, 0, 640, 420);
    context.fillStyle = "#e6f5ec";
    context.font = "bold 24px Arial";
    context.fillText("PREDZ  /  MARKETS", 32, 44);
    context.strokeStyle = "#47d69c";
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(32, 294);
    [[95, 260], [150, 278], [210, 188], [270, 220], [330, 126], [390, 164], [450, 99], [520, 120], [602, 62]].forEach(([x, y]) => context.lineTo(x, y));
    context.stroke();
    context.fillStyle = "#46d49b";
    context.font = "bold 44px Arial";
    context.fillText("$24,891", 32, 112);
    context.fillStyle = "#82928d";
    context.font = "18px Arial";
    context.fillText("+8.42% THIS WEEK", 34, 143);
  } else if (project.theme === "room") {
    context.fillStyle = "#e8dcf1";
    context.fillRect(0, 0, 640, 420);
    context.fillStyle = "#b9d4ae";
    context.beginPath();
    context.moveTo(320, 80);
    context.lineTo(550, 190);
    context.lineTo(320, 300);
    context.lineTo(90, 190);
    context.closePath();
    context.fill();
    context.fillStyle = "#79aa70";
    context.beginPath();
    context.moveTo(90, 190);
    context.lineTo(320, 300);
    context.lineTo(320, 380);
    context.lineTo(90, 270);
    context.closePath();
    context.fill();
    context.fillStyle = "#a2cc88";
    context.beginPath();
    context.moveTo(550, 190);
    context.lineTo(320, 300);
    context.lineTo(320, 380);
    context.lineTo(550, 270);
    context.closePath();
    context.fill();
    context.fillStyle = "#efb878";
    context.fillRect(210, 205, 58, 62);
    context.fillStyle = "#75558e";
    context.fillRect(370, 225, 68, 46);
    context.fillStyle = "#f4cf86";
    context.beginPath();
    context.arc(320, 154, 30, 0, Math.PI * 2);
    context.fill();
  } else {
    context.fillStyle = colors[0];
    context.fillRect(0, 0, 640, 420);
    const ink = project.theme === "after" || project.theme === "predz" ? "#f2f2f1" : "#232a2b";
    context.fillStyle = colors[1];
    context.fillRect(0, 0, 640, 48);
    context.fillStyle = "#ffffff";
    context.globalAlpha = 0.85;
    context.fillRect(26, 18, 92, 9);
    context.globalAlpha = 1;
    context.fillStyle = ink;
    context.font = "bold 30px Arial";
    context.fillText(project.title.toUpperCase(), 30, 102);
    context.globalAlpha = 0.38;
    context.fillRect(31, 120, 235, 8);
    context.fillRect(31, 137, 178, 7);
    context.globalAlpha = 1;

    if (index % 3 === 0) {
      context.fillStyle = colors[2];
      context.beginPath();
      context.arc(466, 236, 105, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = colors[1];
      context.fillRect(28, 183, 220, 190);
      context.fillStyle = colors[0];
      context.fillRect(45, 201, 186, 22);
      context.fillRect(45, 238, 144, 11);
      context.fillRect(45, 260, 165, 11);
      context.fillRect(45, 310, 96, 35);
    } else if (index % 3 === 1) {
      context.fillStyle = colors[1];
      context.fillRect(30, 178, 580, 190);
      context.fillStyle = colors[0];
      context.fillRect(48, 198, 544, 30);
      for (let tile = 0; tile < 5; tile += 1) {
        context.fillStyle = tile % 2 ? colors[2] : colors[0];
        context.globalAlpha = 0.82;
        context.fillRect(50 + tile * 105, 252, 82, 92);
        context.globalAlpha = 1;
      }
    } else {
      context.fillStyle = colors[1];
      context.fillRect(360, 166, 248, 205);
      context.fillStyle = colors[2];
      context.fillRect(30, 174, 295, 194);
      context.strokeStyle = colors[0];
      context.lineWidth = 5;
      context.beginPath();
      context.moveTo(45, 322);
      context.lineTo(91, 288);
      context.lineTo(142, 301);
      context.lineTo(190, 241);
      context.lineTo(245, 262);
      context.lineTo(306, 205);
      context.stroke();
    }
  }

  context.fillStyle = project.theme === "predz" ? "#c9d8d0" : "#4e4a46";
  context.font = "18px Arial";
  context.fillText(String(index + 1).padStart(2, "0"), 22, 30);
  context.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  let disposed = false;
  const photo = new Image();
  photo.crossOrigin = "anonymous";
  photo.decoding = "async";
  photo.onload = () => {
    if (disposed) return;
    enqueueUpload(() => {
      if (disposed) return;
      context.clearRect(0, 0, texW, texH);
      context.save();
      context.beginPath();
      context.roundRect(0, 0, texW, texH, texRadius);
      context.clip();
      const scale = Math.max(texW / photo.width, texH / photo.height);
      const width = photo.width * scale;
      const height = photo.height * scale;
      context.drawImage(photo, (texW - width) / 2, (texH - height) / 2, width, height);
      context.restore();
      texture.needsUpdate = true;
    });
  };
  photo.src = getPhotoUrl(index, isMobile);

  return {
    texture,
    cancel: () => {
      disposed = true;
      photo.onload = null;
    },
  };
}

// Adapt the rounded bevel, refraction and Fresnel lighting ideas from
// @ybouane/liquidglass to the existing Three.js card material. Its DOM
// renderer cannot be attached to meshes; sampling the artwork texture here
// keeps the effect on the card surface without a framebuffer or extra context.
function configureGlobeGlass(material: THREE.MeshBasicMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#ifdef USE_MAP
        vec2 glassPoint = (vMapUv - 0.5) * vec2(1.04, 0.68);
        vec2 glassHalf = vec2(0.52, 0.34);
        float glassRadius = 0.058;
        vec2 q = abs(glassPoint) - (glassHalf - glassRadius);
        float sdf = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - glassRadius;
        float inside = max(-sdf, 0.0);
        float edge = 1.0 - smoothstep(0.0, 0.075, inside);
        vec2 direction = normalize(glassPoint / glassHalf + vec2(0.00001));
        vec2 refractOffset = -direction * edge * 0.012;
        vec2 sampleUv = clamp(vMapUv + refractOffset, vec2(0.001), vec2(0.999));
        vec4 artwork = texture2D(map, sampleUv);
        float red = texture2D(map, clamp(sampleUv + direction * edge * 0.002, vec2(0.001), vec2(0.999))).r;
        float blue = texture2D(map, clamp(sampleUv - direction * edge * 0.002, vec2(0.001), vec2(0.999))).b;
        artwork.rgb = mix(artwork.rgb, vec3(red, artwork.g, blue), 0.5);
        // Preserve the original rounded alpha silhouette while refracting color.
        artwork.a = texture2D(map, vMapUv).a;
        float fresnel = pow(edge, 3.0);
        float highlight = edge * (0.035 + 0.09 * max(direction.y, 0.0));
        artwork.rgb += vec3(highlight + fresnel * 0.045);
        diffuseColor *= artwork;
      #endif`,
    );
  };
  material.customProgramCacheKey = () => "globe-liquid-glass-v1";
}

type CardAnimation = {
  delay: number;
  flightDuration: number;
  swirlTurns: number;
  swirlAxis: [number, number, number];
  spinAngles: [number, number, number];
};

type CardProps = {
  project: GlobeProject;
  position: [number, number, number];
  index: number;
  animation: CardAnimation;
  introPhase: IntroPhase;
  hasSelection: boolean;
  reducedMotion: boolean;
  assemblyClockRef: React.MutableRefObject<number>;
  sharedGeometry: THREE.PlaneGeometry;
  sharedBackTexture: THREE.CanvasTexture;
  isMobile: boolean;
  enqueueUpload: (task: () => void) => void;
  onSelect: (card: SelectedGlobeCard) => void;
};

function Card({
  project,
  position,
  index,
  animation,
  introPhase,
  hasSelection,
  reducedMotion,
  assemblyClockRef,
  sharedGeometry,
  sharedBackTexture,
  isMobile,
  enqueueUpload,
  onSelect,
}: CardProps) {
  const outerRef = useRef<THREE.Group | null>(null);
  const frontMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const backMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const cardRef = useRef<THREE.Group | null>(null);
  const hovered = useRef(false);
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);
  const frontAsset = useMemo(
    () => makeFrontTexture(project, index, isMobile, enqueueUpload),
    [project, index, isMobile, enqueueUpload],
  );

  const quaternion = useMemo(() => {
    const normal = new THREE.Vector3(...position).normalize();
    const up = new THREE.Vector3(0, 1, 0);
    if (Math.abs(normal.dot(up)) > 0.96) up.set(0, 0, normal.y > 0 ? -1 : 1);
    const right = new THREE.Vector3().crossVectors(up, normal).normalize();
    up.crossVectors(normal, right).normalize();
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, normal));
  }, [position]);

  const scratch = useMemo(
    () => ({
      targetVec: new THREE.Vector3(...position),
      pos: new THREE.Vector3(),
      axis: new THREE.Vector3(...animation.swirlAxis).normalize(),
      spinEuler: new THREE.Euler(),
      spinQuat: new THREE.Quaternion(),
      scaleVec: new THREE.Vector3(1, 1, 1),
    }),
    [position, animation.swirlAxis],
  );

  useEffect(() => () => {
    frontAsset.cancel();
    frontAsset.texture.dispose();
  }, [frontAsset]);

  useFrame((_, delta) => {
    const outer = outerRef.current;
    const inner = cardRef.current;
    const frontMat = frontMatRef.current;
    const backMat = backMatRef.current;
    if (!outer || !inner) return;

    if (reducedMotion || introPhase === "complete") {
      outer.visible = true;
      outer.position.copy(scratch.targetVec);
      outer.quaternion.copy(quaternion);
      outer.scale.setScalar(1);
      if (frontMat) frontMat.opacity = 1;
      if (backMat) backMat.opacity = 0.3;
    } else if (introPhase === "waiting-consent") {
      outer.visible = false;
      outer.position.set(0, 0, 0);
      outer.scale.setScalar(0.001);
      return;
    } else {
      const elapsed = assemblyClockRef.current;
      const rawT = (elapsed - animation.delay) / animation.flightDuration;

      if (rawT <= 0) {
        outer.visible = false;
        outer.position.set(0, 0, 0);
        outer.scale.setScalar(0.001);
        return;
      }

      outer.visible = true;

      if (rawT < 1) {
        const radial = easeOutQuint(rawT);
        const orbitAngle = animation.swirlTurns * Math.pow(1 - rawT, 2.1);
        scratch.pos
          .copy(scratch.targetVec)
          .multiplyScalar(radial)
          .applyAxisAngle(scratch.axis, orbitAngle);
        outer.position.copy(scratch.pos);

        const spinDecay = Math.pow(1 - easeOutCubic(rawT), 1.6);
        scratch.spinEuler.set(
          animation.spinAngles[0] * spinDecay,
          animation.spinAngles[1] * spinDecay,
          animation.spinAngles[2] * spinDecay,
        );
        scratch.spinQuat.setFromEuler(scratch.spinEuler);
        outer.quaternion.copy(quaternion).multiply(scratch.spinQuat);

        const reveal = easeOutCubic(Math.min(rawT * 1.9, 1));
        outer.scale.setScalar(0.24 + 0.76 * reveal);
        if (frontMat) frontMat.opacity = reveal;
        if (backMat) backMat.opacity = 0.3 * reveal;
      } else {
        outer.position.copy(scratch.targetVec);
        outer.quaternion.copy(quaternion);
        outer.scale.setScalar(1);
        if (frontMat) frontMat.opacity = 1;
        if (backMat) backMat.opacity = 0.3;
      }
    }

    const easing = 1 - Math.exp(-delta * 12);
    const interactive =
      !hasSelection &&
      (introPhase === "hero-text" || introPhase === "nav-open" || introPhase === "complete");
    const targetScale = interactive && hovered.current ? 1.09 : 1;
    scratch.scaleVec.set(targetScale, targetScale, 1);
    inner.scale.lerp(scratch.scaleVec, easing);
    inner.position.z = THREE.MathUtils.damp(
      inner.position.z,
      interactive && hovered.current ? 0.055 : 0,
      12,
      delta,
    );
  });

  const isInteractive =
    !hasSelection &&
    (introPhase === "hero-text" || introPhase === "nav-open" || introPhase === "complete");

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    if (!isInteractive) return;
    event.stopPropagation();
    hovered.current = true;
    document.body.style.cursor = "pointer";
  };
  const handlePointerOut = () => {
    hovered.current = false;
    document.body.style.cursor = "";
  };
  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (!isInteractive) return;
    pointerDownPos.current = { x: event.clientX, y: event.clientY };
  };
  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    if (!isInteractive) return;
    const down = pointerDownPos.current;
    pointerDownPos.current = null;
    if (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) > 6) {
      return;
    }
    event.stopPropagation();
    hovered.current = false;
    document.body.style.cursor = "";
    onSelect({
      project,
      photoIndex: index,
      photoId: pexelsPhotoIds[index],
      position,
    });
  };

  return (
    <group ref={outerRef} position={position} quaternion={quaternion}>
      <group ref={cardRef}>
        <mesh
          geometry={sharedGeometry}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
          onPointerDown={handlePointerDown}
          onClick={handleClick}
        >
          <meshBasicMaterial ref={frontMatRef} map={frontAsset.texture} side={THREE.FrontSide} transparent toneMapped={false} onUpdate={configureGlobeGlass} />
        </mesh>
        <mesh
          geometry={sharedGeometry}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
          onPointerDown={handlePointerDown}
          onClick={handleClick}
        >
          <meshBasicMaterial ref={backMatRef} map={sharedBackTexture} side={THREE.BackSide} transparent opacity={0.3} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

const TOTAL_ASSEMBLY_TIME = 2.05;
const DOCK_DURATION = 1.02;
const RESTING_SCALE = 1.66;
const BIG_SCALE = 2.0;

function Globe({
  introPhase,
  reducedMotion,
  isMobile,
  selectedCard,
  onSelectCard,
  exitProgress,
}: {
  exitProgress?: MotionValue<number>;
  introPhase: IntroPhase;
  reducedMotion: boolean;
  isMobile: boolean;
  selectedCard: SelectedGlobeCard | null;
  onSelectCard: (card: SelectedGlobeCard) => void;
}) {
  const motionGroup = useRef<THREE.Group | null>(null);
  const group = useRef<THREE.Group | null>(null);
  const dragGroup = useRef<THREE.Group | null>(null);
  const tilt = useRef<THREE.Group | null>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const sphereHovered = useRef(false);
  const assemblyClockRef = useRef(0);
  const spinSpeedRef = useRef(0.085);
  const dockClockRef = useRef(0);
  const uploadQueueRef = useRef<(() => void)[]>([]);
  const drag = useInertiaDrag(dragGroup, Boolean(selectedCard));
  const { gl } = useThree();

  const [shuffleSeed] = useState(() => Math.floor(Math.random() * 0xffffffff));

  const enqueueUpload = useMemo(
    () => (task: () => void) => {
      uploadQueueRef.current.push(task);
    },
    [],
  );

  const sharedGeometry = useMemo(() => new THREE.PlaneGeometry(1.04, 0.68), []);
  const sharedBackTexture = useMemo(() => makeSharedBackTexture(), []);

  useEffect(() => () => {
    sharedGeometry.dispose();
    sharedBackTexture.dispose();
  }, [sharedGeometry, sharedBackTexture]);

  useEffect(() => {
    const canvas = gl.domElement;
    const onPointerMove = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      pointer.current.x = THREE.MathUtils.clamp(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -1, 1);
      pointer.current.y = THREE.MathUtils.clamp(((event.clientY - bounds.top) / bounds.height) * 2 - 1, -1, 1);
    };
    const resetPointer = () => {
      pointer.current.x = 0;
      pointer.current.y = 0;
      sphereHovered.current = false;
      document.body.style.cursor = "";
    };
    canvas.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerleave", resetPointer, { passive: true });
    return () => {
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", resetPointer);
    };
  }, [gl]);

  const orbitCards = useMemo(() => {
    const rand = makeSeededRandom(shuffleSeed);
    const order = Array.from({ length: PHOTO_COUNT }, (_, index) => index);
    for (let index = order.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(rand() * (index + 1));
      [order[index], order[swapIndex]] = [order[swapIndex], order[index]];
    }

    const launchOrder = Array.from({ length: PHOTO_COUNT }, (_, index) => index);
    for (let index = launchOrder.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(rand() * (index + 1));
      [launchOrder[index], launchOrder[swapIndex]] = [launchOrder[swapIndex], launchOrder[index]];
    }

    return order.map((photoIndex, index) => {
      const rank = launchOrder[index];
      const pairGroup = Math.floor(rank / 2);
      const delay = pairGroup * 0.044 + (rank % 2) * 0.018;
      const swirlSign = rank % 2 === 0 ? 1 : -1;
      const swirlTurns = swirlSign * (0.7 + rand() * 0.75) * Math.PI;
      const swirlAxis: [number, number, number] = [
        (rand() - 0.5) * 0.55,
        1,
        (rand() - 0.5) * 0.55,
      ];
      const spinAngles: [number, number, number] = [
        (rand() - 0.5) * 1.8 * Math.PI,
        (rand() - 0.5) * 2.4 * Math.PI,
        (rand() - 0.5) * 1.2 * Math.PI,
      ];

      return {
        project: projects[index % projects.length],
        photoIndex,
        animation: {
          delay,
          flightDuration: 0.82,
          swirlTurns,
          swirlAxis,
          spinAngles,
        } satisfies CardAnimation,
      };
    });
  }, [shuffleSeed]);

  const points = useMemo<[number, number, number][]>(() => {
    const rows = [4, 7, 10, 12, 10, 7, 4];
    const latitudes = [1.05, 0.7, 0.35, 0, -0.35, -0.7, -1.05];
    const radius = 2.55;
    const result: [number, number, number][] = [];
    rows.forEach((count, row) => {
      for (let slot = 0; slot < count; slot += 1) {
        const angle = (slot / count) * Math.PI * 2 + (row % 2) * Math.PI / count + 0.12;
        const latitude = latitudes[row];
        const ring = Math.cos(latitude);
        result.push([Math.sin(angle) * ring * radius, Math.sin(latitude) * radius, Math.cos(angle) * ring * radius]);
      }
    });
    result.push([0, radius, 0], [0, -radius, 0]);
    return result;
  }, []);

  useFrame((_, delta) => {
    const uploadBudget = isMobile ? 1 : 2;
    for (let i = 0; i < uploadBudget && uploadQueueRef.current.length > 0; i += 1) {
      const task = uploadQueueRef.current.shift();
      task?.();
    }

    const dt = Math.min(delta, 0.033);

    if (introPhase === "waiting-consent") {
      assemblyClockRef.current = 0;
      dockClockRef.current = 0;
      if (motionGroup.current) {
        motionGroup.current.position.set(0, 0, -3.6);
        motionGroup.current.scale.setScalar(BIG_SCALE * 0.78);
      }
      return;
    }

    if (introPhase === "complete" || reducedMotion) {
      assemblyClockRef.current = TOTAL_ASSEMBLY_TIME + 1;
      dockClockRef.current = DOCK_DURATION + 1;
    } else if (introPhase === "globe-assembling") {
      assemblyClockRef.current += dt;
      dockClockRef.current = 0;
    } else {
      assemblyClockRef.current += dt;
      dockClockRef.current += dt;
    }

    if (motionGroup.current) {
      if (selectedCard) {
        motionGroup.current.position.z = THREE.MathUtils.damp(motionGroup.current.position.z, 0.35, 6, dt);
        const targetScale = reducedMotion ? RESTING_SCALE : BIG_SCALE;
        motionGroup.current.scale.setScalar(
          THREE.MathUtils.damp(motionGroup.current.scale.x, targetScale, 6, dt),
        );
      } else if (reducedMotion) {
        motionGroup.current.position.set(0, 0, 0);
        motionGroup.current.scale.setScalar(RESTING_SCALE);
      } else if (introPhase === "complete") {
        motionGroup.current.position.z = THREE.MathUtils.damp(motionGroup.current.position.z, 0, 5.5, dt);
        motionGroup.current.scale.setScalar(
          THREE.MathUtils.damp(motionGroup.current.scale.x, RESTING_SCALE, 5.5, dt),
        );
      } else if (introPhase === "globe-assembling") {
        const assembleProgress = THREE.MathUtils.clamp(assemblyClockRef.current / 1.15, 0, 1);
        const forwardEase = easeOutCubic(assembleProgress);
        motionGroup.current.position.set(0, 0, THREE.MathUtils.lerp(-3.6, 0.35, forwardEase));
        motionGroup.current.scale.setScalar(
          THREE.MathUtils.lerp(BIG_SCALE * 0.78, BIG_SCALE, forwardEase),
        );
      } else {
        const dockT = THREE.MathUtils.clamp(dockClockRef.current / DOCK_DURATION, 0, 1);
        const dockEase = easeInOutCubic(dockT);
        motionGroup.current.position.set(0, 0, THREE.MathUtils.lerp(0.35, 0, dockEase));
        motionGroup.current.scale.setScalar(
          THREE.MathUtils.lerp(BIG_SCALE, RESTING_SCALE, dockEase),
        );
      }
    }

    if (group.current) {
      if (selectedCard) {
        // Orient the globe directly toward the clicked card and freeze rotation
        const [px, py, pz] = selectedCard.position;
        const distXZ = Math.hypot(px, pz);
        const targetRx = Math.atan2(py, distXZ);
        const rawTargetRy = -Math.atan2(px, pz);
        const twoPi = Math.PI * 2;
        let deltaRy = ((rawTargetRy - group.current.rotation.y) % twoPi + twoPi) % twoPi;
        if (deltaRy > Math.PI) deltaRy -= twoPi;
        const targetRy = group.current.rotation.y + deltaRy;

        group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetRy, 9.5, dt);
        group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetRx, 9.5, dt);
      } else {
        const assemblyProgress = THREE.MathUtils.clamp(
          assemblyClockRef.current / TOTAL_ASSEMBLY_TIME,
          0,
          1,
        );

        if (introPhase === "globe-assembling" && !reducedMotion) {
          const spinSpeed = 0.085 + 0.4 * Math.pow(1 - assemblyProgress, 2.1);
          group.current.rotation.y += dt * spinSpeed;
          group.current.rotation.x = Math.sin(assemblyProgress * Math.PI) * 0.06 * (1 - assemblyProgress);
        } else {
          // Accelerate the existing Y-axis orbit, not the screen-space globe.
          // Selection still takes the branch above and remains frozen.
          const progress = reducedMotion ? 0 : (exitProgress?.get() ?? 0);
          const acceleration = THREE.MathUtils.smoothstep(progress, 0.12, 0.72);
          spinSpeedRef.current = THREE.MathUtils.damp(spinSpeedRef.current, 0.085 + acceleration * 1.4, 4, dt);
          group.current.rotation.y += dt * spinSpeedRef.current;
          group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, 0, 4, dt);
        }
      }
    }

    if (tilt.current) {
      const interactive =
        !selectedCard &&
        (introPhase === "hero-text" || introPhase === "nav-open" || introPhase === "complete");
      const tiltSpeed = selectedCard ? 9.5 : 3.5;
      tilt.current.rotation.x = THREE.MathUtils.damp(
        tilt.current.rotation.x,
        interactive ? -pointer.current.y * 0.075 : 0,
        tiltSpeed,
        dt,
      );
      tilt.current.rotation.y = THREE.MathUtils.damp(
        tilt.current.rotation.y,
        interactive ? pointer.current.x * 0.075 : 0,
        tiltSpeed,
        dt,
      );
    }
  });

  const interactive =
    !selectedCard &&
    (introPhase === "hero-text" || introPhase === "nav-open" || introPhase === "complete");
  const interactiveDrag = interactive ? drag : {};

  return (
    <group ref={motionGroup}>
      <group ref={group}>
        <group ref={dragGroup} {...interactiveDrag}>
          <group ref={tilt}>
            {/* Invisible sphere hit proxy so grab cursor only activates over the globe */}
            <mesh
              onPointerOver={() => {
                if (!interactive) return;
                sphereHovered.current = true;
                document.body.style.cursor = "grab";
              }}
              onPointerOut={() => {
                sphereHovered.current = false;
                document.body.style.cursor = "";
              }}
              onPointerDown={() => {
                if (!interactive) return;
                document.body.style.cursor = "grabbing";
              }}
              onPointerUp={() => {
                if (!interactive) return;
                document.body.style.cursor = sphereHovered.current ? "grab" : "";
              }}
            >
              <sphereGeometry args={[2.65, 16, 16]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>

            {orbitCards.map((card, index) => (
              <Card
                key={card.photoIndex}
                project={card.project}
                index={card.photoIndex}
                position={points[index]}
                animation={card.animation}
                introPhase={introPhase}
                hasSelection={selectedCard !== null}
                reducedMotion={reducedMotion}
                assemblyClockRef={assemblyClockRef}
                sharedGeometry={sharedGeometry}
                sharedBackTexture={sharedBackTexture}
                isMobile={isMobile}
                enqueueUpload={enqueueUpload}
                onSelect={onSelectCard}
              />
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}

export default function ProjectSphereCanvas({
  selectedCard = null,
  onSelectCard,
  exitProgress,
}: {
  exitProgress?: MotionValue<number>;
  selectedCard?: SelectedGlobeCard | null;
  onSelectCard?: (card: SelectedGlobeCard) => void;
}) {
  const { phase, reducedMotion, markGlobeReady } = useIntroSequence();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [settledWhileSelected, setSettledWhileSelected] = useState(false);
  const [inViewport, setInViewport] = useState(true);
  const [docVisible, setDocVisible] = useState(true);
  const [isMobile] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768
      : false,
  );

  useEffect(() => {
    markGlobeReady();
  }, [markGlobeReady]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInViewport(entry?.isIntersecting ?? true),
      { rootMargin: "180px" },
    );
    observer.observe(el);

    const onVisibility = () => {
      setDocVisible(document.visibilityState === "visible");
    };
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    if (!selectedCard) {
      const resetId = window.setTimeout(() => setSettledWhileSelected(false), 0);
      return () => window.clearTimeout(resetId);
    }
    const timer = window.setTimeout(() => {
      setSettledWhileSelected(true);
    }, reducedMotion ? 100 : 850);
    return () => window.clearTimeout(timer);
  }, [selectedCard, reducedMotion]);

  const isWaiting = phase === "waiting-consent";
  const pauseCanvas =
    isWaiting ||
    !inViewport ||
    !docVisible ||
    Boolean(selectedCard && settledWhileSelected);
  const interactive =
    !selectedCard &&
    (phase === "hero-text" || phase === "nav-open" || phase === "complete");

  return (
    <div
      ref={wrapRef}
      className={styles.wrap}
      aria-label="Interactive project globe"
      style={{
        pointerEvents: interactive ? "auto" : "none",
      }}
    >
      <Canvas
        className={styles.canvas}
        frameloop={pauseCanvas ? "demand" : "always"}
        resize={{ scroll: false }}
        camera={{ position: [0, 0, 15.4], fov: 52 }}
        dpr={isMobile ? 1 : [1, 1.25]}
        gl={{
          alpha: true,
          antialias: !isMobile,
          powerPreference: isMobile ? "low-power" : "high-performance",
        }}
      >
        <ambientLight intensity={1} />
        <Globe
          introPhase={phase}
          exitProgress={exitProgress}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
          selectedCard={selectedCard}
          onSelectCard={(card) => onSelectCard?.(card)}
        />
      </Canvas>
    </div>
  );
}
