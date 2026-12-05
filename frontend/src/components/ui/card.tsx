import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { springSoft } from "@/lib/motion";
import { tintBorder, tintSurface, type Tint } from "@/lib/tints";
import { cx } from "@/lib/utils";

type Padding = "none" | "sm" | "md" | "lg";
type Tone = "default" | "sticker" | "highlight";

// Padding, tone and tint are props (not overridable classes) so two utilities
// never compete for the same CSS property.
const paddings: Record<Padding, string> = {
  none: "p-0",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

const tones: Record<Tone, string> = {
  default: "border border-ink-200 bg-surface",
  sticker: "border-2 border-outline bg-surface shadow-sticker",
  highlight: "border-2 border-outline bg-primary-50 shadow-sticker",
};

type CardProps = {
  children: ReactNode;
  className?: string;
  padding?: Padding;
  tone?: Tone;
  /** Pastel background. Overrides `tone`. */
  tint?: Tint;
  /** Lifts and zooms slightly on hover. Use only when the card is a destination or toggle. */
  interactive?: boolean;
};

export function Card({
  children,
  className,
  padding = "md",
  tone = "default",
  tint,
  interactive = false,
}: CardProps) {
  return (
    <motion.div
      whileHover={interactive ? { y: -6, scale: 1.02 } : undefined}
      transition={springSoft}
      className={cx(
        "rounded-lg transition-colors duration-200",
        paddings[padding],
        tint ? cx("border", tintSurface[tint], tintBorder[tint]) : tones[tone],
        interactive && !tint && "hover:border-ink-400",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}
