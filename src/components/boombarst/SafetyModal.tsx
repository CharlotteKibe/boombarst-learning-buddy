import { ArrowLeft, Check, Phone, PhoneCall, Volume2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useSpeaker } from "@/hooks/use-speaker";
import { useBoom } from "@/lib/boom-store";
import {
  LEAF_SCRIPT,
  SHIELD_SCRIPT,
  SHIELD_START,
  isQuiet,
  nextShield,
  type ShieldAction,
  type ShieldState,
} from "@/lib/safety-flow";
import { cn } from "@/lib/utils";

import { BuddyFigure } from "./BuddyFigure";
import { KidButton } from "./KidButton";

interface ModalProps {
  open: boolean;
  onClose: () => void;
}

/** The active buddy, animated while it talks. */
function BuddyPanel({ talking }: { talking: boolean }) {
  const { character, style, name } = useBoom();
  return (
    <div className="mx-auto flex w-full flex-col items-center rounded-[2rem] bg-stage px-3 pb-3 pt-2">
      <div className="h-36 w-28 animate-bob sm:h-56 sm:w-40">
        <BuddyFigure character={character} style={style} talking={talking} className="h-full" />
      </div>
      <p className="font-display text-lg font-bold text-ink">{name}</p>
    </div>
  );
}

function Shell({
  open,
  onClose,
  talking,
  lockOutside = false,
  children,
}: ModalProps & { talking: boolean; lockOutside?: boolean; children: ReactNode }) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        aria-describedby={undefined}
        onInteractOutside={(e) => lockOutside && e.preventDefault()}
        className="max-h-[92vh] w-[94vw] max-w-2xl overflow-y-auto rounded-3xl border-4 border-border bg-card p-5 sm:p-7"
      >
        <div className="grid items-center gap-5 sm:grid-cols-[180px_1fr]">
          <BuddyPanel talking={talking} />
          <div className="flex flex-col gap-4">{children}</div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Said({ text, onReplay }: { text: string; onReplay?: (() => void) | undefined }) {
  return (
    <div className="flex items-start gap-3">
      <DialogTitle className="flex-1 font-display text-xl font-bold leading-snug text-ink sm:text-2xl">
        {text}
      </DialogTitle>
      {onReplay && (
        <button
          type="button"
          onClick={onReplay}
          aria-label="Hear it again"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-sky/30 text-sky-shade transition hover:bg-sky/50"
        >
          <Volume2 className="size-5" />
        </button>
      )}
    </div>
  );
}

/* ---------------- Green leaf: ask a grown-up nearby ---------------- */

export function LeafHelp({ open, onClose }: ModalProps) {
  const { voice } = useBoom();
  const { speak, stop, speaking } = useSpeaker();

  useEffect(() => {
    if (open) speak(LEAF_SCRIPT, voice);
    else stop();
  }, [open, voice, speak, stop]);

  const done = () => {
    stop();
    onClose();
  };

  return (
    <Shell open={open} onClose={done} talking={speaking}>
      <Said text={LEAF_SCRIPT} onReplay={() => speak(LEAF_SCRIPT, voice)} />
      <KidButton variant="leaf" size="lg" className="w-full sm:w-fit" onClick={done}>
        Keep Going
      </KidButton>
    </Shell>
  );
}

/* ---------------- Red shield: private help pathway (never logged) ---------------- */

function Choice({
  n,
  children,
  tone,
  onClick,
}: {
  n: number;
  children: ReactNode;
  tone: "shield" | "soft" | "sky";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "chunky flex w-full items-center gap-3 rounded-3xl border-4 px-4 py-3 text-left font-display text-lg font-semibold sm:text-xl",
        tone === "shield" && "border-shield bg-shield text-on-color [--chunk:var(--shield-shade)]",
        tone === "soft" && "border-border bg-card text-ink [--chunk:var(--border)]",
        tone === "sky" && "border-sky bg-sky/30 text-ink [--chunk:var(--sky-shade)]",
      )}
    >
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full font-bold",
          tone === "shield" ? "bg-card text-shield-shade" : "bg-muted text-ink",
        )}
      >
        {n}
      </span>
      {children}
    </button>
  );
}

