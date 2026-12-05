import { motion } from "framer-motion";
import { Bot, BrainCircuit, Database, Globe, Server, User, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { IconTile } from "@/components/ui/icon-tile";
import { springSoft } from "@/lib/motion";
import type { Tint } from "@/lib/tints";
import { tintBorder, tintSurface } from "@/lib/tints";
import { cx } from "@/lib/utils";

const W = 600;
const H = 360;

type NodeDef = {
  id: string;
  title: string;
  sub: string;
  icon: LucideIcon;
  tint: Tint;
  x: number;
  y: number;
  w: number;
  h: number;
};

const nodes: NodeDef[] = [
  { id: "user", title: "User", sub: "React dashboard", icon: User, tint: "lilac", x: 10, y: 20, w: 140, h: 76 },
  { id: "api", title: "Node.js API", sub: "Auth and orchestration", icon: Server, tint: "rose", x: 230, y: 20, w: 140, h: 76 },
  { id: "db", title: "Database", sub: "MongoDB", icon: Database, tint: "mint", x: 450, y: 20, w: 140, h: 76 },
  { id: "agent", title: "Hermes Agent", sub: "Planning and execution", icon: Bot, tint: "sun", x: 230, y: 150, w: 140, h: 76 },
  { id: "jobs", title: "Job Platforms", sub: "Public listings", icon: Globe, tint: "sky", x: 60, y: 272, w: 180, h: 68 },
  { id: "ai", title: "AI Providers", sub: "Free LLM APIs", icon: BrainCircuit, tint: "rose", x: 360, y: 272, w: 180, h: 68 },
];

const edges = [
  { id: "e1", from: "user", to: "api", d: "M152 58 L228 58" },
  { id: "e2", from: "api", to: "db", d: "M372 58 L448 58" },
  { id: "e3", from: "api", to: "agent", d: "M300 98 L300 148" },
  { id: "e4", from: "agent", to: "jobs", d: "M250 228 C 230 256, 190 258, 150 270" },
  { id: "e5", from: "agent", to: "ai", d: "M350 228 C 370 256, 410 258, 450 270" },
];

/**
 * Boxes and arrows showing how the parts talk to each other. Hover or focus a box and
 * every arrow connected to it lights up.
 */
export function SystemDiagram() {
  const [active, setActive] = useState<string | null>(null);

  return (
    <div className="overflow-x-auto rounded-xl border-2 border-dashed border-ink-300 bg-surface/60 p-4">
      <div className="relative mx-auto aspect-[600/360] min-w-[560px] max-w-[720px]">
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
          <defs>
            {(["idle", "on"] as const).map((state) => (
              <marker
                key={state}
                id={`arrow-${state}`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path
                  d="M0 0 L10 5 L0 10 z"
                  style={{ fill: state === "on" ? "var(--color-primary-600)" : "var(--color-ink-400)" }}
                />
              </marker>
            ))}
          </defs>
          {edges.map((edge, index) => {
            const on = active !== null && (edge.from === active || edge.to === active);
            const state = on ? "on" : "idle";
            return (
              <motion.path
                key={edge.id}
                d={edge.d}
                strokeLinecap="round"
                markerStart={`url(#arrow-${state})`}
                markerEnd={`url(#arrow-${state})`}
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.3 + index * 0.15 }}
                animate={{ strokeWidth: on ? 3 : 2 }}
                style={{ stroke: on ? "var(--color-primary-600)" : "var(--color-ink-400)" }}
              />
            );
          })}
        </svg>

        {nodes.map((node, index) => (
          <motion.div
            key={node.id}
            tabIndex={0}
            onPointerEnter={() => setActive(node.id)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(node.id)}
            onBlur={() => setActive(null)}
            className={cx(
              "absolute flex items-center gap-2 rounded-lg border-2 px-2 transition-colors duration-200",
              tintSurface[node.tint],
              active === node.id ? "border-outline shadow-sticker" : tintBorder[node.tint],
            )}
            style={{
              left: `${(node.x / W) * 100}%`,
              top: `${(node.y / H) * 100}%`,
              width: `${(node.w / W) * 100}%`,
              height: `${(node.h / H) * 100}%`,
            }}
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            whileHover={{ scale: 1.08, zIndex: 10 }}
            transition={{ ...springSoft, delay: index * 0.08 }}
          >
            <IconTile icon={node.icon} tint={node.tint} size="sm" className="bg-surface" />
            <div className="min-w-0">
              <p className="truncate font-display text-xs font-bold leading-4">{node.title}</p>
              <p className="truncate text-[11px] leading-4 text-ink-600">{node.sub}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
