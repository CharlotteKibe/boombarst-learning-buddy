import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { ParentGate } from "@/components/boombarst/ParentGate";

export function isParentArea(path: string) {
  return path === "/parent" || path === "/conversation-guides" || path === "/conversation-guides/new-baby";
}

const ParentAccessContext = createContext({ unlocked: false, unlock: () => {}, lock: () => {} });

export function ParentAccessProvider({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [unlocked, setUnlocked] = useState(false);
  useEffect(() => {
    if (!isParentArea(pathname)) setUnlocked(false);
  }, [pathname]);
  return <ParentAccessContext.Provider value={{ unlocked, unlock: () => setUnlocked(true), lock: () => setUnlocked(false) }}>{children}</ParentAccessContext.Provider>;
}

export function useParentAccess() { return useContext(ParentAccessContext); }

export function ParentOnly({ children }: { children: ReactNode }) {
  const { unlocked, unlock } = useParentAccess();
  return unlocked ? children : <ParentGate onUnlock={unlock} />;
}