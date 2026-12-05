import { Bell, Briefcase, Check, FileText, LayoutDashboard, Search, Sparkles, Target, User, Activity, HeartPulse } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { Container } from "@/components/layout/Container";
import { BgDoodle } from "@/components/motion/BgDoodle";
import { PageShell } from "@/components/motion/PageShell";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/lib/auth";
import { cx } from "@/lib/utils";

const tabs = [
  ["", "Overview", LayoutDashboard], ["jobs", "Discover jobs", Search], ["recommendations", "Recommendations", Target],
  ["applications", "Applications", Briefcase], ["resumes", "Resumes", FileText], ["assistant", "AI assistant", Sparkles],
  ["activity", "Agent activity", Activity], ["notifications", "Notifications", Bell], ["profile", "Profile", User],
  ["status", "Service status", HeartPulse],
] as const;

export default function Dashboard() {
  const { account } = useAuth();
  if (!account) return null;
  return <PageShell>
    <section className="relative overflow-hidden pb-16 pt-32 md:pb-24">
      <div className="dot-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <BgDoodle icon={Briefcase} tint="sky" size="sm" className="right-[3%] top-[18%]" rotate={10} />
      <BgDoodle icon={Check} tint="mint" size="sm" className="right-[4%] bottom-[8%]" label="Nice work" rotate={-8} />
      <Container className="relative z-10 grid gap-8 lg:grid-cols-[256px_minmax(0,1fr)]">
        <aside className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
          <Card padding="sm" tone="sticker" className="flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-outline bg-primary-100 font-display text-sm font-extrabold text-ink-900">{account.initials}</div>
            <div className="min-w-0"><p className="truncate text-sm font-medium">{account.name}</p><p className="truncate text-xs text-ink-500">{account.email}</p></div>
          </Card>
          <nav aria-label="Dashboard sections" className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            {tabs.map(([to,label,Icon]) => <NavLink key={label} to={to || "."} end={!to} className={({isActive}) =>
              cx("flex h-10 shrink-0 items-center gap-2 rounded-md px-4 text-sm font-medium", isActive ? "bg-primary-100 text-ink-900" : "text-ink-600 hover:bg-paper-200")}>
              <Icon className="h-4 w-4" aria-hidden="true" />{label}
            </NavLink>)}
          </nav>
        </aside>
        <div className="flex min-w-0 flex-col gap-6"><Outlet /></div>
      </Container>
    </section>
  </PageShell>;
}
