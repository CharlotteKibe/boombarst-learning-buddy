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
  CLOTHES_ITEMS,
  EXTRA_ITEMS,
  FACE_ITEMS,
  HAIR_ITEMS,
  characterById,
  randomCharacter,
  randomStyle,
  voiceLabel,
  type BuddyStyle,
  type StyleOption,
} from "@/lib/buddy";
import { cn } from "@/lib/utils";

const DESC = "Pick your learning buddy, then style their face, hair, clothes and fun extras.";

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

type TabKey = keyof BuddyStyle;
const TABS: { key: TabKey; label: string; emoji: string; items: StyleOption<string>[] }[] = [
  { key: "face", label: "Face", emoji: "😊", items: FACE_ITEMS },
  { key: "hair", label: "Hair", emoji: "💇", items: HAIR_ITEMS },
  { key: "clothes", label: "Clothes", emoji: "👕", items: CLOTHES_ITEMS },
  { key: "extra", label: "Extras", emoji: "🎈", items: EXTRA_ITEMS },
];

function BuddyStudio() {
  const navigate = useNavigate();
  const { character, characterId, setCharacterId, style, setStyle, setBuddyReady } = useBoom();
  const { speak, speaking } = useSpeaker();
  const [tab, setTab] = useState<TabKey>("face");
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
        <div className="flex flex-col items-center gap-3">
          <SpeechBubble onReplay={() => speak(GREETING, character.voice)}>{GREETING}</SpeechBubble>
          <div className="w-44 sm:w-52">
            <BuddyFigure key={characterId} character={character} style={style} talking={speaking} className="animate-pop-in" />
          </div>
          <p className="font-display text-2xl font-bold text-ink">{character.name}</p>
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-6">
          <div>
            <h2 className="mb-3 font-display text-lg font-semibold text-ink">Choose your buddy</h2>
            <div className="flex flex-wrap gap-3">
              {CHARACTERS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={c.id === characterId}
                  onClick={() => choose(c.id)}
                  className={cn(
                    "flex w-[6rem] flex-col items-center gap-1 rounded-3xl border-2 bg-card p-2 transition hover:-translate-y-0.5",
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

          <div className="rounded-3xl border-2 border-border bg-card p-4 shadow-soft">
            <div role="tablist" className="mb-4 grid grid-cols-4 gap-1 rounded-full bg-muted p-1">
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
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
              {active.items.map((it) => {
                const on = style[tab] === it.id;
                return (
                  <button
                    key={it.id}
                    type="button"
                    aria-label={it.label}
                    aria-pressed={on}
                    title={it.label}
                    onClick={() => setStyle({ ...style, [tab]: it.id } as BuddyStyle)}
                    className={cn(
                      "flex aspect-square items-center justify-center rounded-2xl border-2 text-3xl transition hover:scale-105",
                      on ? "border-primary bg-accent/20" : "border-border bg-background",
                    )}
                  >
                    {it.emoji}
                  </button>
                );
              })}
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
