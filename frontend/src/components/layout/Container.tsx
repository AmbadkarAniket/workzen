import type { ReactNode } from "react";
import { cx } from "@/lib/utils";

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("mx-auto w-full max-w-[1200px] px-6 md:px-8", className)}>{children}</div>;
}

/** Vertical rhythm for page sections: 64px on mobile, 96px on desktop. */
export function Section({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  // scroll-mt keeps anchored sections clear of the fixed navbar.
  return (
    <section id={id} className={cx("relative scroll-mt-24 py-16 md:py-24", className)}>
      {children}
    </section>
  );
}

/** Centered heading block used at the top of most sections. */
export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
      {eyebrow}
      <h2 className="text-2xl font-extrabold md:text-3xl">{title}</h2>
      {description && <p className="text-base text-ink-600">{description}</p>}
    </div>
  );
}
