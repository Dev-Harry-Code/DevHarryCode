"use client";

import { Environment, Html, Lightformer, useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { motion, type MotionValue } from "framer-motion";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import styles from "./BrandOrbitSection.module.css";
import {
  BRAND_ORBIT_COLUMNS,
  BRAND_ORBIT_PANELS,
  BRAND_ORBIT_REEL_PANEL,
  BRAND_ORBIT_ROWS,
} from "@/lib/brandOrbitManifest";

const WALL_RADIUS = 13;
const PANEL_ROW_GAP = 2.9;
const WORDMARK_ASSET = "/assets/brand-orbit/devharrycode.glb";

export function preloadBrandOrbitModel() {
  useGLTF.preload(WORDMARK_ASSET);
}

type Props = { videoSrc: string; progress: MotionValue<number>; active?: boolean; onReady?: () => void };

export default function BrandOrbitCanvas({ videoSrc, progress, active = true, onReady }: Props) {
  const pointer = useRef({ x: 0, y: 0 });
  const readyParts = useRef(new Set<string>());
  const readyReported = useRef(false);
  const [hasBooted, setHasBooted] = useState(false);
  const reportFirstFrame = useCallback((part: string) => {
    if (readyReported.current || readyParts.current.has(part)) return;
    readyParts.current.add(part);
    if (readyParts.current.size === 2) {
      readyReported.current = true;
      setHasBooted(true);
      onReady?.();
    }
  }, [onReady]);
  const frameloop = active || !hasBooted ? "always" : "never";

  return (
    <motion.div
      className={styles.canvasLayer}
      onPointerMove={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        pointer.current.x = THREE.MathUtils.clamp((event.clientX - bounds.left) / bounds.width - 0.5, -0.5, 0.5);
        pointer.current.y = THREE.MathUtils.clamp((event.clientY - bounds.top) / bounds.height - 0.5, -0.5, 0.5);
      }}
      onPointerLeave={() => { pointer.current.x = 0; pointer.current.y = 0; }}
    >
      <>
        <div className={styles.wallRevealMask}>
          <Canvas
            className={styles.wallCanvas}
            frameloop={frameloop}
            camera={{ position: [0, 0, 16], fov: 42, near: 0.1, far: 100 }}
            dpr={1}
            gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
            onCreated={({ gl }) => {
              gl.setClearColor("#030405", 0);
              gl.outputColorSpace = THREE.SRGBColorSpace;
              gl.toneMapping = THREE.ACESFilmicToneMapping;
            }}
          >
            <WallScene progress={progress} pointer={pointer} videoSrc={videoSrc} onFirstFrame={() => reportFirstFrame("wall")} />
          </Canvas>
        </div>
        <Canvas
          className={styles.chromeCanvas}
          frameloop={frameloop}
          camera={{ position: [0, 0, 15], fov: 38, near: 0.1, far: 100 }}
          dpr={1}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.setClearColor("#030405", 0);
            gl.outputColorSpace = THREE.SRGBColorSpace;
            gl.toneMapping = THREE.ACESFilmicToneMapping;
          }}
        >
          <Suspense fallback={null}>
            <ChromeWordmarkStage progress={progress} pointer={pointer} onFirstFrame={() => reportFirstFrame("chrome")} />
          </Suspense>
        </Canvas>
      </>
    </motion.div>
  );
}

