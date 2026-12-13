import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Coffee, RotateCcw, Star, UserRound, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { BuddyFigure } from "@/components/boombarst/BuddyFigure";
import { FractionLabel, FractionShape } from "@/components/boombarst/Fraction";
import { HelpButtons } from "@/components/boombarst/HelpButtons";
import { KidButton } from "@/components/boombarst/KidButton";
import { useSpeaker } from "@/hooks/use-speaker";
import { useBoom, useSessionTimer } from "@/lib/boom-store";
import { FRACTION_QUESTIONS, sameFraction, starsFor, type Fraction } from "@/lib/fractions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/practice")({
  head: () => ({
    meta: [
      { title: "Fractions practice — Boombarst" },
      {
        name: "description",
        content:
          "Practice fractions with mandazi, chapati and chocolate bars, and earn stars with your buddy.",
      },
      { property: "og:title", content: "Fractions practice — Boombarst" },
      {
        property: "og:description",
        content:
          "Practice fractions with mandazi, chapati and chocolate bars, and earn stars with your buddy.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Practice,
});

const CHEERS = ["Yay! That's right!", "Super star!", "You got it!", "Wow, great thinking!"];
const NUDGES = [
  "Almost! Look at the whole and try again.",
  "Almost! Count all the pieces in the whole, then try again.",
  "Good try! Look at the whole shape and try again.",
];
const say = (f: Fraction) => `${f[0]} out of ${f[1]}`;
const firstQuestion = FRACTION_QUESTIONS[0];
const FIRST_PROMPT = firstQuestion ? `Now for some practice! ${firstQuestion.prompt} ${firstQuestion.kind === "pick" ? say(firstQuestion.target) : ""}.` : "Let’s practise fractions!";
const pick = (l: string[]) => l[Math.floor(Math.random() * l.length)] ?? l[0] ?? "";


function Practice() {
  const { character, style, voice, setPractice } = useBoom();
  const { speak, stop, speaking } = useSpeaker();
  const { pause, resume } = useSessionTimer();
  const navigate = useNavigate();
  const [breaking, setBreaking] = useState(false);
  const breakActive = useRef(false);
  useEffect(() => () => { if (breakActive.current) resume(); }, [resume]);
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [missedThis, setMissedThis] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [line, setLine] = useState(FIRST_PROMPT);

  useEffect(() => {
    // Wait for the previous screen’s speech cleanup before beginning the first prompt.
    const timer = window.setTimeout(() => speak(FIRST_PROMPT, voice), 120);
    return () => window.clearTimeout(timer);
  }, [speak, voice]);

  const q = FRACTION_QUESTIONS[Math.min(index, FRACTION_QUESTIONS.length - 1)];
  const total = FRACTION_QUESTIONS.length;
  if (!q) return null;

  const talk = (text: string) => {
    setLine(text);
    speak(text, voice);
  };

  const answer = (choice: number, correct: boolean) => {
    if (solved) return;
    if (correct) {
      setSolved(true);
      if (!missedThis) setScore((s) => s + 1);
      talk(pick(CHEERS));
    } else {
      setMissedThis(true);
      setWrong((w) => [...w, choice]);
      talk(pick(NUDGES));
    }
  };

  const next = () => {
    if (index + 1 >= total) {
      setFinished(true);
      setPractice({ firstTryCorrect: score, total, finished: true });
      talk(`Amazing! You earned ${starsFor(score)} stars! You can take a little break: drink water, use the bathroom or stretch. Or let's jump straight to the next fun part — adding fractions!`);
      return;
    }
    setIndex(index + 1);
    setWrong([]);
    setSolved(false);
    setMissedThis(false);
    const nq = FRACTION_QUESTIONS[index + 1];
    if (!nq) return;
    talk(nq.kind === "pick" ? `${nq.prompt} ${say(nq.target)}.` : nq.prompt);
  };

  const restart = () => {
    setIndex(0);
    setWrong([]);
    setSolved(false);
    setMissedThis(false);
    setScore(0);
    setFinished(false);
    talk(FIRST_PROMPT);
  };

  const optionState = (i: number, correct: boolean) =>
    solved && correct ? "correct" : wrong.includes(i) ? "wrong" : "idle";

  return (
    <main className="mx-auto max-w-5xl px-4 pb-44 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-lg font-semibold text-coral-shade">Math · Fractions</p>
          <h1 className="text-3xl font-bold text-ink sm:text-4xl">Fraction Fun</h1>
        </div>
        <div
          className="flex items-center gap-1 rounded-full bg-card px-4 py-2 shadow-pop"
          aria-label={`${score} stars`}
        >
          {Array.from({ length: total }, (_, i) => (
            <Star
              key={i}
              className={cn("size-6", i < score ? "fill-sunny text-sunny-shade" : "text-border")}
            />
          ))}
        </div>
      </div>

      {/* Progress */}
      <div
        className="mt-4 flex gap-2"
        aria-label={`Question ${Math.min(index + 1, total)} of ${total}`}
      >
        {FRACTION_QUESTIONS.map((x, i) => (
          <span
            key={x.id}
            className={cn(
              "h-3 flex-1 rounded-full",
              i < index || finished ? "bg-leaf" : i === index ? "bg-sunny" : "bg-muted",
            )}
          />
        ))}
      </div>

      <div className="mt-6 grid items-start gap-6 md:grid-cols-[240px_1fr]">
        <section className="flex items-end gap-3 md:flex-col md:items-center">
          <div className="h-40 w-32 shrink-0 animate-bob md:h-56 md:w-44">
            <BuddyFigure character={character} style={style} talking={speaking} className="h-full" />
          </div>
          <KidButton variant="soft" size="icon" aria-label="Hear it again" onClick={() => speak(line, voice)}><Volume2 /></KidButton>
        </section>

        <section className="min-w-0 border-t-2 border-border py-5 md:border-t-0 md:border-l-2 md:pl-8">
          {breaking ? (
            <div className="py-6 text-center">
              <Coffee className="mx-auto size-14 text-sky-shade" />
              <h2 className="mt-4 text-3xl font-bold text-ink">A little break</h2>

              <KidButton variant="sunny" className="mt-8" onClick={() => { breakActive.current = false; resume(); stop(); navigate({ to: "/addition" }); }}>I'm back! <ArrowRight /></KidButton>
            </div>
          ) : finished ? (
            <div className="py-6 text-center">
              <div className="flex justify-center gap-2">
                {Array.from({ length: total }, (_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      "size-12 animate-pop-in",
                      i < score ? "fill-sunny text-sunny-shade" : "text-border",
                    )}
                    style={{ animationDelay: `${i * 120}ms` }}
                  />
                ))}
              </div>
              <h2 className="mt-4 text-4xl font-bold text-ink">
                You earned {starsFor(score)} stars!
              </h2>
              <p className="mt-2 text-lg text-muted-foreground">
                {score} of {total} right on the first try.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <KidButton variant="sky" className="h-auto min-h-14 py-3" onClick={() => { breakActive.current = true; pause(); setBreaking(true); talk("Take a little break. Drink water, use the bathroom or stretch. The clock is stopped. Tap I'm back when you're ready for adding fractions."); }}>
                  <Coffee /> Take a break
                </KidButton>
                <KidButton asChild variant="sunny" className="h-auto min-h-14 py-3 text-center"><Link to="/addition">Adding fractions <ArrowRight /></Link></KidButton>
              </div>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <KidButton variant="soft" onClick={restart}>
                  <RotateCcw /> Play again
                </KidButton>
                <KidButton asChild variant="sky">
                  <Link to="/parent">
                    <UserRound /> Show my grown-up
                  </Link>
                </KidButton>
              </div>
            </div>
          ) : (
            <>
              {q.kind === "pick" && <div className="text-center"><FractionLabel value={q.target} className="text-4xl text-coral" /></div>}

              {q.kind === "name" && (
                <>
                  <div
                    className={cn(
                      "mx-auto mt-6",
                      q.shape.type === "pie" ? "w-52 sm:w-60" : "w-full max-w-md",
                    )}
                  >
                    <FractionShape
                      spec={q.shape}
                      chocolate={q.id === 3}
                      color={q.shape.type === "pie" ? "sunny" : "coral"}
                    />
                  </div>
                  <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-5">
                    {q.options.map((opt, i) => {
                      const correct = sameFraction(opt, q.answer);
                      const state = optionState(i, correct);
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => answer(i, correct)}
                          disabled={state === "wrong"}
                          aria-label={say(opt)}
                          className={cn(
                            "chunky grid place-items-center rounded-[2rem] border-4 py-5 text-4xl text-ink sm:text-5xl",
                            state === "idle" && "border-border bg-card [--chunk:var(--border)]",
                            state === "correct" &&
                              "animate-wiggle border-leaf bg-mint [--chunk:var(--leaf-shade)]",
                            state === "wrong" && "border-shield/30 bg-muted opacity-50",
                          )}
                        >
                          <FractionLabel value={opt} />
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {q.kind === "pick" && (
                <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-5">
                  {q.shapes.map((shape, i) => {
                    const correct = i === q.answerIndex;
                    const state = optionState(i, correct);
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => answer(i, correct)}
                        disabled={state === "wrong"}
                        aria-label={`Shape ${i + 1}`}
                        className={cn(
                          "chunky grid min-h-36 place-items-center rounded-[2rem] border-4 p-3 sm:p-5",
                          state === "idle" && "border-border bg-card [--chunk:var(--border)]",
                          state === "correct" &&
                            "animate-wiggle border-leaf bg-mint [--chunk:var(--leaf-shade)]",
                          state === "wrong" && "border-shield/30 bg-muted opacity-50",
                        )}
                      >
                        <FractionShape
                          spec={shape}
                          chocolate={q.id === 3}
                          color={shape.type === "triangle" ? "sunny" : shape.type === "pie" ? "sky" : "berry"}
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="mt-8 flex justify-center">
                <KidButton variant="leaf" size="lg" onClick={next} disabled={!solved}>
                  {index + 1 === total ? "See my stars" : "Next"} <ArrowRight />
                </KidButton>
              </div>
            </>
          )}
        </section>
      </div>

      {!breaking && <HelpButtons where="Practice · Fractions" onPause={stop} />}
    </main>
  );
}
