import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import {
  GraduationCap,
  ListChecks,
  Rocket,
  ShieldCheck,
  Sparkles,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { useRef } from "react";
import { Container, Section, SectionHeading } from "@/components/layout/Container";
import { BgDoodle } from "@/components/motion/BgDoodle";
import { PageShell } from "@/components/motion/PageShell";
import { Reveal, Stagger, StaggerItem, StaggerZoom } from "@/components/motion/Reveal";
import { WordsPullUp } from "@/components/motion/WordsPullUp";
import { Badge, Eyebrow } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { IconTile } from "@/components/ui/icon-tile";
import { ease, springSoft, viewportOnce } from "@/lib/motion";
import type { Tint } from "@/lib/tints";

/* ------------------------------------------------------------------ */
/* Mission text: each word brightens as you scroll through it          */
/* ------------------------------------------------------------------ */
function Word({
  word,
  index,
  total,
  progress,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const start = index / total;
  const end = Math.min(start + 2 / total, 1);
  const opacity = useTransform(progress, [start, end], [0.2, 1]);
  return (
    <motion.span style={{ opacity }} className="mr-2 inline-block">
      {word}
    </motion.span>
  );
}

const mission =
  "Finding a first job should not mean writing the same email a hundred times. We built an agent that does the repetitive work and leaves every decision to you.";

function Mission() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 85%", "end 50%"],
  });
  const words = mission.split(" ");

  return (
    <Section>
      <BgDoodle icon={Sparkles} tint="sun" className="left-[3%] top-[20%]" label="Less copy-paste" rotate={-8} />
      <Container>
        <p ref={ref} className="mx-auto max-w-4xl font-display text-2xl font-bold md:text-3xl">
          {words.map((word, index) => (
            <Word key={index} word={word} index={index} total={words.length} progress={scrollYProgress} />
          ))}
        </p>
      </Container>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Principles                                                          */
/* ------------------------------------------------------------------ */
const principles: { icon: LucideIcon; tint: Tint; title: string; body: string }[] = [
  {
    icon: GraduationCap,
    tint: "sky",
    title: "Student first",
    body: "Built for freshers who are applying while studying, with a free plan that actually works.",
  },
  {
    icon: UserCheck,
    tint: "mint",
    title: "You control your next step",
    body: "Review match evidence and choose which opportunities to pursue.",
  },
  {
    icon: ShieldCheck,
    tint: "sun",
    title: "Public information only",
    body: "We use publicly listed hiring details and respect platform policies.",
  },
  {
    icon: ListChecks,
    tint: "rose",
    title: "Honest about limits",
    body: "You see what the agent did, and when a provider is rate-limited or a task failed.",
  },
];

function Principles() {
  return (
    <Section className="pt-0 md:pt-0">
      <Container className="flex flex-col gap-12">
        <Reveal>
          <SectionHeading eyebrow={<Eyebrow>Principles</Eyebrow>} title="What we will not compromise on" />
        </Reveal>

        <Stagger className="grid gap-6 sm:grid-cols-2">
          {principles.map((item) => (
            <StaggerZoom key={item.title}>
              <Card interactive tint={item.tint} className="flex h-full gap-4">
                <IconTile icon={item.icon} tint={item.tint} size="lg" className="bg-surface" />
                <div>
                  <h3 className="text-lg font-extrabold">{item.title}</h3>
                  <p className="mt-1 text-sm text-ink-700">{item.body}</p>
                </div>
              </Card>
            </StaggerZoom>
          ))}
        </Stagger>
      </Container>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Roadmap: the line fills as you scroll                               */
/* ------------------------------------------------------------------ */
const roadmap = [
  {
    title: "Prototype frontend",
    body: "These six pages, to test the look, the flow and the scroll feel.",
    status: "In progress",
  },
  {
    title: "Backend and accounts",
    body: "Node.js API, real login, and MongoDB for users, tasks and logs.",
  },
  {
    title: "Agent goes live",
    body: "Hermes agent on a cloud server, with backup AI providers for reliability.",
  },
  {
    title: "Sending and paid plans",
    body: "Approval-based email sending, follow-up tracking and subscription tiers.",
  },
];

function Roadmap() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 80%", "end 60%"],
  });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <Section className="pt-0 md:pt-0">
      <BgDoodle icon={Rocket} tint="peach" className="right-[4%] top-[30%]" label="Onward" rotate={12} />
      <Container className="flex flex-col gap-12">
        <Reveal>
          <SectionHeading eyebrow={<Eyebrow>Roadmap</Eyebrow>} title="Where WorkZen is going" />
        </Reveal>

        <div ref={ref} className="relative mx-auto w-full max-w-2xl pl-12">
          <div className="absolute left-2 top-0 h-full w-0.5 bg-ink-200" aria-hidden="true" />
          <motion.div
            style={{ scaleY }}
            className="absolute left-2 top-0 h-full w-0.5 origin-top bg-primary-500"
            aria-hidden="true"
          />

          <ol className="flex flex-col gap-12">
            {roadmap.map((item, index) => (
              <li key={item.title} className="relative">
                <motion.span
                  className="absolute -left-12 top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-primary-500 bg-paper-50"
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={viewportOnce}
                  transition={springSoft}
                  aria-hidden="true"
                >
                  <span className="h-2 w-2 rounded-full bg-primary-500" />
                </motion.span>

                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce}
                  whileHover={{ x: 6 }}
                  transition={{ duration: 0.6, ease }}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-semibold uppercase tracking-label text-ink-500">
                      Phase {index + 1}
                    </p>
                    {item.status && <Badge tone="primary">{item.status}</Badge>}
                  </div>
                  <h3 className="mt-1 text-xl font-extrabold">{item.title}</h3>
                  <p className="mt-1 text-sm text-ink-600">{item.body}</p>
                </motion.div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
}

export default function About() {
  return (
    <PageShell>
      <section className="relative overflow-hidden pb-8 pt-32 md:pt-40">
        <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <BgDoodle icon={GraduationCap} tint="sky" className="left-[4%] top-[34%]" label="For students" rotate={-8} />
        <BgDoodle icon={UserCheck} tint="mint" size="sm" className="right-[5%] top-[40%]" rotate={10} delay={0.3} />
        <Container className="relative z-10">
          <Stagger className="flex flex-col items-center gap-6 text-center">
            <StaggerItem>
              <Eyebrow>About</Eyebrow>
            </StaggerItem>
            <StaggerItem>
              <h1 className="max-w-3xl text-3xl font-extrabold md:text-4xl">
                <WordsPullUp
                  className="justify-center"
                  segments={[
                    { text: "Job hunting," },
                    { text: "minus the copy-paste", className: "text-primary-500" },
                  ]}
                />
              </h1>
            </StaggerItem>
            <StaggerItem>
              <p className="max-w-2xl text-base text-ink-600">
                WorkZen is an automation platform for students and freshers. It searches,
                matches and tracks your progress in one dashboard.
              </p>
            </StaggerItem>
          </Stagger>
        </Container>
      </section>

      <Mission />
      <Principles />
      <Roadmap />
    </PageShell>
  );
}
