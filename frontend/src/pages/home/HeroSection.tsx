import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FileText,
  IndianRupee,
  ListChecks,
  Mail,
  Play,
  Rocket,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  TrendingUp,
} from "lucide-react";
import type { PointerEvent } from "react";
import { Container } from "@/components/layout/Container";
import { BgDoodle } from "@/components/motion/BgDoodle";
import { WordsPullUp } from "@/components/motion/WordsPullUp";
import { Eyebrow } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { FloatingCards, type FloatingCardData } from "@/components/visuals/FloatingCards";
import { HandNote } from "@/components/visuals/HandNote";
import { ease } from "@/lib/motion";

const cards: FloatingCardData[] = [
  { icon: FileText, tint: "lilac", title: "Your Resume", subtitle: "Uploaded", className: "left-[2%] top-[2%]", rotate: -7, depth: 14 },
  { icon: Search, tint: "sun", title: "Finding", subtitle: "Opportunities", className: "left-[34%] top-[19%]", rotate: -5, depth: 22 },
  { icon: Mail, tint: "rose", title: "AI Crafts", subtitle: "Personalized Emails", className: "left-[48%] top-[38%]", rotate: -6, depth: 10 },
  { icon: CheckCircle2, tint: "mint", title: "You Approve", subtitle: "& Send", className: "left-[8%] top-[58%]", rotate: -7, depth: 26 },
  { icon: TrendingUp, tint: "peach", title: "Track", subtitle: "Responses", className: "left-[40%] top-[77%]", rotate: -6, depth: 16 },
];

// Passes through the centers of the five cards above (400 x 500 box).
const cardsPath =
  "M112 38 C 190 20, 270 60, 240 123 C 215 175, 330 170, 296 218 C 270 262, 110 255, 136 318 C 155 360, 285 352, 264 413";

const stats = [
  { icon: ListChecks, value: "5", label: "Steps in the product walkthrough" },
  { icon: ShieldCheck, value: "Opt-in", label: "Resume analysis" },
  { icon: IndianRupee, value: "0", label: "To start on the free plan" },
];

export function HeroSection() {
  // The orange spotlight follows the pointer. Motion values update without re-rendering.
  const x = useMotionValue(-600);
  const y = useMotionValue(-600);
  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${x}px ${y}px, color-mix(in srgb, var(--color-primary-500) 18%, transparent), transparent 70%)`;

  const onMove = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    x.set(event.clientX - box.left);
    y.set(event.clientY - box.top);
  };

  return (
    <section
      className="relative flex min-h-screen items-center overflow-hidden pb-16 pt-32"
      onPointerMove={onMove}
    >
      <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <motion.div className="pointer-events-none absolute inset-0" style={{ background: spotlight }} aria-hidden="true" />

      {/* Background elements that react when the mouse touches them */}
      <BgDoodle icon={Sparkles} tint="sun" className="left-[44%] top-[14%]" label="Smart matching" rotate={-8} delay={0.6} />
      <BgDoodle icon={Briefcase} tint="sky" className="left-[3%] bottom-[8%]" label="Real roles" delay={0.75} />
      <BgDoodle icon={Star} tint="rose" size="sm" className="right-[3%] top-[20%]" rotate={12} delay={0.9} />
      <BgDoodle icon={Send} tint="mint" className="left-[47%] bottom-[7%]" label="You decide" rotate={-14} delay={1.05} />
      <BgDoodle icon={Target} tint="lilac" size="sm" className="right-[6%] bottom-[10%]" delay={1.2} />

      <Container className="relative z-10 grid items-center gap-12 lg:grid-cols-2">
        <div className="flex flex-col items-start gap-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
          >
            <Eyebrow>Your job search, in motion</Eyebrow>
          </motion.div>

          <h1 className="text-4xl font-extrabold">
            <WordsPullUp
              segments={[
                { text: "From resume to reply." },
                { text: "See the entire journey.", className: "text-primary-500" },
              ]}
            />
          </h1>

          <motion.p
            className="max-w-lg text-base text-ink-600 md:text-lg"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease }}
          >
            WorkZen finds relevant opportunities, explains why they match, and keeps your
            applications together so you can decide what to pursue next.
          </motion.p>

          <motion.div
            className="flex flex-wrap items-center gap-4"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.7, ease }}
          >
            <ButtonLink to="/auth" size="lg">
              Start Your Journey
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink to="/launch" size="lg" variant="secondary">
              Launch Agent
              <Play className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </motion.div>

          <motion.ul
            className="mt-4 flex flex-wrap gap-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 1, ease }}
          >
            {stats.map((stat) => (
              <li key={stat.label} className="flex items-center gap-2">
                <stat.icon className="h-6 w-6 text-primary-500" aria-hidden="true" />
                <div>
                  <p className="font-display text-lg font-extrabold leading-5">{stat.value}</p>
                  <p className="text-xs text-ink-500">{stat.label}</p>
                </div>
              </li>
            ))}
          </motion.ul>
        </div>

        <div className="relative">
          <FloatingCards cards={cards} path={cardsPath}>
            <BgDoodle icon={Rocket} tint="peach" size="lg" className="-right-2 -top-6" label="Takeoff!" rotate={10} delay={0.4} />
            <HandNote arrow="left" className="absolute left-[40%] top-0 hidden sm:flex">
              Start here
            </HandNote>
            <HandNote className="absolute -bottom-4 right-0">
              One flow. Endless opportunities.
            </HandNote>
          </FloatingCards>
        </div>
      </Container>
    </section>
  );
}
