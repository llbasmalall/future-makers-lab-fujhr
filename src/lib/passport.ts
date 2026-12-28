import { useMemo, useSyncExternalStore } from "react";

/**
 * Lab stations, in the order of the printed lab map. `code` is what the QR sign on the
 * station carries (/passport?s=CODE): changing one means reprinting that sign.
 */
export const STATIONS = [
  { id: "bidyah", code: "BD7K2M", ar: "البدية", en: "Al Bidyah Zone", topic: "التدريب والتطوير" },
  { id: "sijji", code: "SJ4W9R", ar: "السيجي", en: "Al Sijji Zone", topic: "الواقع الافتراضي" },
  {
    id: "masafi",
    code: "MS8P3X",
    ar: "مسافي",
    en: "Masafi Zone",
    topic: "العصف الذهني وتوليد الأفكار",
  },
  {
    id: "dibba",
    code: "DB5T6H",
    ar: "دبا",
    en: "Dibba Zone",
    topic: "الذكاء الاصطناعي والروبوتات",
  },
  { id: "marbah", code: "MR2V8C", ar: "مربح", en: "Marbah Zone", topic: "الابتكار بالليغو" },
  {
    id: "bithnah",
    code: "BT9F4Q",
    ar: "البثنة",
    en: "Al Bithnah Zone",
    topic: "شهادات الملكية الفكرية وشهادات الآيزو",
  },
] as const;

export type Station = (typeof STATIONS)[number];

export type Passport = {
  name: string;
  reason: string;
  visitId: string;
  number: number;
  /** Station id -> ISO time it was stamped. */
  stamps: Record<string, string>;
};

export type StampResult =
  | { kind: "stamped"; station: Station }
  | { kind: "already"; station: Station }
  | { kind: "needs-passport"; station: Station }
  | { kind: "unknown" };

export function stationByCode(code: string): Station | undefined {
  const c = code.trim().toUpperCase();
  return STATIONS.find((s) => s.code === c);
}

export function stampCount(p: Passport): number {
  return STATIONS.filter((s) => p.stamps[s.id]).length;
}

export function nextStation(p: Passport): Station | undefined {
  return STATIONS.find((s) => !p.stamps[s.id]);
}

export function parsePassport(raw: string | null | undefined): Passport | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Partial<Passport> | null;
    if (!p || typeof p.name !== "string" || typeof p.visitId !== "string") return null;
    return {
      name: p.name,
      reason: typeof p.reason === "string" ? p.reason : "",
      visitId: p.visitId,
      number: typeof p.number === "number" ? p.number : 0,
      stamps: p.stamps && typeof p.stamps === "object" ? p.stamps : {},
    };
  } catch {
    return null;
  }
}

/* The passport lives on the visitor's own phone; nothing here is sent to the server. */
const KEY = "fml-passport";
const PENDING = "fml-pending-stamps";
const memory = new Map<string, string>();
const listeners = new Set<() => void>();

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function write(key: string, value: string | null) {
  if (value === null) memory.delete(key);
  else memory.set(key, value);
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Storage blocked: the in-memory copy still serves this visit.
  }
  listeners.forEach((l) => l());
}

function pendingStamps(): Record<string, string> {
  try {
    const v: unknown = JSON.parse(read(PENDING) ?? "{}");
    return v && typeof v === "object" ? (v as Record<string, string>) : {};
  } catch {
    return {};
  }
}

/** Issue a new passport, keeping any station scanned before registering. */
export function issuePassport(p: Omit<Passport, "stamps">) {
  const stamps = pendingStamps();
  write(PENDING, null);
  write(KEY, JSON.stringify({ ...p, stamps }));
}

export function applyStamp(code: string): StampResult {
  const station = stationByCode(code);
  if (!station) return { kind: "unknown" };
  const now = new Date().toISOString();
  const p = parsePassport(read(KEY));
  if (!p) {
    write(PENDING, JSON.stringify({ ...pendingStamps(), [station.id]: now }));
    return { kind: "needs-passport", station };
  }
  if (p.stamps[station.id]) return { kind: "already", station };
  write(KEY, JSON.stringify({ ...p, stamps: { ...p.stamps, [station.id]: now } }));
  return { kind: "stamped", station };
}

function subscribe(l: () => void) {
  listeners.add(l);
  window.addEventListener("storage", l);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", l);
  };
}

/** `undefined` while rendering on the server, `null` when this phone has no passport. */
export function usePassport(): Passport | null | undefined {
  const raw = useSyncExternalStore<string | null | undefined>(
    subscribe,
    () => read(KEY),
    () => undefined,
  );
  return useMemo(() => (raw === undefined ? undefined : parsePassport(raw)), [raw]);
}
