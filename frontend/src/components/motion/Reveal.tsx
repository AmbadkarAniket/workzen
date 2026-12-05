import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { fadeUp, stagger, viewportOnce, zoomIn } from "@/lib/motion";

type BlockProps = {
  children: ReactNode;
  className?: string;
};

/** Fades and lifts its content in once, when it scrolls into view. */
export function Reveal({ children, className }: BlockProps) {
  return (
    <motion.div
      className={className}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
    >
      {children}
    </motion.div>
  );
}

/** Zooms its content in (86% to full size) once, when it scrolls into view. */
export function ZoomIn({ children, className }: BlockProps) {
  return (
    <motion.div
      className={className}
      variants={zoomIn}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
    >
      {children}
    </motion.div>
  );
}

/** Parent that staggers any <StaggerItem> or <StaggerZoom> descendants as it scrolls into view. */
export function Stagger({ children, className }: BlockProps) {
  return (
    <motion.div
      className={className}
      variants={stagger}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
    >
      {children}
    </motion.div>
  );
}

/** Child of <Stagger>. Fade-up reveal, offset by the stagger. */
export function StaggerItem({ children, className }: BlockProps) {
  return (
    <motion.div className={className} variants={fadeUp}>
      {children}
    </motion.div>
  );
}

/** Child of <Stagger>. Zoom-in reveal, offset by the stagger. */
export function StaggerZoom({ children, className }: BlockProps) {
  return (
    <motion.div className={className} variants={zoomIn}>
      {children}
    </motion.div>
  );
}
