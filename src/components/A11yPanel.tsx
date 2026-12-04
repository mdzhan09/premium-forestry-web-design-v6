import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import { useA11y, type A11ySettings } from "@/state/a11y";
import { CloseIcon } from "@/components/ui";

const SIZES: { v: A11ySettings["text"]; label: string; sample: string }[] = [
  { v: "base", label: "Обычный", sample: "A" },
  { v: "lg", label: "Крупный", sample: "A" },
  { v: "xl", label: "Очень крупный", sample: "A" },
];

const TOGGLES: { k: "hc" | "motion" | "plain" | "loose" | "links"; label: string; hint: string }[] = [
  { k: "hc", label: "Высокий контраст", hint: "Усиливает вторичный текст и линии" },
  { k: "motion", label: "Меньше анимации", hint: "Отключает движение и 3D-эффекты" },
  { k: "plain", label: "Простой шрифт", hint: "Без декоративной антиквы" },
  { k: "loose", label: "Широкий интервал", hint: "Больше воздуха между строк" },
  { k: "links", label: "Подчёркивать ссылки", hint: "Ссылки заметнее в тексте" },
];

export default function A11yPanel() {
  const { settings, update, reset, isModified } = useA11y();
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !btn.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    panel.current?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div className="relative">
      <button
        ref={btn}
        type="button"
        aria-expanded={open}
        aria-controls="a11y-panel"
        aria-label="Настройки доступности"
        onClick={() => setOpen((v) => !v)}
        className="relative grid size-11 place-items-center rounded-full border border-bone/25 text-bone transition-colors duration-300 hover:bg-bone/10"
      >
        <svg viewBox="0 0 24 24" fill="none" className="size-[1.4rem]" aria-hidden="true">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="12" cy="7.4" r="1.5" fill="currentColor" />
          <path d="M6.8 10.2c3.4 1 6 1 10.4 0M12 10.6v3.4m0 0-2.6 4.6M12 14l2.6 4.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        {isModified && <span aria-hidden="true" className="absolute top-0 right-0 size-3 rounded-full border-2 border-ink bg-sprout" />}
      </button>

      {open && (
        <div
          ref={panel}
          id="a11y-panel"
          role="dialog"
          aria-label="Настройки доступности"
          className="on-light absolute top-[calc(100%+0.9rem)] right-0 w-[min(22rem,calc(100vw-2.5rem))] rounded-3xl border border-forest/10 bg-bone p-5 text-left text-forest shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] sm:right-[-0.25rem]"
          style={{ animation: "menu-in .45s var(--ease-expo) both" }}
        >
          <div className="flex items-center justify-between">
            <p className="text-lg font-semibold tracking-[-0.02em]">Доступность</p>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                btn.current?.focus();
              }}
              aria-label="Закрыть настройки"
              className="grid size-9 place-items-center rounded-full hover:bg-forest/10"
            >
              <CloseIcon className="size-4" />
            </button>
          </div>

          <fieldset className="mt-4">
            <legend className="label mute mb-2">Размер текста</legend>
            <div className="grid grid-cols-3 gap-2">
              {SIZES.map((s, k) => (
                <button
                  key={s.v}
                  type="button"
                  aria-pressed={settings.text === s.v}
                  onClick={() => update({ text: s.v })}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-xl border py-2.5 transition-colors",
                    settings.text === s.v ? "border-forest bg-forest text-bone" : "border-forest/20 hover:bg-forest/8",
                  )}
                >
                  <span className="font-semibold leading-none" style={{ fontSize: `${1 + k * 0.28}rem` }}>
                    {s.sample}
                  </span>
                  <span className="text-[0.68rem] leading-tight">{s.label}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <ul className="mt-4 space-y-1">
            {TOGGLES.map((t) => {
              const on = settings[t.k];
              return (
                <li key={t.k}>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    onClick={() => update({ [t.k]: !on } as Partial<A11ySettings>)}
                    className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-forest/6"
                  >
                    <span className="flex-1">
                      <span className="block text-[0.95rem] leading-tight font-medium">{t.label}</span>
                      <span className="mute block text-[0.76rem] leading-snug">{t.hint}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300", on ? "bg-forest" : "bg-forest/25")}
                    >
                      <span
                        className={cn(
                          "absolute top-0.5 left-0.5 size-5 rounded-full bg-bone shadow transition-transform duration-300",
                          on && "translate-x-5",
                        )}
                      />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={reset}
            disabled={!isModified}
            className="mt-4 w-full rounded-full border border-forest/25 py-2.5 text-[0.9rem] font-medium transition-colors hover:bg-forest hover:text-bone disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-forest"
          >
            Сбросить настройки
          </button>
        </div>
      )}
    </div>
  );
}
