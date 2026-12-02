import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, RotateCcw, Star, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";

import { AdditionWhole } from "@/components/boombarst/AdditionWhole";
import { BuddyFigure } from "@/components/boombarst/BuddyFigure";
import { FractionLabel } from "@/components/boombarst/Fraction";
import { HelpButtons } from "@/components/boombarst/HelpButtons";
import { KidButton } from "@/components/boombarst/KidButton";
import { useSpeaker } from "@/hooks/use-speaker";
import { ADDITION_QUESTIONS, ADDITION_RULE, additionAnswer, quarterCount, type AdditionQuestion } from "@/lib/addition";
import { useBoom } from "@/lib/boom-store";
import { sameFraction, type Fraction } from "@/lib/fractions";
import { cn } from "@/lib/utils";

const DESCRIPTION = "Put chapati pieces back together, make equal-sized pieces, and practise adding fractions with your buddy.";
export const Route = createFileRoute("/addition")({
  head: () => ({ meta: [
    { title: "Put pieces together — Boombarst" },
    { name: "description", content: DESCRIPTION },
    { property: "og:title", content: "Put pieces together — Boombarst" },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Addition,
});

const INTRO: AdditionQuestion = { id: 0, item: "Chapati", left: [1, 2], right: [1, 4], options: [] };
const INTRO_LINE = `Adding fractions means putting pieces back together! Here is a half and a quarter of one chapati. ${ADDITION_RULE} The same size, from the same whole. Tap the big half to make two quarters.`;

function Addition() {
  const { character, style, voice, setAdditionPractice, setSubject, setTopic } = useBoom();
  const { speak, stop, speaking } = useSpeaker();
  const [phase, setPhase] = useState<"intro" | "practice" | "done">("intro");
  const [index, setIndex] = useState(0);
  const [split, setSplit] = useState(false);
  const [combined, setCombined] = useState(false);
  const [solved, setSolved] = useState(false);
  const [missed, setMissed] = useState(false);
  const [score, setScore] = useState(0);
  const [line, setLine] = useState("To add fractions, the pieces must be the same. Tap the big half to make matching quarters.");
  const [audioLine, setAudioLine] = useState(INTRO_LINE);
  const question = phase === "intro" ? INTRO : ADDITION_QUESTIONS[index];

  useEffect(() => {
    setSubject("math");
    setTopic("fractions");
    speak(INTRO_LINE, voice);
    // The story begins once on entry; taps control subsequent narration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!question) return null;
  const answer = additionAnswer(question);
  const mismatch = question.left[1] !== question.right[1];
  const needsSplit = mismatch && !split;
  const say = (text: string, shown = text) => { setLine(shown); setAudioLine(text); speak(text, voice); };
  const cut = () => {
    if (!needsSplit) return;
    setSplit(true);
    if (phase === "intro") {
      setCombined(true);
      say("Look! The half is now two quarters. One quarter, plus one quarter, plus one quarter makes three quarters. The empty piece still belongs to our whole chapati!", "Three matching quarters. The outline shows our whole chapati.");
    } else say("Now the pieces match! Two quarters and one quarter. Put them together and count.");
  };
  const startPractice = () => {
    setPhase("practice"); setIndex(0); setScore(0); setSplit(false); setCombined(false); setSolved(false); setMissed(false);
    say("Let's practise! Put these two chapati quarters together, then count the coloured pieces.");
  };
  const choose = (value: Fraction) => {
    if (!combined || solved) return;
    if (sameFraction(value, answer)) {
      setSolved(true);
      if (!missed) setScore((s) => s + 1);
      say(answer[0] === 4 ? "Wonderful! Four quarters make one whole. You put it all back together!" : `Spot on! ${answer[0]} quarters out of four equal pieces in the whole.`);
    } else {
      setMissed(true);
      say("Almost! Look at the whole and count the coloured quarters. Try again.");
    }
  };
  const next = () => {
    const following = ADDITION_QUESTIONS[index + 1];
    if (!following) {
      setPhase("done");
      setAdditionPractice({ firstTryCorrect: score, total: ADDITION_QUESTIONS.length, finished: true });
      say("You kept trying and put the pieces together! Let's look at what you learnt today, and try two fun activities away from the screen.");
      return;
    }
    setIndex((i) => i + 1); setSplit(false); setCombined(false); setSolved(false); setMissed(false);
    say(following.left[1] !== following.right[1]
      ? `${ADDITION_RULE} This mandazi has a big half and a small quarter. Tap the half to make matching quarters.`
      : `Let's put the ${following.item.toLowerCase()} pieces together. Then count the coloured quarters.`);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 pb-44 pt-6">
      <p className="font-display text-lg font-semibold text-coral-shade">Math · Adding fractions</p>
      <h1 className="text-3xl font-bold text-ink sm:text-4xl">Put pieces together</h1>
      {phase === "practice" && <p className="mt-2 font-semibold text-muted-foreground">{index + 1} of 5</p>}
      <div className="mt-6 grid items-center gap-6 md:grid-cols-[220px_1fr]">
        <aside className="flex items-center gap-3 md:flex-col">
          <div className="h-40 w-28 shrink-0 md:h-60 md:w-44"><BuddyFigure character={character} style={style} talking={speaking} offering={phase !== "done"} calm className="h-full" /></div>
          <div className="flex-1 md:w-full">
            <p className="text-lg font-semibold text-ink" aria-live="polite">{line}</p>
            <KidButton variant="soft" size="icon" aria-label="Hear it again" className="mt-3" onClick={() => speak(audioLine, voice)}><Volume2 /></KidButton>
          </div>
        </aside>
        <section className="min-w-0 border-t-2 border-border py-6 md:border-t-0 md:border-l-2 md:pl-8">
          {phase === "done" ? (
            <div className="text-center">
              <div className="flex justify-center gap-2" aria-label={`${score} stars`}>{ADDITION_QUESTIONS.map((q, i) => <Star key={q.id} className={cn("size-10", i < score ? "fill-sunny text-sunny-shade" : "text-border")} />)}</div>
              <h2 className="mt-5 text-3xl font-bold text-ink">You put the pieces together!</h2>
              <p className="mt-2 text-lg text-muted-foreground">{score} of 5 right on the first try.</p>
              <KidButton asChild variant="sunny" className="mt-6 h-auto min-h-14 py-3 text-center"><Link to="/learnt">What I learnt today <ArrowRight /></Link></KidButton>
              <div className="mt-5"><KidButton variant="soft" onClick={startPractice}><RotateCcw /> Play again</KidButton></div>
            </div>
          ) : (
            <>
              <div className="mb-5 flex flex-wrap items-center justify-center gap-4 text-2xl font-bold text-ink" aria-label={split && mismatch ? "One quarter plus one quarter plus one quarter" : `${question.left[0]} out of ${question.left[1]} plus ${question.right[0]} out of ${question.right[1]}`}>
                {split && mismatch ? <><FractionLabel value={[1, 4]} /><span>+</span><FractionLabel value={[1, 4]} /><span>+</span><FractionLabel value={[1, 4]} /></> : <><FractionLabel value={question.left} /><span>+</span><FractionLabel value={question.right} /></>}
                {solved && <><span>=</span><FractionLabel value={answer} />{answer[0] === 4 && <span className="text-lg">1 whole!</span>}</>}
              </div>
              <AdditionWhole question={question} split={split} combined={combined} onSplit={cut} />
              <p className="mt-3 text-center text-base font-semibold text-muted-foreground">{needsSplit ? "Tap the big half" : "One whole, with all its pieces"}</p>
              {phase === "intro" ? (
                <div className="mt-6 text-center">
                  {!split ? <KidButton variant="sky" onClick={cut}>Make the pieces match</KidButton> : <KidButton variant="sunny" onClick={startPractice}>Let's practise! <ArrowRight /></KidButton>}
                </div>
              ) : (
                <div className="mt-6 text-center">
                  {needsSplit ? <KidButton variant="sky" onClick={cut}>Split the half</KidButton> : !combined ? <KidButton variant="sunny" onClick={() => { setCombined(true); say("How many coloured quarters are there in the whole?"); }}>Put pieces together</KidButton> : (
                    <>
                      <p className="mb-4 text-xl font-bold text-ink">How much of the whole?</p>
                      <div className="grid grid-cols-3 gap-3">{question.options.map((option) => <KidButton key={option.join("/")} variant={solved && sameFraction(option, answer) ? "leaf" : "soft"} className="h-24 px-3 text-3xl" disabled={solved} onClick={() => choose(option)} aria-label={`${option[0]} out of ${option[1]}`}><FractionLabel value={option} /></KidButton>)}</div>
                    </>
                  )}
                  {solved && <KidButton variant="leaf" className="mt-6" onClick={next}>{index === 4 ? "See my stars" : "Next"}<ArrowRight /></KidButton>}
                </div>
              )}
            </>
          )}
        </section>
      </div>
      <HelpButtons where="Practice · Adding fractions" onPause={stop} docked />
    </main>
  );
}