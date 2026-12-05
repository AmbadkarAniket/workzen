import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { ease } from "@/lib/motion";

export type Segment = {
  text: string;
  className?: string;
};

type WordsPullUpProps = {
  segments: Segment[];
  /** Layout classes for the wrapper, for example "justify-center". Left-aligned by default. */
  className?: string;
};

/**
 * Headline where each word slides up from behind a mask, one after another.
 * Adapted from the WordsPullUp pattern in the reference hero component.
 * Segments let part of the sentence take a different style (for example color).
 */
export function WordsPullUp({ segments, className = "" }: WordsPullUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });

  const words: { word: string; className?: string }[] = [];
  segments.forEach((segment) => {
    segment.text.split(" ").forEach((word) => {
      if (word) words.push({ word, className: segment.className });
    });
  });

  return (
    <span ref={ref} className={`inline-flex flex-wrap ${className}`}>
      {words.map((item, index) => (
        <span key={index} className="inline-block overflow-hidden pb-1 pr-3">
          <motion.span
            className={`inline-block ${item.className ?? ""}`}
            initial={{ y: "110%" }}
            animate={isInView ? { y: "0%" } : { y: "110%" }}
            transition={{ duration: 0.7, delay: index * 0.07, ease }}
          >
            {item.word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
