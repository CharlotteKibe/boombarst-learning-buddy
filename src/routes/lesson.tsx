import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  ChartPie,
  FlaskConical,
  MessageCircleHeart,
  Minus,
  MoveHorizontal,
  Plus,
} from "lucide-react";
import { useEffect, useState } from "react";

import { BuddyAvatar } from "@/components/boombarst/BuddyAvatar";
import { HelpButtons } from "@/components/boombarst/HelpButtons";
import { KidButton } from "@/components/boombarst/KidButton";
import { SpeechBubble } from "@/components/boombarst/SpeechBubble";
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
          "Pick a subject and a topic with your learning buddy: Math, Science, Kiswahili or English.",
      },
      { property: "og:title", content: "Lesson time — Boombarst" },
      {
        property: "og:description",
        content:
          "Pick a subject and a topic with your learning buddy: Math, Science, Kiswahili or English.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Lesson,
});

const SUBJECTS: {
  id: SubjectId;
  label: string;
  hint: string;
  icon: typeof Calculator;
  variant: "coral" | "sky" | "leaf" | "sunny";
}[] = [
  { id: "math", label: "Math", hint: "Numbers & shapes", icon: Calculator, variant: "coral" },
  { id: "science", label: "Science", hint: "How things work", icon: FlaskConical, variant: "sky" },
  {
    id: "kiswahili",
    label: "Kiswahili",
    hint: "Habari yako?",
    icon: MessageCircleHeart,
    variant: "leaf",
  },
  { id: "english", label: "English", hint: "Words & stories", icon: BookOpen, variant: "sunny" },
];

const TOPICS: { id: TopicId; label: string; icon: typeof Plus; tint: string }[] = [
  { id: "fractions", label: "Fractions", icon: ChartPie, tint: "bg-coral text-on-color" },
  { id: "addition", label: "Addition", icon: Plus, tint: "bg-leaf text-on-color" },
  { id: "subtraction", label: "Subtraction", icon: Minus, tint: "bg-sky text-ink" },
  { id: "numberlines", label: "Number lines", icon: MoveHorizontal, tint: "bg-sunny text-ink" },
];

const INTRO =
  "Hi friend! Before we start, look at the two buttons at the bottom of your screen. If you ever feel stuck and want help with your lesson, tap the green leaf button to ask a grown-up nearby. And if you are ever in a place where you don’t feel safe, tap the red shield button—a trusted helper will be notified right away!";

type Step = "subject" | "topic" | "intro";

