import { Leaf, Shield } from "lucide-react";
import { useState } from "react";

import { useBoom, useSessionTimer } from "@/lib/boom-store";
import { cn } from "@/lib/utils";

import { LeafHelp, ShieldHelp } from "./SafetyModal";

interface Props {
  where: string;
  /** Which button should pulse to catch the child's eye right now. */
  pulse?: { leaf?: boolean; shield?: boolean };
  /** Called when a button pauses the lesson (e.g. to stop the buddy talking). */
  onPause?: () => void;
  /** Reserve an opaque footer on the continuation screens, away from the lesson picture. */
  docked?: boolean;
}

export function HelpButtons({ where, pulse = {}, onPause, docked = false }: Props) {
  const { addHelpEvent } = useBoom();
  const { pause, resume } = useSessionTimer();
  const [open, setOpen] = useState<null | "leaf" | "shield">(null);

  const press = (kind: "leaf" | "shield") => {
    // Only the green leaf is shared with Parent View. The red shield is never recorded anywhere.
    if (kind === "leaf") addHelpEvent(where);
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
      <div className={cn("pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center pb-4", docked && "border-t-2 border-border bg-background pt-2")}>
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

      {/* Mounted only while open, so each press starts fresh. */}
      {open === "leaf" && <LeafHelp open onClose={close} />}
      {open === "shield" && <ShieldHelp open onClose={close} />}
    </>
  );
}
