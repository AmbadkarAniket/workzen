import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Flag, Rocket, Star, TrendingUp, type LucideIcon } from "lucide-react";
import { useRef } from "react";
import { Container } from "@/components/layout/Container";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/button";
import { springSoft } from "@/lib/motion";
import { usePathRider } from "@/lib/use-path-rider";

const VB_W = 1000;
const VB_H = 360;

// A road that winds from the foreground to the horizon.
const roadPath =
  "M 300 360 C 520 340, 760 330, 640 280 S 380 250, 560 215 S 700 190, 650 165";

function FloatingLabel({
  icon: Icon,
  children,
  className,
  rotate,
}: {
  icon: LucideIcon;
  children: string;
  className: string;
  rotate: number;
}) {
  return (
    <motion.div
      className={`absolute z-10 flex items-center gap-2 rounded-md border-2 border-sand-50/80 bg-night-900 px-3 py-1 text-xs font-semibold text-sand-50 ${className}`}
      initial={{ rotate }}
      whileHover={{ scale: 1.15, rotate: 0, y: -4 }}
      whileTap={{ scale: 0.95 }}
      transition={springSoft}
    >
      <Icon className="h-4 w-4 text-primary-400" aria-hidden="true" />
      {children}
    </motion.div>
  );
}

export function ClosingCta() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const roadRef = useRef<SVGPathElement>(null);

  // The rocket drives up the road as the scene scrolls into view.
  const { scrollYProgress } = useScroll({ target: sceneRef, offset: ["start 95%", "end 55%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 28, mass: 0.4 });
  const { left, top, rotate } = usePathRider(roadRef, progress, VB_W, VB_H);
  const rocketRotate = useTransform(rotate, (value) => value + 45);

  return (
    <section className="relative overflow-hidden rounded-t-[3rem] border-t-2 border-night-800 bg-night-950 pt-24 text-sand-50">
      <Container className="relative z-10">
        <Stagger className="flex max-w-xl flex-col items-start gap-6">
          <StaggerItem>
            <span className="inline-flex items-center gap-1 rounded-md border border-primary-400/50 px-3 py-1 text-xs font-semibold uppercase tracking-label text-primary-400">
              <Star className="h-3 w-3" aria-hidden="true" />
              Journey complete
            </span>
          </StaggerItem>
          <StaggerItem>
            <h2 className="text-3xl font-extrabold md:text-4xl">
              Your next opportunity is{" "}
              <span className="text-primary-400">one approval away.</span>
            </h2>
          </StaggerItem>
          <StaggerItem>
            <p className="text-base text-sand-300">
              Create a free account, upload your resume and see your first matches.
            </p>
          </StaggerItem>
          <StaggerItem className="flex flex-wrap gap-4">
            <ButtonLink to="/auth" size="lg">
              Get Started
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink to="/launch" size="lg" variant="light">
              See Demo
            </ButtonLink>
          </StaggerItem>
        </Stagger>
      </Container>

      {/* Mountains, road and rocket */}
      <div ref={sceneRef} className="relative mt-8 aspect-[1000/360] w-full">
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="absolute inset-0 h-full w-full"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="cta-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" style={{ stopColor: "var(--color-primary-500)", stopOpacity: 0.5 }} />
              <stop offset="100%" style={{ stopColor: "var(--color-primary-500)", stopOpacity: 0 }} />
            </radialGradient>
            <radialGradient id="cta-moon" cx="40%" cy="35%" r="70%">
              <stop offset="0%" style={{ stopColor: "var(--color-primary-400)" }} />
              <stop offset="100%" style={{ stopColor: "var(--color-night-900)" }} />
            </radialGradient>
          </defs>
          <circle cx="650" cy="130" r="230" fill="url(#cta-glow)" />
          <circle cx="650" cy="130" r="62" fill="url(#cta-moon)" />
          <path
            d="M0 260 L120 190 L220 240 L360 150 L500 235 L640 170 L780 230 L900 160 L1000 220 L1000 360 L0 360 Z"
            style={{ fill: "var(--color-night-800)" }}
          />
          <path
            d="M0 320 L140 250 L260 300 L420 230 L560 300 L700 245 L860 300 L1000 260 L1000 360 L0 360 Z"
            style={{ fill: "var(--color-night-900)" }}
          />
          <path
            d="M 300 360 C 520 340, 760 330, 640 280 S 380 250, 560 215 S 700 190, 650 165"
            stroke="var(--color-primary-500)"
            strokeOpacity="0.25"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <path
            ref={roadRef}
            d={roadPath}
            stroke="var(--color-primary-400)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="1 12"
          />
          <motion.path
            d={roadPath}
            stroke="var(--color-primary-500)"
            strokeWidth="5"
            strokeLinecap="round"
            style={{ pathLength: progress }}
          />
        </svg>

        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
          style={{ left, top, rotate: rocketRotate }}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-sand-50 bg-primary-500 text-night-950 shadow-glow">
            <Rocket className="h-5 w-5" />
          </div>
        </motion.div>

        <FloatingLabel icon={Flag} rotate={5} className="right-[10%] top-[8%]">
          Your Dream Job
        </FloatingLabel>
        <FloatingLabel icon={TrendingUp} rotate={-4} className="left-[52%] top-[44%]">
          More Responses
        </FloatingLabel>
        <FloatingLabel icon={Star} rotate={-6} className="left-[30%] top-[64%]">
          More Opportunities
        </FloatingLabel>
      </div>
    </section>
  );
}
