import { ArrowLeft, Check, Phone, PhoneCall, Volume2 } from "lucide-react";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useSpeaker } from "@/hooks/use-speaker";
import { useBoom } from "@/lib/boom-store";
import {
  LEAF_SCRIPT,
  SHIELD_SCRIPT,
  SHIELD_START,
  explainingOptions,
  isQuiet,
  nextShield,
  optionSpokenAt,
  shieldShown,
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

/** The active buddy, animated while it talks. Calm mode: no bobbing, slow breathing. */
function BuddyPanel({ talking, calm = false, offering = false }: { talking: boolean; calm?: boolean; offering?: boolean }) {
  const { character, style, name } = useBoom();
  return (
    <div
      className={cn(
        "mx-auto flex w-full flex-col items-center rounded-[2rem] px-3 pb-3 pt-2",
        calm ? "bg-card/55" : "bg-stage",
      )}
    >
      <div className={cn("h-36 w-28 sm:h-56 sm:w-40", !calm && "animate-bob")}>
        <BuddyFigure
          character={character}
          style={style}
          talking={talking}
          offering={offering}
          calm={calm}
          className="h-full"
        />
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
  calm = false,
  offering = false,
  children,
}: ModalProps & {
  talking: boolean;
  lockOutside?: boolean;
  calm?: boolean;
  offering?: boolean;
  children: ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        aria-describedby={undefined}
        onInteractOutside={(e) => lockOutside && e.preventDefault()}
        overlayClassName={calm ? "bg-ink/40 backdrop-blur-sm" : undefined}
        className={cn(
          "max-h-[92vh] w-[94vw] max-w-2xl overflow-y-auto rounded-3xl border-4 p-5 sm:p-7",
          calm ? "border-card/80 bg-calm" : "border-border bg-card",
        )}
      >
        <div className="grid items-center gap-5 sm:grid-cols-[180px_1fr]">
          <BuddyPanel talking={talking} calm={calm} offering={offering} />
          <div className="flex flex-col gap-4">{children}</div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Said({
  text,
  onReplay,
  big = false,
}: {
  text: string;
  onReplay?: (() => void) | undefined;
  big?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <DialogTitle
        className={cn(
          "flex-1 font-display font-bold leading-snug text-ink",
          big ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl",
        )}
      >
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
  pulsing = false,
  onClick,
}: {
  n: number;
  children: ReactNode;
  tone: "coral" | "soft" | "sky";
  /** Gently pulses only while the buddy is naming this choice. */
  pulsing?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-pulsing={pulsing || undefined}
      className={cn(
        "chunky flex w-full items-center gap-3 rounded-3xl border-4 px-4 py-3 text-left font-display text-xl font-semibold text-ink sm:text-2xl",
        tone === "coral" && "border-coral/70 bg-peach [--chunk:var(--coral)] [--pulse:var(--coral)]",
        tone === "soft" && "border-border bg-card [--chunk:var(--border)] [--pulse:var(--sky-shade)]",
        tone === "sky" && "border-sky bg-sky/25 [--chunk:var(--sky)] [--pulse:var(--sky-shade)]",
        pulsing && "animate-gentle-pulse",
      )}
    >
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full font-bold",
          tone === "coral" && "bg-coral text-on-color",
          tone === "soft" && "bg-muted text-ink",
          tone === "sky" && "bg-sky text-ink",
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
  const [cursor, setCursor] = useState(-1);
  const quiet = isQuiet(state);
  const spoken = SHIELD_SCRIPT[state.step];
  const shown = shieldShown(state.step);

  const sayIt = useCallback(() => {
    setCursor(-1);
    speak(spoken, voice, { onProgress: setCursor });
  }, [speak, spoken, voice]);

  useEffect(() => {
    if (!open || quiet) {
      stop();
      setCursor(-1);
      return;
    }
    sayIt();
  }, [open, quiet, sayIt, stop]);

  // Each welcome choice pulses only while the buddy is naming it; the buddy holds out
  // an open hand toward the choices (or the Yes/No) while it explains them.
  const naming = speaking && state.step === "welcome" ? optionSpokenAt(cursor) : null;
  const offering =
    speaking &&
    (state.step === "welcome" ? explainingOptions(cursor) : state.step === "danger" || state.step === "talk");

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
          <Choice n={1} tone="coral" pulsing={naming === 1} onClick={() => act({ type: "help-now" })}>
            Help
          </Choice>
          <Choice n={2} tone="soft" pulsing={naming === 2} onClick={() => act({ type: "mistake" })}>
            I'm okay — Go back
          </Choice>
          <Choice n={3} tone="sky" pulsing={naming === 3} onClick={() => act({ type: "heavy-feeling" })}>
            I feel sad or scared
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
    <Shell open={open} onClose={done} talking={speaking} offering={offering} lockOutside calm>
      <Said text={shown} big={state.step === "welcome"} onReplay={quiet ? undefined : sayIt} />
      {body}
    </Shell>
  );
}
