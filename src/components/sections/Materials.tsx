import { articles, readingMinutes } from "@/content";
import { paths } from "@/lib/routes";
import { ArrowUpRight, Reveal, SectionLabel } from "@/components/ui";
import { PageLink } from "@/components/page/kit";

/** Блок главной «Полезные материалы»: три последние статьи, все ведут на страницы статей. */
export default function Materials() {
  const latest = articles.slice(0, 3);
  return (
    <section data-push
      id="materials"
      aria-labelledby="materials-title"
      className="on-light relative -mt-10 rounded-t-[2.5rem] bg-paper text-forest md:-mt-16 md:rounded-t-[4rem]"
    >
      <div className="mx-auto max-w-[1760px] px-5 pt-24 pb-24 sm:px-8 md:pt-36 md:pb-32 lg:px-14">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between gap-6">
              <SectionLabel n="07">Полезные материалы</SectionLabel>
              <PageLink href={paths.articles} className="hidden sm:inline-flex">
                Все статьи
              </PageLink>
            </div>
            <h2 id="materials-title" className="display mt-10 text-[clamp(2rem,4.2vw,4.2rem)]">
              Статьи о <span className="serif-i">лесе</span> и лесовосстановлении
            </h2>
            <p className="mute mt-6 max-w-sm leading-relaxed">
              Разбираем этапы, документы и практику работ — для заказчиков, перед которыми стоит задача восстановить лес.
            </p>
            <PageLink href={paths.articles} className="mt-8 sm:hidden">
              Все статьи
            </PageLink>
          </div>
          <ul className="lg:col-span-7">
            {latest.map((m, i) => (
              <Reveal as="li" key={m.slug} delay={i * 80}>
                <a
                  href={paths.article(m.slug)}
                  className="hair group flex items-start gap-5 border-t py-7 transition-[padding] duration-500 ease-expo hover:pl-3 md:gap-8 md:py-9"
                >
                  <span className="label num mute2 w-7 pt-2">{String(i + 1).padStart(2, "0")}</span>
                  <div className="flex-1">
                    <span className="mute2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.82rem] tracking-wide">
                      <span className="text-moss">{m.rubric}</span>
                      <span aria-hidden="true">·</span>
                      <span>{readingMinutes(m)} мин чтения</span>
                    </span>
                    <h3 className="mt-2.5 text-[1.25rem] leading-snug font-medium tracking-[-0.02em] md:text-[1.65rem]">{m.title}</h3>
                  </div>
                  <span className="hair mt-2 grid size-11 shrink-0 place-items-center rounded-full border transition-colors duration-500 group-hover:border-forest group-hover:bg-forest group-hover:text-bone">
                    <ArrowUpRight className="size-5" />
                  </span>
                </a>
              </Reveal>
            ))}
            <li aria-hidden="true" className="hair border-t" />
          </ul>
        </div>
      </div>
    </section>
  );
}
