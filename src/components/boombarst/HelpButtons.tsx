import { Leaf, Pause, Shield } from "lucide-react";
import { useState } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useBoom, useSessionTimer } from "@/lib/boom-store";
import { cn } from "@/lib/utils";

import { KidButton } from "./KidButton";

interface Props {
  where: string;
  /** Which button should pulse to catch the child's eye right now. */
  pulse?: { leaf?: boolean; shield?: boolean };
  /** Called when a button pauses the lesson (e.g. to stop the buddy talking). */
  onPause?: () => void;
}

export function HelpButtons({ where, pulse = {}, onPause }: Props) {
  const { addHelpEvent } = useBoom();
  const { pause, resume } = useSessionTimer();
  const [open, setOpen] = useState<null | "leaf" | "shield">(null);

  const press = (kind: "leaf" | "shield") => {
    addHelpEvent(kind, where);
    if (typeof window !== "undefined" && "speechSynthesis" in window)
      window.speechSynthesis.cancel();
    onPause?.();
    pause();
    setOpen(kind);
  };

  const close = () => {
    setOpen(null);
    resume();
  };

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center pb-4">
        <div className="pointer-events-auto flex items-end gap-6 rounded-full border-4 border-border bg-card/95 px-6 pb-2 pt-3 shadow-soft backdrop-blur sm:gap-10">
          <button
            type="button"
            onClick={() => press("leaf")}
            className="group flex flex-col items-center gap-1"
            aria-label="Pause and ask a grown-up nearby for help"
          >
            <span
              className={cn(
                "chunky grid size-16 place-items-center rounded-full bg-leaf [--chunk:var(--leaf-shade)] sm:size-20",
                pulse.leaf && "animate-attention text-leaf",
              )}
            >
              <Leaf className="size-8 text-on-color sm:size-10" strokeWidth={2.5} />
            </span>
            <span className="font-display text-sm font-bold text-leaf-shade">Help me</span>
          </button>
          <button
            type="button"
            onClick={() => press("shield")}
            className="group flex flex-col items-center gap-1"
            aria-label="I don't feel safe – connect me with someone who can help"
          >
            <span
              className={cn(
                "chunky grid size-16 place-items-center rounded-full bg-shield [--chunk:var(--shield-shade)] sm:size-20",
                pulse.shield && "animate-attention text-shield",
              )}
            >
              <Shield className="size-8 text-on-color sm:size-10" strokeWidth={2.5} />
            </span>
            <span className="font-display text-sm font-bold text-shield-shade">I'm not safe</span>
          </button>
        </div>
      </div>

      <Dialog open={open !== null} onOpenChange={(o) => !o && close()}>
        <DialogContent className="max-w-md rounded-3xl border-4 border-border bg-card p-8 text-center">
          <div
            className={cn(
              "mx-auto grid size-24 animate-pop-in place-items-center rounded-full",
              open === "shield" ? "bg-shield" : "bg-leaf",
            )}
          >
            {open === "shield" ? (
              <Shield className="size-12 text-on-color" strokeWidth={2.5} />
            ) : (
              <Pause className="size-12 text-on-color" strokeWidth={2.5} />
            )}
          </div>
          <DialogTitle className="mt-4 font-display text-3xl font-bold text-ink">
            {open === "shield" ? "Help is on the way." : "Lesson paused"}
          </DialogTitle>
          <DialogDescription className="text-lg text-ink/80">
            {open === "shield"
              ? "We're connecting you with someone who can help right away. You did the right thing."
              : "Ask a grown-up close by for help. The clock is stopped until you come back."}
          </DialogDescription>
          <KidButton
            variant={open === "shield" ? "shield" : "leaf"}
            size="lg"
            className="mx-auto mt-4"
            onClick={close}
          >
            {open === "shield" ? "Okay" : "Keep going!"}
          </KidButton>
        </DialogContent>
      </Dialog>
    </>
  );
}
