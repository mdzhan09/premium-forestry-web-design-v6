import { useState } from "react";
import { cn } from "@/utils/cn";
import { baseFacts, resources } from "@/content";
import { paths } from "@/lib/routes";
import { Reveal, SectionLabel } from "@/components/ui";
import { PageLink } from "@/components/page/kit";
import Pic from "@/components/Pic";

/** Блок «техника и ресурсы»: фото меняется по выбранному ресурсу, справа — раскрывающийся список. */
export function EquipmentBody() {
  const [i, setI] = useState(0);
  const cur = resources[i];
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
      <Reveal className="lg:col-span-7">
        <div className="lg:sticky lg:top-28">
          <div className="relative aspect-[4/3.3] overflow-hidden rounded-[2rem] bg-graphite-2">
            {resources.map((r, k) => (
              <Pic
                key={r.id}
                src={r.img}
                alt={k === i ? r.alt : ""}
                aria-hidden={k !== i}
                loading="lazy"
                decoding="async"
                className={cn(
                  "absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[1100ms] ease-expo",
                  k === i ? "scale-100 opacity-100" : "scale-[1.06] opacity-0",
                )}
                style={{ objectPosition: r.pos }}
              />
            ))}
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-ink/20" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-6 md:p-9">
              <div>
                <p className="label text-sprout">Ресурс {cur.n} / 04</p>
                <p className="display mt-3 max-w-[16ch] text-[1.7rem] md:text-[2.3rem]">{cur.title}</p>
              </div>
              <span className="label mute hidden sm:block">Иллюстративное фото</span>
            </div>
            <div aria-hidden="true" className="absolute top-5 right-5 flex gap-1.5">
              {resources.map((r, k) => (
                <span key={r.id} className={cn("h-1 rounded-full transition-all duration-500", k === i ? "w-8 bg-sprout" : "w-2 bg-bone/40")} />
              ))}
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal className="lg:col-span-5" delay={100}>
        <ul>
          {resources.map((r, k) => {
            const on = k === i;
            return (
              <li key={r.id} className="border-t border-bone/15 last:border-b">
                <h3>
                  <button
                    type="button"
                    aria-expanded={on}
                    aria-controls={`res-${r.id}`}
                    onClick={() => setI(k)}
                    onMouseEnter={() => setI(k)}
                    onFocus={() => setI(k)}
                    className="group flex w-full items-baseline gap-5 py-6 text-left"
                  >
                    <span className={cn("label num w-7 transition-colors", on ? "text-sprout" : "mute2")}>{r.n}</span>
                    <span
                      className={cn(
                        "flex-1 text-[1.35rem] leading-tight font-medium tracking-[-0.025em] transition-all duration-500 md:text-[1.7rem]",
                        on ? "translate-x-1" : "mute group-hover:text-bone",
                      )}
                    >
                      {r.title}
                    </span>
                  </button>
                </h3>
                <div id={`res-${r.id}`} className={cn("grid transition-[grid-template-rows] duration-700 ease-expo", on ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                  <div className="overflow-hidden">
                    <p className="mute max-w-md pb-5 pl-12 leading-relaxed">{r.text}</p>
                    <dl className="grid grid-cols-2 gap-4 pb-7 pl-12 text-[0.9rem]">
                      <div>
                        <dt className="label mute2">Состав парка</dt>
                        <dd className="mt-2">
                          <span className="ph">[модели, типы]</span>
                        </dd>
                      </div>
                      <div>
                        <dt className="label mute2">Количество</dt>
                        <dd className="mt-2">
                          <span className="ph">[__ ед.]</span>
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </div>
  );
}

export default function Equipment() {
  return (
    <section data-push
      id="equipment"
      aria-labelledby="equipment-title"
      className="on-dark relative -mt-10 rounded-t-[2.5rem] bg-graphite text-bone md:-mt-16 md:rounded-t-[4rem]"
    >
      <div className="grain pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1760px] px-5 pt-24 pb-24 sm:px-8 md:pt-40 md:pb-36 lg:px-14">
        <div className="flex items-center justify-between gap-6">
          <SectionLabel n="06">Ресурсы</SectionLabel>
          <PageLink href={`${paths.about}@s-base`} className="hidden sm:inline-flex">
            О компании
          </PageLink>
        </div>
        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12 lg:items-end">
          <h2 id="equipment-title" className="display text-[clamp(2.2rem,5.2vw,5.4rem)] lg:col-span-8">
            Техника и <span className="serif-i text-sprout">производственная</span> база
          </h2>
          <p className="mute max-w-md leading-relaxed lg:col-span-4 lg:justify-self-end">
            Работаем собственными силами: от питомника до техники на участке. Состав парка и характеристики базы заполняются данными компании.
          </p>
        </div>
        <div className="mt-14 lg:mt-20">
          <EquipmentBody />
        </div>

        <Reveal className="mt-14 md:mt-20">
          <div className="grid gap-px overflow-hidden rounded-3xl bg-bone/15 sm:grid-cols-3">
            {baseFacts.map(([k, v]) => (
              <div key={k} className="bg-graphite p-6 md:p-8">
                <p className="label mute2">{k}</p>
                <p className="mt-3">
                  <span className="ph">{v}</span>
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
