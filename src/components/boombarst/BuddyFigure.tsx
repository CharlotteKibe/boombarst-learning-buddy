import type { BuddyStyle, Character } from "@/lib/buddy";
import { cn } from "@/lib/utils";

interface Props {
  character: Character;
  style: BuddyStyle;
  talking?: boolean;
  waving?: boolean;
  /** Open hand gently held out toward the right, e.g. toward choices beside the buddy. */
  offering?: boolean;
  /** Slower breathing and sway with a soft smile, for quiet, comforting moments. */
  calm?: boolean;
  className?: string;
}

const v = (token: string) => `var(--${token})`;
const shade = (color: string, pct = 72) => `color-mix(in oklab, ${color} ${pct}%, var(--ink))`;
const INK = v("ink");

/* ---------- Hair (back layer sits behind the head, front layer on top) ---------- */

function HairBack({ s, hair }: { s: BuddyStyle; hair: string }) {
  switch (s.hair) {
    case "afro":
      return (
        <g fill={hair}>
          {[
            [100, 78, 58],
            [58, 96, 26],
            [142, 96, 26],
            [66, 60, 26],
            [134, 60, 26],
            [100, 40, 28],
          ].map(([cx, cy, r]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
          ))}
        </g>
      );
    case "bob":
      return <rect x={50} y={52} width={100} height={92} rx={42} fill={hair} />;
    case "braids":
      return (
        <g fill={hair}>
          {[62, 138].map((x) => (
            <g key={x}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <ellipse key={i} cx={x} cy={112 + i * 16} rx={9} ry={10} />
              ))}
              <circle cx={x} cy={210} r={6} fill={v(s.outfitColor)} />
            </g>
          ))}
        </g>
      );
    case "puffs":
      return (
        <g fill={hair}>
          <circle cx={56} cy={56} r={24} />
          <circle cx={144} cy={56} r={24} />
        </g>
      );
    default:
      return null;
  }
}

function HairFront({ s, hair }: { s: BuddyStyle; hair: string }) {
  switch (s.hair) {
    case "bob":
      return (
        <path
          d="M54 104 Q50 52 100 50 Q150 52 146 104 Q138 88 128 80 Q118 92 96 88 Q78 86 70 78 Q60 88 54 104Z"
          fill={hair}
        />
      );
    case "afro":
      return <path d="M56 96 Q58 50 100 48 Q142 50 144 96 Q134 70 100 68 Q66 70 56 96Z" fill={hair} />;
    case "braids":
      return (
        <g>
          <path d="M56 98 Q56 52 100 50 Q144 52 144 98 Q134 70 100 68 Q66 70 56 98Z" fill={hair} />
          {[82, 100, 118].map((x) => (
            <path key={x} d={`M${x} 52 Q${x + (x - 100) * 0.4} 60 ${x + (x - 100) * 0.6} 68`} stroke={shade(hair, 55)} strokeWidth={2} fill="none" />
          ))}
        </g>
      );
    case "puffs":
      return <path d="M56 98 Q56 52 100 50 Q144 52 144 98 Q132 72 100 70 Q68 72 56 98Z" fill={hair} />;
    default:
      return (
        <path d="M56 94 Q56 50 100 50 Q146 50 144 94 Q140 76 124 70 Q104 76 84 70 Q64 74 56 94Z" fill={hair} />
      );
  }
}

/* ---------- Face ---------- */

function Face({ s, talking }: { s: BuddyStyle; talking: boolean }) {
  const eye = (x: number) => (
    <g>
      <circle cx={x} cy={102} r={6} fill={INK} />
      <circle cx={x + 2} cy={100} r={2} fill={v("eye-white")} />
    </g>
  );
  return (
    <g>
      {/* brows */}
      <path d="M76 90 Q84 86 92 90" stroke={INK} strokeWidth={2.5} strokeLinecap="round" fill="none" />
      <path d="M108 90 Q116 86 124 90" stroke={INK} strokeWidth={2.5} strokeLinecap="round" fill="none" />
      {/* eyes */}
      <g className="buddy-blink">
        {s.expression === "wink" ? (
          <path d="M78 103 Q84 98 90 103" stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />
        ) : (
          eye(84)
        )}
        {eye(116)}
      </g>
      {/* nose */}
      <path d="M98 108 Q100 112 102 108" stroke={shade(v(s.skin), 60)} strokeWidth={2} strokeLinecap="round" fill="none" />
      {s.cheeks && (
        <g fill={v("cheek")} opacity={0.55}>
          <ellipse cx={74} cy={116} rx={8} ry={5} />
          <ellipse cx={126} cy={116} rx={8} ry={5} />
        </g>
      )}
      {/* mouth */}
      {talking ? (
        <ellipse className="buddy-talk" cx={100} cy={123} rx={8} ry={6} fill={INK} />
      ) : s.expression === "grin" ? (
        <g>
          <path d="M84 117 Q100 138 116 117Z" fill={INK} />
          <path d="M86 118 L114 118 L112 121 L88 121Z" fill={v("eye-white")} />
        </g>
      ) : s.expression === "calm" ? (
        <path d="M90 121 Q100 127 110 121" stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />
      ) : (
        <path d="M86 119 Q100 132 114 119" stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />
      )}
    </g>
  );
}

