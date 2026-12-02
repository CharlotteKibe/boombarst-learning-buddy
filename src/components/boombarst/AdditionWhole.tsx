import { useId } from "react";

import { quarterCount, type AdditionQuestion } from "@/lib/addition";

/** The inactive portion never disappears: it is still part of this whole. */
export function AdditionWhole({ question, split, combined, onSplit }: {
  question: AdditionQuestion;
  split: boolean;
  combined: boolean;
  onSplit: () => void;
}) {
  const id = useId();
  const left = quarterCount(question.left);
  const right = quarterCount(question.right);
  const total = left + right;
  const needsSplit = question.left[1] !== question.right[1] && !split;
  const bar = question.item === "Chocolate bar";
  const wedge = (start: number, count: number) => {
    const point = (i: number) => {
      const angle = (-90 + i * 90) * Math.PI / 180;
      return `${110 + 88 * Math.cos(angle)} ${110 + 88 * Math.sin(angle)}`;
    };
    return `M110 110 L${point(start)} A88 88 0 0 1 ${point(start + count)} Z`;
  };
  const slice = (i: number, count = 1, clickable = false) => {
    const active = i < total;
    const fill = !active ? "var(--muted)" : i < left || combined ? "var(--sunny)" : "var(--sky)";
    return <path key={i} d={wedge(i, count)} fill={fill} stroke={active ? "var(--sunny-shade)" : "var(--border)"} strokeWidth={3} strokeDasharray={active ? undefined : "5 5"}
      {...(clickable ? { role: "button", tabIndex: 0, "aria-label": "Split the half into two quarters", onClick: onSplit, onKeyDown: (e: React.KeyboardEvent<SVGPathElement>) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSplit(); } }, className: "cursor-pointer outline-none focus-visible:stroke-ink" } : {})} />;
  };
  return (
    <svg viewBox={bar ? "0 0 280 140" : "0 0 220 220"} className="mx-auto w-full max-w-48 sm:max-w-52" role="img" aria-label={`${question.item}: ${left} quarters plus ${right} quarters, within one whole${needsSplit ? ", tap the big half to split it" : ""}`}>
      {bar ? (
        <>
          <rect x={12} y={24} width={256} height={92} rx={6} fill="var(--muted)" stroke="var(--border)" strokeWidth={3} strokeDasharray="6 5" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={12 + i * 64} y={24} width={64} height={92} rx={3} fill={i >= total ? "var(--muted)" : i < left || combined ? "var(--berry)" : "var(--sky)"} stroke="var(--ink)" strokeWidth={2} strokeDasharray={i >= total ? "5 5" : undefined} />)}
        </>
      ) : (
        <>
          <defs><clipPath id={id}><circle cx={110} cy={110} r={85} /></clipPath></defs>
          <circle cx={110} cy={110} r={94} fill="none" stroke="var(--border)" strokeWidth={3} strokeDasharray="6 6" />
          {needsSplit ? [slice(0, 2, true), slice(2), slice(3)] : [0, 1, 2, 3].map((i) => slice(i))}
          <g clipPath={`url(#${id})`} pointerEvents="none" fill="var(--sunny-shade)" opacity={0.45}>
            {[ [135, 55], [160, 90], [145, 145], [80, 155], [70, 80] ].map(([x, y], i) => i < total + 1 ? <ellipse key={i} cx={x} cy={y} rx={7} ry={5} /> : null)}
          </g>
        </>
      )}
    </svg>
  );
}