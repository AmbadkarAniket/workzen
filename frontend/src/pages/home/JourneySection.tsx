import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { Briefcase, Check, FileText, Mail, Rocket, Search, Sparkles, TrendingUp } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { Container } from "@/components/layout/Container";
import { BgDoodle } from "@/components/motion/BgDoodle";
import { Stagger, StaggerItem, ZoomIn } from "@/components/motion/Reveal";
import { Eyebrow } from "@/components/ui/badge";
import {
  EmailVisual,
  JobsVisual,
  ResumeVisual,
  ReviewVisual,
  TrackVisual,
} from "@/pages/home/StepVisuals";
import { springSoft } from "@/lib/motion";
import { tintSurface, type Tint } from "@/lib/tints";
import { usePathRider } from "@/lib/use-path-rider";
import { cx } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Path geometry                                                       */
/*                                                                     */
/* The desktop track is a fixed 1000 x 2800 box (five rows of 560).    */
/* Badges, the drawn path and the rocket all use these same numbers,   */
/* so they line up at any width.                                       */
/* ------------------------------------------------------------------ */
const VB_W = 1000;
const ROW = 560;
const VB_H = ROW * 5;

const anchors: [number, number][] = [
  [60, 60],
  [560, ROW + 60],
  [60, ROW * 2 + 60],
  [560, ROW * 3 + 60],
  [60, ROW * 4 + 60],
];

function segment(index: number): string {
  const y = index * ROW + 60;
  if (index % 2 === 0) {
    // Left badge down the margin, then a swoop under the row to the right badge.
    return `C 30 ${y + 160}, 40 ${y + ROW - 150}, 200 ${y + ROW - 100} S 480 ${y + ROW - 10}, 560 ${y + ROW}`;
  }
  // Right badge down the gap between the columns, then a swoop back to the left badge.
  return `C 520 ${y + 120}, 520 ${y + 280}, 460 ${y + 370} C 400 ${y + 450}, 160 ${y + 430}, 60 ${y + ROW}`;
}

const journeyPath = `M 60 60 ${[0, 1, 2, 3].map(segment).join(" ")}`;

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */
type Step = {
  n: string;
  tag: string;
  tint: Tint;
  title: { text: string; accent?: boolean }[];
  body: string;
  bullets: string[];
  visual: ReactNode;
};

const steps: Step[] = [
  {
    n: "01",
    tag: "Your input",
    tint: "peach",
    title: [{ text: "Add Your Resume and Preferences" }],
    body: "Upload your resume and tell us what kind of opportunities you are looking for.",
    bullets: ["Upload a UTF-8 text resume", "Set job roles and location", "Add experience, skills and preferences"],
    visual: <ResumeVisual />,
  },
  {
    n: "02",
    tag: "We search",
    tint: "sun",
    title: [{ text: "Find Relevant Opportunities" }],
    body: "We scan public job listings and find the best job and internship opportunities that match your profile.",
    bullets: ["Search connected public job boards", "Smart matching with your skills", "Filters for best-fit opportunities"],
    visual: <JobsVisual />,
  },
  {
    n: "03",
    tag: "Planned workflow",
    tint: "lilac",
    title: [{ text: "Personalized Emails " }, { text: "for You", accent: true }],
    body: "This example illustrates the planned recruiter email workflow.",
    bullets: ["Tailored to each company", "Highlights your relevant skills", "Professional and natural tone"],
    visual: <EmailVisual />,
  },
  {
    n: "04",
    tag: "Planned review flow",
    tint: "mint",
    title: [{ text: "Review & " }, { text: "Approve", accent: true }],
    body: "This preview shows how reviewing a proposed email could work.",
    bullets: ["Edit if needed", "Regenerate drafts", "Approve and send when ready"],
    visual: <ReviewVisual />,
  },
  {
    n: "05",
    tag: "Track & grow",
    tint: "rose",
    title: [{ text: "Responses & " }, { text: "Follow-ups", accent: true }],
    body: "Update and review the status of your applications in one place.",
    bullets: ["Application status tracking", "In-app job match alerts", "Application summaries"],
    visual: <TrackVisual />,
  },
];

function Badge({ step, className }: { step: Step; className?: string }) {
  return (
    <span
      className={cx(
        "flex h-12 w-12 items-center justify-center rounded-full border-2 border-outline font-display text-base font-extrabold text-ink-900",
        tintSurface[step.tint],
        className,
      )}
    >
      {step.n}
    </span>
  );
}