function createGalleryReflectionMap() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create the chrome reflection environment");

  const backdrop = context.createLinearGradient(0, 0, 0, canvas.height);
  backdrop.addColorStop(0, "#080b12");
  backdrop.addColorStop(0.48, "#171b24");
  backdrop.addColorStop(1, "#050608");
  context.fillStyle = backdrop;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const panelColors = ["#9aa9b7", "#728ca8", "#e3dfd2", "#8f9c91", "#3e5877", "#c0b7a5"];
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 10; column += 1) {
      const x = 21 + column * 99;
      const y = 85 + row * 105;
      const width = 74 + ((column + row) % 3) * 6;
      const height = 56;
      const image = context.createLinearGradient(x, y, x + width, y + height);
      image.addColorStop(0, panelColors[(column * 2 + row) % panelColors.length]);
      image.addColorStop(1, row === 1 ? "#17202d" : "#333b45");
      context.fillStyle = image;
      context.fillRect(x, y, width, height * 0.7);
      context.fillStyle = "rgba(240,244,248,.78)";
      context.fillRect(x, y + height * 0.7, width, height * 0.3);
      context.fillStyle = "rgba(20,25,32,.74)";
      context.fillRect(x + 4, y + height * 0.76, width * 0.48, 2);
      context.fillRect(x + 4, y + height * 0.85, width * 0.72, 1);
    }
  }

  const strips: Array<[number, number, string]> = [
    [55, 16, "#f4f7ff"],
    [260, 10, "#b9d8ff"],
    [505, 21, "#ffffff"],
    [765, 9, "#cedfff"],
    [950, 15, "#ffffff"],
  ];
  for (const [x, width, color] of strips) {
    const strip = context.createLinearGradient(x, 0, x + width, 0);
    strip.addColorStop(0, "rgba(255,255,255,0)");
    strip.addColorStop(0.5, color);
    strip.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = strip;
    context.fillRect(x, 20, width, canvas.height - 40);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createChromeRippleMap() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create the chrome ripple texture");

  const image = context.createImageData(canvas.width, canvas.height);
  for (let y = 0; y < canvas.height; y += 1) {
    for (let x = 0; x < canvas.width; x += 1) {
      const u = (x / canvas.width) * Math.PI * 2;
      const v = (y / canvas.height) * Math.PI * 2;
      const broadWave = Math.sin(v * 8 + Math.sin(u * 3) * 1.25 + Math.cos(u * 5 + v * 0.5) * 0.4);
      const fineWave = Math.sin(v * 23 + Math.sin(u * 7 + v) * 0.7 + Math.cos(u * 11) * 0.25);
      const value = THREE.MathUtils.clamp(128 + broadWave * 28 + fineWave * 8, 0, 255);
      const index = (y * canvas.width + x) * 4;
      image.data[index] = value;
      image.data[index + 1] = value;
      image.data[index + 2] = value;
      image.data[index + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

const smoothRange = (value: number, start: number, end: number) => {
  const t = THREE.MathUtils.clamp((value - start) / Math.max(0.0001, end - start), 0, 1);
  return t * t * (3 - 2 * t);
};

const _orbitPos = new THREE.Vector3();
const _orbitUnder = new THREE.Vector3();
const _orbitAbove = new THREE.Vector3();
const TAN_7_5 = Math.tan(THREE.MathUtils.degToRad(7.5));
const TAN_12 = Math.tan(THREE.MathUtils.degToRad(12));

function writeOrbitCameraPosition(out: THREE.Vector3, progress: number, baseDistance: number): THREE.Vector3 {
  // Let the full wordmark turn finish before the camera begins its pass.
  // The camera dips only 7.5° below the wordmark, then settles 12° above it.
  const under = smoothRange(progress, 0.82, 0.855);
  const rise = smoothRange(progress, 0.855, 0.91);
  out.set(0, 0, baseDistance);
  _orbitUnder.set(-baseDistance * 0.06, -TAN_7_5 * baseDistance, baseDistance);
  _orbitAbove.set(-baseDistance * 0.08, TAN_12 * baseDistance, baseDistance);
  out.lerp(_orbitUnder, under);
  out.lerp(_orbitAbove, rise);
  return out;
}

function WallScene({
  progress,
  pointer,
  videoSrc,
  onFirstFrame,
}: {
  progress: MotionValue<number>;
  pointer: React.RefObject<{ x: number; y: number }>;
  videoSrc: string;
  onFirstFrame: () => void;
}) {
  const wall = useRef<THREE.Group>(null);
  const eased = useRef({ x: 0, y: 0 });
  const firstFrameReported = useRef(false);
  const { camera } = useThree();

  useFrame((_, delta) => {
    if (!firstFrameReported.current) {
      firstFrameReported.current = true;
      onFirstFrame();
    }
    const inputProgress = THREE.MathUtils.clamp(progress.get(), 0, 1);
    // Lenis smooths native scroll for the full page. Read its native progress
    // directly so this scene stays in sync with the covering section.
    eased.current.x = THREE.MathUtils.damp(eased.current.x, pointer.current?.x ?? 0, 10, delta);
    eased.current.y = THREE.MathUtils.damp(eased.current.y, pointer.current?.y ?? 0, 10, delta);
    const smooth = (value: number) => {
      const t = THREE.MathUtils.clamp(value, 0, 1);
      return t * t * (3 - 2 * t);
    };
    const wallReveal = smooth((inputProgress - 0.035) / 0.27);
    // Keep the project wall's full turn independent from the wordmark camera pass.
    const wallTurn = smooth((inputProgress - 0.29) / 0.53);
    const mouseX = eased.current.x;
    const mouseY = eased.current.y;

    if (wall.current) {
      const revealScale = THREE.MathUtils.lerp(0.84, 1, wallReveal);
      wall.current.scale.setScalar(revealScale);
      wall.current.position.z = THREE.MathUtils.lerp(-2.4, 0, wallReveal);
      wall.current.rotation.y = wallTurn * Math.PI * 2 + mouseX * 0.2;
      wall.current.rotation.x = mouseY * 0.055;
      wall.current.position.y = 0;
      wall.current.position.x = mouseX * 0.42;
    }
    writeOrbitCameraPosition(_orbitPos, inputProgress, 16);
    camera.position.copy(_orbitPos);
    camera.lookAt(0, 0, 0);

  });

  return (
    <>
      <group ref={wall}>
        {Array.from({ length: BRAND_ORBIT_COLUMNS }, (_, column) => (
          <WallColumn
            key={column}
            column={column}
            progress={progress}
            videoSrc={videoSrc}
            wallRef={wall}
          />
        ))}
      </group>
    </>
  );
}

function ChromeWordmarkStage({
  progress,
  pointer,
  onFirstFrame,
}: {
  progress: MotionValue<number>;
  pointer: React.RefObject<{ x: number; y: number }>;
  onFirstFrame: () => void;
}) {
  const wordmark = useRef<THREE.Group>(null);
  const spotlight = useRef<THREE.SpotLight>(null);
  const easedPointer = useRef({
    x: 0,
    y: 0,
    tiltX: 0,
    tiltY: 0,
    tiltVelocityX: 0,
    tiltVelocityY: 0,
  });
  const reflectionMap = useMemo(() => createGalleryReflectionMap(), []);
  const spotlightTarget = useMemo(() => new THREE.Object3D(), []);
  const firstFrameReported = useRef(false);
  const { camera, viewport } = useThree();

  useEffect(() => () => reflectionMap.dispose(), [reflectionMap]);

  useFrame((state, delta) => {
    if (!firstFrameReported.current) {
      firstFrameReported.current = true;
      onFirstFrame();
    }
    easedPointer.current.x = THREE.MathUtils.damp(easedPointer.current.x, pointer.current?.x ?? 0, 4.5, delta);
    easedPointer.current.y = THREE.MathUtils.damp(easedPointer.current.y, pointer.current?.y ?? 0, 4.5, delta);
    const springDelta = Math.min(delta, 0.05);
    const targetTiltX = easedPointer.current.y * 0.2;
    const targetTiltY = easedPointer.current.x * 0.34;
    // A lightly underdamped response gives pointer tilt a small, controlled settle.
    easedPointer.current.tiltVelocityX += ((targetTiltX - easedPointer.current.tiltX) * 48 - easedPointer.current.tiltVelocityX * 10.5) * springDelta;
    easedPointer.current.tiltVelocityY += ((targetTiltY - easedPointer.current.tiltY) * 48 - easedPointer.current.tiltVelocityY * 10.5) * springDelta;
    easedPointer.current.tiltX += easedPointer.current.tiltVelocityX * springDelta;
    easedPointer.current.tiltY += easedPointer.current.tiltVelocityY * springDelta;
    const p = THREE.MathUtils.clamp(progress.get(), 0, 1);
    const rise = smoothRange(p, 0.24, 0.55);
    const straighten = smoothRange(p, 0.34, 0.58);
    const floatEnvelope = smoothRange(p, 0.48, 0.62);
    const time = state.clock.elapsedTime;
    const idleBob = Math.sin(time * 1.05) * 0.12 * floatEnvelope;
    const idleTilt = Math.sin(time * 0.72 + 0.35) * THREE.MathUtils.degToRad(1.5) * floatEnvelope;
    const idleRoll = Math.sin(time * 0.58 + 0.8) * THREE.MathUtils.degToRad(0.55) * floatEnvelope;
    const settleSpring = Math.sin(straighten * Math.PI * 2.5) * Math.exp(-straighten * 3.2) * THREE.MathUtils.degToRad(2.5);
    writeOrbitCameraPosition(_orbitPos, p, 15);
    camera.position.copy(_orbitPos);
    camera.lookAt(0, 0, 0);

    // Complete the slow axial turn before the camera starts its shallow pass.
    const rotationShot = THREE.MathUtils.clamp((p - 0.56) / 0.26, 0, 1);
    const shimmer = smoothRange(p, 0.84, 0.93);
    if (spotlight.current) {
      spotlight.current.position.set(THREE.MathUtils.lerp(-5.5, 5.5, shimmer), 4.8, 6.5);
      spotlight.current.intensity = 82 + Math.sin(shimmer * Math.PI) * 44;
    }

    if (!wordmark.current) return;
    wordmark.current.visible = rise > 0.002;
    // Hold the original chrome size and let the paper sheet take over the frame.
    wordmark.current.scale.setScalar(5);
    wordmark.current.position.set(
      viewport.width * 0.16 * easedPointer.current.x,
      -viewport.height * 0.72 * (1 - rise) - viewport.height * 0.12 * easedPointer.current.y + idleBob,
      0,
    );
    wordmark.current.rotation.x = THREE.MathUtils.lerp(THREE.MathUtils.degToRad(20), -0.08, straighten) + settleSpring + easedPointer.current.tiltX + idleTilt;
    wordmark.current.rotation.y = THREE.MathUtils.lerp(THREE.MathUtils.degToRad(60), 0.025, straighten) + THREE.MathUtils.degToRad(360) * rotationShot + easedPointer.current.tiltY;
    wordmark.current.rotation.z = THREE.MathUtils.lerp(Math.PI / 15, 0, straighten) - easedPointer.current.tiltY * 0.18 + idleRoll;
  });

  return (
    <>
      <Environment map={reflectionMap} resolution={512} background={false}>
        <Lightformer form="rect" intensity={12} color="#ffffff" scale={[7, 0.26, 1]} position={[-1, 4, 1]} />
        <Lightformer form="rect" intensity={8} color="#d8e7ff" scale={[0.24, 6, 1]} position={[-5, 0, 1]} />
        <Lightformer form="rect" intensity={7} color="#ffffff" scale={[0.25, 6, 1]} position={[5, 0, -1]} />
        <Lightformer form="rect" intensity={5} color="#a9c8ef" scale={[6, 0.22, 1]} position={[0, -4, -1]} />
      </Environment>
      <primitive object={spotlightTarget} />
      <spotLight
        ref={spotlight}
        position={[-5.5, 4.8, 6.5]}
        target={spotlightTarget}
        intensity={95}
        angle={0.42}
        penumbra={0.82}
        distance={18}
        decay={2}
        color="#fffaf0"
      />
      <spotLight
        position={[5, 5, -5]}
        target={spotlightTarget}
        intensity={48}
        angle={0.5}
        penumbra={0.9}
        distance={20}
        decay={2}
        color="#e8f1ff"
      />
      <ambientLight intensity={0.08} />
      <ChromeWordmark wordmarkRef={wordmark} />
    </>
  );
}

function ChromeWordmark({ wordmarkRef }: { wordmarkRef: React.RefObject<THREE.Group | null> }) {
  const { scene } = useGLTF(WORDMARK_ASSET);
  const rippleMap = useMemo(() => createChromeRippleMap(), []);
  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.material = Array.isArray(object.material)
        ? object.material.map((material) => material.clone())
        : object.material.clone();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) {
        material.transparent = false;
        material.depthWrite = true;
        material.opacity = 1;
        if (material instanceof THREE.MeshStandardMaterial || material instanceof THREE.MeshPhysicalMaterial) {
          material.metalness = 1;
          material.roughness = 0.035;
          material.envMapIntensity = 3.2;
          material.bumpMap = rippleMap;
          material.bumpScale = 0.018;
          if (material instanceof THREE.MeshPhysicalMaterial) {
            material.clearcoat = 0.88;
            material.clearcoatRoughness = 0.018;
          }
          material.needsUpdate = true;
        }
      }
    });
    return clone;
  }, [scene, rippleMap]);

  useFrame((state) => {
    // A slow UV drift makes the environment highlights ripple across the chrome.
    rippleMap.offset.set(state.clock.elapsedTime * 0.0025, Math.sin(state.clock.elapsedTime * 0.16) * 0.006);
  });

  useEffect(() => () => {
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) material.dispose();
    });
    rippleMap.dispose();
  }, [model, rippleMap]);

  return <primitive ref={wordmarkRef} object={model} dispose={null} />;
}

