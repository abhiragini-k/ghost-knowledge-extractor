export type Category = "database" | "architectural" | "security" | "api" | "process";
export type Confidence = "explicit" | "strong" | "moderate" | "weak";

export interface DecisionRecord {
  id: string;
  category: Category;
  confidence: Confidence;
  decision: string;
  rationale: string;
  people: string[];
  date: string;
  slack_url: string;
  references: number;
}

export const decisions: DecisionRecord[] = [
  {
    id: "DEC-0241",
    category: "database",
    confidence: "explicit",
    decision: "Use Postgres with UUID v7 primary keys for all new tables",
    rationale:
      "UUID v7 keeps time-ordering for index locality while avoiding the contention auto-increment causes across replicas. The team had two outages tied to sequence drift last quarter.",
    people: ["MC", "JS", "RA"],
    date: "2025-04-22",
    slack_url: "#",
    references: 12,
  },
  {
    id: "DEC-0238",
    category: "architectural",
    confidence: "strong",
    decision: "Adopt event-sourced write model for billing service",
    rationale:
      "Audit requirements need immutable history. The team agreed Kafka + outbox pattern beats CDC for our throughput.",
    people: ["RA", "LK"],
    date: "2025-04-18",
    slack_url: "#",
    references: 8,
  },
  {
    id: "DEC-0235",
    category: "security",
    confidence: "explicit",
    decision: "JWT access tokens, 15 min TTL, refresh in HttpOnly cookies",
    rationale:
      "Mobile teams need stateless auth; web stays protected from XSS by keeping refresh out of JS. Reviewed with security on 04/12.",
    people: ["JS", "MC", "AT", "RA"],
    date: "2025-04-12",
    slack_url: "#",
    references: 21,
  },
  {
    id: "DEC-0231",
    category: "api",
    confidence: "moderate",
    decision: "Version REST endpoints under /v1, /v2 in the URL, not headers",
    rationale:
      "Easier client-side caching and discoverability. Pushed back on header-based versioning after the partner SDK pain.",
    people: ["LK", "AT"],
    date: "2025-04-09",
    slack_url: "#",
    references: 6,
  },
  {
    id: "DEC-0228",
    category: "process",
    confidence: "strong",
    decision: "All schema changes require a written ADR and 2 approvals",
    rationale:
      "Three incidents in Q1 traced to unreviewed migrations. ADRs go in /docs/adr/ with a numbered template.",
    people: ["MC", "RA"],
    date: "2025-04-02",
    slack_url: "#",
    references: 14,
  },
  {
    id: "DEC-0225",
    category: "database",
    confidence: "weak",
    decision: "Consider DynamoDB for the session store (not finalized)",
    rationale:
      "Latency at p99 is the gating factor. JS to benchmark vs Redis cluster the week of 04/14.",
    people: ["JS"],
    date: "2025-03-29",
    slack_url: "#",
    references: 2,
  },
  {
    id: "DEC-0222",
    category: "architectural",
    confidence: "explicit",
    decision: "Frontend ships as a single React app; no micro-frontends",
    rationale:
      "Team is 6 engineers. The coordination tax of micro-frontends outweighs any deploy independence at this size.",
    people: ["AT", "LK", "MC"],
    date: "2025-03-25",
    slack_url: "#",
    references: 9,
  },
  {
    id: "DEC-0219",
    category: "security",
    confidence: "strong",
    decision: "All secrets live in Doppler, mirrored to Vault for prod",
    rationale:
      "Dev ergonomics from Doppler + Vault's policy controls. No more .env files in repos, enforced via pre-commit.",
    people: ["RA", "AT"],
    date: "2025-03-20",
    slack_url: "#",
    references: 11,
  },
];

export const categoryColors: Record<Category, { bg: string; text: string; border: string; dot: string }> = {
  database:      { bg: "rgba(72,202,228,0.12)",  text: "#48CAE4", border: "rgba(72,202,228,0.45)",  dot: "#48CAE4" },
  architectural: { bg: "rgba(199,125,255,0.12)", text: "#C77DFF", border: "rgba(199,125,255,0.45)", dot: "#C77DFF" },
  security:      { bg: "rgba(255,176,32,0.12)",  text: "#FFB020", border: "rgba(255,176,32,0.45)",  dot: "#FFB020" },
  api:           { bg: "rgba(57,217,138,0.12)",  text: "#39D98A", border: "rgba(57,217,138,0.45)",  dot: "#39D98A" },
  process:       { bg: "rgba(139,127,184,0.14)", text: "#B8AFD6", border: "rgba(139,127,184,0.5)",  dot: "#8B7FB8" },
};

export const confidenceStyle: Record<Confidence, { label: string; bg: string; text: string; border: string; filled: boolean }> = {
  explicit: { label: "explicit",  bg: "#39D98A",                text: "#0E0B1A", border: "#39D98A",                filled: true  },
  strong:   { label: "strong",    bg: "transparent",            text: "#39D98A", border: "#39D98A",                filled: false },
  moderate: { label: "moderate",  bg: "rgba(255,176,32,0.12)",  text: "#FFB020", border: "rgba(255,176,32,0.6)",   filled: false },
  weak:     { label: "weak",      bg: "rgba(255,77,109,0.10)",  text: "#FF8FA3", border: "rgba(255,77,109,0.55)",  filled: false },
};

export const peoplePalette = ["#C77DFF", "#48CAE4", "#39D98A", "#FFB020", "#FF8FA3", "#8B7FB8"];
