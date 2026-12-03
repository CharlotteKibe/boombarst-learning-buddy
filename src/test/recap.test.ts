import { afterEach, describe, expect, it, vi } from "vitest";

import type { SpeakOptions } from "@/hooks/use-speaker";
import { narrateRecap } from "@/lib/recap";

afterEach(() => vi.useRealTimers());

function setup() {
  vi.useFakeTimers();
  const spoken: { text: string; options: SpeakOptions }[] = [];
  const revealed: number[] = [];
  const farewell = vi.fn();
  const settled = vi.fn();
  const cancel = narrateRecap({
    points: ["First", "Second", "Third", "Fourth"],
    speak: (text, options) => spoken.push({ text, options }),
    reveal: (count) => revealed.push(count),
    farewell,
    settled,
  });
  const finish = () => spoken.at(-1)?.options.onEnd?.();
  return { spoken, revealed, farewell, settled, cancel, finish };
}

describe("spoken lesson recap", () => {
  it("waits for the celebration to settle before moving to reminders", () => {
    const flow = setup();
    flow.finish();
    vi.advanceTimersByTime(1399);
    expect(flow.spoken).toHaveLength(1);
    expect(flow.settled).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(flow.spoken).toHaveLength(2);
    expect(flow.settled).toHaveBeenCalledOnce();
  });

  it("reveals four reminders one at a time as each is spoken", () => {
    const flow = setup();
    flow.finish();
    vi.runAllTimers();
    flow.finish();
    for (let index = 1; index <= 4; index++) {
      expect(flow.revealed).toEqual(Array.from({ length: index - 1 }, (_, i) => i + 1));
      flow.spoken.at(-1)?.options.onProgress?.(0);
      flow.finish();
    }
    expect(flow.revealed).toEqual([1, 2, 3, 4]);
    // Welcome, transition, four reminders, goodbye. No offline instruction reading.
    expect(flow.spoken).toHaveLength(7);
  });

  it("waves only during the goodbye, not the offline invitation", () => {
    const flow = setup();
    flow.finish(); vi.runAllTimers(); flow.finish();
    for (let index = 0; index < 4; index++) flow.finish();
    const goodbye = flow.spoken.at(-1);
    goodbye?.options.onProgress?.(0);
    expect(flow.farewell).toHaveBeenLastCalledWith(false);
    goodbye?.options.onProgress?.(goodbye.text.indexOf("Bye for now"));
    expect(flow.farewell).toHaveBeenLastCalledWith(true);
    flow.finish();
    expect(flow.farewell).toHaveBeenLastCalledWith(false);
  });

  it("cannot advance after safety help or navigation cancels narration", () => {
    const flow = setup();
    flow.finish(); flow.cancel(); vi.runAllTimers();
    flow.finish();
    expect(flow.spoken).toHaveLength(1);
    expect(flow.revealed).toEqual([]);
  });
});