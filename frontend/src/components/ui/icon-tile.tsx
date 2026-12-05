import type { LucideIcon } from "lucide-react";
import { tintIcon, tintSurface, type Tint } from "@/lib/tints";
import { cx } from "@/lib/utils";

const boxes = {
  sm: "h-8 w-8 rounded-md",
  md: "h-10 w-10 rounded-md",
  lg: "h-14 w-14 rounded-lg",
} as const;

const glyphs = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-7 w-7",
} as const;

/** Rounded pastel square holding an icon. */
export function IconTile({
  icon: Icon,
  tint = "peach",
  size = "md",
  className,
}: {
  icon: LucideIcon;
  tint?: Tint;
  size?: keyof typeof boxes;
  className?: string;
}) {
  return (
    <div
      className={cx(
        "flex shrink-0 items-center justify-center border border-outline/15",
        boxes[size],
        tintSurface[tint],
        tintIcon[tint],
        className,
      )}
    >
      <Icon className={glyphs[size]} aria-hidden="true" />
    </div>
  );
}
