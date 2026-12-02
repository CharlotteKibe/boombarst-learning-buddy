import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  NO_STYLE,
  characterById,
  type BuddyStyle,
  type Character,
  type CharacterId,
  type VoiceId,
} from "./buddy";
import { SESSION_LIMIT_SECONDS, remainingSeconds } from "./session";

/*
 * Everything lives in memory only — nothing is written to storage or sent anywhere.
 * Closing or refreshing the tab wipes the session ("Zero Data Collected").
 */

export type SubjectId = "math" | "science" | "socialstudies" | "kiswahili";
export type TopicId = "fractions" | "placevalue" | "numberlines";
/** A green-leaf press. Red shield presses are confidential and never recorded. */
export interface HelpEvent {
  id: number;
  kind: "leaf";
  at: Date;
  where: string;
}
export interface PracticeResult {
  firstTryCorrect: number;
  total: number;
  finished: boolean;
}

interface BoomState {
  characterId: CharacterId;
  setCharacterId: (id: CharacterId) => void;
  character: Character;
  style: BuddyStyle;
  setStyle: (style: BuddyStyle) => void;
  /** Derived from the chosen character. */
  name: string;
  voice: VoiceId;
  buddyReady: boolean;
  setBuddyReady: (ready: boolean) => void;
  subject: SubjectId | null;
  setSubject: (s: SubjectId | null) => void;
  topic: TopicId | null;
  setTopic: (t: TopicId | null) => void;
  practice: PracticeResult | null;
  setPractice: (p: PracticeResult | null) => void;
  additionPractice: PracticeResult | null;
  setAdditionPractice: (p: PracticeResult | null) => void;
  sharedChapati: boolean;
  setSharedChapati: (shared: boolean) => void;
  helpEvents: HelpEvent[];
  addHelpEvent: (where: string) => void;
  resetAll: () => void;
}

interface TimerState {
  remaining: number;
  elapsed: number;
  started: boolean;
  paused: boolean;
  pause: () => void;
  resume: () => void;
  restart: () => void;
}

const BoomContext = createContext<BoomState | null>(null);
const TimerContext = createContext<TimerState | null>(null);

export function BoomProvider({ children }: { children: ReactNode }) {
  const [characterId, setCharacterIdRaw] = useState<CharacterId>("zuri");
  const [style, setStyle] = useState<BuddyStyle>(NO_STYLE);
  const character = characterById(characterId);
  // Picking a buddy loads their starting look, which the child can then restyle.
  const setCharacterId = useCallback((id: CharacterId) => {
    setCharacterIdRaw(id);
    setStyle(characterById(id).look);
  }, []);
  const [buddyReady, setBuddyReady] = useState(false);
  const [subject, setSubject] = useState<SubjectId | null>(null);
  const [topic, setTopic] = useState<TopicId | null>(null);
  const [practice, setPractice] = useState<PracticeResult | null>(null);
  const [additionPractice, setAdditionPractice] = useState<PracticeResult | null>(null);
  const [sharedChapati, setSharedChapati] = useState(false);
  const [helpEvents, setHelpEvents] = useState<HelpEvent[]>([]);

  // Timer: starts after hydration so server and client both render 30:00 first.
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  // Pausing (green leaf / red shield) stops the countdown.
  const [pausedAt, setPausedAt] = useState<number | null>(null);
  const [pausedTotal, setPausedTotal] = useState(0);
  useEffect(() => {
    const t = Date.now();
    setStartedAt(t);
    setNow(t);
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const addHelpEvent = useCallback((where: string) => {
    setHelpEvents((prev) => [
      { id: Date.now() + Math.random(), kind: "leaf", at: new Date(), where },
      ...prev,
    ]);
  }, []);

  const restart = useCallback(() => {
    const t = Date.now();
    setStartedAt(t);
    setNow(t);
    setPausedAt(null);
    setPausedTotal(0);
  }, []);

  const pause = useCallback(() => {
    setPausedAt((p) => p ?? Date.now());
  }, []);

  const resume = useCallback(() => {
    setPausedAt((p) => {
      if (p !== null) setPausedTotal((total) => total + (Date.now() - p));
      return null;
    });
  }, []);

  const resetAll = useCallback(() => {
    setCharacterId("zuri");
    setStyle(NO_STYLE);
    setBuddyReady(false);
    setSubject(null);
    setTopic(null);
    setPractice(null);
    setAdditionPractice(null);
    setSharedChapati(false);
    setHelpEvents([]);
    restart();
  }, [restart, setCharacterId]);

  const boom = useMemo<BoomState>(
    () => ({
      characterId,
      setCharacterId,
      character,
      style,
      setStyle,
      name: character.name,
      voice: character.voice,
      buddyReady,
      setBuddyReady,
      subject,
      setSubject,
      topic,
      setTopic,
      practice,
      setPractice,
      additionPractice,
      setAdditionPractice,
      sharedChapati,
      setSharedChapati,
      helpEvents,
      addHelpEvent,
      resetAll,
    }),
    [characterId, setCharacterId, character, style, buddyReady, subject, topic, practice, additionPractice, sharedChapati, helpEvents, addHelpEvent, resetAll],
  );

  const pausedMs = pausedTotal + (pausedAt !== null ? Math.max(0, now - pausedAt) : 0);
  const remaining =
    startedAt === null ? SESSION_LIMIT_SECONDS : remainingSeconds(startedAt, now, pausedMs);
  const timer = useMemo<TimerState>(
    () => ({
      remaining,
      elapsed: SESSION_LIMIT_SECONDS - remaining,
      started: startedAt !== null,
      paused: pausedAt !== null,
      pause,
      resume,
      restart,
    }),
    [remaining, startedAt, pausedAt, pause, resume, restart],
  );

  return (
    <BoomContext.Provider value={boom}>
      <TimerContext.Provider value={timer}>{children}</TimerContext.Provider>
    </BoomContext.Provider>
  );
}

export function useBoom() {
  const ctx = useContext(BoomContext);
  if (!ctx) throw new Error("useBoom must be used inside BoomProvider");
  return ctx;
}

export function useSessionTimer() {
  const ctx = useContext(TimerContext);
  if (!ctx) throw new Error("useSessionTimer must be used inside BoomProvider");
  return ctx;
}
