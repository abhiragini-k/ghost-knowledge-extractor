import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { TrendingDown, Layers, Gauge, Zap, Cpu } from "lucide-react";

export const Route = createFileRoute("/audit")({ component: AuditPage });

interface FeedItem {
  id: string;
  thread: string;
  model: "haiku" | "sonnet" | "opus";
  cost: number;
  latency: number;
  verdict: "DECISION" | "NOISE";
}

const MODEL_TINT: Record<FeedItem["model"], string> = {
  haiku: "#48CAE4",
  sonnet: "#C77DFF",
  opus: "#FFB020",
};

const SEED: FeedItem[] = [
  { id: "T-9281", thread: "should we switch to grpc for the internal mesh?", model: "sonnet", cost: 0.0042, latency: 612, verdict: "DECISION" },
  { id: "T-9280", thread: "lunch tomorrow?", model: "haiku", cost: 0.0001, latency: 88, verdict: "NOISE" },
  { id: "T-9279", thread: "rate limiter — token bucket vs leaky bucket?", model: "sonnet", cost: 0.0038, latency: 524, verdict: "DECISION" },
  { id: "T-9278", thread: "is staging down?", model: "haiku", cost: 0.0002, latency: 102, verdict: "NOISE" },
  { id: "T-9277", thread: "use s3 lifecycle rules to archive old logs", model: "haiku", cost: 0.0009, latency: 187, verdict: "DECISION" },
  { id: "T-9276", thread: "anyone got the wifi password", model: "haiku", cost: 0.0001, latency: 71, verdict: "NOISE" },
  { id: "T-9275", thread: "RBAC for the admin tools — proposal v2", model: "opus", cost: 0.0182, latency: 1421, verdict: "DECISION" },
];