function WallPanel({
  panel,
  position,
  rotation,
  videoSrc,
  wallRef,
  progress,
}: {
  panel: (typeof BRAND_ORBIT_PANELS)[number];
  position: [number, number, number];
  rotation: [number, number, number];
  videoSrc: string;
  wallRef: React.RefObject<THREE.Group | null>;
  progress: MotionValue<number>;
}) {
  const isReel = panel.id === BRAND_ORBIT_REEL_PANEL;
  const panelGroup = useRef<THREE.Group>(null);
  const htmlRef = useRef<HTMLDivElement>(null);
  const lastOpacity = useRef(-1);
  const diagonalOrder = (
    BRAND_ORBIT_ROWS - 1 - panel.row + BRAND_ORBIT_COLUMNS - 1 - panel.column
  ) / (BRAND_ORBIT_ROWS + BRAND_ORBIT_COLUMNS - 2);
  const entryStart = 0.055 + diagonalOrder * 0.17;
  // Preserve the settled panel wall while the paper sheet covers the scene.

  useFrame(() => {
    const element = htmlRef.current;
    const barrel = wallRef.current;
    const group = panelGroup.current;
    if (!element || !barrel || !group) return;
    const p = THREE.MathUtils.clamp(progress.get(), 0, 1);
    const entry = smoothRange(p, entryStart, entryStart + 0.095);
    group.position.set(2.35 * (1 - entry), 1.65 * (1 - entry), 0);
    group.scale.setScalar(THREE.MathUtils.lerp(0.78, 1, entry));
    const panelAngle = THREE.MathUtils.degToRad(panel.angle);
    const cameraSideDepth = -WALL_RADIUS * barrel.scale.x * Math.cos(barrel.rotation.y - panelAngle) + barrel.position.z;
    const nearCamera = THREE.MathUtils.clamp((cameraSideDepth + 0.35) / 1.65, 0, 1);
    const hiddenInput = nearCamera * nearCamera * (3 - 2 * nearCamera);
    const focus = smoothRange(p, 0.29, 0.42) * (1 - smoothRange(p, 0.52, 0.64));
    const foregroundOpacity = 1 - hiddenInput;
    const stageOpacity = THREE.MathUtils.lerp(1, 0.48, focus);
    const centerAngle = 1 - smoothRange(Math.abs(panel.angle), 24, 50);
    const centerRow = 1 - smoothRange(Math.abs(panel.y), 1, 2.5);
    const focalQuietZone = centerAngle * centerRow * focus;
    const focalOpacity = THREE.MathUtils.lerp(1, 0.46, focalQuietZone);
    const opacity = foregroundOpacity * stageOpacity * focalOpacity * entry;
    if (Math.abs(opacity - lastOpacity.current) > 0.003) {
      element.style.opacity = String(opacity);
      lastOpacity.current = opacity;
    }
    const visible = opacity >= 0.005;
    if ((element.style.visibility === "visible") !== visible) {
      element.style.visibility = visible ? "visible" : "hidden";
    }
    const interactive = opacity >= 0.1;
    if ((element.style.pointerEvents !== "none") !== interactive) {
      element.style.pointerEvents = interactive ? "auto" : "none";
    }
  });

  return (
    <group position={position} rotation={rotation}>
      <group ref={panelGroup}>
        <Html
          ref={htmlRef}
          transform
          position={[0, 0, 0.018]}
          distanceFactor={10}
          zIndexRange={[5, 0]}
          wrapperClass={styles.panelHtml}
        >
          {isReel ? (
            <PanelVideo title={panel.title} src={videoSrc} fallbackSrc={panel.src} />
          ) : (
            <PanelImage title={panel.title} src={panel.src} />
          )}
        </Html>
      </group>
    </group>
  );
}

