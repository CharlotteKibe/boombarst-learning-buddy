import { useId, type CSSProperties } from "react";

import type { Fraction, ShapeSpec } from "@/lib/fractions";
import { cn } from "@/lib/utils";

export function FractionLabel({ value, className }: { value: Fraction; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex flex-col items-center font-display font-bold leading-none",
        className,
      )}
    >
      <span>{value[0]}</span>
      <span aria-hidden className="my-1 h-1 w-[1.3em] rounded-full bg-current" />
      <span>{value[1]}</span>
      <span className="sr-only">
        {value[0]} out of {value[1]}
      </span>
    </span>
  );
}

const line: CSSProperties = { stroke: "var(--ink)", strokeWidth: 3, strokeLinejoin: "round" };

export function FractionShape({
  spec,
  color = "coral",
  chocolate = false,
  className,
}: {
  spec: ShapeSpec;
  color?: string;
  chocolate?: boolean;
  className?: string;
}) {
  const gradientId = useId();
  const on: CSSProperties = { ...line, fill: `var(--${color})` };
  const off: CSSProperties = { ...line, fill: "var(--card)" };

  if (spec.type === "triangle") {
    return (
      <svg viewBox="0 0 200 200" className={cn("w-full", className)} aria-hidden>
        <path d="M100 12L188 178H12Z" style={off} />
        {spec.shaded > 0 && <path d="M100 12V178H12Z" style={on} />}
        <path d="M100 12L188 178H12Z" fill="none" stroke="var(--ink)" strokeWidth={4} strokeLinejoin="round" />
        <path d="M100 12V178" fill="none" stroke="var(--ink)" strokeWidth={3} />
        <g fill="var(--sunny-shade)" opacity={0.65} aria-hidden>
          <circle cx={69} cy={119} r={6} /><circle cx={85} cy={81} r={4} /><circle cx={48} cy={151} r={5} />
        </g>
      </svg>
    );
  }

  if (spec.type === "bar") {
    const w = 180 / spec.parts;
    if (chocolate) {
      return (
        <svg viewBox="0 0 200 90" className={cn("w-full", className)} aria-hidden data-testid="chocolate-bar">
          <defs>
            <linearGradient id={`${gradientId}-milk`} x2="0" y2="1">
              <stop stopColor="var(--chocolate-milk-light)" />
              <stop offset="1" stopColor="var(--chocolate-milk)" />
            </linearGradient>
            <linearGradient id={`${gradientId}-dark`} x2="0" y2="1">
              <stop stopColor="var(--chocolate-dark-light)" />
              <stop offset="1" stopColor="var(--chocolate-dark)" />
            </linearGradient>
          </defs>
          <rect x={10} y={18} width={180} height={60} rx={5} fill="var(--chocolate-edge)" />
          {Array.from({ length: spec.parts }, (_, i) => (
            <g key={i} data-piece={i < spec.shaded ? "dark" : "milk"}>
              <rect x={10 + i * w} y={12} width={w} height={60} rx={3}
                fill={`url(#${gradientId}-${i < spec.shaded ? "dark" : "milk"})`}
                stroke="var(--chocolate-edge)" strokeWidth={2} />
              <rect x={15 + i * w} y={18} width={w - 10} height={46} rx={2}
                fill="none" stroke="var(--chocolate-edge)" strokeWidth={1.5} opacity={0.65} />
              <path d={`M${17 + i * w} 61V20H${i * w + w + 3}`}
                fill="none" stroke="var(--chocolate-highlight)" strokeWidth={2} opacity={0.45} />
            </g>
          ))}
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 200 90" className={cn("w-full", className)} aria-hidden>
        {Array.from({ length: spec.parts }, (_, i) => (
          <rect
            key={i}
            x={10 + i * w}
            y={15}
            width={w}
            height={60}
            rx={i === 0 || i === spec.parts - 1 ? 10 : 2}
            style={i < spec.shaded ? on : off}
          />
        ))}
      </svg>
    );
  }

  const cx = 100;
  const cy = 100;
  const r = 85;
  const pt = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  };
  return (
    <svg viewBox="0 0 200 200" className={cn("w-full", className)} aria-hidden>
      {Array.from({ length: spec.parts }, (_, i) => {
        const a1 = -90 + (i * 360) / spec.parts;
        const a2 = -90 + ((i + 1) * 360) / spec.parts;
        const [x1, y1] = pt(a1);
        const [x2, y2] = pt(a2);
        const large = a2 - a1 > 180 ? 1 : 0;
        return (
          <path
            key={i}
            d={`M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`}
            style={i < spec.shaded ? on : off}
          />
        );
      })}
    </svg>
  );
}
