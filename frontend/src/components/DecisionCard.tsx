import { ExternalLink } from "lucide-react";
import { Avatars } from "./Avatars";
import { categoryColors, confidenceStyle, type DecisionRecord } from "@/lib/mockData";
import { useState } from "react";

export function DecisionCard({ d, index = 0 }: { d: DecisionRecord; index?: number }) {
  const defaultCat = { bg: "rgba(139,127,184,0.14)", text: "#B8AFD6", border: "rgba(139,127,184,0.5)", dot: "#8B7FB8" };
  const defaultConf = { label: d.confidence || "moderate", bg: "rgba(255,176,32,0.12)", text: "#FFB020", border: "rgba(255,176,32,0.6)", filled: false };
  const cat = categoryColors[d.category] || defaultCat;
  const conf = confidenceStyle[d.confidence] || defaultConf;
  const [expanded, setExpanded] = useState(false);

  return (
    <article
      className="card-hover surface-card relative overflow-hidden p-5 animate-scale-in"
      style={{
        animationDelay: `${index * 50}ms`,
        borderLeft: `3px solid ${cat.dot}`,
      }}
    >
      {/* Subtle bg accent */}
      <div
        className="absolute -top-12 -right-12 h-32 w-32 rounded-full opacity-25 blur-3xl pointer-events-none"
        style={{ background: cat.dot }}
      />

      {/* Top row: category + confidence */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider"
          style={{ background: cat.bg, color: cat.text, border: `1px solid ${cat.border}` }}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: cat.dot }} />
          {d.category}
        </span>
        <span
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono uppercase tracking-wider"
          style={{
            background: conf.bg,
            color: conf.text,
            border: `1px solid ${conf.border}`,
            fontWeight: 600,
          }}
        >
          {conf.label}
        </span>
      </div>

      {/* Decision */}
      <h3 className="text-[15px] font-semibold leading-snug text-foreground mb-2">
        {d.decision}
      </h3>

      {/* Rationale */}
      <p
        className={`text-sm text-muted-foreground leading-relaxed ${expanded ? "" : "line-clamp-2"}`}
      >
        {d.rationale}
      </p>
      {d.rationale.length > 100 && (
        <button
          onClick={() => setExpanded((v) => !v)}
          className="text-xs text-primary hover:text-secondary transition-colors mt-1.5 font-medium"
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      )}

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-border flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatars initials={d.people} />
          <div className="flex flex-col leading-tight">
            <span className="text-[11px] font-mono text-muted-foreground">{d.id}</span>
            <span className="text-[11px] text-muted-foreground">{d.date}</span>
          </div>
        </div>
        <a
          href={d.slack_url}
          className="grid place-items-center h-8 w-8 rounded-lg bg-surface-elevated border border-border hover:border-primary hover:text-primary transition-colors text-muted-foreground"
          aria-label="View in Slack"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
}
