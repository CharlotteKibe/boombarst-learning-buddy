import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Cloud,
  Crown,
  Flower2,
  Sparkles,
  Dices,
  Heart,
  Mic,
  Moon,
  Scissors,
  Shirt,
  Smile,
  Sun,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { BuddyAvatar } from "@/components/boombarst/BuddyAvatar";
import { KidButton } from "@/components/boombarst/KidButton";
import { SpeechBubble } from "@/components/boombarst/SpeechBubble";
import { useSpeaker } from "@/hooks/use-speaker";
import { useBoom } from "@/lib/boom-store";
import {
  BUDDY_NAMES,
  EXTRAS,
  HAIR_COLORS,
  HAIR_STYLES,
  OUTFIT_COLORS,
  OUTFITS,
  SKINS,
  VOICES,
  randomLook,
  type BuddyLook,
  type VoiceId,
} from "@/lib/buddy";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Buddy Builder — Boombarst" },
      {
        name: "description",
        content:
          "Create your own learning buddy: pick a voice, a hairstyle, clothes and fun extras.",
      },
      { property: "og:title", content: "Buddy Builder — Boombarst" },
      {
        property: "og:description",
        content:
          "Create your own learning buddy: pick a voice, a hairstyle, clothes and fun extras.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BuddyBuilder,
});

type Tab = "voice" | "face" | "hair" | "clothes" | "extras";
const TABS: { id: Tab; label: string; icon: typeof Mic; color: string }[] = [
  { id: "voice", label: "Voice", icon: Mic, color: "bg-sky" },
  { id: "face", label: "Face", icon: Smile, color: "bg-peach" },
  { id: "hair", label: "Hair", icon: Scissors, color: "bg-sunny" },
  { id: "clothes", label: "Clothes", icon: Shirt, color: "bg-mint" },
  { id: "extras", label: "Extras", icon: Crown, color: "bg-berry/40" },
];
const VOICE_ICONS: Record<VoiceId, typeof Mic> = {
  warm: Heart,
  cheerful: Sun,
  calm: Moon,
  sweet: Flower2,
  bubbly: Sparkles,
  gentle: Cloud,
};

function Tile({
  selected,
  onClick,
  children,
  label,
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={label}
      className={cn(
        "chunky flex flex-col items-center justify-center gap-1 rounded-3xl border-4 bg-card p-2 font-display font-semibold text-ink",
        selected
          ? "border-coral [--chunk:var(--coral-shade)]"
          : "border-border [--chunk:var(--border)]",
        className,
      )}
    >
      {children}
    </button>
  );
}

function Swatch({
  selected,
  onClick,
  color,
  label,
}: {
  selected: boolean;
  onClick: () => void;
  color: string;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={label}
      className={cn(
        "size-14 rounded-full border-4 transition-transform hover:scale-105 sm:size-16",
        selected ? "scale-110 border-ink" : "border-card shadow-pop",
      )}
      style={{ background: `var(--${color})` }}
    />
  );
}

function MiniBuddy({ look }: { look: BuddyLook }) {
  return (
    <div className="h-24 w-20 overflow-hidden">
      <BuddyAvatar look={look} className="h-[140%] w-full" />
    </div>
  );
}