function AuditPage() {
  const [feed, setFeed] = useState<FeedItem[]>(SEED);
  const [tick, setTick] = useState(0);

  // simulate live feed
  useEffect(() => {
    const id = setInterval(() => {
      setTick((t) => t + 1);
      setFeed((f) => {
        const nextId = `T-${9282 + tick}`;
        const sample = SEED[Math.floor(Math.random() * SEED.length)];
        const item: FeedItem = { ...sample, id: nextId };
        return [item, ...f].slice(0, 9);
      });
    }, 3200);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const budgetUsed = 0.52;
  const budgetTotal = 2.0;
  const budgetPct = Math.min(100, (budgetUsed / budgetTotal) * 100);
  const overheat = budgetPct > 80;

  // routing distribution
  const dist = { haiku: 78, sonnet: 18, opus: 4 };

  return (
    <div className="max-w-7xl mx-auto px-6 pt-12 pb-24 stagger">
      <div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
          Audit <span className="text-gradient">Dashboard</span>
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Live cost & routing telemetry for the cascadeflow pipeline.
        </p>
      </div>

      {/* Stat row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-8">
        <StatCard
          label="Cost Saved Today"
          value="$4.81"
          sub="vs. all-premium routing"
          tone="success"
          icon={<TrendingDown className="h-4 w-4" />}
        />
        <StatCard
          label="Threads Classified"
          value="1,284"
          sub={`+${42 + tick} in the last hour`}
          tone="primary"
          icon={<Layers className="h-4 w-4" />}
        />
        <StatCardRing label="Routing Efficiency" value={92} sub="cheap-first hit rate" />
      </div>

      {/* Middle */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 mt-6">
        {/* Live feed */}
        <div className="lg:col-span-3 surface-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground inline-flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" /> Live Thread Feed
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-success">
              <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse-dot" /> streaming
            </span>
          </div>
          <ul className="space-y-2">
            {feed.map((item, i) => (
              <li
                key={item.id + i}
                className="flex items-center gap-3 p-3 rounded-xl bg-surface-elevated border border-border hover:border-primary/40 transition-colors animate-fade-up"
                style={{ animationDelay: i === 0 ? "0ms" : undefined }}
              >
                <span className="font-mono text-[10px] text-muted-foreground w-14">{item.id}</span>
                <p className="flex-1 min-w-0 text-sm text-foreground truncate">{item.thread}</p>
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono uppercase"
                  style={{ background: `${MODEL_TINT[item.model]}1f`, color: MODEL_TINT[item.model], border: `1px solid ${MODEL_TINT[item.model]}55` }}
                >
                  <Cpu className="h-3 w-3" /> {item.model}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground w-16 text-right">${item.cost.toFixed(4)}</span>
                <span className="font-mono text-[11px] text-muted-foreground w-12 text-right">{item.latency}ms</span>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold ${
                    item.verdict === "DECISION"
                      ? "bg-success/15 text-success border border-success/40"
                      : "bg-muted-foreground/10 text-muted-foreground border border-border"
                  }`}
                >
                  {item.verdict}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Donut */}
        <div className="lg:col-span-2 surface-card p-5">
          <h2 className="text-sm font-semibold text-foreground inline-flex items-center gap-2 mb-4">
            <Gauge className="h-4 w-4 text-secondary" /> Model Distribution
          </h2>
          <div className="flex items-center gap-6">
            <Donut segments={[
              { value: dist.haiku, color: "#48CAE4" },
              { value: dist.sonnet, color: "#C77DFF" },
              { value: dist.opus, color: "#FFB020" },
            ]} />
            <div className="flex-1 space-y-3">
              <LegendRow color="#48CAE4" label="haiku" tag="cheap" value={dist.haiku} />
              <LegendRow color="#C77DFF" label="sonnet" tag="escalated" value={dist.sonnet} />
              <LegendRow color="#FFB020" label="opus" tag="premium" value={dist.opus} />
            </div>
          </div>
        </div>
      </div>

      {/* Budget */}
      <div className="surface-card p-5 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-foreground">Daily Budget</h2>
          <span className="font-mono text-sm">
            <span className={overheat ? "text-destructive" : "text-foreground"}>
              ${budgetUsed.toFixed(2)}
            </span>
            <span className="text-muted-foreground"> of ${budgetTotal.toFixed(2)} used</span>
          </span>
        </div>
        <div className="relative h-3 rounded-full bg-surface-elevated overflow-hidden border border-border">
          <div
            className="absolute inset-y-0 left-0 rounded-full transition-all duration-700"
            style={{
              width: `${budgetPct}%`,
              background: overheat
                ? "linear-gradient(90deg, #FFB020, #FF4D6D)"
                : "linear-gradient(90deg, #48CAE4, #C77DFF)",
              boxShadow: overheat
                ? "0 0 20px rgba(255,77,109,0.6)"
                : "0 0 20px rgba(199,125,255,0.4)",
            }}
          />
          {/* tick marks */}
          {[25, 50, 75].map((p) => (
            <span key={p} className="absolute top-0 bottom-0 w-px bg-background/60" style={{ left: `${p}%` }} />
          ))}
        </div>
        <div className="mt-2 flex justify-between text-[10px] font-mono text-muted-foreground">
          <span>$0</span><span>$0.50</span><span>$1.00</span><span>$1.50</span><span>$2.00</span>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label, value, sub, tone, icon,
}: { label: string; value: string; sub: string; tone: "success" | "primary"; icon: React.ReactNode }) {
  const color = tone === "success" ? "#39D98A" : "#C77DFF";
  return (
    <div className="surface-card p-5 relative overflow-hidden card-hover">
      <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full blur-3xl opacity-20" style={{ background: color }} />
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">{label}</span>
        <span className="grid place-items-center h-7 w-7 rounded-lg bg-surface-elevated border border-border" style={{ color }}>
          {icon}
        </span>
      </div>
      <div className="mt-4 text-4xl font-extrabold tracking-tight" style={{ color }}>
        {value}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
    </div>
  );
}

function StatCardRing({ label, value, sub }: { label: string; value: number; sub: string }) {
  const r = 28, c = 2 * Math.PI * r;
  const dash = (value / 100) * c;
  return (
    <div className="surface-card p-5 flex items-center gap-5 card-hover relative overflow-hidden">
      <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full blur-3xl opacity-25 bg-secondary" />
      <svg width="80" height="80" viewBox="0 0 80 80" className="-rotate-90">
        <circle cx="40" cy="40" r={r} stroke="#2D2550" strokeWidth="6" fill="none" />
        <circle
          cx="40" cy="40" r={r} stroke="url(#ring-grad)" strokeWidth="6" fill="none"
          strokeLinecap="round" strokeDasharray={`${dash} ${c}`}
          style={{ transition: "stroke-dasharray 0.8s ease" }}
        />
        <defs>
          <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#48CAE4" />
            <stop offset="100%" stopColor="#C77DFF" />
          </linearGradient>
        </defs>
      </svg>
      <div className="min-w-0">
        <div className="text-xs font-mono uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="text-4xl font-extrabold tracking-tight text-gradient mt-1">{value}%</div>
        <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>
      </div>
    </div>
  );
}

function LegendRow({ color, label, tag, value }: { color: string; label: string; tag: string; value: number }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <div className="flex items-center gap-2 min-w-0">
        <span className="h-2.5 w-2.5 rounded-sm" style={{ background: color }} />
        <span className="font-mono text-foreground">{label}</span>
        <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">{tag}</span>
      </div>
      <span className="font-mono text-foreground">{value}%</span>
    </div>
  );
}

function Donut({ segments }: { segments: { value: number; color: string }[] }) {
  const size = 140;
  const stroke = 22;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  let offset = 0;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 animate-spin-slow" style={{ animationDuration: "60s" }}>
        <circle cx={size/2} cy={size/2} r={r} stroke="#2D2550" strokeWidth={stroke} fill="none" />
        {segments.map((s, i) => {
          const len = (s.value / total) * c;
          const dash = `${len} ${c - len}`;
          const dashOffset = -offset;
          offset += len;
          return (
            <circle
              key={i}
              cx={size/2} cy={size/2} r={r}
              stroke={s.color} strokeWidth={stroke} fill="none"
              strokeDasharray={dash} strokeDashoffset={dashOffset}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <div className="text-2xl font-extrabold text-gradient leading-none">{total}%</div>
          <div className="text-[10px] font-mono text-muted-foreground mt-1">routed</div>
        </div>
      </div>
    </div>
  );
}