function StepRow({ step, index }: { step: Step; index: number }) {
  const textLeft = index % 2 === 0;

  return (
    <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-0">
      {/* Cells ignore the pointer so background doodles beneath stay hoverable. */}
      <div
        className={cx(
          "pointer-events-none relative z-10",
          textLeft ? "lg:order-1 lg:pl-[22%] lg:pr-[6%]" : "lg:order-2 lg:pl-[24%] lg:pr-[6%]",
        )}
      >
        <Stagger className="pointer-events-auto flex flex-col items-start gap-4">
          <StaggerItem className="lg:hidden">
            <Badge step={step} />
          </StaggerItem>
          <StaggerItem>
            <Eyebrow>{step.tag}</Eyebrow>
          </StaggerItem>
          <StaggerItem>
            <h2 className="text-2xl font-extrabold md:text-3xl">
              {step.title.map((part, i) => (
                <span key={i} className={part.accent ? "text-primary-500" : undefined}>
                  {part.text}
                </span>
              ))}
            </h2>
          </StaggerItem>
          <StaggerItem>
            <p className="text-base text-ink-600">{step.body}</p>
          </StaggerItem>
          <StaggerItem>
            <ul className="flex flex-col gap-2">
              {step.bullets.map((bullet) => (
                <li key={bullet} className="flex items-center gap-2 text-sm text-ink-800">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-500 text-night-950">
                    <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                  {bullet}
                </li>
              ))}
            </ul>
          </StaggerItem>
        </Stagger>
      </div>

      <div
        className={cx(
          "pointer-events-none relative z-10",
          textLeft ? "lg:order-2 lg:pl-[8%]" : "lg:order-1 lg:pr-[12%]",
        )}
      >
        <ZoomIn className="pointer-events-auto">{step.visual}</ZoomIn>
      </div>
    </div>
  );
}

export function JourneySection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [activeStep, setActiveStep] = useState(1);

  // 0 when the track's top reaches 60% of the screen, 1 when its bottom does.
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start 60%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const { left, top, rotate } = usePathRider(pathRef, progress, VB_W, VB_H);

  // The Rocket icon points up and to the right (-45 degrees), so add 45 to face along the path.
  const rocketRotate = useTransform(rotate, (value) => value + 45);
  const railOpacity = useTransform(progress, [0, 0.03, 0.97, 1], [0, 1, 1, 0]);

  useMotionValueEvent(progress, "change", (value) => {
    setActiveStep(Math.min(5, Math.max(1, Math.round(value * 4) + 1)));
  });

  return (
    <section className="relative py-16">
      {/* Fixed progress rail on wide screens: "2/5" chip and five dots */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: railOpacity }}
        className="pointer-events-none fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-2 xl:flex"
      >
        <span className="rounded-md border-2 border-outline bg-surface px-2 py-1 font-display text-xs font-extrabold shadow-sticker-sm">
          {activeStep}/5
        </span>
        <div className="flex flex-col items-center">
          {steps.map((step, i) => (
            <div key={step.n} className="flex flex-col items-center">
              <span
                className={cx(
                  "h-3 w-3 rounded-full border-2 transition-colors duration-200",
                  i < activeStep ? "border-primary-500 bg-primary-500" : "border-ink-300 bg-paper-50",
                )}
              />
              {i < steps.length - 1 && (
                <span
                  className={cx(
                    "h-6 w-0.5 transition-colors duration-200",
                    i < activeStep - 1 ? "bg-primary-500" : "bg-ink-200",
                  )}
                />
              )}
            </div>
          ))}
        </div>
      </motion.div>

      <Container>
        <div
          ref={trackRef}
          className="relative flex flex-col gap-20 lg:grid lg:aspect-[1000/2800] lg:grid-rows-5 lg:gap-0"
        >
          {/* Path, badges and rocket: desktop only */}
          <svg
            viewBox={`0 0 ${VB_W} ${VB_H}`}
            className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
            fill="none"
            aria-hidden="true"
          >
            <path
              ref={pathRef}
              d={journeyPath}
              stroke="var(--color-ink-300)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="2 12"
            />
            <motion.path
              d={journeyPath}
              stroke="var(--color-primary-500)"
              strokeWidth="4"
              strokeLinecap="round"
              style={{ pathLength: progress }}
            />
          </svg>

          {anchors.map(([x, y], i) => (
            <motion.div
              key={steps[i].n}
              className="absolute z-10 hidden -translate-x-1/2 -translate-y-1/2 lg:block"
              style={{ left: `${(x / VB_W) * 100}%`, top: `${(y / VB_H) * 100}%` }}
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, amount: 0.8 }}
              transition={springSoft}
            >
              <motion.div whileHover={{ scale: 1.2, rotate: -8 }} transition={springSoft}>
                <Badge step={steps[i]} className="shadow-sticker-sm" />
              </motion.div>
            </motion.div>
          ))}

          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute z-20 hidden -translate-x-1/2 -translate-y-1/2 lg:block"
            style={{ left, top, rotate: rocketRotate }}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-outline bg-primary-500 text-night-950 shadow-glow">
              <Rocket className="h-5 w-5" />
            </div>
          </motion.div>

          {/* Background elements that react when the mouse touches them */}
          <BgDoodle icon={Search} tint="sky" className="left-[47%] top-[8%]" label="Searching..." rotate={-10} />
          <BgDoodle icon={FileText} tint="peach" size="sm" className="right-[1%] top-[27%]" rotate={8} />
          <BgDoodle icon={Mail} tint="lilac" className="left-[46%] top-[42%]" label="Drafted for you" rotate={-6} />
          <BgDoodle icon={Sparkles} tint="sun" size="sm" className="right-[2%] top-[58%]" rotate={14} />
          <BgDoodle icon={Briefcase} tint="mint" className="left-[47%] top-[68%]" label="New match" rotate={6} />
          <BgDoodle icon={TrendingUp} tint="rose" size="sm" className="right-[1%] top-[88%]" rotate={-8} />

          {steps.map((step, index) => (
            <StepRow key={step.n} step={step} index={index} />
          ))}
        </div>
      </Container>
    </section>
  );
}
