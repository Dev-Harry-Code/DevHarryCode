"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Coffee, Heart } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: footerRef, offset: ["start end", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 65, damping: 28, mass: 1 });
  const y = useTransform(progress, [0, 1], [65, 0]);
  const rotateX = useTransform(progress, [0, 1], [-5, 0]);
  const opacity = useTransform(progress, [0, 1], [0.65, 1]);

  return (
    <footer
      id="contact"
      ref={footerRef}
      className="relative z-10 overflow-hidden border-t border-white/10 bg-black px-6 pb-10 pt-20 text-white sm:pb-12 sm:pt-28"
    >
      <motion.div
        data-footer-parallax
        style={reducedMotion ? undefined : { y, rotateX, opacity, transformPerspective: 1400 }}
        className="mx-auto max-w-7xl"
      >
        <div className="flex flex-col items-start justify-between gap-12 md:flex-row md:items-end">
          <div>
            <Link
              href="#"
              className="group inline-flex items-baseline font-nav text-[clamp(2.5rem,10vw,3.75rem)] font-semibold tracking-[-0.045em] text-white transition-opacity hover:opacity-75 sm:text-8xl"
            >
              DevHarryCode<span className="text-white/40 transition-colors duration-300 ease-in-out group-hover:text-blue-500">.</span>
              <ArrowUpRight className="ml-2 h-6 w-6 -translate-y-1 text-white/50 transition-all duration-300 ease-in-out group-hover:-translate-y-2 group-hover:translate-x-1 group-hover:text-blue-500 sm:h-8 sm:w-8" />
            </Link>
            <p className="mt-5 max-w-md font-mono text-xs uppercase tracking-[0.2em] text-white/40 sm:text-sm">
              Building strange, useful, beautiful things on the internet.
            </p>
            <a
              href="mailto:dev.harshalsharma@gmail.com"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.15em] text-white/70 transition-colors hover:border-cyan-100/60 hover:text-cyan-50 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cyan-100"
            >
              Get in touch <ArrowUpRight size={13} />
            </a>
          </div>

          <div className="flex flex-col items-start gap-3 font-mono text-xs uppercase tracking-[0.18em] text-white/55 md:items-end">
            <span className="flex items-center gap-2">
              <span className="group flex items-center gap-2 transition-colors duration-300 ease-in-out hover:text-amber-300">
                <Coffee className="h-4 w-4 transition-colors duration-300 ease-in-out group-hover:text-amber-300" /> made with coffee
              </span>
            </span>
            <span className="group flex items-center gap-2">
              and <Heart className="h-4 w-4 fill-current transition-colors duration-300 ease-in-out group-hover:text-red-500" /> love
            </span>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-white/10 pt-5 font-mono text-[10px] uppercase tracking-[0.22em] text-white/35 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 DevHarryCode</span>
          <span>Creative engineering / shipped with intent</span>
        </div>
      </motion.div>
    </footer>
  );
}
