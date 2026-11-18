import { Leaf, Shield } from "lucide-react";
import { useState } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useBoom } from "@/lib/boom-store";
import { cn } from "@/lib/utils";

import { KidButton } from "./KidButton";

interface Props {
  where: string;
  highlight?: boolean;
}

export function HelpButtons({ where, highlight = false }: Props) {
  const { addHelpEvent } = useBoom();
  const [open, setOpen] = useState<null | "leaf" | "shield">(null);

  const press = (kind: "leaf" | "shield") => {
    addHelpEvent(kind, where);
    setOpen(kind);
  };

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center pb-4">
        <div className="pointer-events-auto flex items-end gap-6 rounded-full border-4 border-border bg-card/95 px-6 pb-2 pt-3 shadow-soft backdrop-blur sm:gap-10">
          <button
            type="button"
            onClick={() => press("leaf")}
            className="group flex flex-col items-center gap-1"
            aria-label="Ask a grown-up nearby for help"
          >
            <span
              className={cn(
                "chunky grid size-16 place-items-center rounded-full bg-leaf text-on-color [--chunk:var(--leaf-shade)] sm:size-20",
                highlight && "animate-pulse-ring text-leaf",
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
            aria-label="I don't feel safe – tell a trusted helper"
          >
            <span
              className={cn(
                "chunky grid size-16 place-items-center rounded-full bg-shield text-on-color [--chunk:var(--shield-shade)] sm:size-20",
                highlight && "animate-pulse-ring text-shield",
              )}
            >
              <Shield className="size-8 text-on-color sm:size-10" strokeWidth={2.5} />
            </span>
            <span className="font-display text-sm font-bold text-shield-shade">I'm not safe</span>
          </button>
        </div>
      </div>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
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
              <Leaf className="size-12 text-on-color" strokeWidth={2.5} />
            )}
          </div>
          <DialogTitle className="mt-4 font-display text-3xl font-bold text-ink">
            {open === "shield" ? "You did the right thing." : "A grown-up is coming!"}
          </DialogTitle>
          <DialogDescription className="text-lg text-ink/80">
            {open === "shield"
              ? "A trusted helper has been told right away. Take a deep breath. Help is on the way."
              : "Stay right here. A grown-up nearby will come and help you with your lesson."}
          </DialogDescription>
          <KidButton
            variant={open === "shield" ? "shield" : "leaf"}
            size="lg"
            className="mx-auto mt-4"
            onClick={() => setOpen(null)}
          >
            Okay!
          </KidButton>
        </DialogContent>
      </Dialog>
    </>
  );
}
