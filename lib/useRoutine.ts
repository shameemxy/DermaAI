"use client";

// The products in someone's routine, kept in this browser as scan ids only. An
// id means nothing without the account that owns the scan, so two people can
// share a device.
import { useMemo, useSyncExternalStore } from "react";

const KEY = "derma_routine";
const CHANGED = "derma-routine-changed";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

function read(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function useRoutine() {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) ?? "[]", () => "[]");
  const ids = useMemo(() => read(raw), [raw]);
  const save = (next: string[]) => {
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(CHANGED));
  };
  return {
    ids,
    toggle: (id: string) => save(ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]),
  };
}
