import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { springSoft } from "@/lib/motion";
import { useTheme } from "@/lib/theme";

/** Light/dark switch. The icon swaps with a quick spin. */
export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";

  return (
    <motion.button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={dark}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      transition={springSoft}
      className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-outline bg-surface text-ink-900 transition-colors duration-200 hover:bg-primary-100"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          className="flex"
          initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.2 }}
        >
          {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
