import { cn } from "@/lib/utils";

/** A warm round chapati that splits into equal wedges that drift apart. */
export function Chapati({ parts, className }: { parts: 1 | 2 | 4; className?: string }) {
  const cx = 110;
  const cy = 110;
  const r = 90;
  const gap = parts === 1 ? 0 : 9;
  const pt = (deg: number, rad = r) => {
    const a = (deg * Math.PI) / 180;
    return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)] as const;
  };
  const spots = [
    [80, 80, 9], [140, 75, 7], [115, 130, 10], [70, 140, 6], [150, 140, 8], [105, 95, 5], [135, 108, 6],
  ] as const;

  const wedges = Array.from({ length: parts }, (_, i) => {
    const a1 = -90 + (i * 360) / parts;
    const a2 = -90 + ((i + 1) * 360) / parts;
    const mid = ((a1 + a2) / 2) * (Math.PI / 180);
    const dx = Math.cos(mid) * gap;
    const dy = Math.sin(mid) * gap;
    const [x1, y1] = pt(a1);
    const [x2, y2] = pt(a2);
    const d =
      parts === 1
        ? undefined
        : `M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${x2} ${y2} Z`;
    return { d, dx, dy, i };
  });

  return (
    <svg viewBox="0 0 220 220" className={cn("w-full overflow-visible", className)} aria-hidden>
      <defs>
        {wedges.map((w) =>
          w.d ? (
            <clipPath key={w.i} id={`chap-${parts}-${w.i}`}>
              <path d={w.d} />
            </clipPath>
          ) : null,
        )}
      </defs>
      {/* Ghost of the whole, so the parts always relate to one whole */}
      <circle cx={cx} cy={cy} r={r + 4} fill="none" stroke="var(--border)" strokeWidth={3} strokeDasharray="6 7" />
      {wedges.map((w) => (
        <g
          key={`${parts}-${w.i}`}
          style={{ transform: `translate(${w.dx}px, ${w.dy}px)`, transition: "transform 0.6s cubic-bezier(0.34,1.56,0.64,1)" }}
        >
          <g clipPath={w.d ? `url(#chap-${parts}-${w.i})` : undefined}>
            <circle cx={cx} cy={cy} r={r} fill="var(--sunny)" />
            <circle cx={cx} cy={cy} r={r - 14} fill="none" stroke="var(--sunny-shade)" strokeWidth={3} opacity={0.45} />
            {spots.map(([x, y, s], k) => (
              <circle key={k} cx={x} cy={y} r={s} fill="var(--sunny-shade)" opacity={0.7} />
            ))}
          </g>
          <path
            d={w.d ?? `M${cx - r} ${cy} A${r} ${r} 0 1 1 ${cx + r} ${cy} A${r} ${r} 0 1 1 ${cx - r} ${cy} Z`}
            fill="none"
            stroke="var(--sunny-shade)"
            strokeWidth={4}
            strokeLinejoin="round"
          />
        </g>
      ))}
    </svg>
  );
}
