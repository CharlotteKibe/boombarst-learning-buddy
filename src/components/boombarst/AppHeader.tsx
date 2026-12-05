import { Link } from "@tanstack/react-router";
import { BookOpen, Clock, Pause, ShieldCheck, Sparkles, Target, UsersRound } from "lucide-react";

import { useSessionTimer } from "@/lib/boom-store";
import { formatClock } from "@/lib/session";
import { cn } from "@/lib/utils";

import { Logo } from "./Logo";

const TABS = [
  { to: "/", label: "Buddy Studio", n: 1, icon: Sparkles },
  { to: "/lesson", label: "Lesson", n: 2, icon: BookOpen },
  { to: "/practice", label: "Practice", n: 3, icon: Target },
  { to: "/parent", label: "Parent Hub", n: 4, icon: UsersRound },
] as const;

export function PrivacyBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border-2 border-leaf/40 bg-mint px-3 py-1.5 text-sm font-bold text-leaf-shade",
        className,
      )}
    >
      <ShieldCheck className="size-4" />
      Zero Ads • On-Device Only
    </span>
  );
}

function SessionTimer() {
  const { remaining, paused } = useSessionTimer();
  const low = remaining <= 5 * 60;
  return (
    <div
      role="timer"
      aria-label={`Time left: ${formatClock(remaining)}`}
      className={cn(
        "flex items-center gap-2 rounded-full px-4 py-2 shadow-pop transition-colors",
        low ? "bg-coral text-on-color" : "bg-sunny text-ink",
      )}
    >
      {paused ? (
        <Pause className="size-6" />
      ) : (
        <Clock className={cn("size-6", low && "animate-wiggle")} />
      )}
      <span className="font-display text-2xl font-bold tabular-nums leading-none">
        {formatClock(remaining)}
      </span>
      <span className="hidden text-xs font-bold uppercase leading-tight sm:block">
        {paused ? (
          "paused"
        ) : (
          <>
            time
            <br />
            left
          </>
        )}
      </span>
    </div>
  );
}

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-4 border-border bg-card/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 pt-3">
        <Link to="/" aria-label="Boombarst home">
          <Logo />
        </Link>
        <div className="ml-auto flex items-center gap-3">
          <PrivacyBadge className="hidden md:inline-flex" />
          <SessionTimer />
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 pb-2 pt-2">
        <PrivacyBadge className="md:hidden" />
        <nav
          aria-label="Demo screens"
          className="flex w-full items-center gap-1 overflow-x-auto md:w-auto"
        >
          <span className="mr-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Demo
          </span>
          {TABS.map((t) => (
            <Link
              key={t.to}
              to={t.to}
              activeOptions={{ exact: true }}
              className="whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold text-muted-foreground transition hover:bg-muted hover:text-ink"
              activeProps={{ className: "bg-accent/25 text-ink" }}
            >
              <span className="mr-1 opacity-60">{t.n}.</span>
              <t.icon className="mr-1 inline size-4" aria-hidden="true" />
              {t.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
