'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, Mail, Volume2, VolumeX, Copy, Check, X, Minus, Plus, Command } from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa6';

import { GlassSurface } from '@/components/LiquidGlass/LiquidGlass';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

type Section = { title: string; body: React.ReactNode };

const SKILLS = [
  'Python',
  'Next.js',
  'FastAPI',
  'Firebase',
  'MongoDB',
  'Full-Stack Development',
  'AI Assistants',
  'Scalable Web Platforms',
];

const GITHUB_URL = 'https://github.com/Dev-Harry-Code';
const LINKEDIN_URL = 'https://linkedin.com/in/devharry';
const EMAIL = 'dev.harshalsharma@gmail.com';

const VISIBLE_COMMANDS = ['bio', 'skills', 'experience', 'education', 'projects', 'now', 'contact', 'help', 'clear'];

function TermLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="text-cyan-300 underline decoration-cyan-700 underline-offset-2 hover:text-cyan-200 break-all sm:break-normal"
    >
      {children}
    </a>
  );
}

function SectionBody({ children }: { children: React.ReactNode }) {
  return <div className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-300">{children}</div>;
}

export function TerminalBackdrop() {
  return (
    <div className="starfield" aria-hidden="true">
      <div className="stars stars-1" />
      <div className="stars stars-2" />
      <span className="shooting-star shooting-star--one" />
      <span className="shooting-star shooting-star--two" />
      <span className="shooting-star shooting-star--three" />
      <span className="shooting-star shooting-star--four" />
      <div className="starfield-fade" />
    </div>
  );
}

