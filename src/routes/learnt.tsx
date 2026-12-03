import { Link, createFileRoute } from "@tanstack/react-router";
import { RotateCcw, UserRound, Volume2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { BuddyFigure } from "@/components/boombarst/BuddyFigure";
import { Celebration } from "@/components/boombarst/Celebration";
import { HelpButtons } from "@/components/boombarst/HelpButtons";
import { KidButton } from "@/components/boombarst/KidButton";
import { OfflineActivities } from "@/components/boombarst/OfflineActivities";
import { useSpeaker } from "@/hooks/use-speaker";
import { ADDITION_RULE } from "@/lib/addition";
import { useBoom } from "@/lib/boom-store";
import { narrateRecap } from "@/lib/recap";

const DESCRIPTION = "Celebrate today's fraction discoveries and practise together offline with plate tracing and a square of quarters.";
export const Route = createFileRoute("/learnt")({
  head: () => ({ meta: [
    { title: "What I learnt today — Boombarst" },
    { name: "description", content: DESCRIPTION },
    { property: "og:title", content: "What I learnt today — Boombarst" },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Learnt,
});

function Learnt() {
  const { character, style, voice, sharedChapati, practice, additionPractice } = useBoom();
  const { speak, stop, speaking } = useSpeaker();
  const [visible, setVisible] = useState(0);
  const [waving, setWaving] = useState(false);
  const [settled, setSettled] = useState(false);
  const [replay, setReplay] = useState(0);
  const cancel = useRef<(() => void) | null>(null);
  const discoveries = useMemo(() => [
    ...(sharedChapati || practice?.finished ? ["A fraction is part of one whole.", "We share the whole in equal pieces."] : []),
    ...(additionPractice?.finished ? [ADDITION_RULE, "Four quarters make one whole!"] : []),
  ], [sharedChapati, practice?.finished, additionPractice?.finished]);

  useEffect(() => {
    if (!discoveries.length) return;
    setVisible(0);
    setWaving(false);
    setSettled(false);
    // Previous screen speech cancels on unmount, before this narration begins.
    const timer = window.setTimeout(() => {
      cancel.current = narrateRecap({
        points: discoveries,
        speak: (text, options) => speak(text, voice, options),
        reveal: (count) => setVisible((previous) => Math.max(previous, count)),
        farewell: setWaving,
        settled: () => setSettled(true),
      });
    }, 120);
    return () => { window.clearTimeout(timer); cancel.current?.(); };
  }, [discoveries, speak, voice, replay]);

  const pauseNarration = () => { cancel.current?.(); stop(); setWaving(false); };
  return (
    <main className="mx-auto max-w-5xl px-4 pb-44 pt-6">
      {discoveries.length > 0 && !settled && <Celebration key={replay} />}
      <h1 className="text-3xl font-bold text-ink sm:text-4xl">What I learnt today</h1>
      <section className="my-6 flex flex-col items-center gap-5 border-b-2 border-border pb-6 sm:flex-row">
        <div className="flex shrink-0 flex-col items-center gap-3">
          <div className="h-52 w-36"><BuddyFigure character={character} style={style} calm talking={speaking} waving={waving} className="h-full" /></div>
          <KidButton variant="soft" size="icon" aria-label="Hear today's learning again" onClick={() => { pauseNarration(); setReplay((value) => value + 1); }}><Volume2 /></KidButton>
        </div>
        <div className="min-w-0 flex-1 self-stretch">
          {discoveries.length ? <ol className="space-y-2" aria-live="polite">{discoveries.map((line, index) => (
            <li key={`${replay}-${line}`} className="min-h-16 py-2">
              {index < visible && <div className="discovery-enter flex items-start gap-3 border-b border-border pb-3 text-lg font-semibold text-ink">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sunny font-display text-xl" aria-hidden="true">{index + 1}</span>
                <span className="pt-1">{line}</span>
              </div>}
            </li>
          ))}</ol> : <p className="text-lg text-ink">Let's explore fractions with your buddy!</p>}
        </div>
      </section>
      <h2 className="mb-4 text-2xl font-bold text-ink">Try it away from the screen</h2>
      <OfflineActivities />
      <div className="mt-8 flex flex-wrap gap-4">
        <KidButton asChild variant="sky"><Link to="/parent"><UserRound /> Show my grown-up</Link></KidButton>
        <KidButton asChild variant="soft"><Link to="/addition"><RotateCcw /> Play again</Link></KidButton>
      </div>
      <HelpButtons where="Practice · What I learnt today" onPause={pauseNarration} docked />
    </main>
  );
}
