import { useCallback, useEffect, useRef, useState } from "react";

import { VOICES, type VoiceId } from "@/lib/buddy";

/** Reads text aloud with the browser's built-in voice; nothing leaves the device. */
export function useSpeaker() {
  const [speaking, setSpeaking] = useState(false);
  const fallback = useRef<number | undefined>(undefined);

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window)
      window.speechSynthesis.cancel();
    window.clearTimeout(fallback.current);
    setSpeaking(false);
  }, []);

  const speak = useCallback((text: string, voiceId: VoiceId) => {
    if (typeof window === "undefined") return;
    window.clearTimeout(fallback.current);
    setSpeaking(true);
    // Keep the mouth moving for roughly the length of the line even if speech is unavailable.
    fallback.current = window.setTimeout(
      () => setSpeaking(false),
      Math.max(1500, text.length * 75),
    );

    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const settings = VOICES.find((v) => v.id === voiceId) ?? { pitch: 1, rate: 0.95 };
    u.pitch = settings.pitch;
    u.rate = settings.rate;
    const voices = synth.getVoices();
    const english =
      voices.find((v) => /en[-_](KE|GB)/i.test(v.lang)) ?? voices.find((v) => /^en/i.test(v.lang));
    if (english) u.voice = english;
    u.onend = () => {
      window.clearTimeout(fallback.current);
      setSpeaking(false);
    };
    u.onerror = () => {
      window.clearTimeout(fallback.current);
      setSpeaking(false);
    };
    synth.speak(u);
  }, []);

  useEffect(
    () => () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      window.clearTimeout(fallback.current);
    },
    [],
  );

  return { speak, stop, speaking };
}
