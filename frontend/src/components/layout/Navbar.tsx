import { AnimatePresence, motion } from "framer-motion";
import { Menu, Rocket, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Button, ButtonLink } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { ease, springSoft } from "@/lib/motion";
import { cx } from "@/lib/utils";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/ai-tech", label: "AI Tech", end: false },
  { to: "/launch", label: "Launch Agent", end: false },
  { to: "/about", label: "About", end: false },
  { to: "/dashboard", label: "Dashboard", end: false },
];

function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link to="/" onClick={onClick} className="flex items-center gap-2 font-display text-base font-extrabold">
      <span className="flex h-8 w-8 items-center justify-center rounded-md border-2 border-outline bg-primary-500 text-night-950">
        <Rocket className="h-4 w-4" aria-hidden="true" />
      </span>
      <span>
        Work<span className="text-primary-500">Zen</span>
      </span>
    </Link>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { account, logout } = useAuth();

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
      <motion.nav
        className="w-full max-w-6xl"
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease }}
        aria-label="Main"
      >
        <div className="flex items-center justify-between gap-4 rounded-xl border-2 border-outline bg-paper-50 py-2 pl-4 pr-2 shadow-sticker-sm">
          <Logo onClick={() => setOpen(false)} />

          <ul className="hidden items-center gap-1 md:flex">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.end} className="relative block rounded-md px-4 py-2 text-sm font-medium">
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="nav-pill"
                          className="absolute inset-0 rounded-md bg-primary-100"
                          transition={springSoft}
                        />
                      )}
                      <motion.span
                        className={cx(
                          "relative z-10 block transition-colors duration-200",
                          isActive ? "text-ink-900" : "text-ink-600 hover:text-ink-900",
                        )}
                        whileHover={{ y: -1 }}
                        transition={springSoft}
                      >
                        {link.label}
                      </motion.span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="hidden items-center gap-2 md:flex">
              {account ? (
                <>
                  <Link
                    to="/dashboard"
                    aria-label={`${account.name}, open dashboard`}
                    className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-outline bg-primary-100 font-display text-xs font-bold text-ink-900"
                  >
                    {account.initials}
                  </Link>
                  <Button variant="ghost" size="sm" onClick={logout}>
                    Log out
                  </Button>
                </>
              ) : (
                <ButtonLink to="/auth" variant="dark">
                  Get Started
                </ButtonLink>
              )}
            </div>

            <motion.button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full text-ink-900 hover:bg-paper-200 md:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              whileTap={{ scale: 0.92 }}
              transition={springSoft}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </motion.button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              className="mt-2 rounded-xl border-2 border-outline bg-paper-50 p-4 shadow-sticker-sm md:hidden"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease }}
            >
              <ul className="flex flex-col gap-1">
                {(account ? links : [...links, { to: "/auth", label: "Log in / Register", end: false }]).map(
                  (link) => (
                    <li key={link.to}>
                      <NavLink
                        to={link.to}
                        end={link.end}
                        onClick={() => setOpen(false)}
                        className={({ isActive }) =>
                          cx(
                            "flex h-12 items-center rounded-md px-4 text-base font-medium",
                            isActive ? "bg-primary-100 text-ink-900" : "text-ink-700 hover:bg-paper-200",
                          )
                        }
                      >
                        {link.label}
                      </NavLink>
                    </li>
                  ),
                )}
              </ul>
              {account && (
                <Button
                  variant="ghost"
                  className="mt-2 w-full"
                  onClick={() => {
                    logout();
                    setOpen(false);
                  }}
                >
                  Log out
                </Button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </header>
  );
}
