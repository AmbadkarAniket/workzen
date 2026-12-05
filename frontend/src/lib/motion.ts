import type { Transition, Variants } from "framer-motion";

/** Shared easing: fast start, long soft landing. */
export const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Spring used for hover and tap feedback on every interactive element. */
export const springSoft: Transition = {
  type: "spring",
  stiffness: 400,
  damping: 25,
};

/** Scroll-triggered reveal: fade and rise. Animate opacity and transform only. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.6, ease } },
};

/** Zoom-in reveal: grows from 86% to full size while fading in. */
export const zoomIn: Variants = {
  hidden: { opacity: 0, scale: 0.86 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.7, ease } },
};

/** Parent variant that staggers its children's reveal. */
export const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

/** Viewport settings: reveal once, when 25% of the block is visible. */
export const viewportOnce = { once: true, amount: 0.25 } as const;
