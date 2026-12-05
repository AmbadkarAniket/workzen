import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, MailCheck, Search, Send, ShieldCheck, Sparkles } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Container } from "@/components/layout/Container";
import { BgDoodle } from "@/components/motion/BgDoodle";
import { PageShell } from "@/components/motion/PageShell";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Eyebrow } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { IconTile } from "@/components/ui/icon-tile";
import { HandNote } from "@/components/visuals/HandNote";
import { useAuth } from "@/lib/auth";
import { errorText } from "@/lib/api";
import { ease, springSoft } from "@/lib/motion";
import type { Tint } from "@/lib/tints";
import { cx } from "@/lib/utils";

type Mode = "login" | "register";
type FieldName = "name" | "email" | "password";
type Values = Record<FieldName, string>;

function validate(mode: Mode, values: Values): Partial<Record<FieldName, string>> {
  const errors: Partial<Record<FieldName, string>> = {};
  if (mode === "register" && values.name.trim().length < 2) {
    errors.name = "Enter your full name.";
  }
  if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (values.password.length < 12 || values.password.length > 128) {
    errors.password = "Use 12 to 128 characters.";
  }
  return errors;
}

const perks: { icon: typeof Search; tint: Tint; text: string }[] = [
  { icon: Search, tint: "sky", text: "Matches openings to your resume and skills" },
  { icon: MailCheck, tint: "sun", text: "Keeps track of your applications and match alerts" },
  { icon: ShieldCheck, tint: "mint", text: "Uses publicly listed hiring information only" },
];

export default function Auth() {
  const navigate = useNavigate();
  const { login, account, notice } = useAuth();
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const destination = typeof state?.from === "string" && /^\/(?![\\/])/.test(state.from) ? state.from : "/dashboard";
  // Keep same-page login links and browser navigation in sync with the visible form.
  const mode: Mode = params.get("mode") === "register" ? "register"
    : params.get("mode") === "login" || Boolean(state?.from) ? "login" : "register";
  const [values, setValues] = useState<Values>({ name: "", email: "", password: "" });
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [requestError, setRequestError] = useState("");

  const errors = validate(mode, values);
  const visibleError = (field: FieldName) => (touched[field] ? errors[field] : undefined);

  const update = (field: FieldName) => (event: ChangeEvent<HTMLInputElement>) =>
    setValues((current) => ({ ...current, [field]: event.target.value }));
  const markTouched = (field: FieldName) => () =>
    setTouched((current) => ({ ...current, [field]: true }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setTouched({ name: true, email: true, password: true });
    if (loading || Object.keys(errors).length > 0) return;
    setLoading(true);
    setRequestError("");
    try {
      await login(mode, values);
      navigate(destination, { replace: true });
    } catch (error) {
      setRequestError(errorText(error));
    } finally {
      setLoading(false);
    }
  };

  if (account) return <Navigate to={destination} replace />;
  return (
    <PageShell>
      <section className="relative overflow-hidden pb-16 pt-32 md:pb-24 md:pt-40">
        <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <BgDoodle icon={Sparkles} tint="sun" className="left-[3%] bottom-[10%]" label="Welcome" rotate={-8} />
        <BgDoodle icon={Send} tint="sky" size="sm" className="left-[46%] top-[12%]" rotate={-12} delay={0.2} />
        <BgDoodle icon={MailCheck} tint="rose" size="sm" className="right-[3%] top-[16%]" rotate={10} delay={0.4} />

        <Container className="relative z-10 grid items-center gap-12 lg:grid-cols-2">
          <Stagger className="flex flex-col items-start gap-6">
            <StaggerItem>
              <Eyebrow>{mode === "login" ? "Welcome back" : "Get started"}</Eyebrow>
            </StaggerItem>
            <StaggerItem>
              <h1 className="max-w-lg text-3xl font-extrabold md:text-4xl">
                {mode === "login" ? (
                  <>
                    Pick up where your agent <span className="text-primary-500">left off</span>
                  </>
                ) : (
                  <>
                    Create your account and <span className="text-primary-500">launch your first agent</span>
                  </>
                )}
              </h1>
            </StaggerItem>
            <StaggerItem>
              <ul className="flex flex-col gap-4">
                {perks.map((perk) => (
                  <li key={perk.text} className="flex items-center gap-4 text-sm text-ink-800">
                    <IconTile icon={perk.icon} tint={perk.tint} />
                    {perk.text}
                  </li>
                ))}
              </ul>
            </StaggerItem>
            <StaggerItem>
              <HandNote arrow="right">Free plan, no card needed</HandNote>
            </StaggerItem>
          </Stagger>

          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease }}
          >
            <Card tone="sticker" padding="lg" className="flex flex-col gap-8">
              <div
                role="tablist"
                aria-label="Account"
                className="grid grid-cols-2 gap-1 rounded-md bg-paper-200 p-1"
              >
                {(["register", "login"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={mode === tab}
                    disabled={loading}
                    onClick={() => { setParams({ mode: tab }, { replace: true }); setRequestError(""); }}
                    className="relative h-10 rounded-md text-sm font-semibold"
                  >
                    {mode === tab && (
                      <motion.span
                        layoutId="auth-tab"
                        className="absolute inset-0 rounded-md border-2 border-outline bg-surface"
                        transition={springSoft}
                      />
                    )}
                    <span
                      className={cx(
                        "relative z-10 transition-colors duration-200",
                        mode === tab ? "text-ink-900" : "text-ink-600",
                      )}
                    >
                      {tab === "register" ? "Register" : "Log in"}
                    </span>
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.form
                  key={mode}
                  onSubmit={handleSubmit}
                  noValidate
                  className="flex flex-col gap-6"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25, ease }}
                >
                  {mode === "register" && (
                    <Field
                      label="Full name"
                      name="name"
                      autoComplete="name"
                      placeholder="Your name"
                      maxLength={100}
                      value={values.name}
                      onChange={update("name")}
                      onBlur={markTouched("name")}
                      error={visibleError("name")}
                    />
                  )}
                  <Field
                    label="Email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@college.edu"
                    value={values.email}
                    onChange={update("email")}
                    onBlur={markTouched("email")}
                    error={visibleError("email")}
                  />
                  <Field
                    label="Password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    placeholder="At least 12 characters"
                    value={values.password}
                    onChange={update("password")}
                    onBlur={markTouched("password")}
                    error={visibleError("password")}
                    trailing={
                      <motion.button
                        type="button"
                        className="flex h-8 w-8 items-center justify-center rounded-md text-ink-500 hover:text-ink-900"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        whileTap={{ scale: 0.9 }}
                        transition={springSoft}
                        onClick={() => setShowPassword((value) => !value)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </motion.button>
                    }
                  />

                  {(requestError || notice) && <p role="alert" className="text-sm text-danger">{requestError || notice}</p>}
                  <Button type="submit" size="lg" loading={loading} className="w-full">
                    {mode === "login" ? "Log in" : "Create account"}
                    {!loading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                  </Button>
                </motion.form>
              </AnimatePresence>

            </Card>
          </motion.div>
        </Container>
      </section>
    </PageShell>
  );
}
