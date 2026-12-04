import type { ReactNode } from "react";
import { projects, services, type WorkType } from "@/content";
import { paths } from "@/lib/routes";
import { ArrowRight, ArrowUpRight, Reveal, SectionLabel } from "@/components/ui";
import { CtaBand, Figure, HOME, NotFound, Notice, PageHero, type PageProps } from "@/components/page/kit";

const SERVICE: Record<WorkType, string> = {
  reforest: "lesovosstanovlenie",
  clearing: "lesosechnye-raboty-i-raschistka",
  reclaim: "biologicheskaya-rekultivatsiya",
  roads: "lezhnevye-dorogi",
};

/** Страница проекта (single-proekty.php): район, задача, объём, работы, фотографии, результат. Демо-примеры помечены. */
export default function ProjectPage({ slug, onOpenPresentation }: PageProps & { slug: string }) {
  const p = projects.find((x) => x.slug === slug);
  if (!p) return <NotFound />;
  const idx = projects.indexOf(p);
  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];
  const back = paths.projectsFiltered(p.type);
  const service = services.find((s) => s.slug === SERVICE[p.type]);

  const facts: [string, ReactNode][] = [
    ["Район или лесничество", <span className="ph">{p.district}</span>],
    ["Задача", p.task],
    ["Фактический объём", <span className="ph">{p.volume}</span>],
    ["Подтверждённый результат", <span className="ph">{p.result}</span>],
  ];

  return (
    <>
      <PageHero
        size="compact"
        crumbs={[HOME, { label: "Выполненные работы", href: paths.projects }, { label: p.typeLabel }]}
        kicker={`Проект · ${p.typeLabel}`}
        image={{ src: p.img, alt: "" }}
        title={p.title}
        lead={`${p.task}. Карточка описывает место, объём, выполненные работы и результат.`}
      />

      <section id="s-facts" className="on-light relative -mt-10 rounded-t-[2.5rem] bg-bone text-forest md:-mt-16 md:rounded-t-[4rem]" data-push>
        <div className="mx-auto max-w-[1760px] px-5 pt-10 pb-24 sm:px-8 md:pt-14 md:pb-32 lg:px-14">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <a href={back} className="group inline-flex items-center gap-3 text-[0.98rem] font-medium">
              <ArrowRight className="size-4 rotate-180 transition-transform duration-500 ease-expo group-hover:-translate-x-1" />
              <span className="hair border-b pb-0.5 transition-colors duration-300 group-hover:border-transparent">Все работы: {p.typeLabel}</span>
            </a>
            {p.demo && <span className="label rounded-full bg-sprout px-3 py-1.5 text-ink">Демо-пример</span>}
          </div>
          {p.demo && (
            <Notice className="mt-8">
              Это демо-карточка: она показывает структуру записи «Выполненные работы». Фотография иллюстративная и не подтверждает выполнение объекта.
            </Notice>
          )}

          <SectionLabel n="01" className="mt-14">Факты объекта</SectionLabel>
          <dl className="hair mt-8 grid gap-px overflow-hidden rounded-3xl border bg-forest/12 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map(([k, v]) => (
              <div key={k} className="bg-bone p-6 md:p-7">
                <dt className="label mute2">{k}</dt>
                <dd className="mt-3 text-[1.15rem] leading-snug">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-16 grid gap-12 lg:grid-cols-12">
            <div id="s-works" className="lg:col-span-5">
              <SectionLabel n="02">Выполненные работы</SectionLabel>
              <h2 className="display mt-6 text-[clamp(1.6rem,3vw,2.8rem)]">
                Что сделали на <span className="serif-i">объекте</span>
              </h2>
              <ol className="hair mt-8 border-b">
                {p.works.map((w, i) => (
                  <li key={w} className="hair flex items-baseline gap-5 border-t py-4">
                    <span className="label num mute2 w-8 shrink-0">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-[1.05rem] leading-snug font-medium">{w}</span>
                  </li>
                ))}
              </ol>
              {p.demo && <p className="mute2 mt-3 text-[0.85rem]">Состав работ показан по типовой схеме услуги; в реальной карточке перечисляются фактические работы.</p>}
            </div>
            <div id="s-photos" className="lg:col-span-7">
              <SectionLabel n="03">Фотографии</SectionLabel>
              <h2 className="display mt-6 text-[clamp(1.6rem,3vw,2.8rem)]">
                Как это <span className="serif-i">выглядит</span>
              </h2>
              <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
                <Figure src={p.img} alt={p.alt} className="col-span-2 aspect-[16/10] md:col-span-2" sizes="(max-width: 1024px) 100vw, 40vw" />
                {p.gallery.map((g, i) => (
                  <Figure key={g.src + i} src={g.src} alt={g.alt} ratio="aspect-[4/3]" sizes="(max-width: 768px) 50vw, 20vw" />
                ))}
                <div className="hair grid aspect-[4/3] place-items-center rounded-[1.5rem] border border-dashed bg-forest/[0.04] p-4 text-center">
                  <p className="mute text-[0.85rem] leading-snug">
                    Фото «до» и «после»
                    <br />
                    <span className="ph">[загрузить]</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Reveal className="mt-16">
            <SectionLabel n="04">Результат</SectionLabel>
            <div className="on-dark relative isolate mt-8 overflow-hidden rounded-[2rem] bg-forest p-7 text-bone md:p-10">
              <div aria-hidden="true" className="grain absolute inset-0 -z-10" />
              <p className="label text-sprout">Подтверждённый результат</p>
              <p className="display mt-5 max-w-[22ch] text-[clamp(1.5rem,3vw,2.8rem)]">
                <span className="ph text-bone/85">{p.result}</span>
              </p>
              <p className="mute mt-6 max-w-2xl leading-relaxed">
                Результат указывается по данным приёмки: кто принимал, когда и по какому документу. {p.demo ? "В демо-карточке этих данных нет." : ""}
                {service && (
                  <>
                    {" "}
                    Похожая задача — в услуге «{service.title}».
                  </>
                )}
              </p>
              {service && (
                <a href={paths.service(service.slug)} className="label mt-7 inline-flex items-center gap-2 text-sprout">
                  Страница услуги <ArrowUpRight className="size-4" />
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="on-dark relative -mt-10 rounded-t-[2.5rem] bg-graphite text-bone md:-mt-16 md:rounded-t-[4rem]">
        <div className="relative mx-auto max-w-[1760px] px-5 pt-16 pb-24 sm:px-8 md:pt-24 md:pb-32 lg:px-14">
          <SectionLabel n="05">Соседние проекты</SectionLabel>
          <nav aria-label="Соседние проекты" className="mt-8 grid gap-4 md:grid-cols-2">
            {[
              { p: prev, dir: "Предыдущий проект", back: true },
              { p: next, dir: "Следующий проект", back: false },
            ].map(({ p: x, dir, back }) => (
              <a key={x.slug} href={paths.project(x.slug)} className="group flex items-center justify-between gap-6 rounded-[1.75rem] bg-forest p-7 md:p-9">
                <span>
                  <span className="label text-sprout">{dir}</span>
                  <span className="mt-4 block text-[1.3rem] leading-snug font-medium tracking-[-0.02em]">{x.task}</span>
                  <span className="label mute2 mt-3 block">{x.typeLabel}</span>
                </span>
                <span className="hair grid size-12 shrink-0 place-items-center rounded-full border transition-colors duration-500 group-hover:border-sprout group-hover:bg-sprout group-hover:text-ink">
                  <ArrowRight className={cnArrow(back)} />
                </span>
              </a>
            ))}
          </nav>
          <a href={paths.projects} className="label mt-10 inline-flex items-center gap-3">
            <span className="hair border-b pb-1">Все выполненные работы</span>
            <ArrowRight className="size-4" />
          </a>
        </div>
      </section>

      <CtaBand onOpenPresentation={onOpenPresentation} service={SERVICE[p.type]} text="Похожая задача на вашем объекте? Опишите её — подготовим расчёт и график работ." />
    </>
  );
}

function cnArrow(back: boolean) {
  return `size-5 transition-transform duration-500 ease-expo ${back ? "rotate-180 group-hover:-translate-x-1" : "group-hover:translate-x-1"}`;
}
