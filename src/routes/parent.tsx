import { createFileRoute } from "@tanstack/react-router";
import {
  Ban,
  BookOpen,
  Clock,
  EyeOff,
  Leaf,
  Lock,
  RotateCcw,
  Star,
  UserRound,
} from "lucide-react";
import type { ReactNode } from "react";

import { BuddyFigure } from "@/components/boombarst/BuddyFigure";
import { KidButton } from "@/components/boombarst/KidButton";
import { OfflineActivities } from "@/components/boombarst/OfflineActivities";
import { Progress } from "@/components/ui/progress";
import { useBoom, useSessionTimer } from "@/lib/boom-store";
import { voiceLabel as labelForVoice } from "@/lib/buddy";
import { SESSION_LIMIT_SECONDS, formatClock } from "@/lib/session";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/parent")({
  head: () => ({
    meta: [
      { title: "Parent View — Boombarst" },
      {
        name: "description",
        content:
          "See today's session at a glance: time used, lessons, practice stars and help requests. Nothing is stored.",
      },
      { property: "og:title", content: "Parent View — Boombarst" },
      {
        property: "og:description",
        content:
          "See today's session at a glance: time used, lessons, practice stars and help requests. Nothing is stored.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ParentView,
});

const SUBJECT_LABEL = {
  math: "Math",
  science: "Science",
  kiswahili: "Kiswahili",
  socialstudies: "Social Studies",
} as const;
const TOPIC_LABEL = {
  fractions: "Fractions",
  placevalue: "Place Value",
  numberlines: "Number lines",
} as const;

function Card({
  title,
  icon,
  children,
  className,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn("rounded-[2rem] border-4 border-border bg-card p-6 shadow-soft", className)}
    >
      <h2 className="flex items-center gap-2 text-xl font-semibold text-ink">
        {icon}
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function ParentView() {
  const { character, style, name, voice, subject, topic, practice, additionPractice, sharedChapati, helpEvents, resetAll } = useBoom();
  const { elapsed, remaining } = useSessionTimer();
  const voiceLabel = labelForVoice(voice);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-6">
      <div className="rounded-[2.5rem] bg-sunrise p-6 sm:p-8">
        <p className="font-display text-lg font-semibold text-coral-shade">For grown-ups</p>
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">Here's today's session</h1>
        <p className="mt-1 max-w-2xl text-lg text-ink/80">
          A quick look at what your child did. Everything here lives only on this screen and
          disappears when the tab is closed.
        </p>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card title="Time today" icon={<Clock className="size-6 text-coral" />}>
          <p className="font-display text-5xl font-bold tabular-nums text-ink">
            {formatClock(elapsed)}
          </p>
          <p className="text-muted-foreground">
            used of {formatClock(SESSION_LIMIT_SECONDS)} daily limit
          </p>
          <Progress value={(elapsed / SESSION_LIMIT_SECONDS) * 100} className="mt-4 h-4 bg-muted" />
          <p className="mt-2 text-sm font-semibold text-muted-foreground">
            {formatClock(remaining)} left — the app pauses automatically at 30:00.
          </p>
        </Card>

        <Card title="Learning buddy" icon={<UserRound className="size-6 text-sky-shade" />}>
          <div className="flex items-center gap-4">
            <div className="h-32 w-24 shrink-0 rounded-2xl bg-stage">
              <BuddyFigure character={character} style={style} className="h-full" />
            </div>
            <dl className="space-y-1">
              <div>
                <dt className="text-sm text-muted-foreground">Name</dt>
                <dd className="font-display text-xl font-bold text-ink">{name}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Voice</dt>
                <dd className="font-semibold text-ink">
                  {voiceLabel}
                </dd>
              </div>
            </dl>
          </div>
        </Card>

        <Card title="Lesson & practice" icon={<BookOpen className="size-6 text-leaf-shade" />}>
          <p className="text-ink">
            <span className="text-muted-foreground">Subject: </span>
            <strong>{subject ? SUBJECT_LABEL[subject] : "Not chosen yet"}</strong>
          </p>
          <p className="text-ink">
            <span className="text-muted-foreground">Topic: </span>
            <strong>{topic ? TOPIC_LABEL[topic] : "Not chosen yet"}</strong>
          </p>
          <div className="mt-4 rounded-2xl bg-muted p-4">
            {practice?.finished ? (
              <>
                <div className="flex gap-1">
                  {Array.from({ length: practice.total }, (_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "size-6",
                        i < practice.firstTryCorrect
                          ? "fill-sunny text-sunny-shade"
                          : "text-border",
                      )}
                    />
                  ))}
                </div>
                <p className="mt-2 font-semibold text-ink">
                  {practice.firstTryCorrect} of {practice.total} fraction questions right on the
                  first try
                </p>
              </>
            ) : (
              <p className="font-semibold text-muted-foreground">No practice round finished yet.</p>
            )}
          </div>
          {additionPractice?.finished && <p className="mt-3 font-semibold text-ink">Addition practice: {additionPractice.firstTryCorrect} of {additionPractice.total} right on the first try.</p>}
        </Card>

        <Card
          title="Grown-up help requests"
          icon={<Leaf className="size-6 text-leaf" />}
          className="md:col-span-2"
        >
          {helpEvents.length === 0 ? (
            <p className="text-muted-foreground">No green leaf presses yet.</p>
          ) : (
            <ul className="divide-y-2 divide-border">
              {helpEvents.map((e) => (
                <li key={e.id} className="flex items-center gap-3 py-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-leaf">
                    <Leaf className="size-5 text-on-color" />
                  </span>
                  <div className="flex-1">
                    <p className="font-semibold text-ink">Asked a grown-up for help</p>
                    <p className="text-sm text-muted-foreground">During {e.where}</p>
                  </div>
                  <time className="font-display font-semibold tabular-nums text-ink">
                    {e.at.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Privacy promise" icon={<Lock className="size-6 text-leaf-shade" />}>
          <ul className="space-y-3">
            <PrivacyItem icon={<Ban className="size-5" />} text="Zero ads, ever." />
            <PrivacyItem
              icon={<EyeOff className="size-5" />}
              text="Zero data stored — nothing is saved or sent."
            />
            <PrivacyItem
              icon={<UserRound className="size-5" />}
              text="No account or sign-in for kids."
            />
            <PrivacyItem icon={<Clock className="size-5" />} text="Sessions stop at 30 minutes." />
          </ul>
          <KidButton variant="soft" size="sm" className="mt-6 w-full" onClick={resetAll}>
            <RotateCcw /> Clear & start fresh
          </KidButton>
        </Card>
      </div>
      <section className="mt-8 border-t-2 border-border pt-8">
        <h2 className="text-2xl font-bold text-ink">Practice together offline</h2>
        <div className="my-4 text-lg text-ink">
          <h3 className="font-bold">What your child learnt today</h3>
          {sharedChapati || practice?.finished || additionPractice?.finished ? (
            <ul className="mt-2 list-disc space-y-2 pl-5">
              {(sharedChapati || practice?.finished) && <li>Fractions are equal parts of one whole; halves and quarters fit back into the whole.</li>}
              {practice?.finished && <li>Recognised halves, quarters, thirds, fifths and sixths in five practice questions.</li>}
              {additionPractice?.finished && <li>Added same-sized pieces from the same whole, split a half into two quarters, and put four quarters together to make one whole.</li>}
            </ul>
          ) : <p className="mt-2 text-muted-foreground">No fraction activity completed yet. These two activities are ready to try together.</p>}
        </div>
        <OfflineActivities parent />
      </section>
    </main>
  );
}

function PrivacyItem({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <li className="flex items-center gap-3 font-semibold text-ink">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint text-leaf-shade">
        {icon}
      </span>
      {text}
    </li>
  );
}
