import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Ban,
  BookOpen,
  Check,
  Clock,
  EyeOff,
  Leaf,
  Lock,
  Palette,
  RotateCcw,
  Star,
  UsersRound,
  ArrowRight,
  MessageCircle,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { HelplineBanner } from "@/components/boombarst/HelplineBanner";
import { KidButton } from "@/components/boombarst/KidButton";
import { OfflineActivities } from "@/components/boombarst/OfflineActivities";
import { ChangePinDialog, ParentGate } from "@/components/boombarst/ParentGate";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { useBoom, useSessionTimer } from "@/lib/boom-store";
import { MASTERY_NOTES, MASTERY_STEPS, masteryLevel } from "@/lib/mastery";
import { clearParentPin } from "@/lib/parent-pin";
import { SESSION_LIMIT_SECONDS, formatClock } from "@/lib/session";
import { cn } from "@/lib/utils";
import { useParentAccess } from "@/lib/parent-access";
import { CONVERSATIONS } from "@/lib/conversations";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/parent")({
  head: () => ({
    meta: [
      { title: "Parent Hub — Boombarst" },
      { name: "description", content: "A PIN-protected look at today's learning, green-leaf help requests, offline activities, and Kenya's 116 child helpline." },
      { property: "og:title", content: "Parent Hub — Boombarst" },
      { property: "og:description", content: "A PIN-protected look at today's learning, green-leaf help requests, offline activities, and Kenya's 116 child helpline." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ParentHub,
});

function Card({ title, icon, children, className }: { title: string; icon: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-[2rem] border-4 border-border bg-card p-6 shadow-soft", className)}>
      <h2 className="flex items-center gap-2 text-xl font-semibold text-ink">{icon}{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function MasteryJourney({ level }: { level: number }) {
  return (
    <div className="mt-5">
      <ol className="grid grid-cols-4 gap-2" aria-label={`Learning journey: ${MASTERY_NOTES[level]}`}>
        {MASTERY_STEPS.map((step, index) => {
          const number = index + 1;
          return <li key={step} className={cn("rounded-2xl border-2 px-2 py-3 text-center", number === level ? "border-sunny-shade bg-sunny" : number < level ? "border-leaf/30 bg-mint" : "border-border bg-muted")}>
            <span className="mx-auto grid size-7 place-items-center rounded-full bg-card font-display font-bold text-ink">{number < level ? <Check className="size-4 text-leaf-shade" /> : number}</span>
            <span className="mt-1 block text-xs font-bold text-ink sm:text-sm">{step}{number === 4 && " ★"}</span>
          </li>;
        })}
      </ol>
      <p className="mt-3 text-sm font-semibold text-muted-foreground">{MASTERY_NOTES[level]}</p>
    </div>
  );
}

function ParentHub() {
  const {
    subject, topic, practice, additionPractice, bonusPractice, sharedChapati,
    helpEvents, clearHelpEvents, restoredElapsed, resetAll,
  } = useBoom();
  const { elapsed } = useSessionTimer();
  const { unlocked, unlock, lock } = useParentAccess();
  const [changePin, setChangePin] = useState(false);
  if (!unlocked) return <ParentGate onUnlock={unlock} />;

  const shownElapsed = restoredElapsed ?? elapsed;
  const shownRemaining = Math.max(0, SESSION_LIMIT_SECONDS - shownElapsed);
  const level = masteryLevel({ sharedChapati, practice, additionPractice, bonusPractice });
  const learnt = sharedChapati || practice?.finished || additionPractice?.finished || bonusPractice?.finished;

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-6">
      <div className="rounded-[2.5rem] bg-sunrise p-6 sm:p-8">
        <p className="flex items-center gap-2 font-display text-lg font-semibold text-coral-shade"><UsersRound className="size-6" /> For grown-ups</p>
        <h1 className="mt-1 text-3xl font-bold text-ink sm:text-4xl">Parent Hub — Welcome, Grown-Ups</h1>
        <p className="mt-2 max-w-3xl text-lg text-ink/80">A quick look at today’s learning and ways to practise together. The latest handoff stays on this device until a new session begins or you clear it.</p>
      </div>

      <HelplineBanner />

      <section className="mt-6 border-y-2 border-border py-7 sm:py-8" aria-labelledby="conversations-heading">
        <div className="flex items-start gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-peach text-coral-shade"><MessageCircle className="size-6" /></span>
          <div>
            <h2 id="conversations-heading" className="text-2xl font-semibold text-ink sm:text-3xl">{CONVERSATIONS.title}</h2>
            <p className="mt-2 text-lg font-semibold text-primary">{CONVERSATIONS.subtitle}</p>
          </div>
        </div>
        <p className="mt-4 max-w-3xl text-lg text-muted-foreground">{CONVERSATIONS.description}</p>
        <p className="mt-3 text-sm text-muted-foreground">Welcoming a New Baby · Big Feelings · Body Boundaries</p>
        <Button asChild size="lg" className="mt-5 min-h-11"><Link to="/conversation-guides">Explore Guides <ArrowRight /></Link></Button>
      </section>

      <div className="mt-6 grid items-start gap-6 md:grid-cols-2">
        <Card title="Time today" icon={<Clock className="size-6 text-coral" />}>
          <p className="font-display text-5xl font-bold tabular-nums text-ink">{formatClock(shownElapsed)}</p>
          <p className="text-muted-foreground">used of {formatClock(SESSION_LIMIT_SECONDS)} daily limit</p>
          <Progress value={(shownElapsed / SESSION_LIMIT_SECONDS) * 100} className="mt-4 h-4 bg-muted" />
          <p className="mt-2 text-sm font-semibold text-muted-foreground">{formatClock(shownRemaining)} left — the app pauses automatically at 30:00.</p>
        </Card>

        <Card title="Lesson & practice" icon={<BookOpen className="size-6 text-leaf-shade" />}>
          <p className="text-lg font-bold text-ink">Math — Fractions</p>
          <p className="text-sm text-muted-foreground">Whole-to-part & addition</p>
          <MasteryJourney level={level} />
          <div className="mt-4 space-y-2 rounded-2xl bg-muted p-4 text-sm font-semibold text-ink">
            <p>{practice?.finished ? `Fraction recognition: ${practice.firstTryCorrect} of ${practice.total} first-try stars.` : "Fraction recognition: not finished yet."}</p>
            <p>{additionPractice?.finished ? `Adding fractions: ${additionPractice.firstTryCorrect} of ${additionPractice.total} first-try stars.` : "Adding fractions: not finished yet."}</p>
            {bonusPractice?.finished && <p className="flex items-center gap-1"><Star className="size-4 fill-sunny text-sunny-shade" /> Star Explorer: {bonusPractice.firstTryCorrect} of {bonusPractice.total} first-try stars.</p>}
          </div>
          <Dialog>
            <DialogTrigger asChild><KidButton variant="soft" size="sm" className="mt-4 h-auto min-h-11 w-full whitespace-normal py-2"><Palette /> Tap for exercises to practise with your child offline.</KidButton></DialogTrigger>
            <DialogContent className="max-h-[85vh] max-w-4xl overflow-y-auto rounded-[2rem] border-4 border-border bg-card">
              <DialogHeader><DialogTitle className="text-3xl text-ink">Practice together offline</DialogTitle><DialogDescription className="text-base">Two simple activities to consolidate today’s fraction learning.</DialogDescription></DialogHeader>
              <div className="text-lg text-ink">
                <h3 className="font-bold">What your child learnt today</h3>
                {learnt ? <ul className="mt-2 list-disc space-y-2 pl-5">
                  {(sharedChapati || practice?.finished) && <li>Fractions are equal parts of one whole; halves and quarters fit back into the whole.</li>}
                  {practice?.finished && <li>Recognised halves, quarters, thirds, fifths and sixths in five practice questions.</li>}
                  {additionPractice?.finished && <li>Made matching pieces, added fractions, and put four quarters together to make one whole.</li>}
                  {bonusPractice?.finished && <li>Explored sixths and eighths with an orange, ugali and watermelon.</li>}
                </ul> : <p className="mt-2 text-muted-foreground">No fraction activity completed yet. These two activities are ready to try together.</p>}
              </div>
              <OfflineActivities parent />
            </DialogContent>
          </Dialog>
        </Card>

        <Card title="Grown-up help requests" icon={<Leaf className="size-6 text-leaf" />}>
          {helpEvents.length === 0 ? <p className="text-muted-foreground">No green leaf presses waiting to be seen.</p> : <>
            <p className="mb-2 font-semibold text-ink">Green leaf taps: {helpEvents.length}</p>
            <ul className="divide-y-2 divide-border">
              {helpEvents.map((event) => <li key={event.id} className="flex items-center gap-3 py-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-leaf"><Leaf className="size-5 text-on-color" /></span>
                <div className="flex-1"><p className="font-semibold text-ink">Asked a grown-up for help</p><p className="text-sm text-muted-foreground">During {event.where}</p></div>
                <time className="font-display font-semibold tabular-nums text-ink">{event.at.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>
              </li>)}
            </ul>
            <KidButton variant="soft" size="sm" className="mt-4" onClick={clearHelpEvents}><Check /> Mark as seen</KidButton>
          </>}
        </Card>

        <Card title="Privacy promise" icon={<Lock className="size-6 text-leaf-shade" />}>
          <ul className="space-y-3">
            <PrivacyItem icon={<Ban className="size-5" />} text="Zero ads, ever." />
            <PrivacyItem icon={<EyeOff className="size-5" />} text="Latest session only — on this device, never sent." />
            <PrivacyItem icon={<UsersRound className="size-5" />} text="No account or sign-in for kids." />
            <PrivacyItem icon={<Clock className="size-5" />} text="Sessions stop at 30 minutes." />
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <KidButton variant="soft" size="sm" onClick={() => setChangePin(true)}>Change PIN</KidButton>
            <KidButton variant="soft" size="sm" onClick={() => { resetAll(); clearParentPin(); lock(); }}><RotateCcw /> Clear all & start fresh</KidButton>
          </div>
        </Card>
      </div>
      <ChangePinDialog open={changePin} onOpenChange={setChangePin} />
    </main>
  );
}

function PrivacyItem({ icon, text }: { icon: ReactNode; text: string }) {
  return <li className="flex items-center gap-3 font-semibold text-ink"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint text-leaf-shade">{icon}</span>{text}</li>;
}