function GlassesLayer({ kind }: { kind: BuddyStyle["glasses"] }) {
  if (kind === "none") return null;
  if (kind === "round")
    return (
      <g className="buddy-swap" stroke={INK} strokeWidth={2.5} fill={v("eye-white")} fillOpacity={0.18}>
        <circle cx={84} cy={102} r={12} />
        <circle cx={116} cy={102} r={12} />
        <path d="M96 101 Q100 98 104 101" fill="none" />
      </g>
    );
  return (
    <g className="buddy-swap" stroke={v("berry-shade")} strokeWidth={4} fill={v("eye-white")} fillOpacity={0.2}>
      <rect x={70} y={92} width={28} height={20} rx={7} />
      <rect x={102} y={92} width={28} height={20} rx={7} />
      <path d="M98 100 L102 100" fill="none" />
    </g>
  );
}

function HeadwearLayer({ kind, color }: { kind: BuddyStyle["headwear"]; color: string }) {
  switch (kind) {
    case "headphones":
      return (
        <g className="buddy-swap">
          <path d="M50 100 Q48 36 100 36 Q152 36 150 100" stroke={v("sky-shade")} strokeWidth={8} fill="none" strokeLinecap="round" />
          <rect x={40} y={88} width={18} height={32} rx={8} fill={v("coral")} />
          <rect x={142} y={88} width={18} height={32} rx={8} fill={v("coral")} />
        </g>
      );
    case "cap":
      return (
        <g className="buddy-swap">
          <path d="M54 84 Q54 40 100 40 Q146 40 146 84Z" fill={color} />
          <path d="M100 80 Q150 74 170 86 Q140 92 100 86Z" fill={shade(color)} />
          <circle cx={100} cy={42} r={4} fill={shade(color)} />
        </g>
      );
    case "clips":
      return (
        <g className="buddy-swap" fill={v("sunny")} stroke={v("sunny-shade")} strokeWidth={1.5}>
          {[
            [68, 70],
            [132, 70],
          ].map(([x, y]) => (
            <polygon
              key={x}
              points={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
                .map((i) => {
                  const a = (Math.PI / 5) * i - Math.PI / 2;
                  const r = i % 2 === 0 ? 9 : 4;
                  return `${(x! + r * Math.cos(a)).toFixed(1)},${(y! + r * Math.sin(a)).toFixed(1)}`;
                })
                .join(" ")}
            />
          ))}
        </g>
      );
    default:
      return null;
  }
}

/* ---------- Body & clothes ---------- */

function OpenPalm({ x, skin }: { x: number; skin: string }) {
  return (
    <g fill={skin}>
      {[-6, -2, 2, 6].map((dx) => (
        <rect key={dx} x={x + dx - 2} y={238} width={4.2} height={dx === -6 || dx === 6 ? 10 : 13} rx={2.1} />
      ))}
      <ellipse cx={x + 9} cy={234} rx={3} ry={6} transform={`rotate(-35 ${x + 9} 234)`} />
      <ellipse cx={x} cy={236} rx={9} ry={8} />
    </g>
  );
}

function Arm({
  side,
  s,
  sleeve,
  waving,
  offering = false,
}: {
  side: "left" | "right";
  s: BuddyStyle;
  sleeve: string;
  waving: boolean;
  offering?: boolean;
}) {
  const x = side === "left" ? 64 : 136;
  const tilt = side === "left" ? 8 : -8;
  const long = s.outfit === "hoodie" || s.outfit === "cardigan";
  return (
    <g className={cn(side === "right" && (waving ? "buddy-wave" : offering && "buddy-offer"))}>
      <g transform={`rotate(${tilt} ${x} 168)`}>
        <rect x={x - 9} y={162} width={18} height={70} rx={9} fill={v(s.skin)} />
        <rect x={x - 10} y={160} width={20} height={long ? 66 : 26} rx={10} fill={sleeve} />
        {offering && !waving ? <OpenPalm x={x} skin={v(s.skin)} /> : <circle cx={x} cy={236} r={10} fill={v(s.skin)} />}
      </g>
    </g>
  );
}

