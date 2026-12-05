import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import type { PointerEvent, ReactNode } from "react";
import { IconTile } from "@/components/ui/icon-tile";
import { springSoft } from "@/lib/motion";
import type { Tint } from "@/lib/tints";
import { cx } from "@/lib/utils";

export type FloatingCardData = {
  icon: LucideIcon;
  tint: Tint;
  title: string;
  subtitle: string;
  /** Position classes, for example "left-[10%] top-[4%]". */
  className: string;
  /** Resting tilt in degrees. */
  rotate: number;
  /** How many pixels the card drifts toward the pointer. Bigger means closer to the viewer. */
  depth: number;
};

function FloatCard({
  card,
  index,
  mx,
  my,
}: {
  card: FloatingCardData;
  index: number;
  mx: MotionValue<number>;
  my: MotionValue<number>;
}) {
  const x = useTransform(mx, [-0.5, 0.5], [-card.depth, card.depth]);
  const y = useTransform(my, [-0.5, 0.5], [-card.depth, card.depth]);

  return (
    <motion.div className={cx("absolute w-[52%] max-w-[240px]", card.className)} style={{ x, y }}>
      <motion.div
        className="flex items-center gap-3 rounded-lg border-2 border-outline bg-surface p-3 shadow-sticker transition-colors duration-200 hover:bg-primary-50"
        initial={{ opacity: 0, scale: 0.7, rotate: card.rotate - 8 }}
        animate={{
          opacity: 1,
          scale: 1,
          rotate: card.rotate,
          transition: { ...springSoft, delay: 0.25 + index * 0.12 },
        }}
        whileHover={{ scale: 1.08, rotate: 0, transition: springSoft }}
      >
        <IconTile icon={card.icon} tint={card.tint} />
        <div className="min-w-0">
          <p className="font-display text-sm font-bold leading-4 text-ink-900">{card.title}</p>
          <p className="text-xs leading-4 text-ink-500">{card.subtitle}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

/**
 * A zig-zag stack of sticker cards joined by a dashed path. The cards drift toward the
 * pointer at different depths, tilt level on hover and zoom in on mount.
 *
 * `path` is an SVG path in a 400 by 500 box that passes through the cards' centers.
 */
export function FloatingCards({
  cards,
  path,
  children,
  className,
}: {
  cards: FloatingCardData[];
  path: string;
  children?: ReactNode;
  className?: string;
}) {
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const mx = useSpring(px, { stiffness: 90, damping: 18 });
  const my = useSpring(py, { stiffness: 90, damping: 18 });

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - box.left) / box.width - 0.5);
    py.set((event.clientY - box.top) / box.height - 0.5);
  };

  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <div
      className={cx("relative mx-auto aspect-[4/5] w-full max-w-[460px]", className)}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <svg viewBox="0 0 400 500" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
        <motion.path
          d={path}
          stroke="var(--color-primary-400)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="4 9"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.5 }}
        />
      </svg>
      {cards.map((card, index) => (
        <FloatCard key={card.title} card={card} index={index} mx={mx} my={my} />
      ))}
      {children}
    </div>
  );
}
