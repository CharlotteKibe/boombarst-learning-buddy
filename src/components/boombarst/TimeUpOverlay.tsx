import { Link, useRouterState } from "@tanstack/react-router";
import { PartyPopper, UsersRound } from "lucide-react";

import { useBoom, useSessionTimer } from "@/lib/boom-store";
import { isParentArea } from "@/lib/parent-access";

import { BuddyFigure } from "./BuddyFigure";
import { KidButton } from "./KidButton";

export function TimeUpOverlay() {
  const { remaining, started } = useSessionTimer();
  const { character, style, beginNewSession } = useBoom();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  if (!started || remaining > 0 || isParentArea(pathname)) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md animate-pop-in rounded-[2.5rem] border-4 border-border bg-sunrise p-8 text-center shadow-soft">
        <div className="mx-auto h-48 w-40 animate-bob"><BuddyFigure character={character} style={style} className="h-full" /></div>
        <h2 className="mt-2 flex items-center justify-center gap-2 text-3xl font-bold text-ink"><PartyPopper className="size-8 text-coral" /> Great work today!</h2>
        <p className="mt-2 text-lg text-ink/80">Your 30 minutes are done. Time to rest your eyes and play outside!</p>
        <KidButton asChild variant="sunny" className="mt-6 w-full"><Link to="/parent"><UsersRound /> Show a grown-up</Link></KidButton>
        <KidButton variant="soft" size="sm" className="mt-4" onClick={beginNewSession}>Grown-up: start a new session</KidButton>
      </div>
    </div>
  );
}
