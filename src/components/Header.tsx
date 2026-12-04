import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import { nav } from "@/content";
import { paths } from "@/lib/routes";
import { useFocusTrap, useScrollLock } from "@/lib/hooks";
import { Button, CloseIcon, Logo } from "@/components/ui";
import A11yPanel from "@/components/A11yPanel";

/**
 * Шапка. На главной подсвечивает блок, который сейчас в области просмотра;
 * на внутренних страницах помечает текущий пункт меню как aria-current="page".
 */
export default function Header({
  onOpenPresentation,
  solid = false,
  home = true,
  current = null,
}: {
  onOpenPresentation: () => void;
  solid?: boolean;
  home?: boolean;
  current?: string | null;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<string | null>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useScrollLock(open);
  useFocusTrap(menuRef, open, () => setOpen(false));

  /* прозрачность, скрытие при прокрутке вниз, индикатор прогресса */
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const calc = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 40);
      if (y > 360 && y > last + 6) setHidden(true);
      else if (y < last - 6 || y < 360) setHidden(false);
      last = y;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(calc);
    };
    calc();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* подсветка текущего блока на главной */
  useEffect(() => {
    if (!home) {
      setSection(null);
      return;
    }
    const els = nav.map((n) => n.section).map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    if (!els.length || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setSection(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [home]);

  const close = () => setOpen(false);
  const cta = home ? "#contact" : paths.contact;
  const isActive = (n: { key: string; section: string }) => (home ? section === n.section : current === n.key);

  return (
    <>
      <header
        className={cn(
          "on-dark fixed inset-x-0 top-0 z-50 text-bone transition-[transform,background-color,backdrop-filter] duration-500 ease-expo focus-within:translate-y-0",
          hidden && !open ? "-translate-y-full" : "translate-y-0",
          scrolled || solid ? "bg-ink/72 backdrop-blur-xl" : "bg-transparent",
        )}
      >
        <div className="mx-auto flex h-[4.5rem] w-full max-w-[1760px] items-center justify-between gap-6 px-5 sm:h-20 sm:px-8 lg:px-14">
          <a href={paths.home} aria-label="ЮграЛесСтрой — на главную" className="shrink-0" data-nolink>
            <Logo />
          </a>

          <nav aria-label="Основная навигация" className="nav-desktop hidden xl:block">
            <ul className="flex items-center gap-1">
              {nav.map((n) => {
                const on = isActive(n);
                return (
                  <li key={n.key}>
                    <a
                      href={paths[n.key]}
                      aria-current={on ? (home ? "location" : "page") : undefined}
                      className={cn("group relative block rounded-full px-3.5 py-2 text-[0.92rem] whitespace-nowrap transition-colors duration-300", on ? "text-bone" : "mute hover:text-bone")}
                    >
                      {n.label}
                      <span
                        aria-hidden="true"
                        className={cn("absolute inset-x-4 bottom-1 h-px origin-left bg-sprout transition-transform duration-500 ease-expo", on ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100")}
                      />
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <A11yPanel />
            <button
              type="button"
              onClick={onOpenPresentation}
              aria-haspopup="dialog"
              className="label mute nav-desktop hidden rounded-full px-3 py-2 transition-colors hover:text-sprout 2xl:block"
            >
              Презентация
            </button>
            <Button href={cta} className="hidden sm:inline-flex">
              Рассчитать проект
            </Button>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Закрыть меню" : "Открыть меню"}
              onClick={() => setOpen((v) => !v)}
              className="nav-burger relative grid size-11 place-items-center rounded-full border border-bone/25 transition-colors hover:bg-bone/10 xl:hidden"
            >
              <span aria-hidden="true" className="relative block h-3 w-5">
                <span className="absolute top-0 left-0 h-[1.5px] w-full bg-current" />
                <span className="absolute bottom-0 left-0 h-[1.5px] w-3/5 bg-current" />
              </span>
            </button>
          </div>
        </div>
        <span ref={bar} aria-hidden="true" className="absolute bottom-0 left-0 h-px w-full origin-left bg-sprout" style={{ transform: "scaleX(0)" }} />
      </header>

      {open && (
        <div
          ref={menuRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Меню"
          className="on-dark fixed inset-0 z-[75] flex flex-col overflow-y-auto bg-forest text-bone xl:hidden"
          style={{ animation: "fade-in .35s ease both" }}
        >
          <div aria-hidden="true" className="grain pointer-events-none absolute inset-0" />
          <div className="relative flex h-[4.5rem] shrink-0 items-center justify-between px-5 sm:h-20 sm:px-8">
            <Logo />
            <button type="button" onClick={close} aria-label="Закрыть меню" data-autofocus className="grid size-11 place-items-center rounded-full border border-bone/25 hover:bg-bone/10">
              <CloseIcon className="size-5" />
            </button>
          </div>
          <nav aria-label="Меню" className="relative flex-1 px-5 pt-6 sm:px-8">
            <ul>
              {nav.map((n, i) => {
                const on = !home && current === n.key;
                return (
                  <li key={n.key} className="border-b border-bone/15">
                    <a
                      href={paths[n.key]}
                      onClick={close}
                      aria-current={on ? "page" : undefined}
                      className={cn("group flex items-baseline gap-4 py-4 text-[1.75rem] leading-none font-medium tracking-[-0.035em] sm:text-4xl", on && "text-sprout")}
                      style={{ animation: `menu-in .8s var(--ease-expo) ${120 + i * 70}ms both` }}
                    >
                      <span className="label num mute2 w-6">{String(i + 1).padStart(2, "0")}</span>
                      <span className="transition-transform duration-500 group-hover:translate-x-2">{n.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="relative flex flex-col gap-3 px-5 pt-8 pb-8 sm:px-8" style={{ animation: "menu-in .8s var(--ease-expo) 560ms both" }}>
            <Button href={cta} size="lg" onClick={close} className="justify-between">
              Рассчитать проект
            </Button>
            <Button
              variant="ghost"
              size="lg"
              icon="play"
              className="justify-between"
              onClick={() => {
                close();
                onOpenPresentation();
              }}
            >
              Смотреть презентацию
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
