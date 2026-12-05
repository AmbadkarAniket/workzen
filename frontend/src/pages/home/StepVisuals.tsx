import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronRight,
  Copy,
  FileText,
  Minimize2,
  RefreshCw,
  Send,
  Sparkles,
  Pencil,
  Upload,
} from "lucide-react";
import { useEffect, useState, type ChangeEvent, type ReactNode } from "react";
import { TiltCard } from "@/components/motion/TiltCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkle } from "@/components/visuals/Doodles";
import { ease, springSoft } from "@/lib/motion";
import { tintIcon, tintSurface, type Tint } from "@/lib/tints";
import { cx } from "@/lib/utils";

/** Small floating sticker that straightens and zooms on hover. */
function Sticker({ title, subtitle, className }: { title: string; subtitle: string; className?: string }) {
  return (
    <motion.div
      className={cx(
        "absolute z-10 flex items-center gap-2 rounded-lg border-2 border-outline bg-surface px-3 py-2 shadow-sticker",
        className,
      )}
      initial={{ rotate: 4 }}
      whileHover={{ rotate: 0, scale: 1.1 }}
      transition={springSoft}
    >
      <Sparkle className="h-5 w-5 text-primary-500" />
      <div>
        <p className="font-display text-xs font-bold leading-4">{title}</p>
        <p className="font-hand text-sm leading-4 text-ink-500">{subtitle}</p>
      </div>
    </motion.div>
  );
}

