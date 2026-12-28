"use client";

import { useInView } from "./useInView";

type Channel = { n: string; t: string; h: string; sub: string; go: string; href: string; ext?: boolean };

const CHANNELS: Channel[] = [
  { n: "01", t: "Book a Call", h: "Book a Call", sub: "Let's talk about your idea", go: "[ Book ]", href: "mailto:dev.harshalsharma@gmail.com?subject=Let%27s%20book%20a%20call" },
  { n: "02", t: "WhatsApp", h: "WhatsApp", sub: "Send a Hi", go: "[ Chat ]", href: "https://wa.me/917340672200?text=Hi%20Harshal", ext: true },
  { n: "03", t: "Email", h: "Email", sub: "dev.harshalsharma@gmail.com", go: "[ Write ]", href: "mailto:dev.harshalsharma@gmail.com" },
  { n: "04", t: "Instagram", h: "Instagram", sub: "@devharrycode", go: "[ Follow ]", href: "https://www.instagram.com/devharrycode/", ext: true },
  { n: "05", t: "LinkedIn", h: "LinkedIn", sub: "@devharry", go: "[ Connect ]", href: "https://linkedin.com/in/devharry", ext: true },
  { n: "06", t: "GitHub", h: "GitHub", sub: "Dev-Harry-Code", go: "[ Explore ]", href: "https://github.com/Dev-Harry-Code", ext: true },
];

function Roll({ text }: { text: string }) {
  const { ref, inView } = useInView<HTMLSpanElement>(0.4);
  return <span className="cxc_t" ref={ref}><span className="cxc_t-in">{text.split("").map((c, i) => <span key={i} className="cxc_t-l" style={{ animationDelay: `${i * 0.03}s`, animationPlayState: inView ? "running" : "paused" }}>{c === " " ? "\u00A0" : c}</span>)}</span></span>;
}

export default function ChannelsSec() {
  return (
    <section className="cx is-channels" id="channels">
      <div className="grid-lines is-dark cx_lines" aria-hidden />
      <div className="cx_inner">
        <div className="cx_head">
          <p className="label-mono cx_label">[ Elsewhere ]</p>
          <h2 className="cx_title"><span className="cx_line-mask"><span className="cx_line">Or find me</span></span><span className="cx_line-mask"><span className="cx_line">elsewhere.</span></span></h2>
          <div className="cx_side"><p className="mono-caps cx_sub">Want to talk through an idea? Reach out directly, or follow what I&apos;m building.</p></div>
        </div>
        <ul className="cxc_list">
          {CHANNELS.map((c) => <li className="cxc_row" key={c.n}>
            <span className="cxc_hl" aria-hidden />
            <a className="cxc_a" href={c.href} {...(c.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              <span className="mono cxc_n">{c.n}</span><Roll text={c.t} />
              <span className="mono-caps cxc_h">{c.h}<br />{c.sub}</span>
              <span className="mono cxc_go">{c.go}</span>
            </a>
          </li>)}
        </ul>
      </div>
    </section>
  );
}
