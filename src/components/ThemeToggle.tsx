"use client";
import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

export type ThemeMode = "light" | "dark";

const THEME_CHANGE_EVENT = "qr-theme-change";

function subscribeToTheme(onChange: () => void) {
  window.addEventListener(THEME_CHANGE_EVENT, onChange);
  return () => window.removeEventListener(THEME_CHANGE_EVENT, onChange);
}

export function getStoredTheme(): ThemeMode {
  if (
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("dark")
  )
    return "dark";
  return "light";
}

export function applyTheme(mode: ThemeMode) {
  document.documentElement.classList.toggle("dark", mode === "dark");
  document.documentElement.style.colorScheme = mode;
  try {
    localStorage.setItem("qr-theme", mode);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

/** layout-এর inline script প্রথম paint-এর আগেই .dark বসিয়ে দেয়; এই বাটন শুধু toggle করে। */
export function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getStoredTheme,
    () => "light",
  );
  function toggle() {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    applyTheme(next);
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={
        theme === "dark" ? "Light mode চালু করো" : "Dark mode চালু করো"
      }
      title={theme === "dark" ? "Light mode" : "Dark mode"}
      style={{
        display: "grid",
        placeItems: "center",
        width: 40,
        height: 40,
        borderRadius: 12,
        border: "1px solid var(--line)",
        background: "var(--panel)",
        color: "var(--ink)",
        flexShrink: 0,
      }}
    >
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

/** <head>-এ বসানোর জন্য — saved theme না থাকলে system preference, default light। FOUC ঠেকায়। */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("qr-theme");if(t!=="dark"&&t!=="light"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}if(t==="dark"){document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark";}}catch(e){}})();`;
