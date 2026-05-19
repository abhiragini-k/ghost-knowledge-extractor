import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { BrainCircuit } from "lucide-react";

const NAV = [
  { to: "/", label: "Ask Memory" },
  { to: "/explorer", label: "Explorer" },
  { to: "/audit", label: "Audit" },
] as const;

export function Header() {
  const { location } = useRouterState();
  const navRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, opacity: 0 });

  useEffect(() => {
    const el = navRef.current?.querySelector<HTMLAnchorElement>("a[data-active='true']");
    if (el && navRef.current) {
      const parent = navRef.current.getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      setIndicator({ left: rect.left - parent.left, width: rect.width, opacity: 1 });
    }
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/70 border-b border-border">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative">
            <div className="absolute inset-0 rounded-xl bg-gradient-primary blur-md opacity-60 group-hover:opacity-100 transition-opacity" />
            <div className="relative h-10 w-10 rounded-xl bg-surface border border-border grid place-items-center">
              <BrainCircuit className="h-5 w-5 text-primary" />
            </div>
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-base font-bold tracking-tight text-gradient">
              Ghost Knowledge Extractor
            </span>
            <span className="text-[11px] font-mono text-muted-foreground mt-1 tracking-wide">
              v0.4.2 · cascadeflow
            </span>
          </div>
        </Link>

        {/* Nav */}
        <nav ref={navRef} className="relative hidden md:flex items-center gap-1 bg-surface/60 border border-border rounded-full p-1">
          {NAV.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                data-active={active}
                className={`relative z-10 px-4 py-1.5 text-sm font-medium rounded-full transition-colors ${
                  active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {/* Sliding pill */}
          <div
            className="absolute top-1 bottom-1 bg-gradient-primary rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[0_4px_20px_-4px_rgba(199,125,255,0.6)]"
            style={{ left: indicator.left, width: indicator.width, opacity: indicator.opacity }}
          />
        </nav>

        {/* Live stats */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-border">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-success animate-pulse-dot" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
          </span>
          <span className="text-xs font-mono text-foreground/90">
            <span className="text-success font-semibold">23</span>
            <span className="text-muted-foreground"> decisions stored</span>
          </span>
        </div>
      </div>
    </header>
  );
}
