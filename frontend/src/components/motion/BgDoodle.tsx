import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { springSoft } from "@/lib/motion";
import { tintIcon, tintSurface, type Tint } from "@/lib/tints";
import { cx } from "@/lib/utils";

const sizes = {
  sm: { box: "h-8 w-8", icon: "h-4 w-4" },
  md: { box: "h-10 w-10", icon: "h-5 w-5" },
  lg: { box: "h-14 w-14", icon: "h-7 w-7" },
} as const;

/**
 * Decorative background element that reacts to the mouse: it grows, tilts, turns orange
 * and shows a handwritten label on hover. Pops in once when scrolled into view.
 * Hidden on small screens to keep them uncluttered. Position it with `className`.
 */
export function BgDoodle({
  icon: Icon,
  tint = "peach",
  label,
  className,
  size = "md",
  delay = 0,
  rotate = 0,
}: {
  icon: LucideIcon;
  tint?: Tint;
  label?: string;
  className?: string;
  size?: keyof typeof sizes;
  delay?: number;
  rotate?: number;
}) {
  return (
    <motion.div
      aria-hidden="true"
      className={cx("group absolute z-0 hidden p-2 md:block", className)}
      initial={{ opacity: 0, scale: 0.4, rotate: rotate - 20 }}
      whileInView={{ opacity: 1, scale: 1, rotate }}
      viewport={{ once: true }}
      transition={{ ...springSoft, delay }}
    >
      <motion.div
        whileHover={{ scale: 1.35, rotate: rotate + 12 }}
        whileTap={{ scale: 0.9 }}
        transition={springSoft}
        className={cx(
          "flex items-center justify-center rounded-full border border-outline/15 shadow-soft transition-colors duration-200 group-hover:border-outline group-hover:bg-primary-500 group-hover:text-night-950",
          sizes[size].box,
          tintSurface[tint],
          tintIcon[tint],
        )}
      >
        <Icon className={sizes[size].icon} />
      </motion.div>
      {label && (
        <span className="pointer-events-none absolute left-1/2 top-full -mt-1 -translate-x-1/2 whitespace-nowrap font-hand text-xl text-ink-700 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          {label}
        </span>
      )}
    </motion.div>
  );
}
