import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { DEFAULT_LOOK, type BuddyLook, type VoiceId } from "./buddy";
import { SESSION_LIMIT_SECONDS, remainingSeconds } from "./session";

/*
 * Everything lives in memory only — nothing is written to storage or sent anywhere.
 * Closing or refreshing the tab wipes the session ("Zero Data Stored").
 */

export type SubjectId = "math" | "science" | "socialstudies" | "kiswahili";
export type TopicId = "fractions" | "placevalue" | "numberlines";
export interface HelpEvent {
  id: number;
  kind: "leaf" | "shield";
  at: Date;
  where: string;
}
export interface PracticeResult {
  firstTryCorrect: number;
  total: number;
  finished: boolean;
}

interface BoomState {
  look: BuddyLook;
  setLook: (look: BuddyLook) => void;
  name: string;
  setName: (name: string) => void;
  voice: VoiceId;
  setVoice: (voice: VoiceId) => void;
  buddyReady: boolean;
  setBuddyReady: (ready: boolean) => void;
  subject: SubjectId | null;
  setSubject: (s: SubjectId | null) => void;
  topic: TopicId | null;
  setTopic: (t: TopicId | null) => void;
  practice: PracticeResult | null;
  setPractice: (p: PracticeResult | null) => void;
  helpEvents: HelpEvent[];
  addHelpEvent: (kind: HelpEvent["kind"], where: string) => void;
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
  const [look, setLook] = useState<BuddyLook>(DEFAULT_LOOK);
  const [name, setName] = useState("Zuri");
  const [voice, setVoice] = useState<VoiceId>("cheerful");
  const [buddyReady, setBuddyReady] = useState(false);
  const [subject, setSubject] = useState<SubjectId | null>(null);
  const [topic, setTopic] = useState<TopicId | null>(null);
  const [practice, setPractice] = useState<PracticeResult | null>(null);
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

  const addHelpEvent = useCallback((kind: HelpEvent["kind"], where: string) => {
    setHelpEvents((prev) => [
      { id: Date.now() + Math.random(), kind, at: new Date(), where },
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
    setLook(DEFAULT_LOOK);
    setName("Zuri");
    setVoice("cheerful");
    setBuddyReady(false);
    setSubject(null);
    setTopic(null);
    setPractice(null);
    setHelpEvents([]);
    restart();
  }, [restart]);

  const boom = useMemo<BoomState>(
    () => ({
      look,
      setLook,
      name,
      setName,
      voice,
      setVoice,
      buddyReady,
      setBuddyReady,
      subject,
      setSubject,
      topic,
      setTopic,
      practice,
      setPractice,
      helpEvents,
      addHelpEvent,
      resetAll,
    }),
    [look, name, voice, buddyReady, subject, topic, practice, helpEvents, addHelpEvent, resetAll],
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
