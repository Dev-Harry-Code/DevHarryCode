"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";

const NEEDS = ["Website", "Branding", "App Design", "Social Media", "Graphic Design"];
const BUDGETS = ["< $5k", "$5k – $10k", "$10k – $20k", "$20k +"];
const TIMELINES = ["ASAP", "1 – 3 months", "3 – 6 months", "Flexible"];
const STARTING_POINTS = ["From scratch", "Improve what exists", "Plan is ready"];
// FormSubmit delivers the brief as a table-formatted email. The recipient
// confirms this address once after the first submission; no API keys are needed.
const CONTACT_EMAIL = "dev.harshalsharma@gmail.com";
const FORM_ACTION = `https://formsubmit.co/${CONTACT_EMAIL}`;
const AJAX_ACTION = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;
const DEFAULT_REDIRECT = "https://devharrycode.vercel.app/?brief=sent#contact";
const DEFAULT_PAGE_URL = "https://devharrycode.vercel.app/";
const MAX_TOTAL_FILE_SIZE = 10 * 1024 * 1024;

type Notice = {
  text: string;
  tone: "idle" | "success" | "error";
};

type FormSubmitResponse = {
  success?: boolean | string;
  ok?: boolean | string;
  message?: string;
};

function Field({ n, label, children }: { n: string; label: string; children: ReactNode }) {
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

function fileSize(megabytes: number) {
  return `${megabytes.toFixed(1)} MB`;
}

export default function BriefSec() {
  const [needs, setNeeds] = useState<string[]>([]);
  const [budget, setBudget] = useState<string[]>([]);
  const [timeline, setTimeline] = useState<string[]>([]);
  const [startingPoint, setStartingPoint] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [notice, setNotice] = useState<Notice>({ text: "", tone: "idle" });
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const nextRef = useRef<HTMLInputElement | null>(null);
  const urlRef = useRef<HTMLInputElement | null>(null);
  const replyToRef = useRef<HTMLInputElement | null>(null);
  const subjectRef = useRef<HTMLInputElement | null>(null);
  const timestampRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (nextRef.current) {
      nextRef.current.value = `${window.location.origin}/?brief=sent#contact`;
    }
    if (urlRef.current) {
      urlRef.current.value = `${window.location.origin}/`;
    }
    if (timestampRef.current) {
      timestampRef.current.value = Date.now().toString();
    }

    // A normal FormSubmit post returns here when JavaScript is unavailable or
    // when a brief includes attachments. Defer the state update for React's
    // effect rules and to let the redirect finish settling.
    const params = new URLSearchParams(window.location.search);
    if (params.get("brief") === "sent") {
      const timeout = window.setTimeout(() => {
        setNotice({ text: "Thanks — your brief has been sent. I’ll reply within a day.", tone: "success" });
      }, 0);
      return () => window.clearTimeout(timeout);
    }
  }, []);

  const pick = (list: string[], set: (v: string[]) => void, multi: boolean) => (v: string) =>
    set(multi ? list.includes(v) ? list.filter((x) => x !== v) : [...list, v] : list[0] === v ? [] : [v]);

  const syncFileInput = (nextFiles: File[]) => {
    const input = fileRef.current;
    if (!input || typeof DataTransfer === "undefined") return;
    const transfer = new DataTransfer();
    nextFiles.forEach((file) => transfer.items.add(file));
    input.files = transfer.files;
  };

  const updateFiles = (nextFiles: File[]) => {
    const totalSize = nextFiles.reduce((total, file) => total + file.size, 0);
    if (totalSize > MAX_TOTAL_FILE_SIZE) {
      setNotice({ text: "Attachments must be 10 MB or less in total.", tone: "error" });
      syncFileInput(files);
      return;
    }
    setFiles(nextFiles);
    syncFileInput(nextFiles);
    if (notice.tone === "error") setNotice({ text: "", tone: "idle" });
  };

  const addFiles = (incoming: File[]) => {
    const nextFiles = [...files];
    incoming.forEach((file) => {
      const duplicate = nextFiles.some((current) =>
        current.name === file.name && current.size === file.size && current.lastModified === file.lastModified
      );
      if (!duplicate) nextFiles.push(file);
    });
    updateFiles(nextFiles);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!name || !email || !message) {
      setNotice({ text: "Please fill in your name, email and a short brief.", tone: "error" });
      return;
    }

    const inputFiles = Array.from(fileRef.current?.files || []);
    const selectedFiles = inputFiles.length > 0 ? inputFiles : files;
    const totalFileSize = selectedFiles.reduce((total, file) => total + file.size, 0);
    if (totalFileSize > MAX_TOTAL_FILE_SIZE) {
      setNotice({ text: "Attachments must be 10 MB or less in total.", tone: "error" });
      return;
    }

    const subject = `New portfolio brief from ${name}`;
    const redirect = `${window.location.origin}/?brief=sent#contact`;
    const pageUrl = `${window.location.origin}/`;
    if (nextRef.current) nextRef.current.value = redirect;
    if (urlRef.current) urlRef.current.value = pageUrl;
    if (replyToRef.current) replyToRef.current.value = email;
    if (subjectRef.current) subjectRef.current.value = subject;

    data.set("name", name);
    data.set("email", email);
    data.set("message", message);
    data.set("needs", needs.join(", ") || "Not specified");
    data.set("budget", budget[0] || "Not specified");
    data.set("timeline", timeline[0] || "Not specified");
    data.set("startingPoint", startingPoint[0] || "Not specified");
    data.set("_replyto", email);
    data.set("_subject", subject);
    data.set("_next", redirect);
    data.set("_url", pageUrl);

    setSubmitting(true);
    setNotice({ text: "Sending your brief…", tone: "idle" });

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 30000);

    try {
      // Always use fetch for JavaScript submissions. In particular, do not
      // start a native post for attachments: if that navigation is blocked,
      // the form would be left with no success or error state.
      data.delete("attachments");
      selectedFiles.forEach((file) => data.append("attachments", file, file.name));
      const hasAttachments = selectedFiles.length > 0;
      const payload: Record<string, string> = {};

      if (!hasAttachments) {
        data.forEach((value, key) => {
          if (typeof value === "string") payload[key] = value;
        });
      }

      const response = await fetch(AJAX_ACTION, {
        method: "POST",
        headers: hasAttachments
          ? { Accept: "application/json" }
          : { "Content-Type": "application/json", Accept: "application/json" },
        // The browser must set the multipart boundary for attachments.
        body: hasAttachments ? data : JSON.stringify(payload),
        signal: controller.signal,
      });

      const result = await response.json().catch(() => null) as FormSubmitResponse | null;
      if (!result) {
        throw new Error(response.ok
          ? "The form service returned an unreadable response."
          : `The form service returned an error (${response.status}).`);
      }

      const accepted = response.ok && (
        result.success === true || result.success === "true" ||
        result.ok === true || result.ok === "true"
      );
      if (!accepted) {
        throw new Error(result.message || `The form service did not accept the brief (${response.status}).`);
      }

      form.reset();
      if (timestampRef.current) timestampRef.current.value = Date.now().toString();
      setFiles([]);
      setNeeds([]);
      setBudget([]);
      setTimeline([]);
      setStartingPoint([]);
      setNotice({ text: "Thanks — your brief has been sent. I’ll reply within a day.", tone: "success" });
    } catch (error) {
      const isNetworkError = error instanceof TypeError;
      const message = controller.signal.aborted
        ? "The request timed out. Please try again or email us directly."
        : isNetworkError
          ? "We couldn’t send your brief. Check your connection and try again or email us directly."
          : error instanceof Error
            ? `We couldn’t send your brief: ${error.message}`
            : "We couldn’t send your brief just now. Please try again or email us directly.";
      setNotice({ text: message, tone: "error" });
    } finally {
      window.clearTimeout(timeout);
      setSubmitting(false);
    }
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
          <form
            className="cxb_form"
            action={FORM_ACTION}
            method="POST"
            encType="multipart/form-data"
            onSubmit={onSubmit}
            aria-busy={submitting}
          >
            <input type="hidden" name="_template" defaultValue="table" />
            <input type="hidden" name="_subject" ref={subjectRef} defaultValue="New portfolio project brief" />
            <input type="hidden" name="_replyto" ref={replyToRef} defaultValue="" />
            <input type="hidden" name="_next" ref={nextRef} defaultValue={DEFAULT_REDIRECT} />
            <input type="hidden" name="_url" ref={urlRef} defaultValue={DEFAULT_PAGE_URL} />
            <input type="hidden" name="_captcha" defaultValue="false" />
            <input type="hidden" name="_ts" ref={timestampRef} defaultValue="" />

            <Field n="01" label="Your name"><input className="cxb_input" type="text" name="name" placeholder="Jane Doe" autoComplete="name" maxLength={120} required /></Field>
            <Field n="02" label="Company"><input className="cxb_input" type="text" name="company" placeholder="Company or project" autoComplete="organization" maxLength={160} /></Field>
            <Field n="03" label="Email"><input className="cxb_input" type="email" name="email" placeholder="you@company.com" autoComplete="email" maxLength={254} required /></Field>
            <Field n="04" label="Phone"><input className="cxb_input" type="tel" name="phone" placeholder="+91 XXXXX XXXXX" autoComplete="tel" maxLength={40} /></Field>
            <Field n="05" label="What do you need?">
              <ChipRow items={NEEDS} value={needs} onPick={pick(needs, setNeeds, true)} />
              <input type="hidden" name="needs" value={needs.join(", ") || "Not specified"} readOnly />
            </Field>
            <Field n="06" label="Budget">
              <ChipRow items={BUDGETS} value={budget} onPick={pick(budget, setBudget, false)} />
              <input type="hidden" name="budget" value={budget[0] || "Not specified"} readOnly />
            </Field>
            <Field n="07" label="Timeline">
              <ChipRow items={TIMELINES} value={timeline} onPick={pick(timeline, setTimeline, false)} />
              <input type="hidden" name="timeline" value={timeline[0] || "Not specified"} readOnly />
            </Field>
            <Field n="08" label="Where should we begin?">
              <ChipRow items={STARTING_POINTS} value={startingPoint} onPick={pick(startingPoint, setStartingPoint, false)} />
              <input type="hidden" name="startingPoint" value={startingPoint[0] || "Not specified"} readOnly />
            </Field>
            <Field n="09" label="Tell us more"><textarea className="cxb_input" name="message" rows={3} placeholder="Briefs, goals, links, anything that helps" maxLength={5000} required /></Field>
            <Field n="10" label="Attachments">
              <div
                className="cxb_drop"
                onClick={() => fileRef.current?.click()}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  addFiles(Array.from(event.dataTransfer.files));
                }}
                role="button"
                tabIndex={0}
                aria-label="Add brief attachments"
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    fileRef.current?.click();
                  }
                }}
              >
                <span className="cxb_drop-t">Drop files here or <u>browse</u></span>
                <span className="mono cxb_drop-k">Brief, deck, references · up to 10 MB total</span>
                <input
                  className="cxb_file"
                  ref={fileRef}
                  type="file"
                  name="attachments"
                  multiple
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.svg,.doc,.docx,.ppt,.pptx,.key,.fig,.zip,.txt"
                  onChange={(event) => addFiles(Array.from(event.target.files || []))}
                />
              </div>
              {files.length > 0 && <ul className="cxb_files">{files.map((file, index) => <li className="cxb_fileitem mono" key={`${file.name}-${file.lastModified}-${index}`}><span>{file.name}</span><span className="cxb_filesize">{fileSize(file.size / 1024 / 1024)}</span><button type="button" className="cxb_fileoff" aria-label={`Remove ${file.name}`} onClick={() => updateFiles(files.filter((_, fileIndex) => fileIndex !== index))}>×</button></li>)}</ul>}
            </Field>

            <div className="cxb_foot">
              <button type="submit" className="bracket-btn is-dark cxb_send" disabled={submitting}>{submitting ? "Sending…" : "Send Brief"}</button>
              <a className="bracket-btn is-dark cxb_direct" href="#channels">Reach us directly</a>
              <p className={`mono cxb_note${notice.tone === "error" ? " is-error" : ""}${notice.tone === "success" ? " is-success" : ""}`} role="status" aria-live="polite">
                {notice.text}
                {notice.tone === "error" && <> <a href={`mailto:${CONTACT_EMAIL}`}>Email us directly</a></>}
              </p>
            </div>
            <input type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" className="cxb_trap" />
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
