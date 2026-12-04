import { useState } from "react";
import { cn } from "@/utils/cn";
import { nurserySteps } from "@/content";
import { paths } from "@/lib/routes";
import { Button, PlusIcon, Reveal, Rings, SectionLabel, Tilt } from "@/components/ui";
import { PageLink } from "@/components/page/kit";
import Pic from "@/components/Pic";

/** Интерактивный блок «четыре этапа контроля»: фото меняется по шагу, справа — раскрывающийся список. */
export function NurserySteps({ cta = "#contact", footer = true }: { cta?: string; footer?: boolean }) {
  const [step, setStep] = useState(0);
  return (
    <div className="grid gap-14 lg:grid-cols-12 lg:gap-12 xl:gap-20">
      <Reveal className="lg:col-span-6">
        <Tilt className="mx-auto max-w-[40rem] lg:max-w-none" max={6}>
          <div className="relative aspect-[4/4.6] sm:aspect-[4/4.2]">
            <Rings className="absolute -top-[14%] -left-[16%] w-[78%] text-forest/30" count={13} gap={13} start={8} />
            <div className="absolute inset-[5%] overflow-hidden rounded-[2rem] bg-forest shadow-[0_40px_80px_-30px_rgba(13,36,25,0.55)]">
              {nurserySteps.map((s, i) => (
                <Pic
                  key={s.title}
                  src={s.img}
                  alt={i === step ? s.alt : ""}
                  aria-hidden={i !== step}
                  loading="lazy"
                  decoding="async"
                  className={cn(
                    "absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[1100ms] ease-expo",
                    i === step ? "scale-100 opacity-100" : "scale-[1.07] opacity-0",
                  )}
                  style={{ objectPosition: s.pos }}
                />
              ))}
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-forest/70 via-transparent to-transparent" />
              <div className="label absolute top-5 left-5 rounded-full bg-bone/85 px-3 py-1.5 text-forest backdrop-blur">
                Этап {String(step + 1).padStart(2, "0")} · {nurserySteps[step].title}
              </div>
              <p className="label absolute bottom-5 left-5 text-bone/85">Иллюстративное фото</p>
            </div>

            {/* карточка учёта партии — парит над фото */}
            <div className="absolute right-0 bottom-[2%] w-[min(17.5rem,64%)] rounded-2xl bg-bone p-5 text-forest shadow-[0_30px_60px_-20px_rgba(13,36,25,0.5)] sm:right-[-2%]" style={{ transform: "translateZ(70px)" }}>
              <p className="label flex items-center justify-between text-forest">
                <span>Учёт партии</span>
                <span className="num mute2">№ ____</span>
              </p>
              <dl className="mt-3 space-y-2 text-[0.84rem]">
                {[
                  ["Вид", "[вид посадочного материала]"],
                  ["Возраст", "[__]"],
                  ["Корневая система", "[тип]"],
                  ["Дата контроля", "[дд.мм.гггг]"],
                ].map(([k, v]) => (
                  <div key={k} className="hair flex items-baseline justify-between gap-3 border-t pt-2">
                    <dt className="mute">{k}</dt>
                    <dd className="text-right font-mono text-[0.76rem]">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mute2 mt-3 text-[0.75rem] leading-snug">Образец карточки: поля заполняются данными питомника.</p>
            </div>
          </div>
        </Tilt>
      </Reveal>

      <div className="lg:col-span-6 lg:pt-6">
        <Reveal>
          <ol className="lg:mt-14" aria-label="Этапы контроля посадочного материала">
            {nurserySteps.map((s, i) => {
              const on = step === i;
              return (
                <li key={s.title} className="hair border-t last:border-b">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={on}
                      aria-controls={`nursery-panel-${i}`}
                      id={`nursery-tab-${i}`}
                      onClick={() => setStep(i)}
                      onMouseEnter={() => setStep(i)}
                      className="group flex w-full items-center gap-5 py-5 text-left md:py-6"
                    >
                      <span className={cn("label num w-7 transition-colors", on ? "text-forest" : "mute2")}>{String(i + 1).padStart(2, "0")}</span>
                      <span
                        className={cn(
                          "flex-1 text-[1.3rem] font-medium tracking-[-0.025em] transition-[color,transform] duration-500 md:text-[1.6rem]",
                          on ? "translate-x-1" : "mute group-hover:text-forest",
                        )}
                      >
                        {s.title}
                      </span>
                      <span
                        className={cn(
                          "grid size-9 place-items-center rounded-full border transition-all duration-500",
                          on ? "hair rotate-45 bg-forest text-bone" : "hair group-hover:bg-forest/10",
                        )}
                      >
                        <PlusIcon className="size-4" />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`nursery-panel-${i}`}
                    role="region"
                    aria-labelledby={`nursery-tab-${i}`}
                    className={cn("grid transition-[grid-template-rows] duration-700 ease-expo", on ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
                  >
                    <div className="overflow-hidden">
                      <p className="mute max-w-lg pb-6 pl-12 leading-relaxed">{s.text}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </Reveal>

        {footer && (
          <Reveal delay={160}>
            <dl className="mt-10 grid gap-4 text-sm sm:grid-cols-3">
              {[
                ["Площадь питомника", "[__ га]"],
                ["Выращиваемые виды", "[перечень]"],
                ["Объём выращивания", "[__ шт. в год]"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="label mute2">{k}</dt>
                  <dd className="mt-2">
                    <span className="ph">{v}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-10">
              <Button href={cta} variant="ghostLight">
                <span className="sm:hidden">Запросить материал</span>
                <span className="hidden sm:inline">Запросить посадочный материал</span>
              </Button>
            </div>
          </Reveal>
        )}
      </div>
    </div>
  );
}

export default function Nursery() {
  return (
    <section data-push
      id="nursery"
      aria-labelledby="nursery-title"
      className="on-light relative -mt-10 rounded-t-[2.5rem] bg-paper text-forest md:-mt-16 md:rounded-t-[4rem]"
    >
      <div className="mx-auto max-w-[1760px] px-5 pt-24 pb-24 sm:px-8 md:pt-40 md:pb-36 lg:px-14">
        <div className="flex items-center justify-between gap-6">
          <SectionLabel n="03">Питомник</SectionLabel>
          <PageLink href={paths.nursery} className="hidden sm:inline-flex">
            О питомнике
          </PageLink>
        </div>
        <div className="mt-10 grid gap-8 lg:mb-14 lg:grid-cols-12 lg:items-end">
          <h2 id="nursery-title" className="display text-[clamp(2.1rem,4.8vw,5rem)] lg:col-span-7">
            Свой питомник: <span className="serif-i">контроль</span> начинается до&nbsp;посадки
          </h2>
          <p className="mute max-w-md leading-relaxed lg:col-span-5 lg:justify-self-end">
            Мы выращиваем посадочный материал сами. Поэтому состояние сеянцев известно заранее, а поставка согласуется с графиком посадки на участке.
          </p>
        </div>
        <div className="mt-12 lg:mt-16">
          <NurserySteps />
        </div>
      </div>
    </section>
  );
}
