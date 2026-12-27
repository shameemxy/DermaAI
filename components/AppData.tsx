"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { api, errorMessage } from "@/lib/api";
import { useRoutine } from "@/lib/useRoutine";
import { DAILY_SCAN_LIMIT, type ScanRecord } from "@/lib/scan";
import type { SkinProfile } from "@/lib/skinProfile";

/** Address of a result that could not be saved, so it only exists until the page reloads. */
export const UNSAVED = "unsaved";

interface AppData {
  profile: SkinProfile | null;
  profileError: string | null;
  /** `null` while loading. */
  scans: ScanRecord[] | null;
  scansError: string | null;
  /** Loads the profile and scans again after a failure. */
  reload: () => void;
  addScan: (scan: ScanRecord) => void;
  /** Throws when the server could not delete them. */
  clearScans: () => Promise<void>;
  routine: ReturnType<typeof useRoutine>;
  unsaved: ScanRecord | null;
  setUnsaved: (scan: ScanRecord | null) => void;
  /** Checks used today. The server decides the limit; before the first check this is counted from the saved scans. */
  usedToday: number;
  setChecksLeft: (left: number) => void;
}

const Context = createContext<AppData | null>(null);

export function useAppData() {
  const value = useContext(Context);
  if (!value) throw new Error("useAppData must be used inside AppDataProvider");
  return value;
}

/** Loads the profile and scans once for all signed-in pages. */
export default function AppDataProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const routine = useRoutine();
  const [profile, setProfile] = useState<SkinProfile | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [scans, setScans] = useState<ScanRecord[] | null>(null);
  const [scansError, setScansError] = useState<string | null>(null);
  const [unsaved, setUnsaved] = useState<ScanRecord | null>(null);
  const [checksLeft, setChecksLeft] = useState<number | null>(null);

  const load = useCallback(() => {
    api<{ profile: SkinProfile | null }>("/api/profile")
      .then(({ profile }) => {
        if (profile) setProfile(profile);
        else router.replace("/wizard");
      })
      .catch((error) => setProfileError(errorMessage(error)));
    api<{ scans: ScanRecord[] }>("/api/scans")
      .then(({ scans }) => setScans(scans))
      .catch((error) => setScansError(errorMessage(error)));
  }, [router]);

  useEffect(load, [load]);

  const reload = () => {
    setProfileError(null);
    setScansError(null);
    load();
  };

  const clearScans = async () => {
    await api("/api/scans", "DELETE");
    setScans([]);
  };

  // The allowance resets at midnight UTC, so "today" is counted in UTC here.
  const today = new Date().toISOString().slice(0, 10);
  const savedToday = scans?.filter((scan) => new Date(scan.scanned_at).toISOString().startsWith(today)).length ?? 0;
  const usedToday = checksLeft === null ? Math.min(savedToday, DAILY_SCAN_LIMIT) : DAILY_SCAN_LIMIT - checksLeft;

  return (
    <Context.Provider
      value={{
        profile,
        profileError,
        scans,
        scansError,
        reload,
        addScan: (scan) => setScans((current) => [scan, ...(current ?? [])]),
        clearScans,
        routine,
        unsaved,
        setUnsaved,
        usedToday,
        setChecksLeft,
      }}
    >
      {children}
    </Context.Provider>
  );
}
