import { motion, type HTMLMotionProps } from "framer-motion";
import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { springSoft } from "@/lib/motion";
import { cx } from "@/lib/utils";

type Variant = "primary" | "secondary" | "dark" | "ghost" | "light";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<Variant, string> = {
  // Orange sticker button: dark text on orange stays readable in both themes.
  primary:
    "border-2 border-outline bg-primary-500 text-night-950 shadow-sticker hover:bg-primary-400 active:bg-primary-600",
  secondary:
    "border-2 border-outline bg-surface text-ink-900 shadow-sticker hover:bg-primary-50 active:bg-primary-100",
  // Flips automatically: dark button in light theme, light button in dark theme.
  dark: "border-2 border-ink-900 bg-ink-900 text-paper-50 hover:bg-ink-700",
  ghost: "text-ink-700 hover:bg-paper-200 hover:text-ink-900",
  // For always-dark sections.
  light: "border-2 border-sand-50/70 text-sand-50 hover:bg-sand-50/10",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-4 text-sm",
  md: "h-10 px-6 text-sm",
  lg: "h-12 px-8 text-base",
};

type CommonProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

type ButtonProps = CommonProps & {
  loading?: boolean;
} & Omit<HTMLMotionProps<"button">, "children" | "className">;

/** Button with spring hover and tap feedback and a loading state. */
export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className,
  children,
  ...rest
}: ButtonProps) {
  const inactive = disabled || loading;
  return (
    <motion.button
      whileHover={inactive ? undefined : { scale: 1.04, y: -2 }}
      whileTap={inactive ? undefined : { scale: 0.97, y: 0 }}
      transition={springSoft}
      disabled={inactive}
      className={cx(base, variants[variant], sizes[size], className)}
      {...rest}
    >
      {loading && (
        <motion.span
          className="inline-flex"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
        >
          <Loader2 className="h-4 w-4" aria-hidden="true" />
        </motion.span>
      )}
      {children}
    </motion.button>
  );
}

type ButtonLinkProps = CommonProps & {
  to: string;
  onClick?: () => void;
};

/** Router link styled as a button, with the same spring feedback. */
export function ButtonLink({
  to,
  variant = "primary",
  size = "md",
  className,
  children,
  onClick,
}: ButtonLinkProps) {
  return (
    <motion.span
      className="inline-flex"
      whileHover={{ scale: 1.04, y: -2 }}
      whileTap={{ scale: 0.97, y: 0 }}
      transition={springSoft}
    >
      <Link
        to={to}
        onClick={onClick}
        className={cx(base, variants[variant], sizes[size], className)}
      >
        {children}
      </Link>
    </motion.span>
  );
}
