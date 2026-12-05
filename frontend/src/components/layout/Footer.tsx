import { Rocket } from "lucide-react";
import { Link } from "react-router-dom";
import { Container } from "@/components/layout/Container";

const columns = [
  {
    title: "Product",
    items: [
      { to: "/launch", label: "Launch Agent" },
      { to: "/dashboard", label: "Dashboard" },
      { to: "/ai-tech", label: "AI Tech" },
    ],
  },
  {
    title: "Company",
    items: [
      { to: "/about", label: "About" },
      { to: "/auth?mode=login", label: "Log in" },
      { to: "/#plans", label: "Plans" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-ink-200 bg-paper-50 py-12">
      <Container className="flex flex-col gap-8 md:flex-row md:justify-between">
        <div className="flex max-w-xs flex-col gap-4">
          <Link to="/" className="flex items-center gap-2 font-display text-base font-extrabold">
            <span className="flex h-8 w-8 items-center justify-center rounded-md border-2 border-outline bg-primary-500 text-night-950">
              <Rocket className="h-4 w-4" aria-hidden="true" />
            </span>
            WorkZen
          </Link>
          <p className="text-sm text-ink-500">
            Job matching and application tracking for students and freshers.
          </p>
        </div>

        <div className="flex gap-12">
          {columns.map((column) => (
            <div key={column.title} className="flex flex-col gap-4">
              <p className="text-xs font-semibold uppercase tracking-label text-ink-500">
                {column.title}
              </p>
              <ul className="flex flex-col gap-2">
                {column.items.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="text-sm text-ink-700 transition-colors duration-200 hover:text-primary-600"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </footer>
  );
}
