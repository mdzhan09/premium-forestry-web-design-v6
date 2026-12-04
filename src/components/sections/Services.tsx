import { useState } from "react";
import { cn } from "@/utils/cn";
import { services } from "@/content";
import { paths } from "@/lib/routes";
import { ArrowRight, ArrowUpRight, Reveal, SectionLabel } from "@/components/ui";
import Pic from "@/components/Pic";

/** Кадрирование фото в широких панелях */
const POS: Record<string, string> = {
  "lesovosstanovlenie": "50% 84%",
  "biologicheskaya-rekultivatsiya": "50% 70%",
};

export default function Services() {
  const [active, setActive] = useState(0);

  return (
    <section data-push
      id="services"
      aria-labelledby="services-title"
      className="on-dark relative -mt-10 rounded-t-[2.5rem] bg-graphite text-bone md:-mt-16 md:rounded-t-[4rem]"
    >
      <div className="grain pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1760px] px-5 pt-24 pb-24 sm:px-8 md:pt-40 md:pb-36 lg:px-14">
        <div className="flex items-center justify-between gap-6">
          <SectionLabel n="02">Услуги</SectionLabel>
          <a href={paths.services} className="label group inline-flex shrink-0 items-center gap-2 text-sprout">
            <span className="hair border-b pb-1 transition-colors duration-300 group-hover:border-current">Все услуги</span>
            <ArrowRight className="size-4 transition-transform duration-500 ease-expo group-hover:translate-x-1" />
          </a>
        </div>

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12 lg:items-end">
          <h2 id="services-title" className="display text-[clamp(2.2rem,5.4vw,5.6rem)] lg:col-span-8">
            Четыре направления. <span className="serif-i text-sprout">Один</span> подрядчик на&nbsp;объекте.
          </h2>
          <p className="mute max-w-md leading-relaxed lg:col-span-4 lg:justify-self-end">
            Основное направление — компенсационное лесовосстановление. Остальные услуги закрывают смежные задачи на том же
            участке и теми же силами.
          </p>
        </div>

        <ul className="mt-14 grid gap-4 md:mt-20 lg:flex lg:h-[41rem] lg:gap-3">
          {services.map((s, i) => {
            const on = active === i;
            return (
              <li
                key={s.slug}
                className="lg:flex lg:min-w-0 lg:basis-0 lg:transition-[flex-grow] lg:duration-[900ms] lg:ease-expo"
                style={{ flexGrow: on ? 3.5 : 1 }}
                onMouseEnter={() => setActive(i)}
                onFocusCapture={() => setActive(i)}
              >
                <Reveal delay={i * 90} className="flex w-full">
                <article className="group relative isolate flex min-h-[28rem] w-full flex-col justify-between overflow-hidden rounded-[1.75rem] bg-graphite-2 lg:min-h-0">
                  <Pic
                    src={s.img}
                    alt={s.alt}
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: POS[s.slug] ?? "50% 50%" }}
                    className={cn(
                      "absolute inset-0 -z-20 h-full w-full object-cover transition-[transform,filter] duration-[1400ms] ease-expo",
                      on ? "lg:scale-100 lg:brightness-100" : "lg:scale-[1.1] lg:brightness-[0.82] lg:saturate-[0.9]",
                    )}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/40 to-ink/5 transition-opacity duration-700"
                  />

                  <div className="flex items-start justify-between p-6 lg:p-7">
                    <span className="label num rounded-full border border-bone/30 px-3 py-1.5 backdrop-blur-sm">{s.n}</span>
                    {s.main && (
                      <span
                        className={cn(
                          "label rounded-full bg-sprout px-3 py-1.5 whitespace-nowrap text-ink transition-opacity duration-500",
                          !on && "lg:opacity-0",
                        )}
                      >
                        Основное направление
                      </span>
                    )}
                  </div>

                  {/* свёрнутая вкладка: вертикальный заголовок */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute bottom-7 left-7 hidden text-[1.35rem] leading-tight font-medium tracking-[-0.02em] transition-opacity duration-500 [writing-mode:vertical-rl] lg:block",
                      "[transform:rotate(180deg)]",
                      on ? "opacity-0" : "opacity-90 delay-300",
                    )}
                  >
                    {s.title}
                  </span>

                  <div
                    className={cn(
                      "p-6 transition-[opacity,transform] duration-700 ease-expo lg:w-[34rem] lg:max-w-full lg:p-9",
                      on ? "lg:translate-y-0 lg:opacity-100 lg:delay-300" : "lg:pointer-events-none lg:translate-y-5 lg:opacity-0",
                    )}
                  >
                    <h3 className="display text-[1.9rem] leading-[1.02] lg:text-[2.35rem]">
                      <a
                        href={paths.service(s.slug)}
                        className="outline-offset-8 after:absolute after:inset-0 after:z-10 after:content-['']"
                      >
                        {s.title}
                      </a>
                    </h3>
                    <p className="mute mt-4 max-w-md leading-relaxed">{s.short}</p>
                    <ul className="mt-6 hidden grid-cols-2 gap-x-6 gap-y-2.5 text-[0.92rem] lg:grid">
                      {s.includes.map((x) => (
                        <li key={x} className="flex gap-2.5 leading-snug">
                          <span aria-hidden="true" className="mt-[0.55em] size-1 shrink-0 rounded-full bg-sprout" />
                          {x}
                        </li>
                      ))}
                    </ul>
                    <span className="label mt-7 inline-flex items-center gap-2 text-sprout">
                      Страница услуги
                      <span className="grid size-7 place-items-center rounded-full bg-sprout text-ink transition-transform duration-500 group-hover:rotate-45">
                        <ArrowUpRight className="size-4" />
                      </span>
                    </span>
                  </div>
                </article>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
