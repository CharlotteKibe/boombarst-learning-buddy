import { Link, createFileRoute } from "@tanstack/react-router";
import { RotateCcw, UserRound, Volume2 } from "lucide-react";
import { useEffect } from "react";

import { BuddyFigure } from "@/components/boombarst/BuddyFigure";
import { HelpButtons } from "@/components/boombarst/HelpButtons";
import { KidButton } from "@/components/boombarst/KidButton";
import { OfflineActivities } from "@/components/boombarst/OfflineActivities";
import { useSpeaker } from "@/hooks/use-speaker";
import { ADDITION_RULE } from "@/lib/addition";
import { useBoom } from "@/lib/boom-store";
import { OFFLINE_ACTIVITIES } from "@/lib/offline";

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
  const discoveries = [
    ...(sharedChapati || practice?.finished ? ["A fraction is part of one whole.", "We share the whole in equal pieces."] : []),
    ...(additionPractice?.finished ? [ADDITION_RULE, "Four quarters make one whole!"] : []),
  ];
  const welcome = "Well done! Now it's time for a break from the screen. Try these two activities with a grown-up when you feel ready.";
  useEffect(() => { speak(welcome, voice); }, [speak, voice]);
  const read = () => speak([welcome, ...discoveries, ...OFFLINE_ACTIVITIES.flatMap((a) => [a.title, ...a.steps])].join(" "), voice);
  return (
    <main className="mx-auto max-w-5xl px-4 pb-44 pt-6">
      <h1 className="text-3xl font-bold text-ink sm:text-4xl">What I learnt today</h1>
      <section className="my-6 flex items-center gap-5 border-b-2 border-border pb-6">
        <div className="h-44 w-32 shrink-0"><BuddyFigure character={character} style={style} calm talking={speaking} className="h-full" /></div>
        <div className="min-w-0">
          {discoveries.length ? <ul className="space-y-2 text-lg font-semibold text-ink">{discoveries.map((line) => <li key={line}>{line}</li>)}</ul> : <p className="text-lg text-ink">Let's explore fractions with your buddy!</p>}
          <KidButton variant="soft" size="icon" aria-label="Read today's learning and offline activities aloud" className="mt-4" onClick={read}><Volume2 /></KidButton>
        </div>
      </section>
      <h2 className="mb-4 text-2xl font-bold text-ink">Try it away from the screen</h2>
      <OfflineActivities />
      <div className="mt-8 flex flex-wrap gap-4">
        <KidButton asChild variant="sky"><Link to="/parent"><UserRound /> Show my grown-up</Link></KidButton>
        <KidButton asChild variant="soft"><Link to="/addition"><RotateCcw /> Play again</Link></KidButton>
      </div>
      <HelpButtons where="Practice · What I learnt today" onPause={stop} docked />
    </main>
  );
}