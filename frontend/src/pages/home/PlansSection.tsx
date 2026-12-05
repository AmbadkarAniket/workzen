import { Check } from "lucide-react";
import { Container, Section, SectionHeading } from "@/components/layout/Container";
import { Reveal, Stagger, StaggerZoom } from "@/components/motion/Reveal";
import { Badge, Eyebrow } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const plans = [
  {
    name: "Free",
    price: "₹0",
    note: "To try the workflow",
    features: [
      "Job matching and recommendations",
      "Private text resume uploads",
      "In-app job alerts",
      "Basic application tracking",
    ],
    highlight: false,
  },
  {
    name: "Plus",
    price: "₹199",
    note: "per month, for active job hunting",
    features: [
      "50 job matches a week",
      "Unlimited email drafts",
      "Resume tailoring per role",
      "Follow-up reminders",
    ],
    highlight: true,
  },
  {
    name: "Pro",
    price: "₹499",
    note: "per month, for full automation",
    features: [
      "Daily agent runs",
      "Multiple resumes",
      "Priority AI models",
      "Reply and response analytics",
    ],
    highlight: false,
  },
];

export function PlansSection() {
  return (
    <Section id="plans">
      <Container className="flex flex-col gap-12">
        <Reveal>
          <SectionHeading
            eyebrow={<Eyebrow>Plans</Eyebrow>}
            title="Start free, upgrade when the search heats up"
            description="Free access is available now. Paid plans are previews."
          />
        </Reveal>

        <Stagger className="grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <StaggerZoom key={plan.name}>
              <Card
                interactive
                tone={plan.highlight ? "highlight" : "sticker"}
                className="flex h-full flex-col gap-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-extrabold">{plan.name}</h3>
                  {plan.highlight && <Badge tone="primary">Planned</Badge>}
                </div>
                <div>
                  <p className="font-display text-3xl font-extrabold">{plan.price}</p>
                  <p className="text-sm text-ink-500">{plan.note}</p>
                </div>
                <ul className="flex flex-1 flex-col gap-2">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm text-ink-800">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-500 text-night-950">
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
                {plan.name === "Free" ? <ButtonLink to="/auth" variant="secondary" className="w-full">Create free account</ButtonLink>
                  : <p className="text-sm font-medium text-ink-600">Planned tier</p>}
              </Card>
            </StaggerZoom>
          ))}
        </Stagger>
      </Container>
    </Section>
  );
}
