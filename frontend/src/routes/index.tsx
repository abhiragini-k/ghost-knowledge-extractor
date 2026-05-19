import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Search, Sparkles, ExternalLink, Cpu, Clock, DollarSign } from "lucide-react";
import { decisions, categoryColors, type DecisionRecord } from "@/lib/mockData";
import { Avatars } from "@/components/Avatars";

export const Route = createFileRoute("/")({ component: AskMemoryPage });

const SUGGESTIONS = [
  "What database did we choose?",
  "Why UUID over auto-increment?",
  "What is our API versioning strategy?",
  "Who decided the auth approach?",
];

const SYNTHESIS =
  "The team chose Postgres with UUID v7 primary keys for all new tables. The reasoning was twofold: UUID v7 preserves time-ordering, which keeps index locality healthy, while sidestepping the sequence drift that caused two outages on replicas last quarter. Auto-increment was explicitly considered and rejected by MC and JS in the 04/22 thread.";

function AskMemoryPage() {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [streamed, setStreamed] = useState("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const runQuery = (q: string) => {
    if (!q.trim()) return;
    setQuery(q);
    setSubmitted(true);
    setStreamed("");
    if (intervalRef.current) clearInterval(intervalRef.current);
    let i = 0;
    intervalRef.current = setInterval(() => {
      i++;
      setStreamed(SYNTHESIS.slice(0, i));
      if (i >= SYNTHESIS.length && intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }, 14);
  };

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);

  const sources: DecisionRecord[] = decisions.slice(0, 3);
  const streaming = submitted && streamed.length < SYNTHESIS.length;

  return (
    <div className="max-w-5xl mx-auto px-6 pt-16 pb-24 stagger">
      {/* Hero */}
      <section className="text-center">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-border text-xs font-mono text-muted-foreground">
          <Sparkles className="h-3 w-3 text-primary" />
          Synthesized from 4,218 Slack messages
        </span>
        <h1 className="mt-6 text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.05]">
          Ask the brain your team{" "}
          <span className="text-gradient">never had</span>
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Every Slack decision. Instantly recalled.
        </p>
      </section>

      {/* Search */}
      <section className="mt-10">
        <SearchBar value={query} onChange={setQuery} onSubmit={() => runQuery(query)} />
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {SUGGESTIONS.map((s) => (
            <button key={s} className="chip font-mono text-[12px]" onClick={() => runQuery(s)}>
              <Sparkles className="h-3 w-3 text-primary" />
              {s}
            </button>
          ))}
        </div>
      </section>

      {/* Response */}
      {submitted && (
        <section className="mt-12 animate-fade-up">
          <div className="relative surface-card p-6 pl-7">
            <span className="absolute left-0 top-4 bottom-4 w-[3px] rounded-full bg-gradient-primary" />
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                Synthesis
              </span>
              {streaming && (
                <span className="text-[11px] font-mono text-primary animate-pulse-soft">
                  streaming…
                </span>
              )}
            </div>
            <p className={`text-[15px] leading-relaxed text-foreground ${streaming ? "caret" : ""}`}>
              {streamed}
            </p>
          </div>

          {/* Sources */}
          <div className="mt-8">
            <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-3">
              Sources · {sources.length}
            </h2>
            <div className="grid gap-3">
              {sources.map((s, i) => <SourceCard key={s.id} d={s} index={i} />)}
            </div>
          </div>

          {/* Meta row */}
          <div className="mt-6 flex flex-wrap items-center gap-4 text-[11px] font-mono text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><Clock className="h-3 w-3" /> 412ms</span>
            <span className="inline-flex items-center gap-1.5"><Cpu className="h-3 w-3" /> claude-3.5-haiku</span>
            <span className="inline-flex items-center gap-1.5"><DollarSign className="h-3 w-3" /> $0.0021</span>
            <span className="text-success">● cached embeddings</span>
          </div>
        </section>
      )}
    </div>
  );
}

function SearchBar({
  value, onChange, onSubmit,
}: { value: string; onChange: (v: string) => void; onSubmit: () => void }) {
  const [focused, setFocused] = useState(false);
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmit(); }}
      className={`relative flex items-center gap-2 bg-surface rounded-2xl border-2 transition-all duration-300 ${
        focused ? "border-primary shadow-[0_0_0_4px_rgba(199,125,255,0.15),0_0_60px_-10px_rgba(199,125,255,0.55)]" : "border-border"
      }`}
    >
      <div className="pl-5 pr-2 text-muted-foreground">
        <Search className="h-5 w-5" />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Ask anything about your team's engineering decisions…"
        className="flex-1 bg-transparent py-5 text-[16px] text-foreground placeholder:text-muted-foreground outline-none"
      />
      <button
        type="submit"
        className="m-2 px-5 py-3 rounded-xl bg-gradient-primary text-primary-foreground font-semibold text-sm hover:opacity-95 active:scale-[0.98] transition-all shadow-[0_8px_24px_-8px_rgba(199,125,255,0.6)]"
      >
        Ask →
      </button>
    </form>
  );
}

function SourceCard({ d, index }: { d: DecisionRecord; index: number }) {
  const cat = categoryColors[d.category];
  return (
    <a
      href={d.slack_url}
      className="card-hover surface-card flex items-start gap-4 p-4 animate-scale-in"
      style={{ borderLeft: `3px solid ${cat.dot}`, animationDelay: `${index * 70}ms` }}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5">
          <span
            className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider"
            style={{ background: cat.bg, color: cat.text, border: `1px solid ${cat.border}` }}
          >
            {d.category}
          </span>
          <span className="text-[10px] font-mono text-muted-foreground">{d.id}</span>
          <span
            className="ml-auto text-[10px] font-mono uppercase tracking-wider"
            style={{ color: "#39D98A" }}
          >
            {d.confidence}
          </span>
        </div>
        <p className="text-sm font-medium text-foreground leading-snug mb-2">{d.decision}</p>
        <div className="flex items-center gap-3">
          <Avatars initials={d.people} size={22} />
          <span className="text-[11px] font-mono text-muted-foreground">{d.date}</span>
        </div>
      </div>
      <div className="grid place-items-center h-8 w-8 rounded-lg bg-surface-elevated border border-border text-muted-foreground shrink-0">
        <ExternalLink className="h-3.5 w-3.5" />
      </div>
    </a>
  );
}
