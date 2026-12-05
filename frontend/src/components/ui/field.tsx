import { AlertCircle } from "lucide-react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { useId } from "react";
import { cx } from "@/lib/utils";

type FieldProps = {
  label: string;
  helper?: string;
  error?: string;
  /** Optional element rendered inside the input on the right (for example a show/hide button). */
  trailing?: ReactNode;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "className">;

export const inputClasses =
  "h-12 w-full rounded-md border-2 bg-surface px-4 text-base text-ink-900 placeholder:text-ink-400 transition-colors duration-200 disabled:opacity-60 md:h-10";

/** Labelled text input. Label above, helper or error below, visible focus ring. */
export function Field({ label, helper, error, trailing, ...input }: FieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-ink-800">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || helper ? messageId : undefined}
          className={cx(
            inputClasses,
            error ? "border-danger" : "border-ink-200 hover:border-ink-400",
            trailing ? "pr-12" : undefined,
          )}
          {...input}
        />
        {trailing && <div className="absolute inset-y-0 right-2 flex items-center">{trailing}</div>}
      </div>
      {error ? (
        <p id={messageId} className="flex items-center gap-1 text-sm text-danger">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          {error}
        </p>
      ) : helper ? (
        <p id={messageId} className="text-sm text-ink-500">
          {helper}
        </p>
      ) : null}
    </div>
  );
}
