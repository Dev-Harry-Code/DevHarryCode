"use client";

import { useEffect, useRef } from "react";
import styles from "./ReachSection.module.css";
import { StaggerReveal } from "./TransitionMotion";

const locations = [
  { code: "ID", name: "Jakarta", lat: -6.2, lon: 106.8 },
  { code: "CH", name: "Switzerland", lat: 46.9, lon: 7.4 },
  { code: "US", name: "United States", lat: 39.8, lon: -98.6 },
  { code: "UK", name: "United Kingdom", lat: 54, lon: -2 },
  { code: "AE", name: "United Arab Emirates", lat: 24.5, lon: 54.4 },
  { code: "AU", name: "Australia", lat: -25.3, lon: 133.8 },
];

type Point = { x: number; y: number; z: number };

function globePoint(lat: number, lon: number, rotation: number): Point {
  const latitude = (lat * Math.PI) / 180;
  const longitude = (lon * Math.PI) / 180 + rotation;
  const ring = Math.cos(latitude);

  return {
    x: ring * Math.sin(longitude),
    y: -Math.sin(latitude),
    z: ring * Math.cos(longitude),
  };
}

export default function ReachSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = canvas?.parentElement;
    const context = canvas?.getContext("2d");
    if (!canvas || !section || !context) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let rotation = 0.6;
    let width = 0;
    let height = 0;
    let pixelRatio = 1;

    const resize = () => {
      const bounds = section.getBoundingClientRect();
      width = bounds.width;
      const bottomSpace = parseFloat(
        window.getComputedStyle(section).getPropertyValue("--reach-bottom-space"),
      ) || 0;
      height = Math.max(1, bounds.height - bottomSpace);
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      draw();
    };

    const drawCurve = (points: Point[], cx: number, cy: number, radius: number) => {
      let drawing = false;
      context.beginPath();
      for (const point of points) {
        if (point.z < -0.025) {
          drawing = false;
          continue;
        }
        const x = cx + point.x * radius;
        const y = cy + point.y * radius;
        if (!drawing) {
          context.moveTo(x, y);
          drawing = true;
        } else {
          context.lineTo(x, y);
        }
      }
      context.stroke();
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const radius = Math.min(width * 0.235, height * 0.46);
      const cx = width * 0.665;
      const cy = height * 0.54;

      // A quiet orbital halo gives the line globe a little depth without a filled sphere.
      const halo = context.createRadialGradient(cx, cy, radius * 0.45, cx, cy, radius * 1.22);
      halo.addColorStop(0, "rgba(255,255,255,0.18)");
      halo.addColorStop(1, "rgba(255,255,255,0)");
      context.fillStyle = halo;
      context.beginPath();
      context.arc(cx, cy, radius * 1.22, 0, Math.PI * 2);
      context.fill();

      context.lineWidth = 1;
      for (let latitude = -60; latitude <= 60; latitude += 30) {
        const points: Point[] = [];
        for (let longitude = -180; longitude <= 180; longitude += 3) {
          points.push(globePoint(latitude, longitude, rotation));
        }
        context.strokeStyle = latitude === 0 ? "rgba(50,55,62,.40)" : "rgba(50,55,62,.24)";
        drawCurve(points, cx, cy, radius);
      }

      for (let longitude = -180; longitude < 180; longitude += 30) {
        const points: Point[] = [];
        for (let latitude = -90; latitude <= 90; latitude += 3) {
          points.push(globePoint(latitude, longitude, rotation));
        }
        context.strokeStyle = "rgba(50,55,62,.24)";
        drawCurve(points, cx, cy, radius);
      }

      context.strokeStyle = "rgba(50,55,62,.36)";
      context.beginPath();
      context.arc(cx, cy, radius, 0, Math.PI * 2);
      context.stroke();

      locations.forEach((location) => {
        const point = globePoint(location.lat, location.lon, rotation);
        if (point.z < 0.2) return;
        const x = cx + point.x * radius;
        const y = cy + point.y * radius;
        context.fillStyle = "rgba(17,19,23,.82)";
        context.beginPath();
        context.arc(x, y, 3, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = "rgba(17,19,23,.25)";
        context.beginPath();
        context.arc(x, y, 10, 0, Math.PI * 2);
        context.stroke();

        const alignRight = point.x > 0.6;
        context.textAlign = alignRight ? "right" : "left";
        context.fillStyle = "rgba(92,96,102,.88)";
        context.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
        context.fillText(location.code, x + (alignRight ? -13 : 13), y - 2);
        context.fillStyle = "#17191d";
        context.font = "500 13px Arial, sans-serif";
        context.fillText(location.name, x + (alignRight ? -13 : 13), y + 15);
      });

    };

    const animate = () => {
      rotation += 0.0018;
      draw();
      if (!reduceMotion.matches) frame = window.requestAnimationFrame(animate);
    };

    resize();
    if (!reduceMotion.matches) frame = window.requestAnimationFrame(animate);
    const observer = new ResizeObserver(resize);
    observer.observe(section);
    const onMotionChange = () => {
      window.cancelAnimationFrame(frame);
      if (reduceMotion.matches) draw();
      else frame = window.requestAnimationFrame(animate);
    };
    reduceMotion.addEventListener("change", onMotionChange);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      reduceMotion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <section id="reach" className={styles.section} aria-labelledby="reach-title">
      <div className={styles.grid} aria-hidden="true" />
      <p className={styles.eyebrow}>[ REACH ]</p>
      <div className={styles.copy}>
        <p className={styles.kicker}>DEVHARRYCODE · WORKING EVERYWHERE</p>
        <h2 id="reach-title" className={styles.title}>
          <StaggerReveal>
            <span className="t-stagger-line t-stagger-line--1">One studio,</span>
            <span className="t-stagger-line t-stagger-line--2">every time zone.</span>
          </StaggerReveal>
        </h2>
        <p className={styles.description}>
          <StaggerReveal>
            <span className="t-stagger-line t-stagger-line--1">
              We design and build for teams all over the map, from Jakarta to Zurich,
              New York to Dubai.
            </span>
          </StaggerReveal>
        </p>
      </div>
      <canvas
        ref={canvasRef}
        className={styles.globe}
        aria-hidden="true"
      />
      <ul className={styles.srOnly} aria-label="Studio locations">
        {locations.map((location) => (
          <li key={location.code}>{location.name}</li>
        ))}
      </ul>
      <div className={styles.footer}>
        <span>NOW SHIPPING</span>
        <span>DEVHARRYCODE <i>→</i> THE WORLD</span>
      </div>
      <p className={styles.readout}>LAT −01.50° · LON +118.00°</p>
    </section>
  );
}
