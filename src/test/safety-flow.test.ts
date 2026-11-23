import { describe, expect, it } from "vitest";

import {
  SHIELD_SCRIPT,
  SHIELD_START,
  isQuiet,
  nextShield,
  optionSpokenAt,
  outcomeFor,
  shieldShown,
  type ShieldState,
} from "@/lib/safety-flow";

const answer = (danger: boolean, talk: boolean): ShieldState => {
  const a = nextShield(SHIELD_START, { type: "help-now" })!;
  const b = nextShield(a, { type: "danger", yes: danger })!;
  return nextShield(b, { type: "talk", yes: talk })!;
};

describe("red shield pathway", () => {
  it("in danger and safe to talk connects to Childline 116", () => {
    expect(outcomeFor(true, true)).toBe("connect");
  });

  it("in danger but not safe to talk sends a discreet alert", () => {
    expect(outcomeFor(true, false)).toBe("notified");
  });

  it("not in danger and safe to talk places a call to 116", () => {
    expect(outcomeFor(false, true)).toBe("call");
  });

  it("not in danger and not safe to talk asks about a trusted grown-up", () => {
    expect(outcomeFor(false, false)).toBe("trusted");
  });

  it("'pressed by mistake' closes the pathway", () => {
    expect(nextShield(SHIELD_START, { type: "mistake" })).toBeNull();
  });

  it("'heavy feeling' goes to the same safety checks as 'get help now'", () => {
    expect(nextShield(SHIELD_START, { type: "heavy-feeling" })?.step).toBe("danger");
  });

  it("walking through the answers reaches the matching outcome", () => {
    expect(answer(true, false).step).toBe("notified");
    expect(answer(false, true).step).toBe("call");
  });

  it("trusted grown-up answers lead to their own follow-ups", () => {
    const trusted = answer(false, false);
    expect(nextShield(trusted, { type: "trusted", yes: true })?.step).toBe("trusted-yes");
    expect(nextShield(trusted, { type: "trusted", yes: false })?.step).toBe("trusted-no");
  });

  it("the buddy goes quiet only after 'not safe to talk out loud'", () => {
    expect(isQuiet(answer(true, false))).toBe(true);
    expect(isQuiet(answer(true, true))).toBe(false);
  });

  it("the welcome screen shows only 'I am here with you.'", () => {
    expect(shieldShown("welcome")).toBe("I am here with you.");
  });

  it("the spoken welcome ends by naming the three choices", () => {
    expect(SHIELD_SCRIPT.welcome.endsWith(
      "You can press number 1 to get help, press number 2 to go back to the lesson, or press number 3 if you feel sad or have had thoughts of harming yourself.",
    )).toBe(true);
  });

  it("each choice pulses only while the buddy names it, one at a time", () => {
    const w = SHIELD_SCRIPT.welcome;
    expect(optionSpokenAt(0)).toBeNull();
    expect(optionSpokenAt(w.indexOf("to get help"))).toBe(1);
    expect(optionSpokenAt(w.indexOf("go back to the lesson"))).toBe(2);
    expect(optionSpokenAt(w.indexOf("feel sad"))).toBe(3);
    expect(optionSpokenAt(w.length)).toBeNull();
  });
});
