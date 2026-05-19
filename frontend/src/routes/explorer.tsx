import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import { decisions, type Category } from "@/lib/mockData";
import { DecisionCard } from "@/components/DecisionCard";

export const Route = createFileRoute("/explorer")({ component: ExplorerPage });

const FILTERS: ("all" | Category)[] = ["all", "architectural", "database", "api", "security", "process"];
type SortKey = "newest" | "confidence" | "referenced";
const SORTS: { key: SortKey; label: string }[] = [
  { key: "newest", label: "Newest" },
  { key: "confidence", label: "Most confident" },
  { key: "referenced", label: "Most referenced" },
];
const CONF_RANK = { explicit: 4, strong: 3, moderate: 2, weak: 1 };

function ExplorerPage() {
  const [filter, setFilter] = useState<"all" | Category>("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [search, setSearch] = useState("");
  const [sortOpen, setSortOpen] = useState(false);

  const list = useMemo(() => {
    let l = decisions.slice();
    if (filter !== "all") l = l.filter((d) => d.category === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      l = l.filter((d) => d.decision.toLowerCase().includes(q) || d.rationale.toLowerCase().includes(q));
    }
    l.sort((a, b) => {
      if (sort === "newest") return b.date.localeCompare(a.date);
      if (sort === "confidence") return CONF_RANK[b.confidence] - CONF_RANK[a.confidence];
      return b.references - a.references;
    });
    return l;
  }, [filter, sort, search]);

  return (
    <div className="max-w-7xl mx-auto px-6 pt-12 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8 animate-fade-up">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Decision <span className="text-gradient">Explorer</span>
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Browse every decision the agent has captured.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-border">
          <span className="font-mono text-sm text-foreground">{list.length}</span>
          <span className="text-xs text-muted-foreground">decisions</span>
        </span>
      </div>

      {/* Controls */}
      <div className="surface-card p-4 mb-8 animate-fade-up flex flex-col lg:flex-row gap-4 lg:items-center">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter decisions…"
            className="w-full pl-10 pr-3 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider transition-all ${
                  active
                    ? "bg-gradient-primary text-primary-foreground shadow-[0_6px_20px_-6px_rgba(199,125,255,0.7)]"
                    : "bg-surface-elevated border border-border text-muted-foreground hover:text-foreground hover:border-primary/50"
                }`}
              >
                {f}
              </button>
            );
          })}
        </div>

        <div className="relative">
          <button
            onClick={() => setSortOpen((v) => !v)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-elevated border border-border text-sm text-foreground hover:border-primary/50 transition"
          >
            <span className="text-muted-foreground text-xs">Sort:</span>
            {SORTS.find((s) => s.key === sort)?.label}
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${sortOpen ? "rotate-180" : ""}`} />
          </button>
          {sortOpen && (
            <div className="absolute right-0 mt-2 w-48 surface-card p-1 animate-scale-in z-20">
              {SORTS.map((s) => (
                <button
                  key={s.key}
                  onClick={() => { setSort(s.key); setSortOpen(false); }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                    sort === s.key ? "bg-primary/15 text-primary" : "text-foreground hover:bg-surface-elevated"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {list.map((d, i) => <DecisionCard key={d.id} d={d} index={i} />)}
      </div>

      {list.length === 0 && (
        <div className="text-center py-20 text-muted-foreground">
          No decisions match your filters.
        </div>
      )}
    </div>
  );
}
