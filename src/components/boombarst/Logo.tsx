import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  const points = Array.from({ length: 24 }, (_, i) => {
    const r = i % 2 === 0 ? 24 : 17;
    const a = (i * Math.PI) / 12 - Math.PI / 2;
    return `${25 + r * Math.cos(a)},${25 + r * Math.sin(a)}`;
  }).join(" ");
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg
        viewBox="0 0 50 50"
        className="size-11 shrink-0 animate-[wiggle_3s_ease-in-out_infinite]"
        aria-hidden
      >
        <polygon
          points={points}
          style={{
            fill: "var(--sunny)",
            stroke: "var(--sunny-shade)",
            strokeWidth: 2,
            strokeLinejoin: "round",
          }}
        />
        <circle cx="25" cy="25" r="12" style={{ fill: "var(--coral)" }} />
        <text
          x="25"
          y="31"
          textAnchor="middle"
          style={{
            fill: "var(--on-color)",
            fontFamily: "var(--font-display)",
            fontWeight: 700,
            fontSize: 17,
          }}
        >
          B
        </text>
      </svg>
      <span className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        Boom<span className="text-coral">barst</span>
      </span>
    </span>
  );
}
