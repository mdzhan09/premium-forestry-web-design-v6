/**
 * «Ход работ»: слева компактная липкая панель из пяти пунктов (desktop), справа — карточки-стопка.
 * В карточке: «Что делаем» и «Что получает заказчик». Пункт панели прокручивает к карточке,
 * активный этап обновляется при прокрутке в обе стороны. Карточки наезжают на край предыдущей
 * (scrollfx, data-push); при уменьшении движения идут обычным списком.
 */
import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import { process, type ProcessStage } from "@/content";
import { paths } from "@/lib/routes";
import { Reveal, Rings, SectionLabel } from "@/components/ui";
import { PageLink } from "@/components/page/kit";

const cardId = (i: number, prefix: string) => `${prefix}-stage-${i}`;

export function Stages({
  stages = process,
  results,
  tone = "dark",
  idPrefix = "st",
}: {
  stages?: ProcessStage[];
  /** что получает заказчик — если нужно показать результаты под конкретную услугу */
  results?: string[];
  tone?: "dark" | "light";
  idPrefix?: string;
}) {
  const dark = tone === "dark";
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = list.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    // полоса отслеживания — в верхней трети экрана: следующая карточка-стопка не попадает в неё своим верхним краем
    const io = new IntersectionObserver(
      (entries) => {
        const on = entries.filter((e) => e.isIntersecting).map((e) => Number((e.target as HTMLElement).dataset.i));
        if (on.length) setActive(Math.max(...on));
      },
      { rootMargin: "-30% 0px -62% 0px" },
    );
    el.querySelectorAll("[data-i]").forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [stages]);

  const go = (i: number) => {
    setActive(i);
    document.getElementById(cardId(i, idPrefix))?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <nav aria-label="Ход работ" className="relative hidden lg:col-span-4 lg:block">
        <div className="sticky top-28">
          <Rings aria-hidden="true" className={cn("pointer-events-none absolute -top-24 -left-16 -z-10 w-[22rem] max-w-none", dark ? "text-sprout/20" : "text-forest/15")} count={9} gap={13} start={16} strokeWidth={0.8} />
          <p className={cn("label", dark ? "text-sprout" : "text-moss")}>Ход работ · 5 этапов</p>
          <ol className={cn("mt-5", dark ? "text-bone" : "text-forest")}>
            {stages.map((s, i) => {
              const on = active === i;
              return (
                <li key={s.n}>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-current={on ? "location" : undefined}
                    className={cn("group flex w-full items-baseline gap-4 border-t py-3.5 text-left transition-colors duration-300", dark ? "border-bone/10" : "border-forest/10")}
                  >
                    <span className={cn("label num w-7 shrink-0 transition-colors", on ? (dark ? "text-sprout" : "text-moss") : "mute2")}>{s.n}</span>
                    <span className={cn("flex-1 text-[1.02rem] leading-snug transition-all duration-500 ease-expo", on ? "translate-x-1 font-medium" : "mute group-hover:text-current")}>{s.title}</span>
                    <span aria-hidden="true" className={cn("h-px w-6 origin-right transition-transform duration-500 ease-expo", on ? "scale-x-100 bg-current" : "scale-x-0 bg-current")} />
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="label mute2 mt-5">
            Этап {stages[active]?.n ?? "01"} из {String(stages.length).padStart(2, "0")}
          </p>
        </div>
      </nav>

      <ol ref={list} className="stack lg:col-span-8">
        {stages.map((s, i) => (
          <li
            key={s.n}
            id={cardId(i, idPrefix)}
            data-i={i}
            data-push
            data-push-card
            className={cn(
              "stack-card relative scroll-mt-28 rounded-[1.75rem] border p-6 md:p-10",
              dark ? "border-bone/10 bg-graphite text-bone" : "border-forest/10 bg-bone text-forest",
            )}
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className={cn("label num", dark ? "text-sprout" : "text-moss")}>Этап {s.n}</span>
              <span className={cn("label mute2", i === active ? "opacity-100" : "opacity-60")}>из {String(stages.length).padStart(2, "0")}</span>
            </div>
            <h3 className="display mt-4 text-[clamp(1.6rem,3vw,2.8rem)]">{s.title}</h3>
            <div className="mt-8 grid gap-5 md:grid-cols-2 md:gap-6">
              <div>
                <p className={cn("label mute2", dark ? "text-bone" : "text-forest")}>Что делаем</p>
                <p className="mt-3 leading-relaxed">{s.text}</p>
              </div>
              <div className={cn("rounded-2xl p-5", dark ? "bg-sprout/10" : "bg-forest/[0.06]")}>
                <p className={cn("label", dark ? "text-sprout" : "text-moss")}>Что получает заказчик</p>
                <p className="mt-3 font-medium leading-snug">{results?.[i] ?? s.out}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function Process() {
  return (
    <section id="process" aria-labelledby="process-title" className="on-dark relative -mt-10 rounded-t-[2.5rem] bg-forest text-bone md:-mt-16 md:rounded-t-[4rem]" data-push>
      <div className="grain pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1760px] px-5 pt-20 pb-28 sm:px-8 md:pt-32 md:pb-40 lg:px-14">
        <div className="flex items-center justify-between gap-6">
          <SectionLabel n="04">Ход работ</SectionLabel>
          <PageLink href={paths.calc()} className="hidden sm:inline-flex">
            Рассчитать проект
          </PageLink>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="process-title" className="display text-[clamp(1.9rem,4.4vw,4.4rem)] lg:col-span-8">
            Пять этапов — от <span className="serif-i text-sprout">исходных данных</span> до принятого результата
          </h2>
          <p className="mute max-w-md leading-relaxed text-bone lg:col-span-4 lg:justify-self-end">
            Диорама выше показывает, как растёт лес. Здесь — как работает подрядчик: что делаем на каждом этапе и что получает заказчик.
          </p>
        </div>
        <div className="mt-12 md:mt-16">
          <Stages />
        </div>
        <Reveal className="mt-10 lg:hidden">
          <PageLink href={paths.calc()}>Рассчитать проект</PageLink>
        </Reveal>
      </div>
    </section>
  );
}
