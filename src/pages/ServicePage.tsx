import { articles, projects, services, type WorkType } from "@/content";
import { paths } from "@/lib/routes";
import { ArrowUpRight, Button, Reveal, SectionLabel } from "@/components/ui";
import Faq from "@/components/sections/Faq";
import { Stages } from "@/components/sections/Process";
import LeadForm from "@/components/sections/LeadForm";
import { Figure, HOME, NotFound, PageHero, PageLink, SectionHead, type PageProps } from "@/components/page/kit";
import Pic from "@/components/Pic";

const TYPE: Record<string, WorkType> = {
  lesovosstanovlenie: "reforest",
  "lesosechnye-raboty-i-raschistka": "clearing",
  "biologicheskaya-rekultivatsiya": "reclaim",
  "lezhnevye-dorogi": "roads",
};

/**
 * Страница услуги (single-uslugi.php; для основного направления — /lesovosstanovlenie/):
 * состав работ, для кого, исходные данные для расчёта, результат по этапам, FAQ,
 * связанные проекты и статьи, единый блок расчёта с предвыбранной услугой.
 */
export default function ServicePage({ slug }: PageProps & { slug: string }) {
  const s = services.find((x) => x.slug === slug);
  if (!s) return <NotFound />;
  const others = services.filter((x) => x.slug !== s.slug);
  const relProjects = projects.filter((p) => p.type === TYPE[s.slug]);
  const relArticles = articles.filter((a) => a.relatedServices.includes(s.slug));

  return (
    <>
      <PageHero
        crumbs={[HOME, { label: "Услуги", href: paths.services }, { label: s.title }]}
        kicker={`Услуга ${s.n}${s.main ? " · основное направление" : ""}`}
        image={{ src: s.img, alt: "", pos: s.imgPos }}
        title={s.title}
        lead={s.lead}
        size="compact"
      >
        <Button href={paths.calc(s.slug)} size="lg">
          Рассчитать проект
        </Button>
        <Button href={paths.services} variant="ghost" size="lg" icon="none">
          Все услуги
        </Button>
      </PageHero>

      <section id="s-scope" className="on-light relative -mt-10 rounded-t-[2.5rem] bg-bone text-forest md:-mt-16 md:rounded-t-[4rem]" data-push>
        <div className="mx-auto grid max-w-[1760px] gap-12 px-5 pt-12 pb-24 sm:px-8 md:pt-20 md:pb-32 lg:grid-cols-12 lg:gap-16 lg:px-14">
          <div className="lg:col-span-7">
            <SectionLabel n="01">Состав работ</SectionLabel>
            <h2 className="display mt-8 text-[clamp(1.9rem,4vw,4rem)]">
              Что входит в <span className="serif-i">услугу</span>
            </h2>
            <ol className="mt-10">
              {s.includes.map((x, k) => (
                <Reveal as="li" key={x} delay={k * 60} className="hair flex items-baseline gap-5 border-t py-5 last:border-b md:gap-8 md:py-6">
                  <span className="label num mute2 w-8 shrink-0">{String(k + 1).padStart(2, "0")}</span>
                  <span className="text-[1.25rem] leading-snug font-medium tracking-[-0.02em] md:text-[1.6rem]">{x}</span>
                </Reveal>
              ))}
            </ol>
            <p className="mute mt-6 max-w-xl text-[0.95rem] leading-relaxed">Состав работ по каждому пункту уточняется в проекте — под участок, обязательство и требования лесничества.</p>

            <div id="s-inputs" className="mt-14 scroll-mt-28">
              <SectionLabel n="02">Исходные данные</SectionLabel>
              <h2 className="display mt-8 text-[clamp(1.7rem,3.2vw,3.2rem)]">
                Что нужно, чтобы <span className="serif-i">рассчитать</span> работу
              </h2>
              <ul className="mt-8 grid gap-2.5 sm:grid-cols-2">
                {s.inputs.map((x) => (
                  <li key={x} className="hair flex gap-3 rounded-2xl border p-4 text-[0.98rem] leading-snug">
                    <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-moss" />
                    {x}
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Button href={paths.calc(s.slug)} variant="ghostLight">
                  Отправить исходные данные
                </Button>
              </div>
            </div>
          </div>

          <aside className="grid content-start gap-6 lg:col-span-5">
            <div className="rounded-[2rem] bg-forest p-7 text-bone md:p-9 lg:sticky lg:top-28">
              <p className="label text-sprout">Для кого</p>
              <p className="mt-5 text-[1.12rem] leading-relaxed">{s.forWhom}</p>
              <dl className="mt-8 space-y-4 border-t border-bone/15 pt-6 text-[0.95rem]">
                {[
                  ["Сроки", "[по проекту]"],
                  ["Стоимость", "[по расчёту]"],
                  ["Документы", "[перечень]"],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4">
                    <dt className="label mute2">{k}</dt>
                    <dd>
                      <span className="ph">{v}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <Button href={paths.calc(s.slug)} className="mt-8 w-full justify-between">
                Рассчитать проект
              </Button>
            </div>
          </aside>
        </div>
      </section>

      <section id="s-stages" className="on-dark relative -mt-10 rounded-t-[2.5rem] bg-graphite text-bone md:-mt-16 md:rounded-t-[4rem]">
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1760px] px-5 pt-20 pb-28 sm:px-8 md:pt-28 md:pb-36 lg:px-14">
          <SectionHead
            n="03"
            label="Результат по этапам"
            tone="dark"
            title={
              <>
                Что получает <span className="serif-i text-sprout">заказчик</span> на каждом этапе
              </>
            }
            text="Пять этапов — одна ответственность. Слева — панель «Ход работ», справа — карточки с результатом."
          />
          <div className="mt-12 md:mt-16">
            <Stages results={s.stageResults} idPrefix={`svc-${s.slug}`} />
          </div>
          <Reveal className="mt-14 md:mt-20">
            <Figure src={s.img} alt={s.alt} pos={s.imgPos} ratio="aspect-[21/9]" sizes="100vw" />
          </Reveal>
        </div>
      </section>

      <section id="s-faq" className="on-light relative -mt-10 rounded-t-[2.5rem] bg-paper text-forest md:-mt-16 md:rounded-t-[4rem]">
        <div className="mx-auto grid max-w-[1760px] gap-10 px-5 pt-20 pb-24 sm:px-8 md:pt-28 md:pb-32 lg:grid-cols-12 lg:gap-16 lg:px-14">
          <div className="lg:col-span-4">
            <SectionLabel n="04">Вопросы и ответы</SectionLabel>
            <h2 className="display mt-8 text-[clamp(1.8rem,3.6vw,3.6rem)]">
              Частые <span className="serif-i">вопросы</span>
            </h2>
            <p className="mute mt-6 max-w-sm leading-relaxed">Не нашли ответ — задайте вопрос в заявке, ответим по почте или телефону.</p>
          </div>
          <div className="lg:col-span-8">
            <Faq items={s.faq} idPrefix={`faq-${s.slug}`} />
          </div>
        </div>
      </section>

      {(relProjects.length > 0 || relArticles.length > 0) && (
        <section className="on-dark relative -mt-10 rounded-t-[2.5rem] bg-graphite text-bone md:-mt-16 md:rounded-t-[4rem]">
          <div className="relative mx-auto max-w-[1760px] px-5 pt-20 pb-28 sm:px-8 md:pt-28 md:pb-36 lg:px-14">
            {relProjects.length > 0 && (
              <>
                <div className="flex items-center justify-between gap-6">
                  <SectionLabel n="05">Связанные проекты</SectionLabel>
                  <PageLink href={paths.projectsFiltered(TYPE[s.slug])}>Все работы</PageLink>
                </div>
                <ul className="mt-8 grid gap-4 md:grid-cols-3">
                  {relProjects.slice(0, 3).map((p) => (
                    <li key={p.slug}>
                      <a href={paths.project(p.slug)} className="group relative isolate block overflow-hidden rounded-[1.75rem] bg-forest text-bone">
                        <span className="relative block aspect-[4/3]">
                          <Pic src={p.img} alt={p.alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-expo group-hover:scale-105" />
                          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-forest via-forest/30 to-transparent" />
                          <span className="label absolute top-4 left-4 rounded-full bg-sprout px-3 py-1.5 text-ink">Демо-пример</span>
                        </span>
                        <span className="block p-6">
                          <span className="block text-[1.15rem] leading-snug font-medium">{p.task}</span>
                          <span className="label mute2 mt-3 block">{p.typeLabel}</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {relArticles.length > 0 && (
              <div className={relProjects.length > 0 ? "mt-16" : ""}>
                <div className="flex items-center justify-between gap-6">
                  <SectionLabel n={relProjects.length > 0 ? "06" : "05"}>Статьи по теме</SectionLabel>
                  <PageLink href={paths.articles}>Все статьи</PageLink>
                </div>
                <ul className="hair mt-6 border-b">
                  {relArticles.map((a) => (
                    <li key={a.slug} className="hair border-t">
                      <a href={paths.article(a.slug)} className="group flex items-start gap-5 py-6 transition-[padding] duration-500 ease-expo hover:pl-3">
                        <span className="min-w-0 flex-1">
                          <span className="label mute2 block">{a.rubric}</span>
                          <span className="mt-2 block text-[1.15rem] leading-snug font-medium tracking-[-0.02em] md:text-[1.4rem]">{a.title}</span>
                        </span>
                        <span className="hair mt-1 grid size-11 shrink-0 place-items-center rounded-full border transition-colors duration-500 group-hover:border-sprout group-hover:bg-sprout group-hover:text-ink">
                          <ArrowUpRight className="size-5" />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      <section id="s-calc" className="on-light relative -mt-10 rounded-t-[2.5rem] bg-bone text-forest md:-mt-16 md:rounded-t-[4rem]" data-push>
        <div className="mx-auto grid max-w-[1760px] gap-10 px-5 pt-16 pb-24 sm:px-8 md:pt-24 md:pb-32 lg:grid-cols-12 lg:gap-16 lg:px-14">
          <div className="lg:col-span-5">
            <SectionLabel n="07">Расчёт</SectionLabel>
            <h2 className="display mt-8 text-[clamp(1.9rem,4.2vw,4.2rem)]">
              Рассчитаем <span className="serif-i">эту</span> работу
            </h2>
            <p className="mute mt-6 max-w-md leading-relaxed">Услуга уже предвыбрана в форме. Опишите участок и сроки — подготовим предложение.</p>
            <ul className="mt-8 space-y-3">
              {others.map((o) => (
                <li key={o.slug}>
                  <a href={paths.service(o.slug)} className="hair group inline-flex items-center gap-3 border-b pb-1 text-[0.98rem] transition-colors hover:border-transparent">
                    {o.title}
                    <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-7">
            <LeadForm preset={s.slug} cardClassName="bg-white" />
          </div>
        </div>
      </section>
    </>
  );
}
