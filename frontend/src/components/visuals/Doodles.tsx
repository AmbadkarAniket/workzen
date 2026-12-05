import { cx } from "@/lib/utils";

/** Four-point sparkle. Inherits color from `currentColor`. */
export function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cx("h-6 w-6", className)} fill="currentColor" aria-hidden="true">
      <path d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z" />
    </svg>
  );
}

/** Hand-drawn wavy line. */
export function Squiggle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 12"
      className={cx("h-3 w-16", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M2 6 Q 10 -2 18 6 T 34 6 T 50 6 T 62 6" />
    </svg>
  );
}

/** Hand-drawn curved arrow pointing down and to the right. `flip` points it down and to the left. */
export function HandArrow({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 64 40"
      className={cx("h-10 w-16", flip && "-scale-x-100", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 8 C 18 2, 44 6, 56 30" />
      <path d="M44 28 L56 31 L58 19" />
    </svg>
  );
}
