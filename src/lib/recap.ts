import type { SpeakOptions } from "@/hooks/use-speaker";

export const RECAP_WELCOME = "Congratulations for finishing this lesson.";
export const RECAP_REMEMBER = "Here are some things I want you to remember.";
export const RECAP_GOODBYE = "Below are two fun exercises for you to try with a grown-up to show them how well you understand fractions. Bye for now. See you on the next lesson.";

/** Each spoken point finishes before the next appears; cancellation prevents late reveals. */
export function narrateRecap({ points, speak, reveal, farewell, settled }: {
  points: string[];
  speak: (text: string, options: SpeakOptions) => void;
  reveal: (count: number) => void;
  farewell: (waving: boolean) => void;
  settled: () => void;
}) {
  let active = true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const readPoint = (index: number) => {
    if (!active) return;
    const point = points[index];
    if (!point) {
      speak(RECAP_GOODBYE, {
        onProgress: (cursor) => { if (active) farewell(cursor >= RECAP_GOODBYE.indexOf("Bye for now")); },
        onEnd: () => { if (active) farewell(false); },
      });
      return;
    }
    speak(`Number ${index + 1}. ${point}`, {
      onProgress: () => { if (active) reveal(index + 1); },
      onEnd: () => readPoint(index + 1),
    });
  };
  speak(RECAP_WELCOME, { onEnd: () => {
    if (!active) return;
    timer = setTimeout(() => {
      if (!active) return;
      settled();
      speak(RECAP_REMEMBER, { onEnd: () => readPoint(0) });
    }, 1400);
  } });
  return () => { active = false; clearTimeout(timer); };
}