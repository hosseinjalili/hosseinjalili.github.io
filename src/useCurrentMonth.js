import { useSyncExternalStore } from "react";

function monthStart() {
  const date = new Date();
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1);
}

// Hydrate using the month shown in the static résumé, even after a month
// boundary. React checks the current date right after the page is interactive.
export const renderedMonth =
  (typeof document !== "undefined" &&
    Number(document.getElementById("root")?.dataset.month)) ||
  monthStart();
const serverSnapshot = () => renderedMonth;

function subscribe(notify) {
  let timeout;
  function update() {
    clearTimeout(timeout);
    notify();
    const now = new Date();
    const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1);
    timeout = setTimeout(update, Math.min(next - now.getTime(), 3600000));
  }
  update();
  window.addEventListener("pageshow", update);
  document.addEventListener("visibilitychange", update);
  return () => {
    clearTimeout(timeout);
    window.removeEventListener("pageshow", update);
    document.removeEventListener("visibilitychange", update);
  };
}

export function useCurrentMonth() {
  return new Date(useSyncExternalStore(subscribe, monthStart, serverSnapshot));
}
