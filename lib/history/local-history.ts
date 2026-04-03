import type { FormulaMode } from "@/lib/validation/formula-validation";

export type HistoryEntry = {
  id: string;
  mode: FormulaMode;
  input: string;
  createdAt: string;
};

const STORAGE_KEY = "latex-formula-converter.history";
const MAX_HISTORY = 10;
const HISTORY_CHANGE_EVENT = "latex-formula-converter:history-change";
const EMPTY_HISTORY: HistoryEntry[] = [];

let cachedRawHistory: string | null = null;
let cachedHistory: HistoryEntry[] = EMPTY_HISTORY;

function hasStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function notifyHistoryChange() {
  if (!hasStorage()) {
    return;
  }

  window.dispatchEvent(new Event(HISTORY_CHANGE_EVENT));
}

function parseHistory(raw: string | null) {
  if (!raw) {
    return EMPTY_HISTORY;
  }

  try {
    const parsed = JSON.parse(raw) as HistoryEntry[];
    return Array.isArray(parsed) ? parsed : EMPTY_HISTORY;
  } catch {
    return EMPTY_HISTORY;
  }
}

export function readHistory(): HistoryEntry[] {
  if (!hasStorage()) {
    return EMPTY_HISTORY;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (raw === cachedRawHistory) {
    return cachedHistory;
  }

  cachedRawHistory = raw;
  cachedHistory = parseHistory(raw);

  return cachedHistory;
}

export function saveHistoryEntry(entry: Omit<HistoryEntry, "id" | "createdAt">) {
  const history = readHistory();
  const nextEntry: HistoryEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    createdAt: new Date().toISOString(),
  };

  const deduped = history.filter(
    (item) => !(item.mode === entry.mode && item.input.trim() === entry.input.trim()),
  );

  const nextHistory = [nextEntry, ...deduped].slice(0, MAX_HISTORY);

  if (hasStorage()) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextHistory));
      notifyHistoryChange();
    } catch {
      // 存储失败时静默降级，不阻断主功能。
    }
  }

  return nextHistory;
}

export function subscribeHistory(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      onStoreChange();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(HISTORY_CHANGE_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(HISTORY_CHANGE_EVENT, onStoreChange);
  };
}
