import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { HandArrow } from "@/components/visuals/Doodles";
import { ease } from "@/lib/motion";
import { cx } from "@/lib/utils";

/** Handwritten margin note, optionally with a hand-drawn arrow. Fades in when scrolled into view. */
export function HandNote({
  children,
  className,
  arrow,
}: {
  children: ReactNode;
  className?: string;
  /** Draw an arrow after the text, pointing right or left. */
  arrow?: "right" | "left";
}) {
  return (
    <motion.div
      aria-hidden="true"
      className={cx(
        "pointer-events-none flex items-start gap-2 font-hand text-xl leading-6 text-ink-600",
        className,
      )}
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, ease }}
    >
      {arrow === "left" && <HandArrow flip className="text-ink-500" />}
      <span className="-rotate-3">{children}</span>
      {arrow === "right" && <HandArrow className="text-ink-500" />}
    </motion.div>
  );
}
