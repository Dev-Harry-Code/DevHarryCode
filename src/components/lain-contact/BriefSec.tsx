"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";

const NEEDS = ["Website", "Branding", "App Design", "Social Media", "Graphic Design"];
const BUDGETS = ["< $5k", "$5k – $10k", "$10k – $20k", "$20k +"];
const TIMELINES = ["ASAP", "1 – 3 months", "3 – 6 months", "Flexible"];
const STARTING_POINTS = ["From scratch", "Improve what exists", "Plan is ready"];
const CONTACT_EMAIL = "dev.harshalsharma@gmail.com";
// Web3Forms access keys are public form identifiers, not secret API keys.
const WEB3FORMS_ACCESS_KEY = "93dcffe3-52ec-469c-84a4-5bd4ab208575";
const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
const MAX_TOTAL_FILE_SIZE = 10 * 1024 * 1024;

type Notice = {
  text: string;
  tone: "idle" | "success" | "error";
};

type Web3FormsResponse = {
  success?: boolean | string;
  message?: string;
  body?: { message?: string };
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

    // Rebuild the file entries from the selected list so drag-and-drop files
    // are included too. The browser supplies the multipart boundary.
    data.delete("attachment");
    selectedFiles.forEach((file) => data.append("attachment", file, file.name));
    data.set("access_key", WEB3FORMS_ACCESS_KEY);
    data.set("subject", `New portfolio brief from ${name}`);
    data.set("email", email);
    data.set("message", message);
    data.set("needs", needs.join(", ") || "Not specified");
    data.set("budget", budget[0] || "Not specified");
    data.set("timeline", timeline[0] || "Not specified");
    data.set("startingPoint", startingPoint[0] || "Not specified");

    setSubmitting(true);
    setNotice({ text: "Sending your brief…", tone: "idle" });

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        body: data,
      });
      const result = await response.json().catch(() => null) as Web3FormsResponse | null;
      const accepted = response.ok && (
        result?.success === true || result?.success === "true"
      );

      if (!accepted) {
        throw new Error(
          result?.message || result?.body?.message ||
          `Web3Forms could not accept the brief (${response.status}).`
        );
      }

      form.reset();
      syncFileInput([]);
      setFiles([]);
      setNeeds([]);
      setBudget([]);
      setTimeline([]);
      setStartingPoint([]);
      setNotice({ text: "Thanks — your brief has been sent. I’ll reply within a day.", tone: "success" });
    } catch (error) {
      const message = error instanceof TypeError
        ? "We couldn’t send your brief. Check your connection and try again or email us directly."
        : error instanceof Error
          ? `We couldn’t send your brief: ${error.message}`
          : "We couldn’t send your brief just now. Please try again or email us directly.";
      setNotice({ text: message, tone: "error" });
    } finally {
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
            action={WEB3FORMS_ENDPOINT}
            method="POST"
            encType="multipart/form-data"
            onSubmit={onSubmit}
            aria-busy={submitting}
          >
            <input type="hidden" name="access_key" value={WEB3FORMS_ACCESS_KEY} readOnly />
            <input type="hidden" name="subject" defaultValue="New portfolio project brief" />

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
                  name="attachment"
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
            <input type="text" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" className="cxb_trap" />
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
