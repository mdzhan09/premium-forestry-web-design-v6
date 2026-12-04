import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import { img } from "@/lib/images";
import { stages, company } from "@/content";
import { useMediaQuery, useVisible } from "@/lib/hooks";
import { useA11y } from "@/state/a11y";
import { Button, Rings } from "@/components/ui";
import { ForestScene, type LabelPoint } from "./ForestScene";
import Pic from "@/components/Pic";

const TOUR_MS = 4200;

export default function Hero({ onOpenPresentation }: { onOpenPresentation: () => void }) {
  const { reduceMotion } = useA11y();
  const hostRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<ForestScene | null>(null);
  const pinRefs = useRef<(HTMLDivElement | null)[]>([]);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const shownRef = useRef(0);
  const activeRef = useRef(0);
  const slotTopRef = useRef(0);
  const stacked = useMediaQuery("(max-aspect-ratio: 5/4), (max-width: 639px)");
  const stackedRef = useRef(stacked);

  const [active, setActive] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [tabHover, setTabHover] = useState<number | null>(null);
  // на телефоне автопоказ выключен: показываем статичное первое состояние
  const [touring, setTouring] = useState(() => !window.matchMedia("(max-width: 639px), (max-aspect-ratio: 5/4)").matches);
  const [webgl, setWebgl] = useState(true);
  const [ready, setReady] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const visible = useVisible(hostRef);

  const shown = hover ?? tabHover ?? active;
  shownRef.current = shown;
  activeRef.current = active;
  stackedRef.current = stacked;

  const stopTour = useCallback(() => setTouring(false), []);

  /* компоновка сцены: режим «стопкой» и положение диорамы в потоке */
  const syncLayout = useCallback(() => {
    const sc = sceneRef.current;
    const host = hostRef.current;
    if (!sc || !host) return;
    const slot = stageRef.current;
    let anchor = 0.6;
    if (stackedRef.current && slot) {
      const h = host.getBoundingClientRect();
      const r = slot.getBoundingClientRect();
      anchor = (r.top + r.height * 0.52 - h.top) / h.height;
      slotTopRef.current = r.top - h.top;
    }
    sc.setLayout(stackedRef.current, anchor);
  }, []);

  /* создание сцены — после первой отрисовки текста, чтобы не задерживать заголовок */
  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    let scene: ForestScene | null = null;
    let ro: ResizeObserver | null = null;
    let cancelled = false;
    const boot = async () => {
      try {
        scene = new ForestScene({
          host,
          canvas,
          reduceMotion,
          onHover: (i) => {
            setHover(i);
            if (i !== null) setTouring(false);
          },
          onSelect: (i) => {
            setActive(i);
            setTouring(false);
          },
          onLost: () => setWebgl(false),
          onInteract: () => setTouring(false),
          onGrow: () => setReady(true),
          onLabels: (pts: LabelPoint[], compact: boolean) => {
            pts.forEach((p, i) => {
              const el = pinRefs.current[i];
              if (!el) return;
              let yy = p.y;
              if (compact && stageRef.current) {
                // метка не должна заходить на заголовок: держим её внутри зоны диорамы
                const top = stageRef.current.getBoundingClientRect().top - host.getBoundingClientRect().top;
                yy = Math.max(p.y, top + 82);
                slotTopRef.current = top;
              }
              el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${yy.toFixed(1)}px, 0)`;
              el.style.opacity = !p.visible || (compact && i !== shownRef.current) ? "0" : "1";
            });
          },
        });
      } catch {
        setWebgl(false);
        return;
      }
      try {
        await scene.build();
      } catch {
        scene.dispose();
        scene = null;
        if (!cancelled) setWebgl(false);
        return;
      }
      if (cancelled) return;
      sceneRef.current = scene;
      scene.setHighlight(shownRef.current);
      scene.setFocus(activeRef.current);
      syncLayout();
      ro = new ResizeObserver(() => {
        const r = host.getBoundingClientRect();
        scene?.resize(r.width, r.height);
      });
      ro.observe(host);
      const r = host.getBoundingClientRect();
      scene.resize(r.width, r.height);
      scene.start();
      // страховка: если сцена по какой-то причине не сообщила о старте, убираем запасной кадр через 6 с
      window.setTimeout(() => setReady(true), 6000);
    };
    const id = window.setTimeout(boot, 60);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
      ro?.disconnect();
      scene?.dispose();
      sceneRef.current = null;
    };
    // сцена создаётся один раз
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    syncLayout();
    const host = hostRef.current;
    if (!host) return;
    const ro = new ResizeObserver(syncLayout);
    ro.observe(host);
    return () => ro.disconnect();
  }, [stacked, webgl, syncLayout]);

  useEffect(() => {
    const s = sceneRef.current;
    if (!s) return;
    if (visible) s.start();
    else s.stop();
  }, [visible]);

  useEffect(() => sceneRef.current?.setHighlight(shown), [shown]);
  useEffect(() => sceneRef.current?.setFocus(active), [active]);
  useEffect(() => sceneRef.current?.setReduceMotion(reduceMotion), [reduceMotion]);

  /* автообзор этапов, пока пользователь ничего не трогал */
  useEffect(() => {
    if (!touring || reduceMotion || !visible) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % stages.length), TOUR_MS);
    return () => window.clearInterval(id);
  }, [touring, reduceMotion, visible]);

  /* лёгкий параллакс при выходе с первого экрана */
  useEffect(() => {
    if (reduceMotion) return;
    const host = hostRef.current;
    const el = parallaxRef.current;
    if (!host || !el) return;
    let raf = 0;
    const calc = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / (host.offsetHeight * 0.8)));
      el.style.setProperty("--hs", p.toFixed(3));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(calc);
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduceMotion]);

  /* параллакс фона и «фонарик» под курсором */
  useEffect(() => {
    if (reduceMotion) return;
    const host = hostRef.current;
    if (!host) return;
    let raf = 0;
    let v = { nx: 0, ny: 0, mx: 0, my: 0 };
    const apply = () => {
      raf = 0;
      host.style.setProperty("--nx", v.nx.toFixed(3));
      host.style.setProperty("--ny", v.ny.toFixed(3));
      host.style.setProperty("--mx", `${v.mx.toFixed(0)}px`);
      host.style.setProperty("--my", `${v.my.toFixed(0)}px`);
    };
    const on = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = host.getBoundingClientRect();
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;
      v = { mx, my, nx: (mx / r.width) * 2 - 1, ny: (my / r.height) * 2 - 1 };
      if (!raf) raf = requestAnimationFrame(apply);
    };
    host.addEventListener("pointermove", on);
    return () => {
      host.removeEventListener("pointermove", on);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduceMotion]);

  const hint = (className?: string) => (
    <div
      aria-hidden="true"
      className={cn(
        "label mute pointer-events-none flex items-center gap-3 transition-opacity duration-700",
        touring ? "opacity-100" : "opacity-0",
        className,
      )}
    >
      <span className="relative block h-px w-12 bg-bone/35">
        <span className="absolute top-1/2 left-0 size-1.5 -translate-y-1/2 rounded-full bg-sprout [animation:hint_2.6s_var(--ease-soft)_infinite]" />
      </span>
      Потяните — повернуть
    </div>
  );

  const pick = (i: number) => {
    setActive(i);
    setTouring(false);
  };

  /* стрелки ← → переключают состояния диорамы с клавиатуры */
  const onTabsKey = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (activeRef.current + d + stages.length) % stages.length;
    pick(n);
    tabRefs.current[n]?.focus();
  };

  const fallback = !webgl || !ready;
  const statesList = (compact: boolean) => (
    <ol className={cn("grid", compact ? "grid-cols-2 gap-1.5" : "grid-cols-4 gap-2")}>
      {stages.map((s) => (
        <li key={s.n} className={cn("rounded-xl bg-ink/70 backdrop-blur", compact ? "px-3 py-2" : "p-3")}>
          <p className={cn("label text-sprout whitespace-nowrap", compact && "text-[0.62rem]")}>
            {s.n} · {s.title}
          </p>
          {!compact && <p className="mt-1.5 text-[0.78rem] leading-snug text-bone/85">{s.text}</p>}
        </li>
      ))}
    </ol>
  );

  return (
    <section
      ref={hostRef}
      id="top"
      aria-labelledby="hero-title"
      className={cn("on-dark relative isolate flex touch-pan-y flex-col overflow-hidden bg-ink pb-10 text-bone md:pb-16", !stacked && "min-h-[100svh]")}
    >
      {/* фон: туманная тайга */}
      <div ref={parallaxRef} className="absolute inset-0 -z-20" style={{ transform: "translate3d(calc(var(--nx,0)*-18px),calc(var(--hs,0)*90px + var(--ny,0)*-10px),0)" }}>
        <Pic
          src={img.heroBg}
          alt=""
          decoding="async"
          fetchPriority="high"
          className="h-[112%] w-full object-cover opacity-[0.5] saturate-[0.8]"
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(90%_70%_at_72%_46%,rgba(19,53,38,0.25),rgba(9,13,11,0.92)_78%),linear-gradient(180deg,rgba(9,13,11,0.7)_0%,rgba(9,13,11,0.1)_32%,rgba(9,13,11,0.55)_78%,#090d0b_100%)]"
      />
      <div aria-hidden="true" className="grain absolute inset-0 -z-10" />

      {/* гигантское слово позади диорамы */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[7svh] right-[-2vw] -z-[5] hidden select-none sm:block"
        style={{ transform: "translate3d(0,calc(var(--hs,0)*-40px),0)" }}
      >
        <span
          className="block text-[27vw] leading-[0.8] font-semibold tracking-[-0.06em] text-transparent"
          style={{ WebkitTextStroke: "1px rgba(213,230,142,0.22)" }}
        >
          ЮГРА
        </span>
      </div>

      {/* 3D-диорама */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn("absolute inset-0 z-0 h-full w-full cursor-grab", !webgl && "hidden")}
        style={{ transform: "translate3d(0,calc(var(--hs,0)*60px),0)" }}
      />
      {/* запасной кадр: пока грузится 3D или WebGL недоступен (desktop) */}
      <div
        className="hero-fallback pointer-events-none absolute top-[35.6%] left-[36.1%] hidden w-[63.9%] lg:block"
        aria-hidden="true"
      >
        <div
          className={cn(
            "[(mask-image:radial-gradient(ellipse_100%_100%_at_50%_50%,#000_62%,transparent_100%))] [mix-blend-mode:lighten] transition-opacity duration-700",
            fallback ? "opacity-100" : "opacity-0",
          )}
        >
          <img src={img.poster} alt="" width={1320} height={703} fetchPriority="high" decoding="async" className="w-full" />
        </div>
      </div>
      {!webgl && <Rings className="absolute top-1/2 right-[-10%] z-0 w-[70vw] max-w-[900px] -translate-y-1/2 text-sprout/40" count={16} />}

      {/* лучи света, подсветка под курсором, виньетка */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden mix-blend-screen">
        <div className="absolute -top-[25%] right-[12%] h-[150%] w-[14vw] origin-top rotate-[22deg] bg-gradient-to-b from-sprout/25 via-sprout/[0.07] to-transparent blur-2xl [animation:beam_11s_ease-in-out_infinite]" />
        <div className="absolute -top-[25%] right-[27%] h-[150%] w-[7vw] origin-top rotate-[22deg] bg-gradient-to-b from-sprout/20 via-sprout/5 to-transparent blur-xl [animation:beam_14s_ease-in-out_-4s_infinite]" />
        <div className="absolute -top-[25%] right-[1%] h-[150%] w-[9vw] origin-top rotate-[22deg] bg-gradient-to-b from-sprout/20 via-sprout/5 to-transparent blur-xl [animation:beam_9s_ease-in-out_-2s_infinite]" />
        <div
          className="absolute inset-0"
          style={{ background: "radial-gradient(520px circle at var(--mx,72%) var(--my,36%), rgba(213,230,142,0.1), transparent 62%)" }}
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-[radial-gradient(120%_90%_at_50%_45%,transparent_58%,rgba(9,13,11,0.6)_100%)]"
      />
      {!stacked && hint("absolute right-14 bottom-[10.5rem] z-[6]")}

      {/* подписи зон в пространстве */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
        {stages.map((s, i) => (
          <div
            key={s.n}
            ref={(el) => {
              pinRefs.current[i] = el;
            }}
            className="absolute top-0 left-0 opacity-0 transition-opacity duration-500 will-change-transform"
          >
            <div className="absolute bottom-0 left-0 flex -translate-x-1/2 flex-col items-center">
              <div
                className={cn(
                  "label flex items-center gap-2 rounded-full border px-3 py-1.5 whitespace-nowrap backdrop-blur-md transition-colors duration-500",
                  shown === i ? "border-sprout bg-sprout text-ink" : "border-bone/25 bg-ink/45 text-bone",
                )}
              >
                <span className="num opacity-60">{s.n}</span>
                {s.title}
              </div>
              <span className={cn("h-7 w-px transition-colors duration-500", shown === i ? "bg-sprout" : "bg-bone/35")} />
            </div>
            <span
              className={cn(
                "absolute top-0 left-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 transition-colors duration-500",
                shown === i ? "bg-sprout ring-sprout/30" : "bg-bone/70 ring-bone/15",
              )}
            />
          </div>
        ))}
      </div>

      {/* вертикальная подпись */}
      <div
        aria-hidden="true"
        className="label mute2 pointer-events-none absolute top-1/2 right-4 z-[6] hidden -translate-y-1/2 [writing-mode:vertical-rl] 2xl:block"
      >
        {company.region} · {company.coords}
      </div>

      {/* контент */}
      <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-[1760px] flex-1 flex-col px-5 sm:px-8 lg:px-14">
        <div className="hero-spacer h-[4.75rem] shrink-0 sm:h-24" />

        <div
          className="order-1 pt-4 sm:pt-6 lg:pt-8"
          style={{ transform: "translate3d(0,calc(var(--hs,0)*-50px),0)", opacity: "calc(1 - var(--hs,0) * 1.15)" }}
        >
          <p className="label fade-up flex items-center gap-3 text-sprout" style={{ "--d": "100ms" } as React.CSSProperties}>
            <span className="inline-block size-1.5 rounded-full bg-sprout" />
            Лесохозяйственные работы · {company.region}
          </p>

          <h1 id="hero-title" className="display hero-title mt-5 sm:mt-7">
            <span className="line-mask">
              <span style={{ "--d": "180ms" } as React.CSSProperties}>Восстанавливаем</span>
            </span>
            <span className="line-mask">
              <span style={{ "--d": "290ms" } as React.CSSProperties}>лес Югры</span>
            </span>
            <span className="line-mask">
              <span style={{ "--d": "400ms" } as React.CSSProperties}>
                <span className="serif-i text-sprout">до сдачи результата</span>
              </span>
            </span>
          </h1>
        </div>

        {/* зона диорамы на узких экранах */}
        <div ref={stageRef} className={cn("relative order-2 h-[20.25rem] shrink-0 sm:h-[clamp(26rem,44vw,36rem)]", !stacked && "hidden")}>
          {/* запасной кадр (телефон и узкие экраны) */}
          {stacked && (
            <div className={cn("hero-fallback absolute inset-0", fallback ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden="true">
              <Pic src={img.poster} alt="" width={1320} height={703} fetchPriority="high" decoding="async" className="absolute inset-x-0 top-0 h-[60%] w-full rounded-2xl border border-bone/10 object-cover object-[62%_58%]" />
              <div className="absolute inset-x-0 bottom-0 mt-2">{statesList(true)}</div>
            </div>
          )}
          {stacked && hint("absolute inset-x-0 bottom-1 justify-center")}
        </div>
        {/* HTML-описания четырёх состояний — всегда доступны скринридерам и поисковым роботам */}
        <ol className="sr-only">
          {stages.map((s) => (
            <li key={s.n}>
              <strong>{s.title}.</strong> {s.text}
            </li>
          ))}
        </ol>

        <div
          className={cn("flex flex-col", stacked ? "order-4 pt-6 pb-10" : "order-3 flex-1 pb-6")}
          style={{ transform: "translate3d(0,calc(var(--hs,0)*-50px),0)", opacity: "calc(1 - var(--hs,0) * 1.15)" }}
        >
          <p
            className={cn(
              "hero-lede fade-up mute max-w-[33rem] text-[1rem] leading-relaxed sm:text-[1.05rem] lg:max-w-[min(30rem,34vw)]",
              stacked ? "order-2 mt-7" : "mt-6 sm:mt-7",
            )}
            style={{ "--d": "650ms" } as React.CSSProperties}
          >
            Компенсационное лесовосстановление для строительных, нефтегазовых, энергетических и промышленных предприятий:
            участок, проект, посадка, уход и сопровождение приёмки лесничеством. Посадочный материал — из собственного
            питомника.
          </p>
          <div
            className={cn(
              "fade-up pointer-events-auto flex flex-col items-stretch gap-3 sm:flex-row sm:items-center",
              stacked ? "order-1 sm:mt-0" : "mt-7 sm:mt-9",
            )}
            style={{ "--d": "800ms" } as React.CSSProperties}
          >
            <Button href="#contact" size="lg" className="justify-between">
              Рассчитать проект
            </Button>
            <Button variant="ghost" size="lg" icon="play" onClick={onOpenPresentation} ariaHaspopup="dialog" className="justify-between">
              Смотреть презентацию
            </Button>
          </div>
        </div>

        {/* панель: подпись этапа и переключатель */}
        <div className={cn("pointer-events-auto relative", stacked ? "order-3" : "order-4 mt-auto")}>
          <div className="grid gap-3 pb-5 lg:grid-cols-12 lg:items-end lg:gap-10 lg:pb-6">
            <div className="lg:col-span-4">
              <div className="flex items-center justify-between gap-4 pt-2 lg:pt-6">
                <p className="label mute2">
                  <span className="hidden sm:inline">Лесной цикл · </span>состояние {stages[shown].n} / 04
                </p>
                {!reduceMotion && (
                  <button
                    type="button"
                    aria-pressed={!touring}
                    onClick={() => setTouring((v) => !v)}
                    className="label rounded-full border border-bone/25 px-3 py-1 transition-colors hover:bg-bone/10"
                  >
                    {touring ? "Пауза" : "Автопоказ"}
                  </button>
                )}
              </div>
              <p aria-live={touring ? "off" : "polite"} className="hero-caption mute mt-2 min-h-[4em] max-w-md text-[0.9rem] leading-snug sm:text-[0.93rem]">
                <span className="font-medium text-bone">{stages[shown].title}. </span>
                {stages[shown].text}
              </p>
            </div>
            <div role="group" aria-label="Состояния лесного цикла" className="grid grid-cols-4 gap-2 sm:gap-5 lg:col-span-8" onKeyDown={onTabsKey}>
              {stages.map((s, i) => (
                <button
                  key={s.n}
                  type="button"
                  aria-pressed={active === i}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  onClick={() => pick(i)}
                  onMouseEnter={() => setTabHover(i)}
                  onMouseLeave={() => setTabHover(null)}
                  onFocus={() => {
                    setTabHover(i);
                    stopTour();
                  }}
                  onBlur={() => setTabHover(null)}
                  className="group relative pt-3.5 pb-1 text-left"
                >
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-bone/20" />
                  <span
                    aria-hidden="true"
                    key={`${i}-${active === i ? touring : "x"}`}
                    className={cn(
                      "absolute inset-x-0 top-0 h-[2px] origin-left bg-sprout",
                      active === i ? "opacity-100" : "scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-60",
                      "transition-[transform,opacity] duration-500",
                    )}
                    style={active === i && touring && !reduceMotion ? { animation: `tour ${TOUR_MS}ms linear both` } : undefined}
                  />
                  <span className={cn("label num block transition-colors", active === i ? "text-sprout" : "mute2")}>{s.n}</span>
                  <span
                    className={cn(
                      "mt-1 block text-[0.82rem] leading-tight font-medium transition-colors sm:text-base",
                      active === i ? "text-bone" : "mute group-hover:text-bone",
                    )}
                  >
                    {s.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