function Body({ s, waving, offering }: { s: BuddyStyle; waving: boolean; offering: boolean }) {
  const main = v(s.outfitColor);
  const dark = shade(main);
  const under = v("eye-white");
  const top = s.outfit === "overalls" || s.outfit === "cardigan" ? under : main;
  const pants = s.outfit === "overalls" ? main : v("sky-shade");
  const sleeve = s.outfit === "cardigan" ? main : top;
  return (
    <g>
      {/* legs + shoes */}
      <rect x={76} y={236} width={20} height={62} rx={8} fill={shade(pants, 85)} />
      <rect x={104} y={236} width={20} height={62} rx={8} fill={shade(pants, 85)} />
      <ellipse cx={84} cy={300} rx={16} ry={8} fill={INK} />
      <ellipse cx={116} cy={300} rx={16} ry={8} fill={INK} />
      <rect x={74} y={226} width={52} height={26} rx={10} fill={pants} />

      <Arm side="left" s={s} sleeve={sleeve} waving={false} />

      {/* torso */}
      <g key={s.outfit} className="buddy-swap">
        {s.outfit === "hoodie" && <path d="M74 158 Q100 182 126 158 Q120 150 100 150 Q80 150 74 158Z" fill={dark} />}
        <path d="M70 168 Q72 154 100 154 Q128 154 130 168 L132 238 Q100 246 68 238Z" fill={top} stroke={shade(top, 88)} strokeWidth={1.5} />
        {s.outfit === "tee" && <path d="M88 156 Q100 166 112 156" stroke={dark} strokeWidth={4} fill="none" strokeLinecap="round" />}
        {s.outfit === "hoodie" && (
          <g>
            <path d="M82 206 L118 206 L122 228 L78 228Z" fill={dark} />
            <path d="M94 164 L92 190 M106 164 L108 190" stroke={v("eye-white")} strokeWidth={2.5} strokeLinecap="round" />
          </g>
        )}
        {s.outfit === "overalls" && (
          <g>
            <path d="M80 190 L120 190 L122 240 L78 240Z" fill={main} />
            <path d="M80 192 L76 156 M120 192 L124 156" stroke={main} strokeWidth={8} strokeLinecap="round" />
            <circle cx={84} cy={196} r={3.5} fill={v("sunny")} />
            <circle cx={116} cy={196} r={3.5} fill={v("sunny")} />
            <rect x={90} y={204} width={20} height={14} rx={3} fill={dark} />
          </g>
        )}
        {s.outfit === "cardigan" && (
          <g>
            <path d="M70 168 Q72 154 92 154 L96 242 Q80 242 68 238Z" fill={main} />
            <path d="M130 168 Q128 154 108 154 L104 242 Q120 242 132 238Z" fill={main} />
            {[180, 200, 220].map((y) => (
              <circle key={y} cx={99} cy={y} r={3} fill={v("sunny")} />
            ))}
          </g>
        )}
      </g>

      <Arm side="right" s={s} sleeve={sleeve} waving={waving} offering={offering} />
    </g>
  );
}

/** The full drawn buddy, built from layers so any part can be swapped. */
function BuddyArt({
  s,
  talking,
  waving,
  offering = false,
}: {
  s: BuddyStyle;
  talking: boolean;
  waving: boolean;
  offering?: boolean;
}) {
  const hair = v(s.hairColor);
  const skin = v(s.skin);
  return (
    <g className="buddy-breathe">
      <g key={`hb-${s.hair}`} className="buddy-swap">
        <HairBack s={s} hair={hair} />
      </g>
      <Body s={s} waving={waving} offering={offering} />
      <g className={cn(!waving && "buddy-sway")}>
        <rect x={90} y={134} width={20} height={24} rx={6} fill={shade(skin, 90)} />
        <circle cx={56} cy={106} r={9} fill={skin} />
        <circle cx={144} cy={106} r={9} fill={skin} />
        <ellipse cx={100} cy={100} rx={44} ry={46} fill={skin} />
        <Face s={s} talking={talking} />
        <g key={`hf-${s.hair}`} className="buddy-swap">
          <HairFront s={s} hair={hair} />
        </g>
        <GlassesLayer key={`g-${s.glasses}`} kind={s.glasses} />
        <HeadwearLayer key={`h-${s.headwear}`} kind={s.headwear} color={v(s.outfitColor)} />
      </g>
    </g>
  );
}

/** Animated, fully restylable buddy. Height drives the size; width follows the aspect ratio. */
export function BuddyFigure({
  character,
  style,
  talking = false,
  waving = false,
  offering = false,
  calm = false,
  className,
}: Props) {
  // In calm moments a wink or big grin would feel wrong, so the buddy keeps a soft smile.
  const look = calm ? { ...style, expression: "calm" as const } : style;
  return (
    <svg
      viewBox="0 0 200 320"
      role="img"
      aria-label={`${character.name}, your buddy`}
      className={cn("mx-auto block aspect-[5/8] overflow-visible", calm && "buddy-calm", "drop-shadow-[0_10px_14px_color-mix(in_oklab,var(--ink)_18%,transparent)]", className)}
    >
      <ellipse cx={100} cy={310} rx={58} ry={8} fill={INK} opacity={0.1} />
      <BuddyArt s={look} talking={talking} waving={waving} offering={offering} />
    </svg>
  );
}

/** Round head-and-shoulders view, for chips and small cards. */
export function BuddyHead({ character, style, className }: { character: Character; style?: BuddyStyle; className?: string }) {
  return (
    <svg viewBox="30 22 140 140" aria-hidden className={cn("block rounded-full bg-muted", className)}>
      <BuddyArt s={style ?? character.look} talking={false} waving={false} />
    </svg>
  );
}
