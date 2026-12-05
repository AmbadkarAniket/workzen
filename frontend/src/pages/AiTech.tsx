import { motion } from "framer-motion";
import {
  TrendingUp,
  Bot,
  BrainCircuit,
  Check,
  CheckCircle2,
  Cloud,
  Database,
  FileText,
  Lock,
  Mail,
  Monitor,
  Search,
  Send,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  UserCheck,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { Container, Section, SectionHeading } from "@/components/layout/Container";
import { BgDoodle } from "@/components/motion/BgDoodle";
import { PageShell } from "@/components/motion/PageShell";
import { Reveal, Stagger, StaggerItem, StaggerZoom } from "@/components/motion/Reveal";
import { WordsPullUp } from "@/components/motion/WordsPullUp";
import { Eyebrow, Tag } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconTile } from "@/components/ui/icon-tile";
import { FloatingCards, type FloatingCardData } from "@/components/visuals/FloatingCards";
import { HandNote } from "@/components/visuals/HandNote";
import { ease, springSoft } from "@/lib/motion";
import type { Tint } from "@/lib/tints";
import { cx } from "@/lib/utils";
import { ProviderChain } from "@/pages/ai-tech/ProviderChain";
import { SystemDiagram } from "@/pages/ai-tech/SystemDiagram";

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */
const heroCards: FloatingCardData[] = [
  { icon: Search, tint: "rose", title: "Find Jobs", subtitle: "Scanning multiple platforms", className: "left-[12%] top-[4%]", rotate: -5, depth: 16 },
  { icon: Mail, tint: "sun", title: "Generate Emails", subtitle: "Personalized and ready", className: "left-[32%] top-[26%]", rotate: 4, depth: 24 },
  { icon: TrendingUp, tint: "lilac", title: "Track Responses", subtitle: "All in one place", className: "left-[14%] top-[48%]", rotate: -4, depth: 12 },
  { icon: ShieldCheck, tint: "mint", title: "Stay in Control", subtitle: "You decide what to pursue", className: "left-[34%] top-[70%]", rotate: 5, depth: 20 },
];

// Passes through the centers of the four cards above (400 x 500 box).
const heroPath =
  "M152 48 C 120 90, 260 100, 232 158 C 210 210, 120 215, 160 268 C 190 320, 270 325, 240 378";

function Hero() {
  return (
    <section className="relative overflow-hidden pb-8 pt-32 md:pt-40">
      <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <BgDoodle icon={Sparkles} tint="sun" className="left-[3%] top-[30%]" label="Free tiers" rotate={-8} delay={0.5} />
      <BgDoodle icon={Bot} tint="lilac" size="sm" className="left-[46%] bottom-[8%]" delay={0.7} />

      <Container className="relative z-10 grid items-center gap-12 lg:grid-cols-2">
        <div className="flex flex-col items-start gap-6">
          <Eyebrow>AI technology</Eyebrow>
          <h1 className="text-4xl font-extrabold">
            <WordsPullUp
              segments={[
                { text: "How the agent actually" },
                { text: "works", className: "text-primary-500" },
              ]}
            />
          </h1>
          <motion.p
            className="max-w-lg text-base text-ink-600 md:text-lg"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4, ease }}
          >
            A React dashboard, a Node.js API and a Hermes agent backed by free-tier language models.
            Here is how the pieces fit together, and why it is safe to hand over the repetitive
            parts of job hunting.
          </motion.p>
          <motion.div
            className="flex flex-wrap gap-4"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6, ease }}
          >
            <ButtonLink to="/auth" size="lg">
              Get Started
            </ButtonLink>
            <ButtonLink to="/ai-tech#architecture" size="lg" variant="secondary">
              View Architecture
            </ButtonLink>
          </motion.div>
        </div>

        <div className="relative">
          <FloatingCards cards={heroCards} path={heroPath}>
            <BgDoodle icon={Send} tint="sky" size="lg" className="-right-2 -top-4" label="Away it goes" rotate={12} delay={0.4} />
            <HandNote className="absolute -right-2 bottom-2 hidden sm:flex">Different pieces, working together</HandNote>
          </FloatingCards>
        </div>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Architecture                                                        */
/* ------------------------------------------------------------------ */
type Layer = {
  n: string;
  icon: LucideIcon;
  tint: Tint;
  title: string;
  body: string;
  tags: string[];
};

const layers: Layer[] = [
  { n: "01", icon: Monitor, tint: "peach", title: "React Dashboard", body: "Where you create tasks, review results and watch the agent work.", tags: ["React", "Tailwind CSS", "Charts"] },
  { n: "02", icon: Server, tint: "sun", title: "Node.js Backend", body: "Handles login, validation, REST APIs and task orchestration.", tags: ["Node.js", "Express", "JWT"] },
  { n: "03", icon: BrainCircuit, tint: "lilac", title: "Hermes Agent", body: "Plans the work, calls tools and carries out each task.", tags: ["LLM planning", "Tool use", "Task flow"] },
  { n: "04", icon: Terminal, tint: "mint", title: "Python Services", body: "Python scripts for resume parsing and data processing, only where needed.", tags: ["Python", "Parsing", "Utilities"] },
];

