"use client";

import { useRef, useState } from "react";
import Image from "next/image";

const NEEDS = ["Website", "Branding", "App Design", "Social Media", "Graphic Design"];
const BUDGETS = ["< $5k", "$5k – $10k", "$10k – $20k", "$20k +"];
const TIMELINES = ["ASAP", "1 – 3 months", "3 – 6 months", "Flexible"];
const STARTING_POINTS = ["From scratch", "Improve what exists", "Plan is ready"];

function Field({ n, label, children }: { n: string; label: string; children: React.ReactNode }) {
  return (
    <div className="cxb_field">
      <p className="mono cxb_label"><span>{n}</span> {label}</p>
      {children}
      <i className="cxb_rule" aria-hidden />
    </div>
  );
}

function ChipRow({ items, value, onPick }: { items: string[]; value: string[]; onPick: (v: string) => void }) {
  return (
    <div className="cx_chips">
      {items.map((it) => (
        <button type="button" key={it} className={`cx_chip mono${value.includes(it) ? " is-on" : ""}`} onClick={() => onPick(it)}>{it}</button>
      ))}
    </div>
  );
}

export default function BriefSec() {
  const [needs, setNeeds] = useState<string[]>([]);
  const [budget, setBudget] = useState<string[]>([]);
  const [timeline, setTimeline] = useState<string[]>([]);
  const [startingPoint, setStartingPoint] = useState<string[]>([]);
  const [files, setFiles] = useState<Array<{ name: string; size: number }>>([]);
  const [note, setNote] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);

  const pick = (list: string[], set: (v: string[]) => void, multi: boolean) => (v: string) =>
    set(multi ? list.includes(v) ? list.filter((x) => x !== v) : [...list, v] : list[0] === v ? [] : [v]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const data = new FormData(form);
    if (!data.get("name") || !data.get("email") || !data.get("message")) {
      setNote("Please fill in your name, email and a short brief.");
      return;
    }
    setNote("Thanks — brief received. We usually reply within a day.");
    form.reset();
    setFiles([]);
    setNeeds([]);
    setBudget([]);
    setTimeline([]);
    setStartingPoint([]);
  };

  return (
    <section className="cx is-brief" id="project-contact">
      <div className="grid-lines is-dark cx_lines" aria-hidden />
      <div className="cx_inner">
        <div className="cx_head">
          <p className="label-mono cx_label">[ Start a project ]</p>
          <h1 className="cx_title">
            <span className="cx_line-mask"><span className="cx_line">Tell us what</span></span>
            <span className="cx_line-mask"><span className="cx_line">we&apos;re building.</span></span>
          </h1>
          <div className="cx_side">
            <p className="mono-caps cx_sub">A few lines are enough — we read every brief ourselves and usually reply within a day.</p>
            <p className="mono cx_note">We&apos;re always up for a challenge.</p>
          </div>
        </div>

        <div className="cxb_body">
          <form className="cxb_form" onSubmit={onSubmit} noValidate>
            <Field n="01" label="Your name"><input className="cxb_input" type="text" name="name" placeholder="Jane Doe" autoComplete="name" /></Field>
            <Field n="02" label="Company"><input className="cxb_input" type="text" name="company" placeholder="Company or project" autoComplete="organization" /></Field>
            <Field n="03" label="Email"><input className="cxb_input" type="email" name="email" placeholder="you@company.com" autoComplete="email" /></Field>
            <Field n="04" label="Phone"><input className="cxb_input" type="tel" name="phone" placeholder="+91 XXXXX XXXXX" autoComplete="tel" /></Field>
            <Field n="05" label="What do you need?"><ChipRow items={NEEDS} value={needs} onPick={pick(needs, setNeeds, true)} /></Field>
            <Field n="06" label="Budget"><ChipRow items={BUDGETS} value={budget} onPick={pick(budget, setBudget, false)} /></Field>
            <Field n="07" label="Timeline"><ChipRow items={TIMELINES} value={timeline} onPick={pick(timeline, setTimeline, false)} /></Field>
            <Field n="08" label="Where should we begin?"><ChipRow items={STARTING_POINTS} value={startingPoint} onPick={pick(startingPoint, setStartingPoint, false)} /></Field>
            <Field n="09" label="Tell us more"><textarea className="cxb_input" name="message" rows={3} placeholder="Briefs, goals, links, anything that helps" /></Field>
            <Field n="10" label="Attachments">
              <div className="cxb_drop" onClick={() => fileRef.current?.click()} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && fileRef.current?.click()}>
                <span className="cxb_drop-t">Drop files here or <u>browse</u></span>
                <span className="mono cxb_drop-k">Brief, deck, references · up to 25 MB</span>
                <input className="cxb_file" ref={fileRef} type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.svg,.doc,.docx,.ppt,.pptx,.key,.fig,.zip,.txt" onChange={(e) => {
                  const list = Array.from(e.target.files || []).map((f) => ({ name: f.name, size: f.size }));
                  setFiles((prev) => [...prev, ...list]);
                }} />
              </div>
              {files.length > 0 && <ul className="cxb_files">{files.map((f, i) => <li className="cxb_fileitem mono" key={f.name + i}><span>{f.name}</span><span className="cxb_filesize">{(f.size / 1024 / 1024).toFixed(1)} MB</span><button type="button" className="cxb_fileoff" aria-label={`Remove ${f.name}`} onClick={() => setFiles(files.filter((_, j) => j !== i))}>×</button></li>)}</ul>}
            </Field>

            <div className="cxb_foot">
              <button type="submit" className="bracket-btn is-dark cxb_send">Send Brief</button>
              <a className="bracket-btn is-dark cxb_direct" href="#channels">Reach us directly</a>
              <p className="mono cxb_note" role="status">{note}</p>
            </div>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="cxb_trap" />
          </form>

          <div className="cxb_side">
            <div className="cxb_box">
              <Image
                className="cxb_photo"
                src="/media/contact-ski.png"
                alt="Monochrome portrait of a skier in a hood and goggles"
                fill
                sizes="(max-width: 900px) 100vw, 38vw"
                priority
                unoptimized
              />
              <div className="cxb_gl" aria-hidden />
              <span className="concept_frame cxb_frame" aria-hidden />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
