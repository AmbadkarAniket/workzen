import type { ReactNode } from "react";
import { cx } from "@/lib/utils";

type Tone = "neutral" | "primary" | "success" | "warning" | "danger";

const tones: Record<Tone, string> = {
  neutral: "border-ink-200 bg-surface text-ink-700",
  primary: "border-primary-300 bg-primary-50 text-primary-700",
  success: "border-success/30 bg-success/10 text-success",
  warning: "border-warning/30 bg-warning/10 text-warning",
  danger: "border-danger/30 bg-danger/10 text-danger",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Small uppercase label above section headings. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex w-fit items-center rounded-md border border-primary-300 bg-primary-50 px-3 py-1 text-xs font-semibold uppercase tracking-label text-primary-700",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Small outlined chip for technologies and skills. */
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-md border border-ink-200 bg-surface px-2 py-1 text-xs text-ink-700">
      {children}
    </span>
  );
}
