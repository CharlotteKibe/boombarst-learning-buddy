import { useId, type KeyboardEvent } from "react";

import { additionParts, pieceCount, type AdditionQuestion } from "@/lib/addition";

/** The inactive portion never disappears: it is still part of this whole. */
export function AdditionWhole({ question, split, combined, onSplit }: {
  question: AdditionQuestion;
  split: boolean;
  combined: boolean;
  onSplit: () => void;
}) {
  const id = useId();
  const parts = additionParts(question);
  const left = pieceCount(question.left, parts);
  const right = pieceCount(question.right, parts);
  const total = left + right;
  const needsSplit = question.left[1] !== question.right[1] && !split;
  const bar = question.item === "Chocolate bar";
  const foodFill = question.item === "Watermelon" ? "var(--coral)" : question.item === "Ugali" ? "var(--cream)" : "var(--sunny)";
  const foodStroke = question.item === "Watermelon" ? "var(--coral-shade)" : question.item === "Orange" ? "var(--coral-shade)" : "var(--sunny-shade)";
  const wedge = (start: number, count: number) => {
    const point = (i: number) => {
      const angle = (-90 + i * (360 / parts)) * Math.PI / 180;
      return `${110 + 88 * Math.cos(angle)} ${110 + 88 * Math.sin(angle)}`;
    };
    return `M110 110 L${point(start)} A88 88 0 ${count > parts / 2 ? 1 : 0} 1 ${point(start + count)} Z`;
  };
  const slice = (i: number, count = 1, clickable = false) => {
    const active = i < total;
    const fill = !active ? "var(--muted)" : i < left || combined ? foodFill : "var(--sky)";
    const splitIt = (event: KeyboardEvent<SVGPathElement>) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onSplit();
      }
    };
    return <path key={`${i}-${count}`} d={wedge(i, count)} fill={fill} stroke={active ? foodStroke : "var(--border)"} strokeWidth={3} strokeDasharray={active ? undefined : "5 5"}
      {...(clickable ? { role: "button", tabIndex: 0, "aria-label": `Split the bigger piece into ${left} matching pieces`, onClick: onSplit, onKeyDown: splitIt, className: "cursor-pointer outline-none focus-visible:stroke-ink" } : {})} />;
  };
  const pieces = needsSplit
    ? [slice(0, left, true), ...Array.from({ length: parts - left }, (_, offset) => slice(left + offset))]
    : Array.from({ length: parts }, (_, i) => slice(i));

  return (
    <svg viewBox={bar ? "0 0 280 140" : "0 0 220 220"} className="mx-auto w-full max-w-48 sm:max-w-52" role="img" aria-label={`${question.item}: ${left} plus ${right} matching pieces within one whole of ${parts}${needsSplit ? ", tap the bigger piece to split it" : ""}`}>
      {bar ? (
        <>
          <rect x={12} y={24} width={256} height={92} rx={6} fill="var(--muted)" stroke="var(--border)" strokeWidth={3} strokeDasharray="6 5" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={12 + i * 64} y={24} width={64} height={92} rx={3} fill={i >= total ? "var(--muted)" : i < left || combined ? "var(--berry)" : "var(--sky)"} stroke="var(--ink)" strokeWidth={2} strokeDasharray={i >= total ? "5 5" : undefined} />)}
        </>
      ) : (
        <>
          <defs><clipPath id={id}><circle cx={110} cy={110} r={85} /></clipPath></defs>
          {question.item === "Ugali" && <circle cx={110} cy={110} r={106} fill="var(--sky)" stroke="var(--sky-shade)" strokeWidth={3} />}
          <circle cx={110} cy={110} r={94} fill="none" stroke={question.item === "Watermelon" ? "var(--leaf-shade)" : "var(--border)"} strokeWidth={question.item === "Watermelon" ? 10 : 3} strokeDasharray={question.item === "Watermelon" ? undefined : "6 6"} />
          {pieces}
          {question.item === "Chapati" && <g clipPath={`url(#${id})`} pointerEvents="none" fill="var(--sunny-shade)" opacity={0.45}>
            {[ [135, 55], [160, 90], [145, 145], [80, 155], [70, 80] ].map(([x, y], i) => i < total + 1 ? <ellipse key={i} cx={x} cy={y} rx={7} ry={5} /> : null)}
          </g>}
          {question.item === "Watermelon" && <g clipPath={`url(#${id})`} pointerEvents="none" fill="var(--ink)" opacity={0.65}>
            {[ [90, 65], [145, 85], [135, 140], [75, 135] ].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={3} ry={6} transform={`rotate(${i * 35} ${x} ${y})`} />)}
          </g>}
        </>
      )}
    </svg>
  );
}
