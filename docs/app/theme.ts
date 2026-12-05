import { useEffect, useState } from "react";

const THEME_KEY = "ss-docs-theme";

export function useTheme() {
  // index.html sets the theme before the first paint; start from what it chose.
  const [dark, setDark] = useState(() => {
    if (typeof window === "undefined") return false;
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved) return saved === "dark";
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  });
  useEffect(() => {
    // On <html>, so dialogs and toasts rendered into <body> get the theme too.
    document.documentElement.dataset.ssTheme = dark ? "dark" : "light";
    window.localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  }, [dark]);
  return [dark, setDark] as const;
}
