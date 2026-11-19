import type { CSSProperties } from "react";

import type { BuddyStyle, Character } from "@/lib/buddy";
import { cn } from "@/lib/utils";

interface Props {
  character: Character;
  style: BuddyStyle;
  talking?: boolean;
  waving?: boolean;
  className?: string;
}

/** Places an emoji sticker centred on (x%, y%) of the character, sized in % of its width. */
function Sticker({
  emoji,
  x,
  y,
  size,
  className,
  rotate = 0,
}: {
  emoji: string;
  x: number;
  y: number;
  size: number;
  className?: string;
  rotate?: number;
}) {
  const style: CSSProperties = {
    left: `${x}%`,
    top: `${y}%`,
    fontSize: `${size}cqw`,
    transform: `translate(-50%, -50%) rotate(${rotate}deg)`,
  };
  return (
    <span aria-hidden className="absolute leading-none" style={style}>
      <span className={cn("inline-block", className)}>{emoji}</span>
    </span>
  );
}

/**
 * One of the illustrated buddies plus the stickers chosen in Buddy Studio.
 * Height drives the size; width follows the fixed aspect ratio.
 */
export function BuddyFigure({ character, style, talking = false, waving = false, className }: Props) {
  const f = character.face;
  // Image is 250×660, so a % of height is 2.64× a % of width.
  const yToX = 660 / 250;

  return (
    <div
      role="img"
      aria-label={`${character.name}, your buddy`}
      className={cn("relative mx-auto aspect-[100/164] [container-type:inline-size]", className)}
    >
      {/* Character box: centred, 62% of the stage width */}
      <div className="absolute inset-y-0 left-[19%] w-[62%] [container-type:inline-size]">
        {style.clothes === "cape" && (
          <div
            aria-hidden
            className="absolute bg-shield/85"
            style={{
              left: "8%",
              right: "8%",
              top: `${f.chest - 1}%`,
              height: "42%",
              clipPath: "polygon(30% 0, 70% 0, 100% 100%, 0 100%)",
              borderRadius: "0 0 1.5rem 1.5rem",
            }}
          />
        )}

        <img
          src={character.image}
          alt=""
          draggable={false}
          className={cn(
            "relative h-full w-full select-none object-contain drop-shadow-[0_10px_14px_color-mix(in_oklab,var(--ink)_22%,transparent)]",
            talking && "animate-chatter",
          )}
        />

        {/* Face */}
        {style.face === "cheeks" && (
          <>
            {[-1, 1].map((side) => (
              <span
                key={side}
                aria-hidden
                className="absolute rounded-full bg-berry/45 blur-[2px]"
                style={{
                  left: `${f.x + side * f.w * 0.3}%`,
                  top: `${f.eyes + 3.2}%`,
                  width: `${f.w * 0.24}%`,
                  height: `${(f.w * 0.16) / yToX}%`,
                  transform: "translate(-50%, -50%)",
                }}
              />
            ))}
          </>
        )}
        {style.face === "shades" && (
          <Sticker emoji="🕶️" x={f.x} y={f.eyes + 0.4} size={f.w * 1.05} />
        )}
        {style.face === "star" && (
          <Sticker emoji="⭐" x={f.x + f.w * 0.3} y={f.eyes + 3.4} size={f.w * 0.28} rotate={12} />
        )}
        {style.face === "butterfly" && (
          <Sticker emoji="🦋" x={f.x - f.w * 0.3} y={f.eyes + 3.4} size={f.w * 0.32} rotate={-10} />
        )}

        {/* Hair */}
        {style.hair === "bow" && (
          <Sticker emoji="🎀" x={f.x + f.w * 0.38} y={f.top + 3.5} size={f.w * 0.55} rotate={18} />
        )}
        {style.hair === "flower" && (
          <Sticker emoji="🌸" x={f.x - f.w * 0.42} y={f.top + 5} size={f.w * 0.45} />
        )}
        {style.hair === "cap" && (
          <Sticker emoji="🧢" x={f.x} y={f.top + 3} size={f.w * 1.05} />
        )}
        {style.hair === "crown" && (
          <Sticker emoji="👑" x={f.x} y={f.top + 0.5} size={f.w * 0.8} className="animate-wiggle" />
        )}

        {/* Clothes */}
        {style.clothes === "scarf" && (
          <Sticker emoji="🧣" x={f.x} y={f.chest + 1} size={f.w * 1.0} />
        )}
        {style.clothes === "medal" && (
          <Sticker emoji="🏅" x={f.x} y={f.chest + 6.5} size={f.w * 0.5} />
        )}
        {style.clothes === "backpack" && (
          <Sticker emoji="🎒" x={f.x - f.w * 1.05} y={f.chest + 8} size={f.w * 0.8} rotate={-8} />
        )}
      </div>

      {/* Extras around the buddy (sized against the whole stage) */}
      {style.extra === "balloon" && (
        <Sticker emoji="🎈" x={12} y={22} size={22} className="animate-bob" />
      )}
      {style.extra === "puppy" && <Sticker emoji="🐶" x={86} y={88} size={20} className="animate-bob" />}
      {style.extra === "kite" && (
        <Sticker emoji="🪁" x={86} y={14} size={22} rotate={15} className="animate-float-slow" />
      )}
      {style.extra === "ball" && <Sticker emoji="⚽" x={14} y={92} size={15} />}
      {style.extra === "sparkles" && (
        <>
          <Sticker emoji="✨" x={10} y={18} size={14} className="animate-pulse" />
          <Sticker emoji="✨" x={90} y={34} size={11} className="animate-pulse [animation-delay:-0.6s]" />
          <Sticker emoji="✨" x={14} y={60} size={10} className="animate-pulse [animation-delay:-1.1s]" />
          <Sticker emoji="✨" x={88} y={76} size={13} className="animate-pulse [animation-delay:-0.3s]" />
        </>
      )}

      {waving && !character.waves && (
        <Sticker emoji="👋" x={84} y={30} size={18} className="animate-wave-hand" />
      )}
    </div>
  );
}

/** Round head-and-shoulders crop of a character, for chips and small cards. */
export function BuddyHead({ character, className }: { character: Character; className?: string }) {
  const f = character.face;
  const imgW = 100 / ((f.w * 1.9) / 100); // % of the circle
  const left = 50 - (f.x / 100) * imgW;
  const top = 54 - ((f.eyes / 100) * imgW * 660) / 250;
  return (
    <span className={cn("relative block overflow-hidden rounded-full", className)}>
      <img
        src={character.image}
        alt=""
        draggable={false}
        className="absolute max-w-none select-none"
        style={{ width: `${imgW}%`, left: `${left}%`, top: `${top}%` }}
      />
    </span>
  );
}
