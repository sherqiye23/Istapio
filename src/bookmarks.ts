import { useSyncExternalStore } from "react";
import { toast } from "react-toastify";

const key = "savedJobs";
const empty: ReadonlySet<string> = new Set();
let lastValue: string | null = null;
let cached = empty;
function snapshot() {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== lastValue) {
      const values: unknown = JSON.parse(raw ?? "[]");
      cached = Array.isArray(values)
        ? new Set(values.filter((v) => typeof v === "string"))
        : empty;
      lastValue = raw;
    }
    return cached;
  } catch {
    return empty;
  }
}
function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener("bookmarksChanged", notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener("bookmarksChanged", notify);
  };
}
export function useBookmarks() {
  return useSyncExternalStore(subscribe, snapshot);
}
export function toggleBookmark(id: string) {
  const next = new Set(snapshot());
  if (!next.delete(id)) next.add(id);
  try {
    localStorage.setItem(key, JSON.stringify([...next]));
    window.dispatchEvent(new Event("bookmarksChanged"));
  } catch {
    toast.error(
      "Could not update saved jobs. Check your browser storage settings.",
    );
  }
}
