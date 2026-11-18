import { Volume2 } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface Props {
  children: ReactNode;
  onReplay?: () => void;
  className?: string;
  tail?: "left" | "bottom" | "responsive";
}

export function SpeechBubble({ children, onReplay, className, tail = "bottom" }: Props) {
  return (
    <div
      className={cn(
        "relative animate-pop-in rounded-3xl border-4 border-ink/10 bg-card p-5 text-lg font-semibold leading-snug shadow-soft sm:text-xl",
        className,
      )}
      aria-live="polite"
    >
      <div className="pr-10">{children}</div>
      {onReplay && (
        <button
          type="button"
          onClick={onReplay}
          aria-label="Hear it again"
          className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-sky/30 text-accent-foreground transition hover:bg-sky/50"
        >
          <Volume2 className="size-5" />
        </button>
      )}
      <span
        aria-hidden
        className={cn(
          "absolute size-6 rotate-45 border-ink/10 bg-card",
          tail === "bottom" && "-bottom-[14px] left-1/2 -translate-x-1/2 border-b-4 border-r-4",
          tail === "left" && "-left-[14px] top-10 border-b-4 border-l-4",
          tail === "responsive" &&
            "-left-[14px] top-10 border-b-4 border-l-4 lg:-bottom-[14px] lg:left-1/2 lg:top-auto lg:-translate-x-1/2 lg:border-l-0 lg:border-r-4",
        )}
      />
    </div>
  );
}