function WallColumn({
  column,
  progress,
  videoSrc,
  wallRef,
}: {
  column: number;
  progress: MotionValue<number>;
  videoSrc: string;
  wallRef: React.RefObject<THREE.Group | null>;
}) {
  const columnRef = useRef<THREE.Group>(null);
  const panels = useMemo(
    () => BRAND_ORBIT_PANELS.filter((panel) => panel.column === column),
    [column],
  );

  useFrame(() => {
    if (!columnRef.current) return;
    const p = THREE.MathUtils.clamp(progress.get(), 0, 1);
    const columnPosition = column / (BRAND_ORBIT_COLUMNS - 1);
    const settle = smoothRange(p, 0.2 + columnPosition * 0.025, 0.35 + columnPosition * 0.025);
    columnRef.current.position.y = (1 - settle) * 1.1 * PANEL_ROW_GAP;
  });

  return (
    <group ref={columnRef}>
      {panels.map((panel) => {
        const radians = THREE.MathUtils.degToRad(panel.angle);
        return (
          <WallPanel
            key={panel.id}
            panel={panel}
            videoSrc={videoSrc}
            wallRef={wallRef}
            progress={progress}
            position={[
              Math.sin(radians) * WALL_RADIUS,
              panel.y * PANEL_ROW_GAP,
              -Math.cos(radians) * WALL_RADIUS,
            ]}
            rotation={[0, -radians, 0]}
          />
        );
      })}
    </group>
  );
}

function PanelVideo({ title, src, fallbackSrc }: { title: string; src: string; fallbackSrc: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <PanelImage title={title} src={fallbackSrc} />;
  return (
    <figure className={styles.panelSurface}>
      <video src={src} autoPlay muted loop playsInline preload="metadata" onError={() => setFailed(true)} aria-label={`${title} motion reel`} />
      <figcaption>{title}</figcaption>
    </figure>
  );
}

function PanelImage({ title, src }: { title: string; src: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className={styles.panelSurface}>
      {!failed && (
        // A DOM image keeps the source artwork independent from WebGL CORS rules.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
      )}
      {failed && <span className={styles.panelFallback} aria-hidden="true" />}
      <figcaption>{title}</figcaption>
    </figure>
  );
}

