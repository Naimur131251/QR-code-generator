"use client";
import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";

export type ThemeMode = "light" | "dark";

export function applyTheme(mode: ThemeMode) {
  document.documentElement.classList.toggle("dark", mode === "dark");
  document.documentElement.style.colorScheme = mode;
  try {
    localStorage.setItem("qr-theme", mode);
  } catch {
    /* ignore */
  }
}

export function ThemeToggle() {
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem("qr-theme");
    } catch {
      /* ignore */
    }
    if (stored === "light") applyTheme("light");
    else if (stored === "dark") applyTheme("dark");
  }, []);

  function toggle() {
    const isDark = document.documentElement.classList.contains("dark");
    applyTheme(isDark ? "light" : "dark");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Theme বদলাও (dark / light)"
      title="Dark / Light"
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
      <span
        className="theme-icon-sun"
        style={{ display: "grid", placeItems: "center" }}
      >
        <Sun size={18} />
      </span>
      <span
        className="theme-icon-moon"
        style={{ display: "grid", placeItems: "center" }}
      >
        <Moon size={18} />
      </span>
    </button>
  );
}