function Architecture() {
  return (
    <Section id="architecture">
      <Container className="flex flex-col gap-12">
        <Reveal>
          <SectionHeading
            eyebrow={<Eyebrow>Architecture</Eyebrow>}
            title="From dashboard to agent, in four layers"
            description="The browser only ever talks to our API. The API coordinates the agent, the database and the AI providers."
          />
        </Reveal>

        <Stagger className="grid gap-6 md:grid-cols-2">
          {layers.map((layer) => (
            <StaggerZoom key={layer.n}>
              <Card interactive tint={layer.tint} className="relative flex h-full gap-4">
                <motion.span
                  className="absolute -left-3 -top-3 flex h-10 w-10 items-center justify-center rounded-full border-2 border-outline bg-surface font-display text-xs font-extrabold"
                  whileHover={{ scale: 1.2, rotate: -10 }}
                  transition={springSoft}
                >
                  {layer.n}
                </motion.span>
                <IconTile icon={layer.icon} tint={layer.tint} size="lg" className="bg-surface" />
                <div className="flex min-w-0 flex-col gap-2">
                  <h3 className="text-lg font-extrabold">{layer.title}</h3>
                  <p className="text-sm text-ink-700">{layer.body}</p>
                  <div className="flex flex-wrap gap-2">
                    {layer.tags.map((tag) => (
                      <Tag key={tag}>{tag}</Tag>
                    ))}
                  </div>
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
/* System overview                                                     */
/* ------------------------------------------------------------------ */
function Overview() {
  return (
    <Section className="pt-0 md:pt-0">
      <BgDoodle icon={Cloud} tint="sky" size="sm" className="left-[2%] top-[10%]" rotate={-6} />
      <Container className="grid items-center gap-12 lg:grid-cols-[1fr_1.5fr]">
        <Stagger className="flex flex-col items-start gap-4">
          <StaggerItem>
            <Eyebrow>System overview</Eyebrow>
          </StaggerItem>
          <StaggerItem>
            <h2 className="text-2xl font-extrabold md:text-3xl">How everything connects</h2>
          </StaggerItem>
          <StaggerItem>
            <p className="text-base text-ink-600">
              A high-level view of how the components talk to each other to find jobs, generate
              emails and track responses. Hover a box to see its connections.
            </p>
          </StaggerItem>
          <StaggerItem>
            <HandNote arrow="right">Multiple components working together</HandNote>
          </StaggerItem>
        </Stagger>
        <Reveal>
          <SystemDiagram />
        </Reveal>
      </Container>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* AI brain                                                            */
/* ------------------------------------------------------------------ */
const brainPoints = [
  "Automatic provider fallback",
  "Best model for each task",
  "Cost optimized (free tiers)",
  "No manual switching required",
];

function Brain() {
  return (
    <Section className="pt-0 md:pt-0">
      <Container className="grid items-center gap-12 lg:grid-cols-2">
        <Stagger className="flex flex-col items-start gap-4">
          <StaggerItem>
            <Eyebrow>AI brain</Eyebrow>
          </StaggerItem>
          <StaggerItem>
            <h2 className="text-2xl font-extrabold md:text-3xl">
              If one provider runs out, the next <span className="text-primary-500">takes over</span>
            </h2>
          </StaggerItem>
          <StaggerItem>
            <p className="text-base text-ink-600">
              Free tiers each have their own rate limits. The agent works through this chain so a
              single limit does not stop your search. Try it: simulate a limit on the right.
            </p>
          </StaggerItem>
          <StaggerItem>
            <ul className="flex flex-col gap-2">
              {brainPoints.map((point) => (
                <li key={point} className="flex items-center gap-2 text-sm text-ink-800">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-500 text-night-950">
                    <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </StaggerItem>
        </Stagger>
        <ProviderChain />
      </Container>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Tech stack                                                          */
/* ------------------------------------------------------------------ */
const stack: { icon: LucideIcon; tint: Tint; label: string; name: string; body: string; wide?: boolean }[] = [
  { icon: Monitor, tint: "sky", label: "Frontend", name: "React + Tailwind CSS", body: "Dashboard, login, status and analytics." },
  { icon: Server, tint: "rose", label: "Backend", name: "Node.js + Express", body: "APIs, authentication and task orchestration." },
  { icon: Bot, tint: "sun", label: "AI agent", name: "Hermes Agent", body: "Planning, tool use and task execution." },
  { icon: Terminal, tint: "mint", label: "AI utilities", name: "Python", body: "Data processing and custom scripts." },
  { icon: Database, tint: "lilac", label: "Database", name: "MongoDB", body: "Users, tasks, results, logs and settings." },
  { icon: Cloud, tint: "sky", label: "Hosting", name: "Oracle Cloud free VM", body: "A Linux server that keeps the agent running." },
  { icon: Workflow, tint: "peach", label: "Automation", name: "n8n (optional)", body: "Added later for webhooks and app integrations.", wide: true },
];

function Stack() {
  return (
    <Section className="pt-0 md:pt-0">
      <Container className="flex flex-col gap-12">
        <Reveal>
          <SectionHeading
            eyebrow={<Eyebrow>Tech stack</Eyebrow>}
            title="What it is built with"
            description="A simple, modular stack that is easy to deploy and extend."
          />
        </Reveal>
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stack.map((item) => (
            <StaggerZoom key={item.label} className={item.wide ? "lg:col-span-2" : undefined}>
              <Card interactive tint={item.tint} padding="sm" className="flex h-full items-center gap-4">
                <IconTile icon={item.icon} tint={item.tint} size="lg" className="bg-surface" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-label text-ink-600">{item.label}</p>
                  <h3 className="text-base font-extrabold">{item.name}</h3>
                  <p className="text-sm text-ink-700">{item.body}</p>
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
/* Guardrails                                                          */
/* ------------------------------------------------------------------ */
const rules: { icon: LucideIcon; tint: Tint; title: string; body: string }[] = [
  { icon: Lock, tint: "rose", title: "Secrets stay on the server", body: "The browser never touches the database or AI keys. It only calls our API." },
  { icon: UserCheck, tint: "sky", title: "Resume consent", body: "Resume analysis only runs when you consent to share the file with the configured AI provider." },
  { icon: ShieldCheck, tint: "sun", title: "Public information only", body: "We use publicly listed sources, never private data." },
  { icon: FileText, tint: "mint", title: "Logged and retried", body: "Every task is logged, with timeouts and retries when a provider fails." },
];

function Guardrails() {
  return (
    <Section className="pt-0 md:pt-0">
      <Container className="flex flex-col gap-12">
        <Reveal>
          <SectionHeading
            eyebrow={<Eyebrow>Guardrails</Eyebrow>}
            title="Built to be careful with your data"
          />
        </Reveal>
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {rules.map((rule) => (
            <StaggerZoom key={rule.title}>
              <Card interactive tint={rule.tint} padding="sm" className="flex h-full flex-col gap-2">
                <IconTile icon={rule.icon} tint={rule.tint} className="bg-surface" />
                <h3 className="text-base font-extrabold">{rule.title}</h3>
                <p className="text-sm text-ink-700">{rule.body}</p>
              </Card>
            </StaggerZoom>
          ))}
        </Stagger>
      </Container>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Closing card                                                        */
/* ------------------------------------------------------------------ */
const runSteps = ["Searching for jobs", "Analyzing opportunities", "Ranking job matches", "Results ready for review"];
const sidebar = ["Dashboard", "Applications", "Agent activity", "Analytics"];

function ClosingCard() {
  return (
    <Section className="pt-0 md:pt-0">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-xl border-2 border-outline bg-tint-sky p-8 shadow-sticker md:p-12">
            <BgDoodle icon={Send} tint="peach" className="right-[4%] top-[6%]" rotate={14} />
            <div className="relative z-10 grid items-center gap-10 lg:grid-cols-2">
              <Stagger className="flex flex-col items-start gap-4">
                <StaggerItem>
                  <Eyebrow>Ready to try?</Eyebrow>
                </StaggerItem>
                <StaggerItem>
                  <h2 className="text-2xl font-extrabold md:text-3xl">
                    See the agent in action with your own resume.
                  </h2>
                </StaggerItem>
                <StaggerItem>
                  <p className="text-base text-ink-700">
                    Set up your profile, run the agent and watch it find opportunities, write emails
                    and track responses.
                  </p>
                </StaggerItem>
                <StaggerItem className="flex flex-wrap gap-4">
                  <ButtonLink to="/auth">Get Started</ButtonLink>
                  <ButtonLink to="/dashboard" variant="secondary">
                    View Dashboard
                  </ButtonLink>
                </StaggerItem>
              </Stagger>

              <motion.div
                className="mx-auto w-full max-w-md rounded-lg border-2 border-outline bg-surface p-4 shadow-sticker"
                initial={{ rotate: -3 }}
                whileHover={{ rotate: 0, scale: 1.03 }}
                transition={springSoft}
              >
                <div className="grid grid-cols-[120px_1fr] gap-4">
                  <ul className="flex flex-col gap-1">
                    {sidebar.map((item, i) => (
                      <li
                        key={item}
                        className={cx(
                          "rounded-md px-2 py-1 text-xs font-medium",
                          i === 0 ? "bg-primary-100 text-ink-900" : "text-ink-600",
                        )}
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-col gap-2">
                    <p className="text-xs font-semibold">Agent is running...</p>
                    <Stagger className="flex flex-col gap-2">
                      {runSteps.map((step, i) => (
                        <StaggerItem key={step}>
                          <div className="flex items-center gap-2 text-xs text-ink-700">
                            {i < runSteps.length - 1 ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                            ) : (
                              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-warning/20">
                                <span className="h-2 w-2 rounded-full bg-warning" />
                              </span>
                            )}
                            {step}
                          </div>
                        </StaggerItem>
                      ))}
                    </Stagger>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}

export default function AiTech() {
  return (
    <PageShell>
      <Hero />
      <Architecture />
      <Overview />
      <Brain />
      <Stack />
      <Guardrails />
      <ClosingCard />
    </PageShell>
  );
}