function BuddyBuilder() {
  const { look, setLook, name, setName, voice, setVoice, setBuddyReady } = useBoom();
  const { speak, speaking } = useSpeaker();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("voice");
  const [line, setLine] = useState("Hi! Let's make me look awesome. Start by picking my voice!");

  const update = (patch: Partial<BuddyLook>, say?: string) => {
    setLook({ ...look, ...patch });
    if (say) setLine(say);
  };

  const pickVoice = (v: VoiceId) => {
    setVoice(v);
    const text = `Hi! I'm ${name}. I'm your learning buddy!`;
    setLine(text);
    speak(text, v);
  };

  const done = () => {
    setBuddyReady(true);
    navigate({ to: "/lesson" });
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-6">
      <h1 className="text-center text-4xl font-bold text-ink sm:text-5xl">Build your buddy!</h1>
      <p className="mt-1 text-center text-lg text-muted-foreground">
        Tap the buttons to dress and style your friend.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        {/* Stage */}
        <section className="relative overflow-hidden rounded-[2.5rem] border-4 border-border bg-stage p-6 shadow-soft">
          <div
            aria-hidden
            className="absolute -left-10 top-10 size-32 animate-float-slow rounded-full bg-sunny/40"
          />
          <div
            aria-hidden
            className="absolute -right-8 bottom-24 size-24 animate-float-slow rounded-full bg-berry/25 [animation-delay:-3s]"
          />
          <SpeechBubble
            className="relative mx-auto max-w-sm text-center"
            onReplay={() => speak(line, voice)}
          >
            {line}
          </SpeechBubble>
          <div className="relative mx-auto mt-6 h-72 w-56 animate-bob sm:h-80 sm:w-64">
            <BuddyAvatar look={look} talking={speaking} label={`${name}, your buddy`} />
          </div>
          <div className="relative mx-auto -mt-2 w-fit rounded-full bg-card px-6 py-2 font-display text-2xl font-bold text-ink shadow-pop">
            {name}
          </div>
          <div className="relative mt-5 flex flex-wrap justify-center gap-2">
            {BUDDY_NAMES.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  setName(n);
                  setLine(`Yay! My name is ${n}!`);
                }}
                className={cn(
                  "rounded-full border-2 px-4 py-1.5 font-display font-semibold transition",
                  n === name
                    ? "border-coral bg-coral text-on-color"
                    : "border-border bg-card text-ink hover:bg-peach",
                )}
              >
                {n}
              </button>
            ))}
          </div>
        </section>

        {/* Picker */}
        <section className="rounded-[2.5rem] border-4 border-border bg-card p-4 shadow-soft sm:p-6">
          <div className="grid grid-cols-5 gap-2" role="tablist">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-2xl px-1 py-3 font-display text-sm font-semibold text-ink transition sm:text-base",
                    active ? `${t.color} shadow-pop` : "hover:bg-muted",
                  )}
                >
                  <Icon className="size-7" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="mt-6 min-h-[320px] space-y-6">
            {tab === "voice" &&
              (["girl", "boy"] as const).map((kind) => (
                <Group key={kind} title={kind === "girl" ? "Girl voices" : "Boy voices"}>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {VOICES.filter((v) => v.kind === kind).map((v) => {
                      const Icon = VOICE_ICONS[v.id];
                      return (
                        <Tile
                          key={v.id}
                          selected={voice === v.id}
                          onClick={() => pickVoice(v.id)}
                          label={`${v.label} ${kind} voice`}
                          className="py-4"
                        >
                          <span
                            className={cn(
                              "grid size-12 place-items-center rounded-full",
                              kind === "girl" ? "bg-berry/25" : "bg-sky/30",
                            )}
                          >
                            <Icon
                              className={cn(
                                "size-7",
                                kind === "girl" ? "text-berry-shade" : "text-sky-shade",
                              )}
                            />
                          </span>
                          <span className="text-xl">{v.label}</span>
                          <span className="font-sans text-sm font-semibold text-muted-foreground">
                            {v.hint}
                          </span>
                        </Tile>
                      );
                    })}
                  </div>
                </Group>
              ))}

            {tab === "face" && (
              <Group title="Skin color">
                <div className="flex flex-wrap gap-3">
                  {SKINS.map((s) => (
                    <Swatch
                      key={s}
                      color={`skin-${s}`}
                      selected={look.skin === s}
                      onClick={() => update({ skin: s }, "I love it!")}
                      label={`Skin tone ${s}`}
                    />
                  ))}
                </div>
              </Group>
            )}

            {tab === "hair" && (
              <>
                <Group title="Hairstyle">
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                    {HAIR_STYLES.map((h) => (
                      <Tile
                        key={h.id}
                        selected={look.hairStyle === h.id}
                        onClick={() => update({ hairStyle: h.id }, `${h.label} hair? So cool!`)}
                        label={`${h.label} hair`}
                      >
                        <MiniBuddy look={{ ...look, hairStyle: h.id, extra: "none" }} />
                        {h.label}
                      </Tile>
                    ))}
                  </div>
                </Group>
                <Group title="Hair color">
                  <div className="flex flex-wrap gap-3">
                    {HAIR_COLORS.map((c) => (
                      <Swatch
                        key={c.id}
                        color={`hair-${c.id}`}
                        selected={look.hairColor === c.id}
                        onClick={() => update({ hairColor: c.id }, "Ooh, shiny!")}
                        label={`${c.label} hair`}
                      />
                    ))}
                  </div>
                </Group>
              </>
            )}

            {tab === "clothes" && (
              <>
                <Group title="What should I wear?">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {OUTFITS.map((o) => (
                      <Tile
                        key={o.id}
                        selected={look.outfit === o.id}
                        onClick={() =>
                          update({ outfit: o.id }, `My ${o.label.toLowerCase()} looks great!`)
                        }
                        label={o.label}
                      >
                        <div className="h-24 w-20 overflow-hidden">
                          <BuddyAvatar
                            look={{ ...look, outfit: o.id }}
                            className="-mt-[60%] h-[170%] w-full"
                          />
                        </div>
                        {o.label}
                      </Tile>
                    ))}
                  </div>
                </Group>
                <Group title="Pick a color">
                  <div className="flex flex-wrap gap-3">
                    {OUTFIT_COLORS.map((c) => (
                      <Swatch
                        key={c.id}
                        color={c.id}
                        selected={look.outfitColor === c.id}
                        onClick={() => update({ outfitColor: c.id }, `${c.label} is my favorite!`)}
                        label={`${c.label} clothes`}
                      />
                    ))}
                  </div>
                </Group>
              </>
            )}

            {tab === "extras" && (
              <Group title="Fun extras">
                <div className="grid grid-cols-3 gap-3">
                  {EXTRAS.map((x) => (
                    <Tile
                      key={x.id}
                      selected={look.extra === x.id}
                      onClick={() =>
                        update(
                          { extra: x.id },
                          x.id === "none"
                            ? "Simple and sweet!"
                            : `A ${x.label.toLowerCase()}! Fancy!`,
                        )
                      }
                      label={x.label}
                    >
                      <MiniBuddy look={{ ...look, extra: x.id }} />
                      {x.label}
                    </Tile>
                  ))}
                </div>
              </Group>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <KidButton
              variant="soft"
              size="md"
              onClick={() => update(randomLook(), "Surprise! How do I look?")}
            >
              <Dices /> Surprise me
            </KidButton>
            <KidButton variant="leaf" size="lg" onClick={done}>
              I'm ready! <ArrowRight />
            </KidButton>
          </div>
        </section>
      </div>
    </main>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="mb-3 text-xl font-semibold text-ink">{title}</h2>
      {children}
    </div>
  );
}
