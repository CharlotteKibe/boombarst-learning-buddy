import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const { speak } = vi.hoisted(() => ({ speak: vi.fn() }));
vi.mock("@/hooks/use-speaker", () => ({ useSpeaker: () => ({ speak, stop: vi.fn(), speaking: false }) }));
vi.mock("@tanstack/react-router", async (original) => ({
  ...await original<typeof import("@tanstack/react-router")>(),
  useNavigate: () => vi.fn(),
}));
vi.mock("@/lib/boom-store", async () => {
  const { CHARACTERS, NO_STYLE } = await import("@/lib/buddy");
  return {
    useBoom: () => ({ character: CHARACTERS[0], style: NO_STYLE, voice: "warm-girl", setPractice: vi.fn() }),
    useSessionTimer: () => ({ pause: vi.fn(), resume: vi.fn() }),
  };
});
vi.mock("@/components/boombarst/HelpButtons", () => ({ HelpButtons: () => null }));

import { Route } from "@/routes/practice";

afterEach(() => { cleanup(); vi.clearAllMocks(); vi.useRealTimers(); });

describe("entering fractions practice", () => {
  it("starts the buddy's narration without pressing replay", () => {
    vi.useFakeTimers();
    const Component = Route.options.component;
    if (!Component) throw new Error("Missing practice component");
    render(<Component />);
    act(() => vi.advanceTimersByTime(120));
    expect(speak).toHaveBeenCalledOnce();
    expect(speak).toHaveBeenCalledWith(expect.any(String), "warm-girl");
  });

  it("does not speak after leaving before narration starts", () => {
    vi.useFakeTimers();
    const Component = Route.options.component;
    if (!Component) throw new Error("Missing practice component");
    const view = render(<Component />);
    view.unmount();
    act(() => vi.runAllTimers());
    expect(speak).not.toHaveBeenCalled();
  });
});