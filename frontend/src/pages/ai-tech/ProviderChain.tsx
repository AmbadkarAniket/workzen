import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { ease, springSoft } from "@/lib/motion";
import { tintIcon, tintSurface, type Tint } from "@/lib/tints";
import { cx } from "@/lib/utils";

const providers: { name: string; note: string; letter: string; tint: Tint }[] = [
  { name: "FreeLLMAPI", note: "One endpoint that routes several free tiers.", letter: "F", tint: "peach" },
  { name: "Gemini API", note: "General reasoning and content tasks.", letter: "G", tint: "sky" },
  { name: "Groq", note: "Fast inference for quick drafts.", letter: "g", tint: "sun" },
  { name: "OpenRouter", note: "A free model as the last fallback.", letter: "O", tint: "lilac" },
];

const numberTints: Tint[] = ["rose", "sun", "mint", "lilac"];

/**
 * Interactive fallback chain. "Simulate limit" marks a provider as rate limited, and the
 * agent moves on to the next one that is still available.
 */
export function ProviderChain() {
  const [limited, setLimited] = useState<boolean[]>(providers.map(() => false));
  const activeIndex = limited.findIndex((value) => !value);
  const allLimited = activeIndex === -1;

  const toggle = (index: number) =>
    setLimited((current) => current.map((value, i) => (i === index ? !value : value)));

  return (
    <div className="flex flex-col gap-4">
      <Stagger className="relative flex flex-col gap-4">
        {/* dashed rail behind the numbered circles */}
        <div className="absolute bottom-6 left-5 top-6 border-l-2 border-dashed border-ink-300" aria-hidden="true" />

        {providers.map((provider, index) => {
          const isActive = index === activeIndex;
          const isLimited = limited[index];
          return (
            <StaggerItem key={provider.name} className="relative flex items-center gap-3">
              <span
                className={cx(
                  "z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-outline font-display text-xs font-extrabold text-ink-900",
                  tintSurface[numberTints[index]],
                )}
              >
                0{index + 1}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-ink-500" aria-hidden="true" />

              <motion.div
                className={cx(
                  "flex flex-1 items-center gap-3 rounded-lg border-2 bg-surface p-3 transition-colors duration-200",
                  isActive ? "border-outline shadow-sticker" : "border-ink-200",
                )}
                whileHover={{ x: 6, scale: 1.02 }}
                transition={springSoft}
              >
                <div
                  className={cx(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-md font-display text-base font-extrabold",
                    tintSurface[provider.tint],
                    tintIcon[provider.tint],
                  )}
                  aria-hidden="true"
                >
                  {provider.letter}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold">{provider.name}</p>
                  <p className="text-xs text-ink-500">{provider.note}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span
                    className={cx(
                      "inline-flex items-center gap-1 text-xs font-medium",
                      isLimited ? "text-warning" : isActive ? "text-success" : "text-ink-500",
                    )}
                  >
                    <span
                      className={cx(
                        "h-2 w-2 rounded-full",
                        isLimited ? "bg-warning" : isActive ? "bg-success" : "bg-ink-300",
                      )}
                    />
                    {isLimited ? "Rate limited" : isActive ? "Active" : "Standby"}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggle(index)}
                    className="rounded-sm text-xs font-medium text-primary-700 underline-offset-2 hover:underline"
                  >
                    {isLimited ? "Restore" : "Simulate limit"}
                  </button>
                </div>
              </motion.div>
            </StaggerItem>
          );
        })}
      </Stagger>

      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={allLimited ? "all" : activeIndex}
          className={cx(
            "flex items-start gap-2 rounded-md border px-3 py-2 text-sm",
            allLimited
              ? "border-warning/30 bg-warning/10 text-warning"
              : "border-success/30 bg-success/10 text-success",
          )}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease }}
          role="status"
        >
          {allLimited ? (
            <>
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              Every provider is limited. Tasks wait in a queue and retry when one recovers.
            </>
          ) : (
            <>
              <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              Requests are going to {providers[activeIndex].name}.
            </>
          )}
        </motion.p>
      </AnimatePresence>

      {limited.some(Boolean) && (
        <div>
          <Button size="sm" variant="ghost" onClick={() => setLimited(providers.map(() => false))}>
            Reset
          </Button>
        </div>
      )}
    </div>
  );
}
