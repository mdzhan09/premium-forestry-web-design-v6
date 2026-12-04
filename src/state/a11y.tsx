import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type A11ySettings = {
  text: "base" | "lg" | "xl";
  hc: boolean;
  motion: boolean; // true = пользователь просит уменьшить анимации
  plain: boolean;
  loose: boolean;
  links: boolean;
};

const DEFAULTS: A11ySettings = { text: "base", hc: false, motion: false, plain: false, loose: false, links: false };
const KEY = "ugls-a11y";

type Ctx = {
  settings: A11ySettings;
  update: (patch: Partial<A11ySettings>) => void;
  reset: () => void;
  /** Учитывает и настройку на сайте, и системный prefers-reduced-motion */
  reduceMotion: boolean;
  isModified: boolean;
};

const A11yContext = createContext<Ctx | null>(null);

function load(): A11ySettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    /* localStorage может быть недоступен */
  }
  return DEFAULTS;
}

export function A11yProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<A11ySettings>(load);
  const [systemReduce, setSystemReduce] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setSystemReduce(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const el = document.documentElement;
    if (settings.text === "base") el.removeAttribute("data-text");
    else el.setAttribute("data-text", settings.text);
    el.classList.toggle("hc", settings.hc);
    el.classList.toggle("reduce-motion", settings.motion);
    el.classList.toggle("plain", settings.plain);
    el.classList.toggle("loose", settings.loose);
    el.classList.toggle("links", settings.links);
    try {
      localStorage.setItem(KEY, JSON.stringify(settings));
    } catch {
      /* ignore */
    }
  }, [settings]);

  const update = useCallback((patch: Partial<A11ySettings>) => setSettings((s) => ({ ...s, ...patch })), []);
  const reset = useCallback(() => setSettings(DEFAULTS), []);

  const value = useMemo<Ctx>(
    () => ({
      settings,
      update,
      reset,
      reduceMotion: settings.motion || systemReduce,
      isModified: JSON.stringify(settings) !== JSON.stringify(DEFAULTS),
    }),
    [settings, update, reset, systemReduce],
  );

  return <A11yContext.Provider value={value}>{children}</A11yContext.Provider>;
}

export function useA11y() {
  const ctx = useContext(A11yContext);
  if (!ctx) throw new Error("useA11y must be used within A11yProvider");
  return ctx;
}
