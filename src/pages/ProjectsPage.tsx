import { projects, workTypes, type WorkType } from "@/content";
import { paths } from "@/lib/routes";
import { setHash } from "@/lib/router";
import { cn } from "@/utils/cn";
import { ProjectCard, isKnownType, SPANS } from "@/components/sections/Projects";
import { CtaBand, HOME, Notice, PageHero, type PageProps } from "@/components/page/kit";

/** Каталог проектов (archive-proekty.php): фильтр в адресе (?vid=…), акцент на фотографиях, пустая выдача с пояснением. */
export default function ProjectsPage({ onOpenPresentation, query }: PageProps & { query: Record<string, string> }) {
  const raw = query.vid;
  // нет параметра — показываем все работы; нераспознанное значение — пустая выдача с пояснением
  const valid = raw === undefined || isKnownType(raw);
  const filter: WorkType | "all" = raw !== undefined && isKnownType(raw) ? raw : "all";
  const found = valid ? projects.filter((p) => filter === "all" || p.type === filter) : [];
  const setFilterUrl = (v: WorkType | "all") => setHash(v === "all" ? paths.projects : paths.projectsFiltered(v), true);

  return (
    <>
      <PageHero
        size="compact"
        crumbs={[HOME, { label: "Выполненные работы" }]}
        kicker="Выполненные работы · проекты"
        title={
          <>
            Объекты, <span className="serif-i text-sprout">задачи</span> и результаты
          </>
        }
        lead="Каждый проект описан по одной схеме: район, задача, фактический объём, выполненные работы и подтверждённый результат. Карточка открывается отдельной страницей."
        toolbar={
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div role="group" aria-label="Фильтр по виду работ" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              {workTypes.map((t) => {
                const on = filter === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setFilterUrl(t.id)}
                    className={cn(
                      "hair shrink-0 rounded-full border px-5 py-2.5 text-[0.92rem] transition-colors duration-300",
                      on ? "border-sprout bg-sprout text-ink" : "hover:bg-bone/10",
                    )}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
            <p className="num mute shrink-0 text-[0.9rem]" aria-live="polite">
              {valid ? `Показано: ${found.length} из ${projects.length}` : "Фильтр не распознан"}
            </p>
          </div>
        }
      />

      <section className="on-light relative -mt-10 rounded-t-[2.5rem] bg-bone text-forest md:-mt-16 md:rounded-t-[4rem]" data-push>
        <div className="mx-auto max-w-[1760px] px-5 pt-10 pb-24 sm:px-8 md:pt-14 md:pb-32 lg:px-14">
          <Notice>
            <strong className="font-semibold">Демо-примеры.</strong> Записи показывают структуру карточки проекта; фотографии иллюстративные и не подтверждают выполнение объектов. После заполнения данных пометка «Демо-пример» снимается.
          </Notice>

          {found.length > 0 ? (
            <ul className="mt-8 grid gap-4 lg:grid-cols-12 lg:gap-5">
              {found.map((p, i) => (
                <li key={p.slug + filter} className={cn("fade-up", found.length === 1 ? "lg:col-span-12" : SPANS[i % SPANS.length])} style={{ "--d": `${i * 70}ms` } as React.CSSProperties}>
                  <ProjectCard p={p} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-10 rounded-3xl bg-forest/[0.06] px-6 py-14 text-center">
              <p className="display text-[clamp(1.5rem,2.6vw,2.2rem)]">{valid ? "В этом разделе пока нет проектов" : "Такого фильтра нет"}</p>
              <p className="mute mx-auto mt-3 max-w-md leading-relaxed">
                {valid ? "Карточки появляются по мере публикации выполненных работ. Посмотрите другие виды работ или напишите нам." : `Параметр «vid=${raw ?? ""}» не соответствует ни одному виду работ. Выберите фильтр из списка.`}
              </p>
              <button type="button" onClick={() => setFilterUrl("all")} className="hair mt-7 inline-flex items-center gap-3 rounded-full border px-6 py-3 text-[0.95rem] font-medium transition-colors duration-300 hover:border-forest hover:bg-forest hover:text-bone">
                Показать все работы
              </button>
            </div>
          )}
        </div>
      </section>
      <CtaBand onOpenPresentation={onOpenPresentation} text="Хотите увидеть объекты по своему направлению? Напишите — подберём примеры и подготовим расчёт." />
    </>
  );
}
