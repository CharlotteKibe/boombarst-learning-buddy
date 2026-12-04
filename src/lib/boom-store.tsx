import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
import {
  clearLatestSession,
  loadLatestSession,
  saveLatestSession,
  type SessionSnapshot,
} from "./session-storage";

/*
 * The live lesson is in memory. Only its latest parent handoff is kept on this
 * device, until a new session replaces it or a grown-up clears it. Nothing is
 * sent anywhere, and confidential safety-pathway activity is never recorded.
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
  bonusPractice: PracticeResult | null;
  setBonusPractice: (p: PracticeResult | null) => void;
  sharedChapati: boolean;
  setSharedChapati: (shared: boolean) => void;
  helpEvents: HelpEvent[];
  addHelpEvent: (where: string) => void;
  clearHelpEvents: () => void;
  /** Elapsed time restored from the latest completed handoff, if any. */
  restoredElapsed: number | null;
  /** Replaces the previous on-device handoff while retaining the chosen buddy. */
  beginNewSession: () => void;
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
  const [bonusPractice, setBonusPractice] = useState<PracticeResult | null>(null);
  const [sharedChapati, setSharedChapati] = useState(false);
  const [helpEvents, setHelpEvents] = useState<HelpEvent[]>([]);
  const [restoredElapsed, setRestoredElapsed] = useState<number | null>(null);
  const [storageReady, setStorageReady] = useState(false);

  // Restore after hydration so the server and first client render stay identical.
  useEffect(() => {
    const saved = loadLatestSession();
    if (saved) {
      setSubject(saved.subject);
      setTopic(saved.topic);
      setPractice(saved.practice);
      setAdditionPractice(saved.additionPractice);
      setBonusPractice(saved.bonusPractice);
      setSharedChapati(saved.sharedChapati);
      setHelpEvents(saved.helpEvents.map((event) => ({ ...event, at: new Date(event.at) })));
      setRestoredElapsed(saved.elapsed);
    }
    setStorageReady(true);
  }, []);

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
  const clearHelpEvents = useCallback(() => setHelpEvents([]), []);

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

  const clearLearning = useCallback(() => {
    clearLatestSession();
    setSubject(null);
    setTopic(null);
    setPractice(null);
    setAdditionPractice(null);
    setBonusPractice(null);
    setSharedChapati(false);
    setHelpEvents([]);
    setRestoredElapsed(null);
  }, []);

  const beginNewSession = useCallback(() => {
    clearLearning();
    restart();
  }, [clearLearning, restart]);

  const resetAll = useCallback(() => {
    setCharacterId("zuri");
    setStyle(NO_STYLE);
    setBuddyReady(false);
    clearLearning();
    restart();
  }, [restart, setCharacterId, clearLearning]);

  const pausedMs = pausedTotal + (pausedAt !== null ? Math.max(0, now - pausedAt) : 0);
  const remaining =
    startedAt === null ? SESSION_LIMIT_SECONDS : remainingSeconds(startedAt, now, pausedMs);
  const elapsed = SESSION_LIMIT_SECONDS - remaining;
  const timeUp = remaining === 0;
  const hasHandoff = Boolean(
    subject || topic || sharedChapati || practice || additionPractice || bonusPractice ||
    helpEvents.length || restoredElapsed !== null || timeUp
  );
  const snapshotRef = useRef<SessionSnapshot | null>(null);
  snapshotRef.current = {
    version: 1,
    elapsed: restoredElapsed ?? elapsed,
    subject,
    topic,
    sharedChapati,
    practice,
    additionPractice,
    bonusPractice,
    helpEvents: helpEvents.map((event) => ({ ...event, at: event.at.toISOString() })),
  };

  // Save on learning events, when time expires, and when the tab is handed over.
  useEffect(() => {
    if (!storageReady) return;
    if (hasHandoff && snapshotRef.current) saveLatestSession(snapshotRef.current);
    else clearLatestSession();
  }, [storageReady, hasHandoff, subject, topic, sharedChapati, practice, additionPractice, bonusPractice, helpEvents, timeUp]);

  useEffect(() => {
    if (!storageReady) return;
    const handOff = () => {
      if (snapshotRef.current && (hasHandoff || elapsed > 0)) saveLatestSession(snapshotRef.current);
    };
    window.addEventListener("pagehide", handOff);
    return () => window.removeEventListener("pagehide", handOff);
  }, [storageReady, hasHandoff, elapsed]);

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
      bonusPractice,
      setBonusPractice,
      sharedChapati,
      setSharedChapati,
      helpEvents,
      addHelpEvent,
      clearHelpEvents,
      restoredElapsed,
      beginNewSession,
      resetAll,
    }),
    [characterId, setCharacterId, character, style, buddyReady, subject, topic, practice, additionPractice, bonusPractice, sharedChapati, helpEvents, addHelpEvent, clearHelpEvents, restoredElapsed, beginNewSession, resetAll],
  );

  const timer = useMemo<TimerState>(
    () => ({
      remaining,
      elapsed,
      started: startedAt !== null,
      paused: pausedAt !== null,
      pause,
      resume,
      restart,
    }),
    [remaining, elapsed, startedAt, pausedAt, pause, resume, restart],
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
