import { useState } from "react";
import { cn } from "@/utils/cn";
import { articles, readingMinutes, rubrics } from "@/content";
import { paths } from "@/lib/routes";
import { ArrowRight, ArrowUpRight, Reveal, SectionLabel } from "@/components/ui";
import Pic from "@/components/Pic";
import { CtaBand, HOME, PageHero, type PageProps } from "@/components/page/kit";

/** Архив статей (archive-stati.php): компактный первый экран, главный материал, фильтр по рубрике и поиск. */
export default function ArticlesPage({ onOpenPresentation }: PageProps) {
  const [rubric, setRubric] = useState("Все");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const found = articles.filter((a) => (rubric === "Все" || a.rubric === rubric) && (!q || `${a.title} ${a.excerpt}`.toLowerCase().includes(q)));
  const featured = rubric === "Все" && !q ? articles[0] : null;
  const list = featured ? found.filter((a) => a.slug !== featured.slug) : found;
  const reset = () => {
    setRubric("Все");
    setQuery("");
  };

  return (
    <>
      <PageHero
        size="compact"
        crumbs={[HOME, { label: "Статьи" }]}
        kicker="Статьи · полезные материалы"
        title={
          <>
            О лесе и <span className="serif-i text-sprout">лесовосстановлении</span> — простыми словами
          </>
        }
        lead="Разбираем этапы, документы и практику работ. Материалы готовятся для заказчиков, перед которыми стоит задача восстановить лес."
      />

      <section className="on-light relative -mt-10 rounded-t-[2.5rem] bg-bone text-forest md:-mt-16 md:rounded-t-[4rem]" data-push>
        <div className="mx-auto max-w-[1760px] px-5 pt-12 pb-24 sm:px-8 md:pt-16 md:pb-32 lg:px-14">
          {featured ? (
            <>
              <SectionLabel n="01">Главный материал</SectionLabel>
              <a href={paths.article(featured.slug)} className="group mt-8 grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-14">
                <span className="relative block aspect-[16/9] overflow-hidden rounded-[2rem] bg-forest/10 lg:col-span-7">
                  <Pic src={featured.img} alt={featured.alt} fetchPriority="high" sizes="(max-width: 1024px) 100vw, 58vw" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1600ms] ease-expo group-hover:scale-[1.04]" />
                  <span className="label absolute top-4 left-4 rounded-full bg-sprout px-3 py-1.5 text-ink">Иллюстрация</span>
                </span>
                <div className="lg:col-span-5">
                  <span className="mute2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.82rem] tracking-wide">
                    <span className="rounded-full bg-forest px-3 py-1 text-bone">{featured.rubric}</span>
                    <span>{readingMinutes(featured)} мин чтения</span>
                  </span>
                  <h2 className="display mt-5 text-[clamp(1.6rem,3.1vw,3.1rem)] transition-transform duration-500 ease-expo group-hover:translate-x-2">{featured.title}</h2>
                  <span className="mute mt-5 block max-w-xl text-lg leading-relaxed">{featured.excerpt}</span>
                  <span className="label mt-7 inline-flex items-center gap-3 text-forest">
                    <span className="hair border-b pb-1 transition-colors duration-300 group-hover:border-transparent">Читать статью</span>
                    <ArrowRight className="size-4 transition-transform duration-500 ease-expo group-hover:translate-x-1" />
                  </span>
                </div>
              </a>
            </>
          ) : null}

          <div className="mt-16 md:mt-24">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionLabel n="02">{featured ? "Все статьи" : "Результаты"}</SectionLabel>
              <p className="num mute text-[0.9rem]" aria-live="polite">
                Найдено: {found.length}
              </p>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-end">
              <div role="group" aria-label="Фильтр по рубрике" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 lg:col-span-7">
                {rubrics.map((r) => {
                  const on = rubric === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setRubric(r)}
                      className={cn("hair shrink-0 rounded-full border px-5 py-2.5 text-[0.92rem] transition-colors duration-300", on ? "border-forest bg-forest text-bone" : "hover:bg-forest/8")}
                    >
                      {r}
                    </button>
                  );
                })}
              </div>
              <div className="w-full sm:w-80 lg:col-span-5 lg:justify-self-end">
                <label htmlFor="art-search" className="label mute mb-2 block">
                  Поиск по заголовку
                </label>
                <input
                  id="art-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Например: уход"
                  className="w-full rounded-full border border-forest/25 bg-white/60 px-5 py-3 text-base text-forest transition-[border-color,box-shadow,background-color] duration-300 placeholder:text-forest/40 focus:border-forest focus:bg-white focus:shadow-[0_0_0_4px_rgba(19,53,38,0.1)] focus:outline-none"
                />
              </div>
            </div>

            {list.length > 0 ? (
              <ol className="hair mt-6 border-b">
                {list.map((a, i) => (
                  <Reveal as="li" key={a.slug} delay={Math.min(i, 5) * 60} className="hair border-t">
                    <a href={paths.article(a.slug)} className="group flex items-start gap-5 py-7 transition-[padding] duration-500 ease-expo hover:pl-3 md:gap-8 md:py-8">
                      <span className="label num mute2 w-8 shrink-0 pt-1.5">{String(i + 1).padStart(2, "0")}</span>
                      <div className="min-w-0 flex-1">
                        <span className="mute2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.82rem] tracking-wide">
                          <span className="text-moss">{a.rubric}</span>
                          <span aria-hidden="true">·</span>
                          <span>{readingMinutes(a)} мин чтения</span>
                        </span>
                        <h3 className="mt-2.5 text-[1.2rem] leading-snug font-medium tracking-[-0.02em] md:text-[1.55rem]">{a.title}</h3>
                      </div>
                      <span className="hair mt-1 grid size-11 shrink-0 place-items-center rounded-full border transition-colors duration-500 group-hover:border-forest group-hover:bg-forest group-hover:text-bone">
                        <ArrowUpRight className="size-5" />
                      </span>
                    </a>
                  </Reveal>
                ))}
              </ol>
            ) : (
              <div className="mt-10 rounded-3xl bg-forest/[0.06] px-6 py-14 text-center">
                <p className="display text-[clamp(1.5rem,2.6vw,2.2rem)]">Ничего не найдено</p>
                <p className="mute mx-auto mt-3 max-w-md leading-relaxed">
                  {q ? <>По запросу «{query.trim()}» статей в рубрике «{rubric}» нет.</> : <>В этой рубрике пока нет статей.</>} Попробуйте изменить запрос.
                </p>
                <button type="button" onClick={reset} className="hair mt-7 inline-flex items-center gap-3 rounded-full border px-6 py-3 text-[0.95rem] font-medium transition-colors duration-300 hover:border-forest hover:bg-forest hover:text-bone">
                  Показать все статьи
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <CtaBand onOpenPresentation={onOpenPresentation} text="Не нашли ответ на свой вопрос? Напишите — разберём вашу ситуацию и подготовим расчёт." />
    </>
  );
}