export default function AboutSection({ anchor = true, showBackdrop = true }: { anchor?: boolean; showBackdrop?: boolean }): React.ReactElement {
  const sectionRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const historyContainerRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const bootTimerRef = useRef<NodeJS.Timeout | null>(null);
  const asciiPreRef = useRef<HTMLPreElement>(null);

  const [query, setQuery] = useState('');
  const [windowState, setWindowState] = useState<'normal' | 'minimized' | 'maximized'>('normal');
  const [soundOn, setSoundOn] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isAutoTyping, setIsAutoTyping] = useState(false);
  const [isBooting, setIsBooting] = useState(false);
  const [terminalReady, setTerminalReady] = useState(false);
  const [isSectionVisible, setIsSectionVisible] = useState(false);
  const [history, setHistory] = useState<
    { id: number; command: string; title: string; body: React.ReactNode; tone: 'normal' | 'error' }[]
  >([]);

  const SECTIONS = useMemo<Record<string, Section>>(() => ({
    bio: {
      title: 'Background & Bio',
      body: (
        <>
          Developer, AI enthusiast, and aspiring tech entrepreneur passionate about building
          impactful products using AI and modern web technologies. I enjoy turning ideas into
          real-world solutions by combining intelligent systems, clean design, and user-focused
          experiences — constantly exploring emerging AI trends, software engineering, and
          startup innovation to grow as a builder and problem solver.
        </>
      ),
    },
    skills: {
      title: 'Technical Skills',
      body: (
        <div className="flex flex-wrap gap-1.5">
          {SKILLS.map((skill) => (
            <Badge
              key={skill}
              variant="outline"
              className="rounded border-zinc-700 bg-zinc-900/90 font-mono text-[11px] sm:text-xs font-normal text-cyan-200 px-2 py-0.5"
            >
              {skill}
            </Badge>
          ))}
        </div>
      ),
    },
    experience: {
      title: 'Experience',
      body: (
        <div className="space-y-2.5">
          <div>
            <div className="font-semibold text-zinc-100 text-xs sm:text-sm">President - IT COMMITTEE</div>
            <div className="text-[11px] sm:text-xs text-cyan-300">Delhi Public School Jodhpur | Jul 2025 – Jan 2026</div>
            <ul className="mt-1 list-disc pl-4 text-[11px] sm:text-xs space-y-0.5 text-zinc-400">
              <li>Led technical initiatives and digital event coordination</li>
              <li>Organized and managed IT-related activities and competitions</li>
              <li>Collaborated with student teams on technology-driven projects</li>
            </ul>
          </div>
          <div className="pt-1 text-[11px] sm:text-xs text-zinc-400 border-t border-zinc-800/60">
            Represented as a National-Level IT Fest Candidate, strengthening skills in innovation,
            collaboration, and technical problem-solving under competitive environments.
          </div>
        </div>
      ),
    },
    education: {
      title: 'Education',
      body: (
        <div className="space-y-2">
          <div>
            <div className="font-semibold text-zinc-100 text-xs sm:text-sm">JIET Group of Institutions, Jodhpur</div>
            <div className="text-[11px] sm:text-xs text-cyan-300">B.Tech - Computer Science (AI & ML) | Aug 2026 – Jul 2030</div>
          </div>
          <div>
            <div className="font-semibold text-zinc-100 text-xs sm:text-sm">Delhi Public School, Jodhpur</div>
            <div className="text-[11px] sm:text-xs text-zinc-400">PCM Computer Science | Apr 2022 – Mar 2026</div>
          </div>
          <div>
            <div className="font-semibold text-zinc-100 text-xs sm:text-sm">Defence Public School, Jodhpur</div>
            <div className="text-[11px] sm:text-xs text-zinc-400">Elementary | May 2012 – Mar 2022</div>
          </div>
        </div>
      ),
    },
    projects: {
      title: 'Featured Projects',
      body: (
        <div className="space-y-1">
          <p>Explore the latest selected works, including open-source builds and project concepts.</p>
          <div><TermLink href="#selected-works">View selected works →</TermLink></div>
          <div><TermLink href={GITHUB_URL}>Visit my GitHub profile →</TermLink></div>
        </div>
      ),
    },
    now: {
      title: "What I'm Up To",
      body: (
        <>
          Focused on learning, building, and connecting with developers, founders, and
          innovators shaping the future of AI and technology. Always open to connecting,
          collaborating, or learning something new!
        </>
      ),
    },
    contact: {
      title: 'Contact Information',
      body: (
        <div className="space-y-1 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <MapPin size={13} className="text-zinc-500 shrink-0" /> <span className="truncate">Jodhpur, Rajasthan, India</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <Mail size={13} className="text-zinc-500 shrink-0" />
            <TermLink href={`mailto:${EMAIL}`}>{EMAIL}</TermLink>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                navigator.clipboard?.writeText(EMAIL);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              title="Copy email"
              className="text-zinc-500 hover:text-zinc-300 p-0.5"
            >
              {copied ? <Check size={12} className="text-cyan-300" /> : <Copy size={12} />}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <FaGithub size={13} className="text-zinc-500 shrink-0" /> GitHub: <TermLink href={GITHUB_URL}>Dev-Harry-Code</TermLink>
          </div>
          <div className="flex items-center gap-2">
            <FaLinkedin size={13} className="text-zinc-500 shrink-0" /> LinkedIn: <TermLink href={LINKEDIN_URL}>devharry</TermLink>
          </div>
          <div><TermLink href="#contact">Open the project brief form →</TermLink></div>
        </div>
      ),
    },
  }), [copied]);

  const TARGET_ASCII = useMemo(() => `
██████╗ ███████╗██╗   ██╗██╗  ██╗ █████╗ ██████╗ ██████╗ ██╗   ██╗ ██████╗ ██████╗ ██████╗ ███████╗   
██╔══██╗██╔════╝██║   ██║██║  ██║██╔══██╗██╔══██╗██╔══██╗╚██╗ ██╔╝██╔════╝██╔═══██╗██╔══██╗██╔════╝   
██║  ██║█████╗  ██║   ██║███████║███████║██████╔╝██████╔╝ ╚████╔╝ ██║     ██║   ██║██║  ██║█████╗     
██║  ██║██╔══╝  ╚██╗ ██╔╝██╔══██║██╔══██║██╔══██╗██╔══██╗  ╚██╔╝  ██║     ██║   ██║██║  ██║██╔══╝     
██████╔╝███████╗ ╚████╔╝ ██║  ██║██║  ██║██║  ██║██║  ██║   ██║   ╚██████╗╚██████╔╝██████╔╝███████╗██╗
╚═════╝ ╚══════╝  ╚═══╝  ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝   ╚═╝    ╚═════╝ ╚═════╝ ╚═════╝ ╚══════╝╚═╝
  `, []);

  const MATRIX_CHARS = '01#$@%&*<>?/\\█▓▒░';

  const [displayedAscii, setDisplayedAscii] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);

  const getCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      const AC = window.AudioContext ||
        (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      audioCtxRef.current = new AC();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  const beep = useCallback(
    (freq: number, duration: number, type: OscillatorType = 'square', volume = 0.03) => {
      if (!soundOn) return;
      try {
        const ctx = getCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.value = volume;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
        osc.stop(ctx.currentTime + duration);
      } catch {
        /* fail silently */
      }
    },
    [soundOn, getCtx]
  );

  const playKeySound = useCallback(() => beep(300 + Math.random() * 140, 0.03, 'square', 0.02), [beep]);
  const playEnterSound = useCallback(() => beep(720, 0.09, 'triangle', 0.05), [beep]);
  const playErrorSound = useCallback(() => beep(160, 0.18, 'sawtooth', 0.05), [beep]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const visibilityObs = new IntersectionObserver(
      ([entry]) => setIsSectionVisible(entry?.isIntersecting ?? false),
      { rootMargin: '140px' }
    );
    visibilityObs.observe(el);
    return () => visibilityObs.disconnect();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && !hasAnimated) {
          setIsBooting(true);
          if (bootTimerRef.current) clearTimeout(bootTimerRef.current);
          setHasAnimated(true);

          const lines = TARGET_ASCII.split('\n');
          const totalLines = lines.length;
          let frame = 0;
          const totalFrames = 45;

          const animate = () => {
            frame++;
            const progress = frame / totalFrames;
            const currentLineProgress = Math.floor(progress * totalLines);

            const animatedLines = lines.map((line, lineIdx) => {
              if (lineIdx > currentLineProgress) return ' '.repeat(line.length);

              if (lineIdx === currentLineProgress) {
                return line
                  .split('')
                  .map((char) => (char === ' ' ? ' ' : MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)]))
                  .join('');
              }

              return line
                .split('')
                .map((char) => {
                  if (char === ' ') return ' ';
                  if (Math.random() > 0.85) return MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
                  return char;
                })
                .join('');
            });

            const text = animatedLines.join('\n');
            if (asciiPreRef.current) {
              asciiPreRef.current.textContent = text;
            }

            if (frame < totalFrames) {
              requestAnimationFrame(animate);
            } else {
              if (asciiPreRef.current) {
                asciiPreRef.current.textContent = TARGET_ASCII;
              }
              setDisplayedAscii(TARGET_ASCII);
              setIsAnimating(false);
              if (inputRef.current && window.innerWidth >= 768) {
                inputRef.current.focus({ preventScroll: true });
              }
            }
          };

          const simplify = window.matchMedia('(max-width: 1023px), (prefers-reduced-motion: reduce)').matches;
          bootTimerRef.current = setTimeout(() => {
            setIsBooting(false);
            setTerminalReady(true);
            if (simplify) {
              setDisplayedAscii(TARGET_ASCII);
              setIsAnimating(false);
            } else {
              setIsAnimating(true);
              requestAnimationFrame(animate);
            }
          }, simplify ? 350 : 1600);
        }
      },
      { threshold: 0.78 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => {
      observer.disconnect();
    };
  }, [TARGET_ASCII, hasAnimated]);

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      const container = scrollAreaRef.current;
      if (container) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: 'smooth',
        });
      }
    });
  }, []);

  useEffect(() => {
    const target = historyContainerRef.current;
    if (!target) return;

    const observer = new ResizeObserver(() => {
      scrollToBottom();
    });

    observer.observe(target);
    return () => observer.disconnect();
  }, [scrollToBottom]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      if (bootTimerRef.current) clearTimeout(bootTimerRef.current);
    };
  }, []);

  const toggleMinimize = () => setWindowState((prev) => (prev === 'minimized' ? 'normal' : 'minimized'));
  const toggleMaximize = () => setWindowState((prev) => (prev === 'maximized' ? 'normal' : 'maximized'));

  const cleanInput = query.startsWith('/') ? query.slice(1) : query;

  const matchingCommand =
    query.startsWith('/') && cleanInput
      ? VISIBLE_COMMANDS.find((cmd) => cmd.startsWith(cleanInput.toLowerCase()))
      : '';

  const suggestion = matchingCommand ? `/${matchingCommand}` : '';

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isAutoTyping) {
      e.preventDefault();
      return;
    }
    if ((e.key === 'Tab' || e.key === 'ArrowRight') && suggestion) {
      e.preventDefault();
      setQuery(suggestion);
      return;
    }
    if (e.key === 'Backspace' || e.key.length === 1) {
      playKeySound();
    }
  };

  const pushEntry = (command: string, title: string, body: React.ReactNode, tone: 'normal' | 'error' = 'normal') => {
    setHistory((prev) => [...prev, { id: Date.now() + Math.random(), command, title, body, tone }]);
  };

  const processCommand = useCallback((commandText: string) => {
    const raw = commandText.startsWith('/') ? commandText.slice(1).trim() : commandText.trim();
    if (!raw) return;
    const lower = raw.toLowerCase();

    if (lower === 'clear') {
      setHistory([]);
      setQuery('');
      playEnterSound();
      return;
    }

    if (lower === 'help') {
      pushEntry(
        raw,
        'Available Commands',
        <div className="space-y-1">
          {VISIBLE_COMMANDS.filter((c) => c !== 'help' && c !== 'clear').map((c) => (
            <div key={c} className="flex items-center gap-1 sm:gap-2">
              <span className="text-zinc-100 font-semibold sm:font-normal">/{c.padEnd(11)}</span>
              <span className="text-zinc-500 hidden sm:inline"> — {SECTIONS[c]?.title ?? ''}</span>
              <span className="text-zinc-500 sm:hidden"> {SECTIONS[c]?.title ?? ''}</span>
            </div>
          ))}
          <div className="flex items-center gap-1 sm:gap-2">
            <span className="text-zinc-100 font-semibold sm:font-normal">{'/clear'.padEnd(12)}</span>
            <span className="text-zinc-500 hidden sm:inline"> — clear this terminal</span>
            <span className="text-zinc-500 sm:hidden"> clear terminal</span>
          </div>
          <div className="pt-1.5 text-[11px] sm:text-xs text-zinc-500">
            Tip: press Tab to autocomplete.
          </div>
        </div>
      );
      playEnterSound();
      setQuery('');
      return;
    }

    if (lower === 'whoami') {
      pushEntry(
        raw,
        'whoami',
        <>guest — probably here to snoop the source. Curious minds welcome, try <code className="text-cyan-300">/contact</code> to say hi.</>
      );
      playEnterSound();
      setQuery('');
      return;
    }

    if (lower.startsWith('sudo')) {
      pushEntry(
        raw,
        'Permission Denied',
        <>Nice try. This incident has been reported to <code className="text-zinc-500">/dev/null</code>.</>,
        'error'
      );
      playErrorSound();
      setQuery('');
      return;
    }

    if (SECTIONS[lower]) {
      pushEntry(raw, SECTIONS[lower].title, SECTIONS[lower].body);
      playEnterSound();
      setQuery('');
      return;
    }

    pushEntry(
      raw,
      'Command Not Found',
      <>
        <span className="text-zinc-100">{raw}</span>: command not found — type{' '}
        <code className="text-cyan-300">/help</code> for a list of commands.
      </>,
      'error'
    );
    playErrorSound();
    setQuery('');
  }, [SECTIONS, playEnterSound, playErrorSound]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAutoTyping) return;
    processCommand(query);
  };

  const handleMobileChipClick = (cmd: string) => {
    if (isAutoTyping) return;

    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
    }

    setIsAutoTyping(true);
    setQuery('');

    const fullCommand = `/${cmd}`;
    let index = 0;

    const typeNextChar = () => {
      if (index < fullCommand.length) {
        setQuery(fullCommand.slice(0, index + 1));
        playKeySound();
        index++;
        typingTimerRef.current = setTimeout(typeNextChar, 100);
      } else {
        typingTimerRef.current = setTimeout(() => {
          setIsAutoTyping(false);
          processCommand(fullCommand);
        }, 400);
      }
    };

    typeNextChar();
  };

  const getContainerStyles = () => {
    if (windowState === 'maximized') return 'fixed inset-2 sm:inset-4 z-50 flex flex-col max-w-none h-[calc(100svh-1rem)] sm:h-[calc(100svh-2rem)]';
    if (windowState === 'minimized') return 'w-full max-w-5xl h-[36px] overflow-hidden';
    return 'w-full max-w-5xl h-[min(520px,78svh)] sm:h-[min(650px,80svh)] flex flex-col';
  };

  return (
    <TooltipProvider delay={200}>
      <style>{`
        @keyframes term-blink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
        @keyframes boot-fill {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      `}</style>
      <motion.section
        ref={sectionRef}
        id={anchor ? "about" : undefined}
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={cn(
          'terminal-section relative isolate overflow-hidden scroll-mt-24 flex w-full items-center justify-center p-2 sm:p-4 transition-all duration-300',
          !isSectionVisible && 'terminal-paused',
          windowState === 'maximized' ? 'min-h-screen' : 'min-h-[min(520px,82svh)] sm:min-h-[min(650px,84svh)]'
        )}
      >
        {showBackdrop && <TerminalBackdrop />}
        <Card
          ref={sectionRef}
          className={cn(
            'relative z-10 p-0 overflow-hidden gap-0 rounded-xl border border-white/15 bg-zinc-950/88 md:bg-zinc-950/60 font-mono text-xs sm:text-sm text-zinc-200 shadow-2xl transition-all duration-300 md:backdrop-blur-xl',
            getContainerStyles()
          )}
        >
          <GlassSurface radius={12} />
          <div className="terminal-fluid" aria-hidden="true">
            <span className="terminal-fluid__blob terminal-fluid__blob--violet" />
            <span className="terminal-fluid__blob terminal-fluid__blob--blue" />
            <span className="terminal-fluid__blob terminal-fluid__blob--teal" />
            <span className="terminal-fluid__sheen" />
          </div>
          <AnimatePresence>
            {isBooting && (
              <motion.div
                initial={{ opacity: 0, filter: 'blur(8px)' }}
                animate={{ opacity: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, filter: 'blur(8px)' }}
                transition={{ duration: 0.35 }}
                className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-6 bg-zinc-950/80 text-zinc-100 backdrop-blur-md"
              >
                <Command className="h-12 w-12 text-white drop-shadow-[0_0_18px_rgba(255,255,255,0.55)]" strokeWidth={1.5} />
                <div className="w-44 sm:w-56">
                  <div className="h-1 overflow-hidden rounded-full bg-zinc-800">
                    <div className="h-full origin-left animate-[boot-fill_1.6s_ease-out_forwards] rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.8)]" />
                  </div>
                  <p className="mt-2 text-center text-[9px] tracking-[0.3em] text-zinc-500">Starting Session</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* macOS Window Title Bar */}
          <div className="relative z-10 flex items-center justify-between border-b border-white/10 bg-zinc-900/70 md:bg-zinc-900/45 px-3 py-2 select-none group md:backdrop-blur-md">
            {/* macOS Window Dots Controls */}
            <div className="flex items-center gap-2 z-10">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() => setWindowState('normal')}
                    className="h-3 w-3 rounded-full bg-[#FF5F56] border border-[#E0443E] flex items-center justify-center text-zinc-950 opacity-90 hover:opacity-100 transition-opacity"
                  >
                    <X size={8} className="opacity-0 group-hover:opacity-100 stroke-[3]" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Close</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={toggleMinimize}
                    className="h-3 w-3 rounded-full bg-[#FFBD2E] border border-[#DEA123] flex items-center justify-center text-zinc-950 opacity-90 hover:opacity-100 transition-opacity"
                  >
                    <Minus size={8} className="opacity-0 group-hover:opacity-100 stroke-[3]" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>{windowState === 'minimized' ? 'Restore' : 'Minimize'}</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={toggleMaximize}
                    className="h-3 w-3 rounded-full bg-[#27C93F] border border-[#1AAB29] flex items-center justify-center text-zinc-950 opacity-90 hover:opacity-100 transition-opacity"
                  >
                    <Plus size={8} className="opacity-0 group-hover:opacity-100 stroke-[3]" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>{windowState === 'maximized' ? 'Restore' : 'Maximize'}</TooltipContent>
              </Tooltip>
            </div>

            {/* Window Center Title */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="text-[11px] font-medium text-zinc-400 font-sans tracking-wide">
                devharrycode — -zsh
              </span>
            </div>

            {/* Right Side Options */}
            <div className="flex items-center gap-2 z-10">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setSoundOn((s) => !s)}
                    aria-label={soundOn ? 'Mute terminal sound' : 'Unmute terminal sound'}
                    className="h-5 w-5 text-zinc-500 hover:bg-zinc-800/70 hover:text-zinc-300 rounded p-0"
                  >
                    {soundOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{soundOn ? 'Mute sound' : 'Unmute sound'}</TooltipContent>
              </Tooltip>
            </div>
          </div>

          {windowState !== 'minimized' && terminalReady && (
            <CardContent className="relative z-10 flex flex-1 min-h-0 flex-col p-0 bg-zinc-950/35 md:backdrop-blur-[2px]">
              {/* Terminal Content Container */}
              <div 
                ref={scrollAreaRef} 
                data-lenis-prevent
                className="flex-1 min-h-0 overflow-y-auto px-4 py-3"
              >
                <div className="relative min-h-[70px] sm:min-h-[120px] overflow-x-auto no-scrollbar">
                  <pre
                    ref={asciiPreRef}
                    className={cn(
                      'text-[clamp(4.5px,0.88vw,11px)] leading-tight transition-colors duration-500 select-none',
                      isAnimating
                        ? 'text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.35)]'
                        : 'text-zinc-300'
                    )}
                  >
                    {displayedAscii || ' '}
                  </pre>
                </div>

                {!isAnimating && <>
                <div className="mt-2 text-[11px] sm:text-xs text-zinc-400">
                  <p className="mb-1.5">
                    <span className="hidden md:inline">Type <span className="font-bold text-zinc-100">/</span> to run commands:</span>
                    <span className="md:hidden">Tap a command below to run:</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {VISIBLE_COMMANDS.map((c) => (
                      <React.Fragment key={c}>
                        {/* Mobile: Interactive Click Chip */}
                        <button
                          type="button"
                          disabled={isAutoTyping}
                          onClick={() => handleMobileChipClick(c)}
                          className="md:hidden min-h-9 rounded bg-zinc-900 border border-zinc-800 px-2 py-1 text-[11px] sm:text-xs text-zinc-300 hover:border-zinc-700 hover:text-cyan-300 transition-colors active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          /{c}
                        </button>

                        {/* Desktop: Static Visual Pill */}
                        <span className="hidden md:inline-block rounded bg-zinc-900/80 border border-zinc-800/80 px-1.5 py-0.5 text-[11px] text-zinc-400 select-none cursor-default">
                          /{c}
                        </span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {/* History list */}
                <div ref={historyContainerRef} className="my-3 space-y-2.5 pb-4">
                  {history.map((entry) => (
                    <div key={entry.id}>
                      <div className="text-zinc-500 text-[11px] sm:text-xs">
                        <span className="text-cyan-300">devharrycode</span>
                        <span className="text-zinc-600">:</span>
                        <span className="text-cyan-200 font-semibold">~</span>
                        <span className="text-zinc-400">$</span> /{entry.command}
                      </div>
                      <div
                        className={cn(
                          'mt-1 rounded-lg border px-3 py-2.5 sm:px-4 sm:py-3',
                          entry.tone === 'error'
                            ? 'border-red-900/40 bg-red-950/20'
                            : 'border-zinc-800/80 bg-zinc-900/40'
                        )}
                      >
                        <div className={cn('font-bold text-xs sm:text-sm', entry.tone === 'error' ? 'text-red-400' : 'text-zinc-100')}>
                          ▶ {entry.title.toUpperCase()}
                        </div>
                        <SectionBody>{entry.body}</SectionBody>
                      </div>
                    </div>
                  ))}
                </div>
                </>}
              </div>

              {/* Translucent macOS Prompt Input */}
              {!isAnimating && <form
                onSubmit={handleSubmit}
                className="sticky bottom-0 z-10 flex items-center gap-1.5 border-t border-white/10 bg-zinc-950/80 md:bg-zinc-950/55 px-4 py-2.5 md:backdrop-blur-md"
              >
                <span className="font-bold text-xs sm:text-sm text-cyan-300 shrink-0">
                  devharrycode<span className="text-zinc-600">:</span><span className="text-cyan-200">~</span><span className="text-zinc-200">$</span>
                </span>
                <div className="relative flex-1 min-w-0">
                  <Input
                    ref={inputRef}
                    type="text"
                    aria-label="Terminal command"
                    value={query}
                    disabled={isAutoTyping}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholder={isAutoTyping ? 'Executing command...' : 'Type /bio, /skills...'}
                    className="h-auto border-0 bg-transparent p-0 text-base md:text-sm font-mono text-zinc-100 shadow-none caret-transparent placeholder:text-zinc-600 focus-visible:ring-0"
                  />
                  {(isFocused || isAutoTyping) && (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute top-0 h-[1.15em] w-[0.55em] sm:w-[0.6em] animate-[term-blink_1s_steps(2,jump-none)_infinite] bg-white/60 shadow-[0_0_8px_rgba(255,255,255,0.1)]"
                      style={{ left: `${query.length}ch` }}
                    />
                  )}
                  {!isAutoTyping && suggestion && suggestion !== query && (
                    <span className="pointer-events-none absolute left-0 top-0 text-xs sm:text-sm text-zinc-600 truncate max-w-full">
                      <span className="opacity-0">{query}</span>
                      {suggestion.slice(query.length)}
                      <span className="ml-2 text-[10px] sm:text-xs text-zinc-500 hidden sm:inline">[Tab]</span>
                    </span>
                  )}
                </div>
              </form>}
            </CardContent>
          )}
        </Card>
      </motion.section>
    </TooltipProvider>
  );
}
