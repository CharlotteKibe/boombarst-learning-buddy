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
  className?: string;
  label?: string;
}

export function BuddyAvatar({ look, talking = false, className, label = "Learning buddy" }: Props) {
  const skin = fill(`skin-${look.skin}`);
  const hair = fill(`hair-${look.hairColor}`);
  const cloth = fill(look.outfitColor);
  const clothShade = fill(`${look.outfitColor}-shade`);

  return (
    <svg
      viewBox="0 0 200 260"
      role="img"
      aria-label={label}
      className={cn("h-full w-full", className)}
    >
      {/* Back hair */}
      {look.hairStyle === "long" && (
        <path
          d="M44 100 Q40 36 100 36 Q160 36 156 100 L164 178 Q132 190 100 184 Q68 190 36 178 Z"
          style={hair}
        />
      )}
      {look.hairStyle === "puffs" && (
        <>
          <circle cx="50" cy="56" r="26" style={hair} />
          <circle cx="150" cy="56" r="26" style={hair} />
        </>
      )}
      {look.hairStyle === "braids" &&
        [118, 136, 154, 172].map((y) => (
          <g key={y}>
            <circle cx="44" cy={y} r="10" style={hair} />
            <circle cx="156" cy={y} r="10" style={hair} />
          </g>
        ))}
      {look.hairStyle === "braids" && (
        <>
          <circle cx="44" cy="188" r="7" style={fill("berry")} />
          <circle cx="156" cy="188" r="7" style={fill("berry")} />
        </>
      )}

      {/* Arms + hands */}
      <rect
        x="26"
        y="178"
        width="22"
        height="62"
        rx="11"
        style={look.outfit === "dress" ? skin : cloth}
      />
      <rect
        x="152"
        y="178"
        width="22"
        height="62"
        rx="11"
        style={look.outfit === "dress" ? skin : cloth}
      />
      <circle cx="37" cy="242" r="11" style={skin} />
      <circle cx="163" cy="242" r="11" style={skin} />

      {/* Outfit */}
      {look.outfit === "hoodie" && (
        <path d="M62 176 Q100 136 138 176 Q100 192 62 176 Z" style={clothShade} />
      )}
      {look.outfit === "dress" ? (
        <>
          <circle cx="44" cy="184" r="14" style={cloth} />
          <circle cx="156" cy="184" r="14" style={cloth} />
          <path d="M66 166 L134 166 L166 260 L34 260 Z" style={cloth} />
          <rect x="62" y="198" width="76" height="10" rx="5" style={clothShade} />
          {[80, 100, 120].map((x) => (
            <circle key={x} cx={x} cy="236" r="5" style={fill("on-color")} opacity={0.7} />
          ))}
        </>
      ) : (
        <path
          d="M44 260 L44 196 Q44 168 78 164 L122 164 Q156 168 156 196 L156 260 Z"
          style={cloth}
        />
      )}
      {look.outfit === "tee" && (
        <>
          <path d="M84 166 Q100 182 116 166" style={stroke(`${look.outfitColor}-shade`, 5)} />
          <circle cx="100" cy="220" r="14" style={fill("on-color")} opacity={0.85} />
          <path d="M93 220 L98 225 L108 214" style={stroke(look.outfitColor, 4)} />
        </>
      )}
      {look.outfit === "hoodie" && (
        <>
          <path d="M74 224 L126 224 L120 252 L80 252 Z" style={clothShade} />
          <path d="M92 178 L90 206" style={stroke("on-color", 3)} />
          <path d="M108 178 L110 206" style={stroke("on-color", 3)} />
        </>
      )}
      {look.outfit === "jersey" && (
        <>
          <rect x="50" y="180" width="8" height="80" style={fill("on-color")} opacity={0.75} />
          <rect x="142" y="180" width="8" height="80" style={fill("on-color")} opacity={0.75} />
          <path d="M82 165 L100 186 L118 165" style={stroke("on-color", 5)} />
          <text
            x="100"
            y="240"
            textAnchor="middle"
            style={{
              ...fill("on-color"),
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: 44,
            }}
          >
            7
          </text>
        </>
      )}

      {/* Neck + ears + head */}
      <rect x="88" y="138" width="24" height="32" rx="9" style={skin} />
      <circle cx="48" cy="104" r="11" style={skin} />
      <circle cx="152" cy="104" r="11" style={skin} />
      <circle cx="100" cy="100" r="52" style={skin} />

      {/* Face */}
      <path d="M70 82 Q80 75 90 81" style={stroke("ink", 4)} />
      <path d="M110 81 Q120 75 130 82" style={stroke("ink", 4)} />
      <g className="avatar-blink">
        <ellipse cx="80" cy="103" rx="9" ry="10.5" style={fill("eye-white")} />
        <ellipse cx="120" cy="103" rx="9" ry="10.5" style={fill("eye-white")} />
        <circle cx="81" cy="105" r="5.8" style={fill("ink")} />
        <circle cx="121" cy="105" r="5.8" style={fill("ink")} />
        <circle cx="83.5" cy="102" r="2" style={fill("eye-white")} />
        <circle cx="123.5" cy="102" r="2" style={fill("eye-white")} />
      </g>
      <circle cx="66" cy="122" r="8" style={fill("cheek")} opacity={0.55} />
      <circle cx="134" cy="122" r="8" style={fill("cheek")} opacity={0.55} />
      {talking ? (
        <ellipse cx="100" cy="128" rx="10" ry="8" style={fill("ink")} className="avatar-talk" />
      ) : (
        <path d="M86 122 Q100 138 114 122" style={stroke("ink", 4.5)} />
      )}

      {/* Front hair */}
      {look.hairStyle === "short" && (
        <path
          d="M46 98 Q44 44 100 42 Q156 44 154 98 Q146 72 118 66 Q104 76 84 70 Q58 74 46 98 Z"
          style={hair}
        />
      )}
      {look.hairStyle === "curly" && (
        <g style={hair}>
          {[
            [52, 84],
            [58, 64],
            [72, 50],
            [90, 43],
            [110, 43],
            [128, 50],
            [142, 64],
            [148, 84],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="15" />
          ))}
          <ellipse cx="100" cy="60" rx="40" ry="16" />
        </g>
      )}
      {(look.hairStyle === "puffs" || look.hairStyle === "braids") && (
        <path d="M48 94 Q50 48 100 46 Q150 48 152 94 Q130 64 100 62 Q70 64 48 94 Z" style={hair} />
      )}
      {look.hairStyle === "long" && (
        <path
          d="M46 100 Q44 42 100 40 Q156 42 154 100 Q150 70 128 60 Q100 74 72 60 Q50 70 46 100 Z"
          style={hair}
        />
      )}

      {/* Extras */}
      {look.extra === "cap" && (
        <>
          <path d="M46 82 Q48 34 100 32 Q152 34 154 82 Z" style={fill("sky")} />
          <path d="M100 78 Q150 72 180 86 Q150 96 100 88 Z" style={fill("sky-shade")} />
          <circle cx="100" cy="34" r="5" style={fill("sky-shade")} />
        </>
      )}
      {look.extra === "crown" && (
        <>
          <path
            d="M64 58 L62 20 L82 40 L100 14 L118 40 L138 20 L136 58 Z"
            style={{
              ...fill("sunny"),
              stroke: "var(--sunny-shade)",
              strokeWidth: 3,
              strokeLinejoin: "round",
            }}
          />
          <circle cx="82" cy="49" r="4.5" style={fill("berry")} />
          <circle cx="100" cy="46" r="5" style={fill("sky")} />
          <circle cx="118" cy="49" r="4.5" style={fill("leaf")} />
        </>
      )}
      {look.extra === "glasses" && (
        <>
          <circle cx="80" cy="103" r="15" style={stroke("ink", 4)} />
          <circle cx="120" cy="103" r="15" style={stroke("ink", 4)} />
          <path d="M95 102 L105 102" style={stroke("ink", 4)} />
          <path d="M65 100 L52 96" style={stroke("ink", 4)} />
          <path d="M135 100 L148 96" style={stroke("ink", 4)} />
        </>
      )}
      {look.extra === "bow" && (
        <>
          <path d="M140 50 L116 34 L118 68 Z" style={fill("berry")} />
          <path d="M140 50 L164 34 L162 68 Z" style={fill("berry")} />
          <circle cx="140" cy="51" r="8" style={fill("berry-shade")} />
        </>
      )}
      {look.extra === "headphones" && (
        <>
          <path d="M42 104 Q42 32 100 32 Q158 32 158 104" style={stroke("ink", 8)} />
          <rect x="32" y="90" width="20" height="32" rx="9" style={fill("coral")} />
          <rect x="148" y="90" width="20" height="32" rx="9" style={fill("coral")} />
        </>
      )}
    </svg>
  );
}
