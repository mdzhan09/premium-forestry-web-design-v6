import { useRef, useState, type MouseEvent } from "react";
import { cn } from "@/utils/cn";
import { services } from "@/content";
import { paths } from "@/lib/routes";
import { ArrowUpRight, Button, Reveal, SectionLabel } from "@/components/ui";
import { CtaBand, HOME, PageHero, ProcessStrip, SectionHead, type PageProps } from "@/components/page/kit";
import Pic from "@/components/Pic";

/** Каталог услуг: компактный первый экран и сразу указатель — фото следует за курсором. */
export default function ServicesPage({ onOpenPresentation }: PageProps) {
  const list = useRef<HTMLUListElement>(null);
  const pic = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const follow = (e: MouseEvent<HTMLUListElement>) => {
    const host = list.current;
    const el = pic.current;
    if (!host || !el) return;
    const r = host.getBoundingClientRect();
    const flip = r.right - e.clientX < 420;
    const x = e.clientX - r.left + (flip ? -28 - el.offsetWidth : 28);
    el.style.transform = `translate3d(${x.toFixed(0)}px, ${(e.clientY - r.top - el.offsetHeight / 2).toFixed(0)}px, 0)`;
  };

  return (
    <>
      <PageHero
        size="compact"
        crumbs={[HOME, { label: "Услуги" }]}
        kicker="Услуги · четыре направления"
        title={
          <>
            Четыре направления. <span className="serif-i text-sprout">Один</span> подрядчик на&nbsp;объекте
          </>
        }
        lead="Основное направление — компенсационное лесовосстановление: от подбора участка до сдачи результата лесничеству. Остальные услуги закрывают смежные задачи на том же участке и теми же силами."
      >
        <Button href={paths.calc()} size="lg">
          Рассчитать проект
        </Button>
      </PageHero>

      <section className="on-light relative -mt-10 rounded-t-[2.5rem] bg-bone text-forest md:-mt-16 md:rounded-t-[4rem]" data-push>
        <div className="mx-auto max-w-[1760px] px-5 pt-12 pb-24 sm:px-8 md:pt-16 md:pb-32 lg:px-14">
          <div className="flex items-center justify-between gap-6">
            <SectionLabel n="01">Направления</SectionLabel>
            <p className="label mute hidden sm:block">Каждая услуга — отдельная страница</p>
          </div>

          <ul ref={list} onMouseMove={follow} className="hair relative mt-8 border-b">
            {services.map((s, i) => (
              <Reveal as="li" key={s.slug} delay={i * 70} className="hair border-t">
                <a
                  href={paths.service(s.slug)}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  className="group grid grid-cols-[2.75rem_1fr] gap-x-4 gap-y-5 py-9 md:grid-cols-[5.5rem_1.1fr_1fr_3.5rem] md:items-center md:gap-x-8 md:py-12"
                >
                  <span className="label num mute2 pt-2 md:pt-0">{s.n}</span>
                  <div className="min-w-0">
                    <span className="mb-5 block aspect-[16/9] overflow-hidden rounded-2xl bg-forest/10 lg:hidden">
                      <Pic src={s.img} alt={s.alt} loading="lazy" decoding="async" className="h-full w-full object-cover" style={{ objectPosition: s.imgPos }} />
                    </span>
                    <h2 className="display text-[clamp(1.55rem,3.3vw,3.3rem)] transition-transform duration-500 ease-expo group-hover:translate-x-2">{s.title}</h2>
                    {s.main && <span className="label mt-4 inline-block rounded-full bg-forest px-3 py-1.5 text-bone">Основное направление</span>}
                  </div>
                  <span className="mute col-start-2 max-w-md text-[0.98rem] leading-relaxed md:col-start-3">{s.short}</span>
                  <span className="hair col-start-2 grid size-12 place-items-center rounded-full border transition-colors duration-500 group-hover:border-forest group-hover:bg-forest group-hover:text-bone md:col-start-4">
                    <ArrowUpRight className="size-5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </a>
              </Reveal>
            ))}
            <div ref={pic} aria-hidden="true" className="hover-only pointer-events-none absolute top-0 left-0 aspect-[4/3] w-[22rem] will-change-transform">
              {services.map((s, i) => (
                <Pic
                  key={s.slug}
                  src={s.img}
                  alt=""
                  className={cn(
                    "absolute inset-0 h-full w-full rounded-[1.5rem] object-cover shadow-[0_30px_60px_-20px_rgba(13,36,25,0.6)] transition-[opacity,scale] duration-500 ease-expo",
                    hover === i ? "scale-100 opacity-100" : "scale-90 opacity-0",
                  )}
                  style={{ objectPosition: s.imgPos }}
                />
              ))}
            </div>
          </ul>
        </div>
      </section>

      <section className="on-dark relative -mt-10 rounded-t-[2.5rem] bg-graphite text-bone md:-mt-16 md:rounded-t-[4rem]">
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1760px] px-5 pt-20 pb-28 sm:px-8 md:pt-28 md:pb-36 lg:px-14">
          <SectionHead
            n="02"
            label="Ход работ"
            tone="dark"
            title={
              <>
                От <span className="serif-i text-sprout">исходных данных</span> до результата, который принимают
              </>
            }
            text="Любая из услуг встраивается в общий путь проекта: исходные данные, подготовка, работы, контроль, результат."
          />
          <div className="mt-12 md:mt-16">
            <ProcessStrip />
          </div>
        </div>
      </section>

      <CtaBand onOpenPresentation={onOpenPresentation} text="Опишите задачу — подготовим предложение по составу работ, срокам и посадочному материалу." />
    </>
  );
}