function Lesson() {
  const { look, name, voice, subject, setSubject, topic, setTopic } = useBoom();
  const { speak, speaking } = useSpeaker();
  const [step, setStep] = useState<Step>(
    subject === "math" && topic === "fractions"
      ? "intro"
      : subject === "math"
        ? "topic"
        : "subject",
  );
  const [line, setLine] = useState(
    step === "intro"
      ? INTRO
      : step === "topic"
        ? "What topic are we on?"
        : "What subject are we learning today?",
  );

  // Say the question when the screen opens.
  useEffect(() => {
    const t = window.setTimeout(() => speak(line, voice), 300);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const say = (text: string) => {
    setLine(text);
    speak(text, voice);
  };

  const chooseSubject = (id: SubjectId, label: string) => {
    setSubject(id);
    if (id === "math") {
      setStep("topic");
      say("Math! Great choice. What topic are we on?");
    } else {
      say(`Ooh, ${label}! That one is coming soon. Let's try Math today!`);
    }
  };

  const chooseTopic = (id: TopicId, label: string) => {
    setTopic(id);
    if (id === "fractions") {
      setStep("intro");
      say(INTRO);
    } else {
      say(`${label} is coming soon! Let's try Fractions today.`);
    }
  };

  const back = () => {
    if (step === "intro") {
      setStep("topic");
      say("What topic are we on?");
    } else {
      setStep("subject");
      say("What subject are we learning today?");
    }
  };

  const title =
    step === "subject"
      ? "What subject are we learning today?"
      : step === "topic"
        ? "What topic are we on?"
        : "Before we start…";

  return (
    <main className="mx-auto max-w-6xl px-4 pb-44 pt-6">
      <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
        {/* Buddy */}
        <section className="flex items-center gap-3 rounded-[2.5rem] border-4 border-border bg-stage p-4 shadow-soft sm:p-5 lg:sticky lg:top-32 lg:flex-col lg:items-stretch">
          <div className="order-first shrink-0 lg:order-last">
            <div className="mx-auto h-36 w-28 animate-bob sm:h-44 sm:w-36 lg:mt-6 lg:h-64 lg:w-52">
              <BuddyAvatar look={look} talking={speaking} label={name} />
            </div>
            <p className="mt-1 text-center font-display text-lg font-bold text-ink lg:text-xl">
              {name}
            </p>
          </div>
          <SpeechBubble
            key={line}
            tail="responsive"
            onReplay={() => speak(line, voice)}
            className={cn("flex-1", step === "intro" ? "text-sm sm:text-lg" : "")}
          >
            {line}
          </SpeechBubble>
        </section>

        {/* Choices */}
        <section>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {step !== "subject" && (
              <KidButton variant="soft" size="sm" onClick={back}>
                <ArrowLeft /> Back
              </KidButton>
            )}
            {subject === "math" && step !== "subject" && (
              <span className="rounded-full bg-coral/15 px-4 py-1.5 font-display font-semibold text-coral-shade">
                Math
              </span>
            )}
            {step === "intro" && (
              <span className="rounded-full bg-sunny/50 px-4 py-1.5 font-display font-semibold text-ink">
                Fractions
              </span>
            )}
          </div>
          <h1 className="text-3xl font-bold text-ink sm:text-4xl">{title}</h1>

          {step === "subject" && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {SUBJECTS.map((s) => {
                const Icon = s.icon;
                return (
                  <KidButton
                    key={s.id}
                    variant={s.variant}
                    onClick={() => chooseSubject(s.id, s.label)}
                    className="h-auto flex-col gap-2 rounded-[2rem] px-6 py-8 text-3xl"
                  >
                    <Icon className="!size-12" />
                    {s.label}
                    <span className="font-sans text-base font-semibold opacity-85">{s.hint}</span>
                  </KidButton>
                );
              })}
            </div>
          )}

          {step === "topic" && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {TOPICS.map((t) => {
                const Icon = t.icon;
                return (
                  <KidButton
                    key={t.id}
                    variant="soft"
                    onClick={() => chooseTopic(t.id, t.label)}
                    className="h-auto justify-start gap-4 rounded-[2rem] px-5 py-5 text-2xl"
                  >
                    <span className={cn("grid size-16 place-items-center rounded-2xl", t.tint)}>
                      <Icon className="!size-9" />
                    </span>
                    {t.label}
                  </KidButton>
                );
              })}
            </div>
          )}

          {step === "intro" && (
            <div className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[2rem] border-4 border-leaf/40 bg-mint p-5">
                  <p className="font-display text-2xl font-bold text-leaf-shade">Green leaf</p>
                  <p className="mt-1 text-lg text-ink">
                    Feeling stuck? Tap it to ask a grown-up nearby for help.
                  </p>
                </div>
                <div className="rounded-[2rem] border-4 border-shield/30 bg-peach p-5">
                  <p className="font-display text-2xl font-bold text-shield-shade">Red shield</p>
                  <p className="mt-1 text-lg text-ink">
                    Don't feel safe? Tap it and a trusted helper is told right away.
                  </p>
                </div>
              </div>
              <p className="flex items-center justify-center gap-2 text-center font-display text-xl font-semibold text-muted-foreground">
                <ArrowDown className="size-7 animate-point" /> Look down here!{" "}
                <ArrowDown className="size-7 animate-point" />
              </p>
              <div className="flex justify-center">
                <KidButton asChild variant="leaf" size="lg">
                  <Link to="/practice">
                    I understand! Let's practice <ArrowRight />
                  </Link>
                </KidButton>
              </div>
            </div>
          )}
        </section>
      </div>

      <HelpButtons
        where={step === "intro" ? "Lesson · Fractions" : "Lesson"}
        highlight={step === "intro"}
      />
    </main>
  );
}
