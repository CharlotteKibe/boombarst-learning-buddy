import { useCallback, useEffect, useRef, useState } from "react";

import { VOICES, type VoiceId, type VoiceKind } from "@/lib/buddy";

const FEMALE =
  /female|woman|samantha|victoria|karen|moira|tessa|fiona|zira|susan|hazel|serena|allison|\bava\b|libby|sonia|jenny|aria|natasha|google us english|google uk english female/i;
const MALE =
  /\bmale\b|\bman\b|daniel|alex\b|fred|david|mark\b|george|rishi|arthur|aaron|ryan|guy\b|thomas|google uk english male/i;

function pickSystemVoice(voices: SpeechSynthesisVoice[], kind: VoiceKind) {
  const english = voices.filter((v) => /^en/i.test(v.lang));
  const matches = (v: SpeechSynthesisVoice) =>
    kind === "girl" ? FEMALE.test(v.name) : !FEMALE.test(v.name) && MALE.test(v.name);
  return (
    english.find((v) => /en[-_](KE|GB)/i.test(v.lang) && matches(v)) ??
    english.find(matches) ??
    english[0]
  );
}

export interface SpeakOptions {
  /** Called with the approximate character being spoken, then `text.length` at the end. */
  onProgress?: (charIndex: number) => void;
  onEnd?: () => void;
  /** The browser refused to talk without a tap first. */
  onBlocked?: () => void;
}

/** Reads text aloud with the browser's built-in voice; nothing leaves the device. */
export function useSpeaker() {
  const [speaking, setSpeaking] = useState(false);
  const timers = useRef<number[]>([]);
  const run = useRef(0);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current.forEach((t) => window.clearInterval(t));
    timers.current = [];
  };

  const stop = useCallback(() => {
    run.current++;
    clearTimers();
    if (typeof window !== "undefined" && "speechSynthesis" in window)
      window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const speak = useCallback((text: string, voiceId: VoiceId, opts: SpeakOptions = {}) => {
    if (typeof window === "undefined") return;
    const id = ++run.current;
    clearTimers();
    const settings = VOICES.find((v) => v.id === voiceId) ?? VOICES[0];
    if (!settings) return;
    const cps = 14 * settings.rate;
    const startedAt = Date.now();
    let realStart = false;
    let boundarySeen = false;
    let finished = false;

    const finish = () => {
      if (finished || id !== run.current) return;
      finished = true;
      clearTimers();
      setSpeaking(false);
      opts.onProgress?.(text.length);
      opts.onEnd?.();
    };

    setSpeaking(true);
    opts.onProgress?.(0);

    // Estimated progress — used when the voice doesn't report word positions.
    timers.current.push(
      window.setInterval(() => {
        if (boundarySeen || id !== run.current) return;
        const est = Math.floor(((Date.now() - startedAt) / 1000) * cps);
        opts.onProgress?.(Math.min(est, text.length - 1));
      }, 150),
    );
    // If speech never actually starts (no voices), end after the estimated duration.
    timers.current.push(
      window.setTimeout(
        () => {
          if (!realStart) finish();
        },
        (text.length / cps) * 1000 + 400,
      ),
    );

    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.pitch = settings.pitch;
    u.rate = settings.rate;
    const sys = pickSystemVoice(synth.getVoices(), settings.kind);
    if (sys) u.voice = sys;
    u.onstart = () => {
      realStart = true;
    };
    u.onboundary = (e) => {
      if (id !== run.current) return;
      boundarySeen = true;
      opts.onProgress?.(e.charIndex);
    };
    u.onend = finish;
    u.onerror = (e) => {
      if (e.error === "not-allowed" && id === run.current) {
        finished = true;
        clearTimers();
        setSpeaking(false);
        opts.onBlocked?.();
        return;
      }
      if (e.error === "interrupted" || e.error === "canceled") return;
      // No working voice: keep the estimated timeline so the mouth and pulses still play.
      if (!realStart) return;
      finish();
    };
    synth.speak(u);
  }, []);

  // Ask the browser to load its voice list early so the right boy/girl voice is ready.
  useEffect(() => {
    if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
  }, []);

  useEffect(
    () => () => {
      run.current++;
      clearTimers();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    },
    [],
  );

  return { speak, stop, speaking };
}
