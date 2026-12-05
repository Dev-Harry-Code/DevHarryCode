"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, Coffee, Copy, Heart } from "lucide-react";
import Link from "next/link";

const EMAIL = "dev.harshalsharma@gmail.com";

const MENU_LINKS = [
  { label: "Home", href: "#hero" },
  { label: "Manifesto", href: "#manifesto" },
  { label: "Capabilities", href: "#capabilities" },
  { label: "Terminal", href: "#about" },
  { label: "Lab", href: "#lab" },
  { label: "Works", href: "#projects" },
  { label: "Process", href: "#process" },
  { label: "Reach", href: "#reach" },
];

const SOCIAL_LINKS = [
  { label: "GitHub", href: "https://github.com/Dev-Harry-Code" },
  { label: "LinkedIn", href: "https://linkedin.com/in/devharry" },
  { label: "Email", href: `mailto:${EMAIL}` },
];

export default function Footer() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(EMAIL).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <motion.footer
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative z-10 overflow-hidden border-t border-white/10 bg-[#030303] px-[clamp(1.25rem,4vw,5rem)] pb-12 pt-[clamp(4rem,8svh,6.5rem)] text-white"
    >
      <div className="mx-auto max-w-7xl">
        {/* Pre-footer Monumental CTA */}
        <div className="border-b border-white/10 pb-[clamp(3rem,6svh,4.5rem)]">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-200/75">
            [ 09 // Start a Conversation ]
          </p>
          <h2 className="mt-4 max-w-4xl text-[clamp(2rem,min(4.2vw,6.8svh),4.25rem)] font-bold leading-[1.04] tracking-[-0.035em] text-white">
            Got a project in mind?
            <span className="mt-1 block font-serif font-normal italic text-cyan-100">
              Let&apos;s build work that inspires.
            </span>
          </h2>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${EMAIL}`}
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:bg-cyan-50"
            >
              <span>Send Message</span>
              <ArrowUpRight size={16} />
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-5 py-3 font-mono text-xs uppercase tracking-[0.14em] text-white/85 transition hover:border-cyan-200/50 hover:bg-white/[0.1]"
            >
              {copied ? (
                <>
                  <Check size={14} className="text-emerald-400" />
                  <span className="text-emerald-300">Copied {EMAIL}</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>{EMAIL}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 3-Column LAIN Studio Grid */}
        <div className="grid gap-10 border-b border-white/10 py-12 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/40">
              [ Enquire ]
            </p>
            <div className="mt-4 space-y-2 text-sm text-white/75">
              <a
                href={`mailto:${EMAIL}`}
                className="block transition-colors hover:text-cyan-200"
              >
                {EMAIL}
              </a>
              <p className="text-white/50">Jodhpur, Rajasthan · India</p>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-300/80">
                Available for select builds
              </p>
            </div>
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/40">
              [ Social ]
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              {SOCIAL_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="inline-flex items-center gap-1.5 text-white/75 transition-colors hover:text-cyan-200"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight size={13} className="text-white/40" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/40">
              [ Menu ]
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {MENU_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-white/70 transition-colors hover:text-cyan-200"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Monumental Wordmark */}
        <div className="flex flex-col items-start justify-between gap-10 pt-12 md:flex-row md:items-end">
          <div>
            <Link
              href="#"
              className="group inline-flex items-baseline text-[clamp(2.8rem,7vw,6rem)] font-bold leading-none tracking-[-0.08em] text-white transition-opacity hover:opacity-80"
            >
              DevHarryCode<span className="text-white/40 transition-colors duration-300 ease-in-out group-hover:text-blue-500">.</span>
              <ArrowUpRight className="ml-2 h-6 w-6 -translate-y-1 text-white/50 transition-all duration-300 ease-in-out group-hover:-translate-y-2 group-hover:translate-x-1 group-hover:text-blue-500 sm:h-8 sm:w-8" />
            </Link>
            <p className="mt-4 max-w-md font-mono text-xs uppercase tracking-[0.2em] text-white/40">
              Building out-of-the-ordinary systems on the internet.
            </p>
          </div>

          <div className="flex flex-col items-start gap-2.5 font-mono text-xs uppercase tracking-[0.18em] text-white/55 md:items-end">
            <span className="group flex items-center gap-2 transition-colors duration-300 ease-in-out hover:text-amber-300">
              <Coffee className="h-4 w-4 transition-colors duration-300 ease-in-out group-hover:text-amber-300" />
              made with coffee
            </span>
            <span className="group flex items-center gap-2">
              and <Heart className="h-4 w-4 fill-current transition-colors duration-300 ease-in-out group-hover:text-red-500" /> love
            </span>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-5 font-mono text-[10px] uppercase tracking-[0.22em] text-white/35 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 DevHarryCode</span>
          <span>LAT +26.24° · LON +73.02° · Shipped with intent</span>
        </div>
      </div>
    </motion.footer>
  );
}