function WindowFrame({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border-2 border-outline bg-surface shadow-sticker">
      <div className="flex items-center gap-2 border-b border-ink-200 px-4 py-2" aria-hidden="true">
        <span className="h-2 w-2 rounded-full bg-primary-500" />
        <span className="h-2 w-2 rounded-full bg-ink-300" />
        <span className="h-2 w-2 rounded-full bg-ink-300" />
      </div>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Step 1: upload a resume (the file picker really works)             */
/* ------------------------------------------------------------------ */
export function ResumeVisual() {
  const [fileName, setFileName] = useState("Your_Resume.pdf");
  const [fileSize, setFileSize] = useState("2.1 MB");

  const onPick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setFileSize(`${Math.max(file.size / 1024 / 1024, 0.1).toFixed(1)} MB`);
  };

  return (
    <div className="relative">
      <TiltCard>
        <WindowFrame>
          <div className="flex flex-col gap-4 p-6">
            <h3 className="font-display text-base font-bold">Upload Your Resume</h3>

            <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-ink-300 bg-paper-100 px-4 py-6 text-center transition-colors duration-200 focus-within:border-primary-500 hover:border-primary-500 hover:bg-primary-50">
              <motion.span whileHover={{ y: -4 }} transition={springSoft} className="flex">
                <Upload className="h-6 w-6 text-primary-500" aria-hidden="true" />
              </motion.span>
              <span className="text-sm text-ink-700">Drag and drop your resume here</span>
              <span className="text-xs text-ink-500">
                or <span className="font-semibold text-primary-700 underline">browse files</span>
                . PDF, DOC or DOCX
              </span>
              <input type="file" accept=".pdf,.doc,.docx" onChange={onPick} className="sr-only" />
            </label>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={fileName}
                className="flex items-center gap-3 rounded-md border border-ink-200 px-3 py-2"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease }}
              >
                <FileText className="h-5 w-5 shrink-0 text-hue-peach" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{fileName}</p>
                  <p className="text-xs text-ink-500">Uploaded, {fileSize}</p>
                </div>
                <Check className="h-5 w-5 shrink-0 text-success" aria-label="Uploaded" />
              </motion.div>
            </AnimatePresence>
          </div>
        </WindowFrame>
      </TiltCard>
      <Sticker title="Your profile" subtitle="Our starting point" className="-bottom-4 -right-2 sm:-right-6" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Step 2: stacked job matches                                         */
/* ------------------------------------------------------------------ */
const jobs: { company: string; role: string; meta: string; tags: string[]; match: number; tint: Tint }[] = [
  { company: "Northwind Labs", role: "Software Developer", meta: "India, Hybrid", tags: ["Python", "Backend", "Full-time"], match: 92, tint: "sky" },
  { company: "Brightloop", role: "SDE Intern", meta: "Remote", tags: ["C++", "DSA", "Internship"], match: 87, tint: "mint" },
  { company: "Cedar Systems", role: "Backend Developer", meta: "India", tags: ["Node.js", "System Design", "Full-time"], match: 81, tint: "sun" },
];

export function JobsVisual() {
  return (
    <div className="flex flex-col">
      {jobs.map((job, index) => (
        <motion.div
          key={job.company}
          className="relative rounded-lg border-2 border-outline bg-surface p-4 shadow-sticker"
          style={{ marginLeft: index * 16, marginTop: index === 0 ? 0 : -8, zIndex: index }}
          whileHover={{ y: -8, scale: 1.04, zIndex: 10, transition: springSoft }}
        >
          <div className="flex items-start gap-3">
            <div
              className={cx(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-md font-display text-base font-extrabold",
                tintSurface[job.tint],
                tintIcon[job.tint],
              )}
              aria-hidden="true"
            >
              {job.company[0]}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-bold">{job.role}</p>
              <p className="text-xs text-ink-500">
                {job.company}, {job.meta}
              </p>
            </div>
            <Badge tone="success">{job.match}% Match</Badge>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {job.tags.map((tag) => (
              <span key={tag} className="rounded-md border border-ink-200 px-2 py-1 text-xs text-ink-600">
                {tag}
              </span>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Step 3: email drafting (rewrite, tone, shorter and copy all work)   */
/* ------------------------------------------------------------------ */
const bodies = [
  "I came across the Software Developer role at Northwind Labs and I am really interested in this opportunity. With my experience in Python and backend development, I believe I can contribute to your team.",
  "Your Software Developer opening at Northwind Labs matches the Python and API projects I have been building. I would love to share how I could help your backend team.",
  "I am excited about the Software Developer role at Northwind Labs. My Python and backend projects are attached. Happy to chat.",
];

export function EmailVisual() {
  const [index, setIndex] = useState(0);
  const [friendly, setFriendly] = useState(false);
  const [copied, setCopied] = useState(false);

  const greeting = friendly ? "Hey there," : "Hi Hiring Team,";
  const text = `${greeting}\n\n${bodies[index]}`;

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard can be blocked. Nothing else to do in a demo.
    }
  };

  return (
    <div className="relative">
      <TiltCard>
        <div className="rounded-lg border-2 border-outline bg-surface shadow-sticker">
          <div className="flex items-center justify-between gap-2 border-b border-ink-200 px-4 py-3">
            <div className="min-w-0 text-xs text-ink-500">
              <p>
                To: <span className="text-ink-800">recruiter@northwind.example</span>
              </p>
              <p className="truncate">
                Subject: <span className="text-ink-800">Application for Software Developer Role</span>
              </p>
            </div>
            <motion.span
              className="hidden shrink-0 items-center gap-1 rounded-md border-2 border-outline bg-primary-50 px-2 py-1 text-xs font-semibold sm:inline-flex"
              whileHover={{ scale: 1.08, rotate: -2 }}
              transition={springSoft}
            >
              <Sparkles className="h-4 w-4 text-primary-500" aria-hidden="true" />
              Generate with AI
            </motion.span>
          </div>

          <div className="min-h-[168px] p-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={text}
                className="whitespace-pre-line text-sm text-ink-700"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease }}
              >
                {text}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap items-center gap-1 border-t border-ink-200 p-2">
            <Button size="sm" variant="ghost" onClick={() => setIndex((value) => (value === 0 ? 1 : 0))}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Rewrite
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setFriendly((value) => !value)}>
              <Pencil className="h-4 w-4" aria-hidden="true" />
              {friendly ? "Formal tone" : "Friendly tone"}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setIndex(2)}>
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
              Make Shorter
            </Button>
            <Button size="sm" variant="dark" className="ml-auto" onClick={copy}>
              {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              {copied ? "Copied" : "Copy Draft"}
            </Button>
          </div>
        </div>
      </TiltCard>
      <Sticker title="Personalized" subtitle="for every company" className="-bottom-5 right-4" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Step 4: review and approve                                          */
/* ------------------------------------------------------------------ */
const edited = [
  "Hi Hiring Team, I am really excited to apply for the Software Developer role. With my experience in Python and backend development, I can contribute from day one.",
  "Hello, the Software Developer opening caught my eye. I have built Python and backend projects I would be glad to walk you through.",
];

export function ReviewVisual() {
  const [round, setRound] = useState(0);
  const [approved, setApproved] = useState(false);

  return (
    <div className="relative">
      <TiltCard>
        <div className="rounded-lg border-2 border-outline bg-surface shadow-sticker">
          <div className="grid grid-cols-2 gap-px bg-ink-200 text-sm">
            <div className="rounded-tl-md bg-surface p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-label text-ink-500">Original draft</p>
              <p className="text-xs text-ink-600">Hi Hiring Team, I am excited to apply for...</p>
            </div>
            <div className="rounded-tr-md bg-tint-mint p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-label text-success">Edited draft</p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={round}
                  className="text-xs text-ink-800"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {edited[round % edited.length]}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 p-3">
            <Button
              size="sm"
              variant="secondary"
              disabled={approved}
              onClick={() => setRound((value) => value + 1)}
            >
              <motion.span
                className="flex"
                key={round}
                initial={{ rotate: 0 }}
                animate={{ rotate: round === 0 ? 0 : 360 }}
                transition={{ duration: 0.5, ease }}
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              </motion.span>
              Regenerate
            </Button>
            {approved ? (
              <div className="flex items-center gap-2">
                <Badge tone="success">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  Approved (demo, not sent)
                </Badge>
                <Button size="sm" variant="ghost" onClick={() => setApproved(false)}>
                  Undo
                </Button>
              </div>
            ) : (
              <Button size="sm" variant="dark" onClick={() => setApproved(true)}>
                <Send className="h-4 w-4" aria-hidden="true" />
                Approve and Send
              </Button>
            )}
          </div>
        </div>
      </TiltCard>
      <Sticker title="You are in control" subtitle="nothing sends on its own" className="-bottom-5 left-4" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Step 5: tracking                                                    */
/* ------------------------------------------------------------------ */
type Stage = "Applied" | "In review" | "Replied" | "Interview" | "Offer";

const stages: { label: Stage; count: number }[] = [
  { label: "Applied", count: 12 },
  { label: "In review", count: 8 },
  { label: "Replied", count: 3 },
  { label: "Interview", count: 1 },
  { label: "Offer", count: 0 },
];

const tracked: { company: string; role: string; stage: Stage; when: string; tint: Tint }[] = [
  { company: "Northwind Labs", role: "Software Developer", stage: "Replied", when: "2 days ago", tint: "sky" },
  { company: "Brightloop", role: "SDE Intern", stage: "In review", when: "5 days ago", tint: "mint" },
  { company: "Cedar Systems", role: "Backend Developer", stage: "Applied", when: "1 week ago", tint: "sun" },
];

export function TrackVisual() {
  const [stage, setStage] = useState<Stage>("Replied");
  const rows = tracked.filter((row) => row.stage === stage);

  return (
    <TiltCard>
      <div className="rounded-lg border-2 border-outline bg-surface shadow-sticker">
        <div role="tablist" aria-label="Application stage" className="grid grid-cols-5 gap-1 border-b border-ink-200 p-2">
          {stages.map((item) => (
            <motion.button
              key={item.label}
              type="button"
              role="tab"
              aria-selected={stage === item.label}
              onClick={() => setStage(item.label)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              transition={springSoft}
              className={cx(
                "flex flex-col items-center rounded-md px-1 py-2 text-center transition-colors duration-200",
                stage === item.label ? "bg-tint-mint text-success" : "text-ink-600 hover:bg-paper-200",
              )}
            >
              <span className="font-display text-lg font-extrabold leading-5">{item.count}</span>
              <span className="text-xs">{item.label}</span>
            </motion.button>
          ))}
        </div>

        <div className="min-h-[136px] p-3">
          <AnimatePresence mode="wait" initial={false}>
            <motion.ul
              key={stage}
              className="flex flex-col gap-2"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease }}
            >
              {rows.length === 0 && (
                <li className="py-8 text-center text-sm text-ink-500">Nothing here in the demo yet.</li>
              )}
              {rows.map((row) => (
                <motion.li
                  key={row.company}
                  className="flex items-center gap-3 rounded-md border border-ink-200 px-3 py-2"
                  whileHover={{ x: 4 }}
                  transition={springSoft}
                >
                  <div
                    className={cx(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-md font-display text-sm font-extrabold",
                      tintSurface[row.tint],
                      tintIcon[row.tint],
                    )}
                    aria-hidden="true"
                  >
                    {row.company[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {row.company}, {row.role}
                    </p>
                    <p className="text-xs text-ink-500">{row.when}</p>
                  </div>
                  <Badge tone={row.stage === "Replied" ? "success" : "neutral"}>{row.stage}</Badge>
                  <ChevronRight className="h-4 w-4 text-ink-400" aria-hidden="true" />
                </motion.li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>
      </div>
    </TiltCard>
  );
}
