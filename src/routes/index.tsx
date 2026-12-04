import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Dices } from "lucide-react";
import { useState } from "react";

import { BuddyFigure, BuddyHead } from "@/components/boombarst/BuddyFigure";
import { KidButton } from "@/components/boombarst/KidButton";
import { SpeechBubble } from "@/components/boombarst/SpeechBubble";
import { useSpeaker } from "@/hooks/use-speaker";
import { useBoom } from "@/lib/boom-store";
import {
  CHARACTERS,
  EXPRESSIONS,
  GLASSES,
  HAIR_COLORS,
  HAIR_STYLES,
  HEADWEAR,
  OUTFIT_COLORS,
  OUTFITS,
  SKINS,
  characterById,
  randomCharacter,
  randomStyle,
  voiceLabel,
  type BuddyStyle,
  type Option,
} from "@/lib/buddy";
import { cn } from "@/lib/utils";

const DESC = "Pick your learning buddy, then choose their skin, hair, clothes, glasses and headphones.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Buddy Studio — Boombarst" },
      { name: "description", content: DESC },
      { property: "og:title", content: "Buddy Studio — Boombarst" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BuddyStudio,
});

const GREETING = "Hi! Let's make me look awesome!";

type TabKey = "face" | "hair" | "clothes" | "extras";
type Group = { key: keyof BuddyStyle; title: string; kind: "swatch" | "chip"; items: Option<string>[] };
const ON_OFF: Option<string>[] = [
  { id: "off", label: "No cheeks", emoji: "🚫" },
  { id: "on", label: "Rosy cheeks", emoji: "😊" },
];
const TABS: { key: TabKey; label: string; groups: Group[] }[] = [
  {
    key: "face",
    label: "Face",
    groups: [
      { key: "skin", title: "Skin", kind: "swatch", items: SKINS },
      { key: "expression", title: "Expression", kind: "chip", items: EXPRESSIONS },
      { key: "cheeks", title: "Cheeks", kind: "chip", items: ON_OFF },
    ],
  },
  {
    key: "hair",
    label: "Hair",
    groups: [
      { key: "hair", title: "Style", kind: "chip", items: HAIR_STYLES },
      { key: "hairColor", title: "Colour", kind: "swatch", items: HAIR_COLORS },
    ],
  },
  {
    key: "clothes",
    label: "Clothes",
    groups: [
      { key: "outfit", title: "Outfit", kind: "chip", items: OUTFITS },
      { key: "outfitColor", title: "Colour", kind: "swatch", items: OUTFIT_COLORS },
    ],
  },
  {
    key: "extras",
    label: "Extras",
    groups: [
      { key: "glasses", title: "Glasses", kind: "chip", items: GLASSES },
      { key: "headwear", title: "On my head", kind: "chip", items: HEADWEAR },
    ],
  },
];

const valueOf = (style: BuddyStyle, key: keyof BuddyStyle) => {
  const val = style[key];
  return typeof val === "boolean" ? (val ? "on" : "off") : val;
};

function BuddyStudio() {
  const navigate = useNavigate();
  const { character, characterId, setCharacterId, style, setStyle, setBuddyReady, beginNewSession } = useBoom();
  const { speak, speaking } = useSpeaker();
  const [tab, setTab] = useState<TabKey>("face");
  const [wave, setWave] = useState(0);
  const active = TABS.find((t) => t.key === tab)!;

  const choose = (id: typeof characterId) => {
    setCharacterId(id);
    speak(GREETING, characterById(id).voice);
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-6 sm:py-10">
      <h1 className="text-center font-display text-3xl font-bold text-ink sm:text-4xl">Buddy Studio</h1>

      <section className="grid items-start gap-8 md:grid-cols-[1fr_1.1fr]">
        {/* Stage */}
        <div className="flex flex-col items-center gap-4 rounded-[2rem] bg-[image:var(--gradient-stage)] p-5 shadow-soft">
          <SpeechBubble onReplay={() => speak(GREETING, character.voice)}>{GREETING}</SpeechBubble>
          <button
            type="button"
            aria-label={`Say hi to ${character.name}`}
            onClick={() => {
              setWave((w) => w + 1);
              speak(GREETING, character.voice);
            }}
            className="h-64 sm:h-80"
          >
            <BuddyFigure
              key={`${characterId}-${wave}`}
              character={character}
              style={style}
              talking={speaking}
              waving={speaking}
              className="h-full animate-pop-in"
            />
          </button>
          <p className="font-display text-2xl font-bold text-ink">{character.name}</p>
          <div className="flex flex-wrap justify-center gap-3">
            {CHARACTERS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={c.id === characterId}
                onClick={() => choose(c.id)}
                className={cn(
                  "flex w-[5.5rem] flex-col items-center gap-1 rounded-3xl border-2 bg-card p-2 transition hover:-translate-y-0.5",
                  c.id === characterId ? "border-primary ring-4 ring-primary/25" : "border-border",
                )}
              >
                <BuddyHead character={c} className="size-14" />
                <span className="font-display font-semibold text-ink">{c.name}</span>
                <span className="whitespace-nowrap rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                  🔊 {voiceLabel(c.voice)}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-6">
          <div className="rounded-3xl border-2 border-border bg-card p-4 shadow-soft sm:p-5">
            <div role="tablist" className="mb-5 grid grid-cols-4 gap-1 rounded-full bg-muted p-1">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  role="tab"
                  aria-selected={tab === t.key}
                  onClick={() => setTab(t.key)}
                  className={cn(
                    "rounded-full py-2 font-display text-sm font-semibold transition sm:text-base",
                    tab === t.key ? "bg-primary text-primary-foreground" : "text-muted-foreground",
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-5">
              {active.groups.map((g) => (
                <div key={g.key}>
                  <h3 className="mb-2 font-display text-base font-semibold text-ink">{g.title}</h3>
                  <div className="flex flex-wrap gap-3">
                    {g.items.map((it) => {
                      const on = valueOf(style, g.key) === it.id;
                      const pickIt = () =>
                        setStyle({ ...style, [g.key]: g.key === "cheeks" ? it.id === "on" : it.id } as BuddyStyle);
                      return g.kind === "swatch" ? (
                        <button
                          key={it.id}
                          type="button"
                          aria-label={it.label}
                          aria-pressed={on}
                          title={it.label}
                          onClick={pickIt}
                          className={cn(
                            "size-12 rounded-full border-4 transition hover:scale-110",
                            on ? "border-primary ring-4 ring-primary/25" : "border-card shadow-soft",
                          )}
                          style={{ background: `var(--${it.id})` }}
                        />
                      ) : (
                        <button
                          key={it.id}
                          type="button"
                          aria-pressed={on}
                          onClick={pickIt}
                          className={cn(
                            "flex min-w-[5rem] flex-col items-center gap-1 rounded-2xl border-2 px-3 py-2 text-sm font-semibold text-ink transition hover:scale-105",
                            on ? "border-primary bg-accent/20" : "border-border bg-background",
                          )}
                        >
                          <span className="text-2xl leading-none">{it.emoji}</span>
                          {it.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            <KidButton
              variant="sunny"
              size="lg"
              onClick={() => {
                setCharacterId(randomCharacter());
                setStyle(randomStyle());
              }}
            >
              <Dices /> Surprise Me!
            </KidButton>
            <KidButton
              variant="sky"
              size="lg"
              onClick={() => {
                beginNewSession();
                setBuddyReady(true);
                navigate({ to: "/lesson" });
              }}
            >
              I'm Ready! <ArrowRight />
            </KidButton>
          </div>
        </div>
      </section>
    </div>
  );
}
