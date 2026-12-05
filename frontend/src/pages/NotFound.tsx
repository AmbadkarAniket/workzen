import { Compass, Map as MapIcon, Search, Sparkles } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { BgDoodle } from "@/components/motion/BgDoodle";
import { PageShell } from "@/components/motion/PageShell";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/button";
import { IconTile } from "@/components/ui/icon-tile";

export default function NotFound() {
  return (
    <PageShell>
      <section className="relative flex min-h-screen items-center overflow-hidden py-24">
        <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <BgDoodle icon={Search} tint="sky" className="left-[12%] top-[26%]" label="Not here either" rotate={-10} />
        <BgDoodle icon={MapIcon} tint="sun" className="right-[12%] top-[30%]" label="Lost?" rotate={10} delay={0.2} />
        <BgDoodle icon={Sparkles} tint="rose" size="sm" className="left-[24%] bottom-[18%]" delay={0.4} />
        <Container className="relative z-10">
          <Stagger className="flex flex-col items-center gap-6 text-center">
            <StaggerItem>
              <IconTile icon={Compass} tint="peach" size="lg" />
            </StaggerItem>
            <StaggerItem>
              <h1 className="text-3xl font-extrabold md:text-4xl">
                This page <span className="text-primary-500">does not exist</span>
              </h1>
            </StaggerItem>
            <StaggerItem>
              <p className="max-w-md text-base text-ink-600">
                The link may be old or mistyped. Head back home and pick up from there.
              </p>
            </StaggerItem>
            <StaggerItem>
              <ButtonLink to="/" size="lg">
                Back to home
              </ButtonLink>
            </StaggerItem>
          </Stagger>
        </Container>
      </section>
    </PageShell>
  );
}
