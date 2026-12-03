import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, Lock, ThumbsUp, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { BuddyFigure } from "@/components/boombarst/BuddyFigure";
import { JoiningFriends } from "@/components/boombarst/JoiningFriends";
import { Chapati } from "@/components/boombarst/Chapati";
import { HelpButtons } from "@/components/boombarst/HelpButtons";
import { KidButton } from "@/components/boombarst/KidButton";
import {
  CHAPATI_LINES,
  CHAPATI_PARTS,
  nextChapatiStage,
  type ChapatiStage,
} from "@/lib/chapati-intro";
import { useSpeaker } from "@/hooks/use-speaker";
import { useBoom, type SubjectId, type TopicId } from "@/lib/boom-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/lesson")({
  head: () => ({
    meta: [
      { title: "Lesson time — Boombarst" },
      {
        name: "description",
        content:
          "Say hi to your learning buddy, then pick a subject and topic: Math, Science, Social Studies or Kiswahili.",
      },
      { property: "og:title", content: "Lesson time — Boombarst" },
      {
        property: "og:description",
        content:
          "Say hi to your learning buddy, then pick a subject and topic: Math, Science, Social Studies or Kiswahili.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Lesson,
});

const WELCOME =
  "Hi friend! If you ever feel stuck during our lesson and want help from a grown-up close by, just tap the green leaf button—it pauses our lesson so you can ask them. And if you ever find yourself somewhere you don’t feel safe, tap the red shield button to connect with someone who can help right away. These buttons will stay right at the bottom of your screen whenever you need them. Now, if you're ready to dive into our fun learning session, give me a thumbs-up by pressing the orange thumbs-up button, and we'll pick our next adventure.";

// Where in the welcome each button is mentioned, so it can pulse right then.
const MARK = {
  leaf: WELCOME.indexOf("green leaf"),
  leafEnd: WELCOME.indexOf("And if you ever"),
  shield: WELCOME.indexOf("red shield"),
  both: WELCOME.indexOf("These buttons"),
  bothEnd: WELCOME.indexOf("Now, if"),
  thumb: WELCOME.indexOf("thumbs-up"),
};

const SUBJECTS: { id: SubjectId; label: string; emoji: string; tint: string }[] = [
  { id: "math", label: "Math", emoji: "🔢", tint: "bg-coral/15" },
  { id: "science", label: "Science", emoji: "🔬", tint: "bg-sky/25" },
  { id: "socialstudies", label: "Social Studies", emoji: "🌍", tint: "bg-mint" },
  { id: "kiswahili", label: "Kiswahili", emoji: "🗣️", tint: "bg-sunny/40" },
];

const TOPICS: { id: TopicId; label: string; emoji: string; tint: string; ready: boolean }[] = [
  { id: "fractions", label: "Fractions", emoji: "🫓", tint: "bg-sunny/40", ready: true },
  { id: "placevalue", label: "Place Value", emoji: "🧮", tint: "bg-sky/25", ready: false },
  { id: "numberlines", label: "Number lines", emoji: "📏", tint: "bg-mint", ready: false },
];

const BURST_COLORS = ["bg-sunny", "bg-sky", "bg-leaf", "bg-berry", "bg-coral"];

function Lesson() {
  const { character, style, name, voice, subject, setSubject, setTopic, setSharedChapati } = useBoom();
  const { speak, stop, speaking } = useSpeaker();
  const navigate = useNavigate();

  const [step, setStep] = useState<"welcome" | "choose" | "chapati">("welcome");
  const [cursor, setCursor] = useState(-1);
  const [blocked, setBlocked] = useState(false);
  const [burst, setBurst] = useState(0);
  const [hop, setHop] = useState(0);
  const [subjectOpen, setSubjectOpen] = useState(false);
  const [topicOpen, setTopicOpen] = useState(false);
  const [chapati, setChapati] = useState<ChapatiStage>("whole");
  const [picked, setPicked] = useState<SubjectId | null>(null);
  const timers = useRef<number[]>([]);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const sayWelcome = () => {
    setBlocked(false);
    speak(WELCOME, voice, {
      onProgress: (i) => setCursor((c) => Math.max(c, i)),
      onBlocked: () => setBlocked(true),
    });
  };

  useEffect(() => {
    later(sayWelcome, 400);
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const say = (text: string) => speak(text, voice);

  const thumbsUp = () => {
    stop();
    setCursor(WELCOME.length);
    setBurst((b) => b + 1);
    setHop((h) => h + 1);
    say("Yay! Let's go!");
    later(() => {
      setStep("choose");
      setSubjectOpen(true);
      say("What are we learning today?");
    }, 900);
  };

  const chooseSubject = (id: SubjectId, label: string) => {
    if (id !== "math") {
      say(`Ooh, ${label}! That one is coming soon. Let's try Math today!`);
      return;
    }
    setPicked(id);
    setSubject(id);
    setSubjectOpen(false);
    setHop((h) => h + 1);
    later(() => {
      setTopicOpen(true);
      say("Math! Great choice. What topic are we on?");
    }, 350);
    say("Math!");
  };

  const chooseTopic = (id: TopicId) => {
    setTopic(id);
    setTopicOpen(false);
    setHop((h) => h + 1);
    say("Fractions! Yum, let's learn with a chapati!");
    later(() => {
      setStep("chapati");
      setChapati("whole");
      say(CHAPATI_LINES.whole);
    }, 1600);
  };

  const tapChapati = () => {
    const next = nextChapatiStage(chapati);
    if (!next) return;
    stop();
    setChapati(next);
    if (next === "quarters") setSharedChapati(true);
    setHop((h) => h + 1);
    later(() => say(CHAPATI_LINES[next]), 500);
  };

  // Pulses follow what the buddy is saying right now.
  const welcomeDone = cursor >= WELCOME.length;
  const inRange = (a: number, b: number) => cursor >= a && cursor < b;
  const pulse =
    step === "welcome" && !welcomeDone
      ? {
          leaf: inRange(MARK.leaf, MARK.leafEnd) || inRange(MARK.both, MARK.bothEnd),
          shield: inRange(MARK.shield, MARK.both) || inRange(MARK.both, MARK.bothEnd),
        }
      : {};
  const thumbPulse = step === "welcome" && cursor >= MARK.thumb;

  const avatar = (
    <div key={hop} className={cn("h-full w-full", hop > 0 && "animate-hop")}>
      <BuddyFigure
        character={character}
        style={style}
        talking={speaking}
        waving={
          (step === "welcome" && (speaking || blocked || cursor <= 0)) ||
          (step === "chapati" && chapati === "quarters")
        }
        className="h-full"
      />
    </div>
  );

  return (
    <main className="mx-auto max-w-6xl px-4 pb-44 pt-6">
      {step === "welcome" ? (
        <section className="relative mx-auto flex max-w-xl flex-col items-center rounded-[2.5rem] border-4 border-border bg-stage px-6 pb-8 pt-6 shadow-soft">
          <button
            type="button"
            onClick={sayWelcome}
            aria-label="Hear it again"
            className="absolute right-5 top-5 grid size-12 place-items-center rounded-full bg-card text-accent-foreground shadow-pop transition hover:bg-sky/40"
          >
            <Volume2 className="size-6" />
          </button>

          <div className="relative h-72 w-56 animate-bob sm:h-80 sm:w-64">
            {avatar}
            {blocked && (
              <button
                type="button"
                onClick={sayWelcome}
                className="absolute inset-x-0 top-[62%] mx-auto w-fit animate-pop-in rounded-full bg-card px-5 py-3 font-display text-lg font-bold text-ink shadow-soft"
              >
                👋 Tap to say hi!
              </button>
            )}
          </div>
          <p className="font-display text-2xl font-bold text-ink">{name}</p>

          <div className="relative mt-6">
            {burst > 0 && (
              <div key={burst} aria-hidden className="pointer-events-none absolute inset-0">
                {Array.from({ length: 12 }, (_, i) => (
                  <span
                    key={i}
                    className={cn(
                      "absolute left-1/2 top-1/2 -ml-2 -mt-2 size-4 animate-burst rounded-full",
                      BURST_COLORS[i % BURST_COLORS.length],
                    )}
                    style={{ "--a": `${i * 30}deg` } as React.CSSProperties}
                  />
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={thumbsUp}
              aria-label="Thumbs up, I'm ready!"
              className={cn(
                "chunky relative grid size-28 place-items-center rounded-full bg-coral text-on-color [--chunk:var(--coral-shade)] sm:size-32",
                thumbPulse && burst === 0 && "animate-attention text-coral",
              )}
            >
              <ThumbsUp
                className={cn("size-14 text-on-color sm:size-16", burst > 0 && "animate-wiggle")}
                strokeWidth={2.5}
              />
            </button>
          </div>
        </section>
      ) : step === "chapati" ? (
        <section className="mx-auto max-w-4xl rounded-[2.5rem] border-4 border-border bg-stage p-5 shadow-soft sm:p-8">
          <div className="grid items-center gap-4 sm:grid-cols-[200px_1fr]">
            <div className="mx-auto flex flex-col items-center">
              <div className="h-48 w-36 animate-bob sm:h-64 sm:w-48">{avatar}</div>
              <p className="font-display text-xl font-bold text-ink">{name}</p>
            </div>
            <div className="flex flex-col items-center gap-4">
              {chapati !== "whole" && <JoiningFriends />}
              <button
                type="button"
                onClick={tapChapati}
                aria-label={
                  chapati === "quarters" ? "Chapati in four quarters" : "Tap the chapati to share it"
                }
                className={cn(
                  "relative w-60 rounded-full transition-transform active:scale-95 sm:w-72",
                  chapati !== "quarters" && !speaking && "animate-attention text-sunny",
                )}
              >
                <Chapati parts={CHAPATI_PARTS[chapati]} />
                {chapati !== "quarters" && (
                  <span
                    aria-hidden
                    className="absolute -bottom-2 left-1/2 -translate-x-1/2 animate-bob text-5xl"
                  >
                    👆
                  </span>
                )}
              </button>
              <div
                key={chapati}
                className="animate-pop-in rounded-full bg-card px-6 py-2 font-display text-3xl font-bold text-ink shadow-pop"
              >
                {chapati === "whole" ? "1 whole" : chapati === "halves" ? "½ + ½" : "¼ + ¼ + ¼ + ¼"}
              </div>
              <button
                type="button"
                onClick={() => say(CHAPATI_LINES[chapati])}
                aria-label="Hear it again"
                className="grid size-12 place-items-center rounded-full bg-card text-accent-foreground shadow-pop transition hover:bg-sky/40"
              >
                <Volume2 className="size-6" />
              </button>
              {chapati === "quarters" && (
                <KidButton
                  variant="sunny"
                  size="lg"
                  className="animate-pop-in"
                  onClick={() => {
                    stop();
                    navigate({ to: "/practice" });
                  }}
                >
                  Let's practice! <ArrowRight />
                </KidButton>
              )}
            </div>
          </div>
        </section>
      ) : (
        <div className="grid items-start gap-6 md:grid-cols-[300px_1fr]">
          <section className="flex flex-col items-center rounded-[2.5rem] border-4 border-border bg-stage p-5 shadow-soft md:sticky md:top-32">
            <div className="h-48 w-36 animate-bob md:h-64 md:w-48">{avatar}</div>
            <p className="font-display text-xl font-bold text-ink">{name}</p>
          </section>

          <section className="space-y-5">
            <Dropdown
              question="What are we learning today?"
              open={subjectOpen}
              onToggle={() => setSubjectOpen((o) => !o)}
              chosen={SUBJECTS.find((s) => s.id === (picked ?? subject))}
            >
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {SUBJECTS.map((s) => (
                  <ChoiceBox
                    key={s.id}
                    emoji={s.emoji}
                    label={s.label}
                    tint={s.tint}
                    selected={picked === s.id}
                    onClick={() => chooseSubject(s.id, s.label)}
                  />
                ))}
              </div>
            </Dropdown>

            {picked === "math" && (
              <Dropdown
                question="What topic are we on?"
                open={topicOpen}
                onToggle={() => setTopicOpen((o) => !o)}
              >
                <div className="grid grid-cols-3 gap-3">
                  {TOPICS.map((t) => (
                    <ChoiceBox
                      key={t.id}
                      emoji={t.emoji}
                      label={t.label}
                      tint={t.tint}
                      disabled={!t.ready}
                      onClick={() => chooseTopic(t.id)}
                    />
                  ))}
                </div>
              </Dropdown>
            )}
          </section>
        </div>
      )}

      <HelpButtons
        where="Lesson"
        pulse={pulse}
        onPause={() => {
          stop();
          setCursor(WELCOME.length);
        }}
      />
    </main>
  );
}

function Dropdown({
  question,
  open,
  onToggle,
  chosen,
  children,
}: {
  question: string;
  open: boolean;
  onToggle: () => void;
  chosen?: { emoji: string; label: string } | undefined;
  children: React.ReactNode;
}) {
  return (
    <div className="animate-pop-in overflow-hidden rounded-[2rem] border-4 border-border bg-card shadow-soft">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-5 py-4 text-left"
      >
        <span className="flex-1 font-display text-2xl font-bold text-ink sm:text-3xl">
          {question}
        </span>
        {chosen && !open && (
          <span className="flex items-center gap-2 rounded-full bg-peach px-4 py-1.5 font-display text-lg font-semibold text-ink">
            <span aria-hidden>{chosen.emoji}</span>
            {chosen.label}
          </span>
        )}
        <ChevronDown
          className={cn("size-8 shrink-0 text-ink transition-transform", open && "rotate-180")}
        />
      </button>
      {open && (
        <div className="border-t-4 border-border bg-muted/50 p-4 animate-in fade-in slide-in-from-top-3">
          {children}
        </div>
      )}
    </div>
  );
}

function ChoiceBox({
  emoji,
  label,
  tint,
  selected = false,
  disabled = false,
  onClick,
}: {
  emoji: string;
  label: string;
  tint: string;
  selected?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={disabled ? `${label} (coming soon)` : label}
      className={cn(
        "chunky relative flex flex-col items-center justify-center gap-2 rounded-3xl border-4 bg-card px-2 py-5 font-display text-lg font-semibold text-ink sm:text-xl",
        selected
          ? "border-coral [--chunk:var(--coral-shade)]"
          : "border-border [--chunk:var(--border)]",
        disabled && "pointer-events-none opacity-45 grayscale",
      )}
    >
      <span
        className={cn("grid size-16 place-items-center rounded-2xl text-4xl", tint)}
        aria-hidden
      >
        {emoji}
      </span>
      {label}
      {disabled && <Lock className="absolute right-3 top-3 size-4 text-muted-foreground" />}
    </button>
  );
}