function YesNo({ yes, no, onAnswer }: { yes: string; no: string; onAnswer: (yes: boolean) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <KidButton variant="sky" size="lg" className="w-full" onClick={() => onAnswer(true)}>
        {yes}
      </KidButton>
      <KidButton variant="soft" size="lg" className="w-full" onClick={() => onAnswer(false)}>
        {no}
      </KidButton>
    </div>
  );
}

function CallCard({ label, icon }: { label: string; icon: ReactNode }) {
  return (
    <div className="flex items-center gap-4 rounded-3xl border-4 border-border bg-mint p-4">
      <span className="grid size-14 shrink-0 animate-pulse place-items-center rounded-full bg-leaf text-on-color">
        {icon}
      </span>
      <div>
        <p className="font-display text-2xl font-bold text-ink">Childline 116</p>
        <p className="font-semibold text-ink/70">{label}</p>
      </div>
    </div>
  );
}

export function ShieldHelp({ open, onClose }: ModalProps) {
  const { voice } = useBoom();
  const { speak, stop, speaking } = useSpeaker();
  const [state, setState] = useState<ShieldState>(SHIELD_START);
  const quiet = isQuiet(state);
  const text = SHIELD_SCRIPT[state.step];

  useEffect(() => {
    if (!open || quiet) {
      stop();
      return;
    }
    speak(text, voice);
  }, [open, quiet, text, voice, speak, stop]);

  const done = () => {
    stop();
    onClose();
  };

  const act = (action: ShieldAction) => {
    const next = nextShield(state, action);
    if (next === null) done();
    else setState(next);
  };

  const backToLesson = (
    <KidButton variant="leaf" size="md" className="w-full sm:w-fit" onClick={done}>
      Back to Lesson
    </KidButton>
  );

  let body: ReactNode = null;
  switch (state.step) {
    case "welcome":
      body = (
        <div className="flex flex-col gap-3">
          <Choice n={1} tone="shield" onClick={() => act({ type: "help-now" })}>
            Get help now
          </Choice>
          <Choice n={2} tone="soft" onClick={() => act({ type: "mistake" })}>
            I pressed by mistake — go back to lesson
          </Choice>
          <Choice n={3} tone="sky" onClick={() => act({ type: "heavy-feeling" })}>
            I have a heavy feeling in my chest or thoughts of hurting myself
          </Choice>
        </div>
      );
      break;
    case "danger":
    case "talk":
      body = (
        <>
          <YesNo
            yes="Yes"
            no="No"
            onAnswer={(yes) => act(state.step === "danger" ? { type: "danger", yes } : { type: "talk", yes })}
          />
          <button
            type="button"
            onClick={() => act({ type: "back" })}
            className="inline-flex w-fit items-center gap-1 font-semibold text-muted-foreground hover:text-ink"
          >
            <ArrowLeft className="size-4" /> Back
          </button>
        </>
      );
      break;
    case "connect":
      body = (
        <>
          <CallCard label="Connecting you now…" icon={<PhoneCall className="size-7" />} />
          {backToLesson}
        </>
      );
      break;
    case "call":
      body = (
        <>
          <CallCard label="Calling now…" icon={<Phone className="size-7" />} />
          {backToLesson}
        </>
      );
      break;
    case "notified":
      body = (
        <>
          <p className="flex items-center gap-2 rounded-2xl bg-muted px-4 py-3 font-semibold text-ink/80">
            <Check className="size-5 text-leaf-shade" /> Helper notified
          </p>
          {backToLesson}
        </>
      );
      break;
    case "trusted":
      body = (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <KidButton variant="sky" size="md" className="h-auto min-h-14 w-full py-3" onClick={() => act({ type: "trusted", yes: true })}>
              Yes, I have someone I trust
            </KidButton>
            <KidButton variant="soft" size="md" className="h-auto min-h-14 w-full py-3" onClick={() => act({ type: "trusted", yes: false })}>
              No / I'm not sure
            </KidButton>
          </div>
          {backToLesson}
        </>
      );
      break;
    case "trusted-yes":
    case "trusted-no":
      body = backToLesson;
      break;
  }

  return (
    <Shell open={open} onClose={done} talking={speaking} lockOutside>
      <Said text={text} onReplay={quiet ? undefined : () => speak(text, voice)} />
      {body}
    </Shell>
  );
}
