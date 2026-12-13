"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function StaggerReveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    element.classList.add("is-ready");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      element.classList.add("is-shown");
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.classList.add("is-shown");
        observer.unobserve(element);
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <span ref={ref} className="t-stagger">{children}</span>;
}

export function TransitionTextSwap({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [displayedText, setDisplayedText] = useState(text);

  useEffect(() => {
    if (text === displayedText) return;
    const element = ref.current;
    if (!element) {
      setDisplayedText(text);
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayedText(text);
      return;
    }

    const duration = Number.parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue("--text-swap-dur")
    ) || 150;
    element.classList.add("is-exit");
    const timeout = window.setTimeout(() => {
      setDisplayedText(text);
      element.classList.remove("is-exit");
      element.classList.add("is-enter-start");
      void element.offsetHeight;
      requestAnimationFrame(() => element.classList.remove("is-enter-start"));
    }, duration);

    return () => window.clearTimeout(timeout);
  }, [text, displayedText]);

  return <span ref={ref} className="t-text-swap">{displayedText}</span>;
}
