import { PageShell } from "@/components/motion/PageShell";
import { ClosingCta } from "@/pages/home/ClosingCta";
import { HeroSection } from "@/pages/home/HeroSection";
import { JourneySection } from "@/pages/home/JourneySection";
import { PlansSection } from "@/pages/home/PlansSection";

export default function Home() {
  return (
    <PageShell>
      <HeroSection />
      <JourneySection />
      <PlansSection />
      <ClosingCta />
    </PageShell>
  );
}
