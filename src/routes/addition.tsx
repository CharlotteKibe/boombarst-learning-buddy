import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, RotateCcw, Sparkles, Star, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";

import { AdditionWhole } from "@/components/boombarst/AdditionWhole";
import { BuddyFigure } from "@/components/boombarst/BuddyFigure";
import { FractionLabel } from "@/components/boombarst/Fraction";
import { HelpButtons } from "@/components/boombarst/HelpButtons";
import { KidButton } from "@/components/boombarst/KidButton";
import { useSpeaker } from "@/hooks/use-speaker";
import { playApplause } from "@/lib/applause";
import {
  ADDITION_QUESTIONS,
  ADDITION_RULE,
  BONUS_QUESTIONS,
  additionAnswer,
  additionParts,
  pieceCount,
  type AdditionQuestion,
} from "@/lib/addition";
import { useBoom } from "@/lib/boom-store";
import { sameFraction, type Fraction } from "@/lib/fractions";
import { cn } from "@/lib/utils";

const DESCRIPTION = "Put chapati pieces back together, make equal-sized pieces, and explore adding fractions with familiar Kenyan foods.";
export const Route = createFileRoute("/addition")({
  head: () => ({ meta: [
    { title: "Adding fractions — Boombarst" },
    { name: "description", content: DESCRIPTION },
    { property: "og:title", content: "Adding fractions — Boombarst" },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Addition,
});

const INTRO: AdditionQuestion = { id: 0, item: "Chapati", left: [1, 2], right: [1, 4], options: [] };
const INTRO_LINE = `Adding fractions means putting pieces back together! Here is a half and a quarter of one chapati. ${ADDITION_RULE} The same size, from the same whole. Tap the big half to make two quarters.`;
const COUNT_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight"];
const countWord = (count: number) => COUNT_WORDS[count] ?? String(count);
const pieceName = (parts: number, count = 1) => {
  const name = parts === 4 ? "quarter" : parts === 6 ? "sixth" : parts === 8 ? "eighth" : "piece";
  return `${name}${count === 1 ? "" : "s"}`;
};

type Phase = "intro" | "practice" | "done" | "bonus" | "bonusDone";

function Addition() {
  const { character, style, voice, setAdditionPractice, setBonusPractice, setSubject, setTopic } = useBoom();
  const { speak, stop, speaking } = useSpeaker();
  const [phase, setPhase] = useState<Phase>("intro");
  const [index, setIndex] = useState(0);
  const [split, setSplit] = useState(false);
  const [combined, setCombined] = useState(false);
  const [solved, setSolved] = useState(false);
  const [missed, setMissed] = useState(false);
  const [score, setScore] = useState(0);
  const [audioLine, setAudioLine] = useState(INTRO_LINE);
  const bonus = phase === "bonus" || phase === "bonusDone";
  const questions = bonus ? BONUS_QUESTIONS : ADDITION_QUESTIONS;
  const question = phase === "intro" ? INTRO : questions[index];

  useEffect(() => {
    setSubject("math");
    setTopic("fractions");
    speak(INTRO_LINE, voice);
    // The story begins once on entry; taps control subsequent narration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!question) return null;
  const answer = additionAnswer(question);
  const parts = additionParts(question);
  const leftCount = pieceCount(question.left, parts);
  const rightCount = pieceCount(question.right, parts);
  const mismatch = question.left[1] !== question.right[1];
  const needsSplit = mismatch && !split;
  const finished = phase === "done" || phase === "bonusDone";
  const say = (text: string) => { setAudioLine(text); speak(text, voice); };

  const cut = () => {
    if (!needsSplit) return;
    setSplit(true);
    if (phase === "intro") {
      setCombined(true);
      say("Look! The half is now two quarters. One quarter, plus one quarter, plus one quarter makes three quarters!");
    } else {
      say(`Now the pieces match! ${countWord(leftCount)} ${pieceName(parts, leftCount)} and ${countWord(rightCount)} ${pieceName(parts, rightCount)}. Put them together and count.`);
    }
  };

  const resetRound = () => {
    setIndex(0); setScore(0); setSplit(false); setCombined(false); setSolved(false); setMissed(false);
  };

  const startPractice = () => {
    resetRound();
    setPhase("practice");
    say("Let's practise! Tap the yellow button to put these two chapati quarters together, then count the coloured pieces.");
  };

  const startBonus = () => {
    resetRound();
    setPhase("bonus");
    say("Star Explorer time! Three bonus challenges. First, this orange has a third and a sixth. Make the bigger piece match, then put them together.");
  };

  const choose = (value: Fraction) => {
    if (!combined || solved) return;
    if (sameFraction(value, answer)) {
      setSolved(true);
      if (!missed) setScore((s) => s + 1);
      say(answer[0] === answer[1]
        ? "Wonderful! The pieces make one whole. You put it all back together!"
        : `Good job! ${countWord(answer[0])} ${pieceName(parts, answer[0])} out of ${parts} equal pieces in the whole.`);
    } else {
      setMissed(true);
      say(`Almost! Look at the whole and count the coloured ${pieceName(parts, 2)}. Try again.`);
    }
  };

  const next = () => {
    const following = questions[index + 1];
    if (!following) {
      if (phase === "bonus") {
        setPhase("bonusDone");
        setBonusPractice({ firstTryCorrect: score, total: BONUS_QUESTIONS.length, finished: true });
        say("Star Explorer complete! You made matching pieces with sixths and eighths. Let's celebrate what you learnt today.");
      } else {
        setPhase("done");
        setAdditionPractice({ firstTryCorrect: score, total: ADDITION_QUESTIONS.length, finished: true });
        playApplause();
        say("Fantastic job, super star! You kept trying and put all the pieces back together. Would you like to unlock extra stars in our Star Explorer section?");
      }
      return;
    }
    setIndex((i) => i + 1); setSplit(false); setCombined(false); setSolved(false); setMissed(false);
    say(following.left[1] !== following.right[1]
      ? `${ADDITION_RULE} This ${following.item.toLowerCase()} has one bigger piece and one smaller piece. Tap the bigger piece to make them match.`
      : `Let's put the ${following.item.toLowerCase()} pieces together. Then count the coloured ${pieceName(additionParts(following), 2)}.`);
  };

  const expanded: Fraction[] = [
    ...Array.from({ length: leftCount }, (): Fraction => [1, parts]),
    ...Array.from({ length: rightCount }, (): Fraction => [1, parts]),
  ];

  return (
    <main className="mx-auto max-w-5xl px-4 pb-44 pt-6">
      <p className="font-display text-lg font-semibold text-coral-shade">Math · Adding fractions</p>
      <h1 className="text-3xl font-bold text-ink sm:text-4xl">{bonus ? "Star Explorer" : "Put pieces together"}</h1>
      {(phase === "practice" || phase === "bonus") && <p className="mt-2 font-semibold text-muted-foreground">{index + 1} of {questions.length}</p>}
      <div className="mt-6 grid items-center gap-6 md:grid-cols-[220px_1fr]">
        <aside className="flex items-center gap-3 md:flex-col">
          <div className="h-40 w-28 shrink-0 md:h-60 md:w-44"><BuddyFigure character={character} style={style} talking={speaking} offering={!finished} calm className="h-full" /></div>
          <div className="flex-1 md:w-full">
            <KidButton variant="soft" size="icon" aria-label="Hear it again" className="mt-3" onClick={() => speak(audioLine, voice)}><Volume2 /></KidButton>
          </div>
        </aside>
        <section className="min-w-0 border-t-2 border-border py-6 md:border-t-0 md:border-l-2 md:pl-8">
          {finished ? (
            <div className="text-center">
              <div className="flex justify-center gap-2" aria-label={`${score} stars`}>{questions.map((q, i) => <Star key={q.id} className={cn("size-10", i < score ? "fill-sunny text-sunny-shade" : "text-border")} />)}</div>
              <h2 className="mt-5 text-3xl font-bold text-ink">{phase === "bonusDone" ? "Star Explorer complete!" : "You put the pieces together!"}</h2>
              <p className="mt-2 text-lg text-muted-foreground">{score} of {questions.length} right on the first try.</p>
              {phase === "done" ? (
                <>
                  <KidButton variant="sunny" className="mt-6 h-auto min-h-14 py-3" onClick={startBonus}><Sparkles /> Star Explorer bonus</KidButton>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <KidButton asChild variant="sky"><Link to="/learnt">Finish for today <ArrowRight /></Link></KidButton>
                    <KidButton variant="soft" onClick={startPractice}><RotateCcw /> Play again</KidButton>
                  </div>
                </>
              ) : (
                <>
                  <KidButton asChild variant="sunny" className="mt-6 h-auto min-h-14 py-3 text-center"><Link to="/learnt">What I learnt today <ArrowRight /></Link></KidButton>
                  <div className="mt-5"><KidButton variant="soft" onClick={startBonus}><RotateCcw /> Play bonus again</KidButton></div>
                </>
              )}
            </div>
          ) : (
            <>
              <div className="mb-5 flex flex-wrap items-center justify-center gap-4 text-2xl font-bold text-ink" aria-label={split && mismatch ? `${leftCount} plus ${rightCount} matching pieces` : `${question.left[0]} out of ${question.left[1]} plus ${question.right[0]} out of ${question.right[1]}`}>
                {split && mismatch ? expanded.map((fraction, i) => <span key={i} className="contents"><FractionLabel value={fraction} />{i + 1 < expanded.length && <span>+</span>}</span>) : <><FractionLabel value={question.left} /><span>+</span><FractionLabel value={question.right} /></>}
                {solved && <><span>=</span><FractionLabel value={answer} />{answer[0] === answer[1] && <span className="text-lg">1 whole!</span>}</>}
              </div>
              <AdditionWhole question={question} split={split} combined={combined} onSplit={cut} />
              {phase === "intro" ? (
                <div className="mt-6 text-center">
                  {!split ? <KidButton variant="sky" onClick={cut}>Make the pieces match</KidButton> : <KidButton variant="sunny" onClick={startPractice}>Let's practise! <ArrowRight /></KidButton>}
                </div>
              ) : (
                <div className="mt-6 text-center">
                  {needsSplit ? <KidButton variant="sky" onClick={cut}>Make matching pieces</KidButton> : !combined ? <KidButton variant="sunny" onClick={() => { setCombined(true); say(`How many coloured ${pieceName(parts, 2)} are there in the whole?`); }}>Put pieces together</KidButton> : (
                    <div className="grid grid-cols-3 gap-3">{question.options.map((option) => <KidButton key={option.join("/")} variant={solved && sameFraction(option, answer) ? "leaf" : "soft"} className="h-24 px-3 text-3xl" disabled={solved} onClick={() => choose(option)} aria-label={`${option[0]} out of ${option[1]}`}><FractionLabel value={option} /></KidButton>)}</div>
                  )}
                  {solved && <KidButton variant="leaf" className="mt-6" onClick={next}>{index === questions.length - 1 ? "See my stars" : "Next"}<ArrowRight /></KidButton>}
                </div>
              )}
            </>
          )}
        </section>
      </div>
      <HelpButtons where={bonus ? "Practice · Star Explorer" : "Practice · Adding fractions"} onPause={stop} docked />
    </main>
  );
}
