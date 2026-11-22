/*
 * Red shield: confidential crisis & emotional-support pathway.
 * Pure step logic only. Nothing here is ever logged, stored or shown on Parent View.
 */

export type ShieldStep =
  | "welcome"
  | "danger"
  | "talk"
  | "connect"
  | "notified"
  | "call"
  | "trusted"
  | "trusted-yes"
  | "trusted-no";

export interface ShieldState {
  step: ShieldStep;
  /** Answer to "Are you in danger right now?" */
  danger: boolean | null;
  /** Answer to "Is it safe for you to talk out loud on the phone right now?" */
  talkSafe: boolean | null;
}

export type ShieldAction =
  | { type: "help-now" }
  | { type: "heavy-feeling" }
  | { type: "mistake" }
  | { type: "danger"; yes: boolean }
  | { type: "talk"; yes: boolean }
  | { type: "trusted"; yes: boolean }
  | { type: "back" };

export const SHIELD_START: ShieldState = { step: "welcome", danger: null, talkSafe: null };

/** Which outcome screen the two safety answers lead to. */
export function outcomeFor(danger: boolean, talkSafe: boolean): ShieldStep {
  if (danger) return talkSafe ? "connect" : "notified";
  return talkSafe ? "call" : "trusted";
}

/** Next step, or `null` when the pathway should close and the lesson resume. */
export function nextShield(state: ShieldState, action: ShieldAction): ShieldState | null {
  switch (action.type) {
    case "mistake":
      return null;
    case "help-now":
    case "heavy-feeling":
      return { ...SHIELD_START, step: "danger" };
    case "danger":
      return { step: "talk", danger: action.yes, talkSafe: null };
    case "talk":
      if (state.danger === null) return state;
      return {
        step: outcomeFor(state.danger, action.yes),
        danger: state.danger,
        talkSafe: action.yes,
      };
    case "trusted":
      if (state.step !== "trusted") return state;
      return { ...state, step: action.yes ? "trusted-yes" : "trusted-no" };
    case "back":
      if (state.step === "talk") return { ...SHIELD_START, step: "danger" };
      if (state.step === "danger") return SHIELD_START;
      return state;
  }
}

/** Once the child says it isn't safe to talk out loud, the buddy stops reading aloud. */
export function isQuiet(state: ShieldState): boolean {
  return state.talkSafe === false;
}

export const SHIELD_SCRIPT: Record<ShieldStep, string> = {
  welcome:
    "I'm glad you came here. You haven't done anything wrong. Nobody will see on this phone that you pressed this button—it stays private between us. There are people who will listen and help you. You can press number 1 to get help, press number 2 to go back to the lesson, or press number 3 if you feel sad or have had thoughts of harming yourself.",
  danger: "Are you in danger right now?",
  talk: "Is it safe for you to talk out loud on the phone right now?",
  connect:
    "Connecting you to Childline 116 right now. Stay right here, someone is ready to listen and help.",
  notified: "Someone who is able to help has been notified. Stay somewhere safe.",
  call: "Placing a call to Childline 116 now so you can talk to someone who will listen.",
  trusted:
    "That's okay. Is there a safe grown-up you trust—like a teacher, a neighbor, or a relative—you could talk to when you see them?",
  "trusted-yes":
    "Good. You can tell them, 'I need to talk to someone about something important,' or ask them to help you call 116 together.",
  "trusted-no":
    "That's okay too. Whenever you're somewhere quiet and safe, you can come right back here and tap the red button to talk to someone who will listen.",
};

/**
 * What the screen shows. The welcome keeps only a short calm line; the full
 * reassurance is spoken, never shown, so a child in distress isn't asked to read.
 */
export function shieldShown(step: ShieldStep): string {
  return step === "welcome" ? "I am here with you." : SHIELD_SCRIPT[step];
}

const W = SHIELD_SCRIPT.welcome;
const OPTION_MARKS = [
  W.indexOf("You can press number 1"),
  W.indexOf("press number 2"),
  W.indexOf("or press number 3"),
  W.length,
] as const;

/**
 * Which welcome choice the buddy is naming at this spoken character, so only
 * that one button pulses. `null` before the choices and once speaking ends.
 */
export function optionSpokenAt(charIndex: number): 1 | 2 | 3 | null {
  const [a, b, c, end] = OPTION_MARKS;
  if (charIndex < a || charIndex >= end) return null;
  if (charIndex < b) return 1;
  if (charIndex < c) return 2;
  return 3;
}

/** True while the buddy is explaining the choices (it offers an open hand toward them). */
export function explainingOptions(charIndex: number): boolean {
  return optionSpokenAt(charIndex) !== null;
}

export const LEAF_SCRIPT =
  "Ask a grown-up close by for help. The clock is stopped until you come back.";
