import type { CSSProperties } from "react";

import type { BuddyLook } from "@/lib/buddy";
import { cn } from "@/lib/utils";

const fill = (v: string): CSSProperties => ({ fill: `var(--${v})` });
const stroke = (v: string, w: number): CSSProperties => ({
  fill: "none",
  stroke: `var(--${v})`,
  strokeWidth: w,
  strokeLinecap: "round",
  strokeLinejoin: "round",
});

interface Props {
  look: BuddyLook;
  talking?: boolean;
  /** Raise the right arm and wave hello. */
  waving?: boolean;
  className?: string;
  label?: string;
}

/*
 * Proportions read as an older kid (about 10–12): a smaller, slightly oval head,
 * longer neck, taller body, smaller eyes and a nose. The head layers are drawn in
 * a 200×260 design space around (100,100) and scaled down into place.
 */
const HEAD = "translate(100 90) scale(0.82) translate(-100 -100)";

export function BuddyAvatar({
  look,
  talking = false,
  waving = false,
  className,
  label = "Learning buddy",
}: Props) {
  const skin = fill(`skin-${look.skin}`);
  const hair = fill(`hair-${look.hairColor}`);
  const cloth = fill(look.outfitColor);
  const clothShade = fill(`${look.outfitColor}-shade`);
  const sleeve = look.outfit === "dress" ? skin : cloth;

  return (
    <svg
      viewBox="0 0 200 260"
      role="img"
      aria-label={label}
      className={cn("h-full w-full overflow-visible", className)}
    >
      {/* Back hair (scaled with the head) */}
      <g transform={HEAD}>
        {look.hairStyle === "long" && (
          <path
            d="M46 100 Q40 34 100 34 Q160 34 154 100 L162 186 Q132 198 100 192 Q68 198 38 186 Z"
            style={hair}
          />
        )}
        {look.hairStyle === "puffs" && (
          <>
            <circle cx="54" cy="52" r="24" style={hair} />
            <circle cx="146" cy="52" r="24" style={hair} />
          </>
        )}
        {look.hairStyle === "braids" &&
          [120, 140, 160, 180, 200].map((y) => (
            <g key={y}>
              <ellipse cx="48" cy={y} rx="9" ry="11" style={hair} />
              <ellipse cx="152" cy={y} rx="9" ry="11" style={hair} />
            </g>
          ))}
        {look.hairStyle === "braids" && (
          <>
            <circle cx="48" cy="216" r="6" style={fill("berry")} />
            <circle cx="152" cy="216" r="6" style={fill("berry")} />
          </>
        )}
      </g>

      {/* Left arm (viewer's left) */}
      <rect x="28" y="164" width="20" height="76" rx="10" style={sleeve} />
      <circle cx="38" cy="244" r="10" style={skin} />

      {/* Right arm — waves when asked */}
      <g className={waving ? "avatar-wave" : undefined}>
        <rect x="152" y="164" width="20" height="76" rx="10" style={sleeve} />
        <circle cx="162" cy="244" r="10" style={skin} />
      </g>

      {/* Shoulder joint keeps the waving arm attached */}
      <circle cx="162" cy="172" r="10" style={sleeve} />

      {/* Outfit */}
      {look.outfit === "hoodie" && (
        <path d="M64 164 Q100 126 136 164 Q100 178 64 164 Z" style={clothShade} />
      )}
      {look.outfit === "dress" ? (
        <>
          <circle cx="44" cy="170" r="13" style={cloth} />
          <circle cx="156" cy="170" r="13" style={cloth} />
          <path d="M70 154 L130 154 L164 260 L36 260 Z" style={cloth} />
          <rect x="64" y="192" width="72" height="9" rx="4.5" style={clothShade} />
          {[80, 100, 120].map((x) => (
            <circle key={x} cx={x} cy="234" r="4.5" style={fill("on-color")} opacity={0.7} />
          ))}
        </>
      ) : (
        <path
          d="M46 260 L46 184 Q46 156 80 152 L120 152 Q154 156 154 184 L154 260 Z"
          style={cloth}
        />
      )}
      {look.outfit === "tee" && (
        <>
          <path d="M86 153 Q100 168 114 153" style={stroke(`${look.outfitColor}-shade`, 5)} />
          <circle cx="100" cy="210" r="13" style={fill("on-color")} opacity={0.85} />
          <path d="M94 210 L98.5 214.5 L107 205" style={stroke(look.outfitColor, 4)} />
        </>
      )}
      {look.outfit === "hoodie" && (
        <>
          <path d="M74 222 L126 222 L120 250 L80 250 Z" style={clothShade} />
          <path d="M92 166 L90 196" style={stroke("on-color", 3)} />
          <path d="M108 166 L110 196" style={stroke("on-color", 3)} />
        </>
      )}
      {look.outfit === "jersey" && (
        <>
          <rect x="52" y="168" width="7" height="92" style={fill("on-color")} opacity={0.75} />
          <rect x="141" y="168" width="7" height="92" style={fill("on-color")} opacity={0.75} />
          <path d="M84 153 L100 172 L116 153" style={stroke("on-color", 5)} />
          <text
            x="100"
            y="232"
            textAnchor="middle"
            style={{
              ...fill("on-color"),
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: 40,
            }}
          >
            7
          </text>
        </>
      )}

      {/* Neck */}
      <rect x="90" y="122" width="20" height="36" rx="8" style={skin} />

      {/* Head */}
      <g transform={HEAD}>
        <ellipse cx="53" cy="106" rx="10" ry="12" style={skin} />
        <ellipse cx="147" cy="106" rx="10" ry="12" style={skin} />
        <ellipse cx="100" cy="100" rx="48" ry="55" style={skin} />

        {/* Face */}
        <path d="M71 84 Q81 78 91 83" style={stroke("ink", 3.5)} />
        <path d="M109 83 Q119 78 129 84" style={stroke("ink", 3.5)} />
        <g className="avatar-blink">
          <ellipse cx="81" cy="101" rx="8" ry="8.5" style={fill("eye-white")} />
          <ellipse cx="119" cy="101" rx="8" ry="8.5" style={fill("eye-white")} />
          <circle cx="82" cy="102.5" r="4.8" style={fill("ink")} />
          <circle cx="120" cy="102.5" r="4.8" style={fill("ink")} />
          <circle cx="84" cy="100" r="1.6" style={fill("eye-white")} />
          <circle cx="122" cy="100" r="1.6" style={fill("eye-white")} />
        </g>
        <path
          d="M99 108 Q103 116 97 118"
          style={{
            ...stroke(`skin-${look.skin}`, 3),
            stroke: `color-mix(in oklab, var(--skin-${look.skin}) 70%, var(--ink))`,
          }}
        />
        <circle cx="68" cy="122" r="7" style={fill("cheek")} opacity={0.4} />
        <circle cx="132" cy="122" r="7" style={fill("cheek")} opacity={0.4} />
        {talking ? (
          <ellipse cx="100" cy="132" rx="8" ry="6.5" style={fill("ink")} className="avatar-talk" />
        ) : (
          <path d="M88 128 Q100 140 112 128" style={stroke("ink", 4)} />
        )}

        {/* Front hair */}
        {look.hairStyle === "short" && (
          <path
            d="M50 98 Q46 40 100 40 Q154 40 150 98 Q144 70 118 64 Q104 74 84 68 Q60 72 50 98 Z"
            style={hair}
          />
        )}
        {look.hairStyle === "curly" && (
          <g style={hair}>
            {[
              [54, 84],
              [60, 63],
              [74, 49],
              [91, 42],
              [109, 42],
              [126, 49],
              [140, 63],
              [146, 84],
            ].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="14" />
            ))}
            <ellipse cx="100" cy="58" rx="38" ry="15" />
          </g>
        )}
        {(look.hairStyle === "puffs" || look.hairStyle === "braids") && (
          <path
            d="M51 94 Q52 44 100 43 Q148 44 149 94 Q128 62 100 60 Q72 62 51 94 Z"
            style={hair}
          />
        )}
        {look.hairStyle === "long" && (
          <path
            d="M50 104 Q46 38 100 38 Q154 38 150 104 Q146 70 126 58 Q100 72 72 58 Q54 70 50 104 Z"
            style={hair}
          />
        )}

        {/* Extras */}
        {look.extra === "cap" && (
          <>
            <path d="M50 80 Q52 30 100 30 Q148 30 150 80 Z" style={fill("sky")} />
            <path d="M100 76 Q148 70 178 84 Q148 94 100 86 Z" style={fill("sky-shade")} />
            <circle cx="100" cy="32" r="5" style={fill("sky-shade")} />
          </>
        )}
        {look.extra === "crown" && (
          <>
            <path
              d="M66 56 L64 18 L83 38 L100 12 L117 38 L136 18 L134 56 Z"
              style={{
                ...fill("sunny"),
                stroke: "var(--sunny-shade)",
                strokeWidth: 3,
                strokeLinejoin: "round",
              }}
            />
            <circle cx="83" cy="47" r="4.5" style={fill("berry")} />
            <circle cx="100" cy="44" r="5" style={fill("sky")} />
            <circle cx="117" cy="47" r="4.5" style={fill("leaf")} />
          </>
        )}
        {look.extra === "glasses" && (
          <>
            <rect x="66" y="89" width="30" height="24" rx="10" style={stroke("ink", 3.5)} />
            <rect x="104" y="89" width="30" height="24" rx="10" style={stroke("ink", 3.5)} />
            <path d="M96 100 L104 100" style={stroke("ink", 3.5)} />
            <path d="M66 98 L55 95" style={stroke("ink", 3.5)} />
            <path d="M134 98 L145 95" style={stroke("ink", 3.5)} />
          </>
        )}
        {look.extra === "bow" && (
          <>
            <path d="M138 50 L116 35 L118 66 Z" style={fill("berry")} />
            <path d="M138 50 L160 35 L158 66 Z" style={fill("berry")} />
            <circle cx="138" cy="51" r="7.5" style={fill("berry-shade")} />
          </>
        )}
        {look.extra === "headphones" && (
          <>
            <path d="M46 106 Q44 30 100 30 Q156 30 154 106" style={stroke("ink", 8)} />
            <rect x="37" y="92" width="18" height="30" rx="8" style={fill("coral")} />
            <rect x="145" y="92" width="18" height="30" rx="8" style={fill("coral")} />
          </>
        )}
      </g>
    </svg>
  );
}
