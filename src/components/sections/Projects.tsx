import { cn } from "@/utils/cn";
import { projects, workTypes, type Project, type WorkType } from "@/content";
import { paths } from "@/lib/routes";
import { ArrowUpRight } from "@/components/ui";
import Pic from "@/components/Pic";

export const SPANS = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7", "lg:col-span-12"];

export function isKnownType(v: string | undefined): v is WorkType | "all" {
  return !!v && workTypes.some((t) => t.id === v);
}

export function ProjectCard({ p, className, level = 2 }: { p: Project; className?: string; level?: 2 | 3 }) {
  const H = level === 3 ? "h3" : "h2";
  return (
    <a href={paths.project(p.slug)} className={cn("group relative isolate flex h-full min-h-[22rem] flex-col justify-end overflow-hidden rounded-[1.75rem] bg-forest p-6 text-bone md:p-8", className)}>
      <Pic src={p.img} alt={p.alt} sizes="(max-width: 1024px) 100vw, 40vw" className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-[1600ms] ease-expo group-hover:scale-[1.04]" />
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-forest via-forest/35 to-transparent" />
      <span className="label absolute top-4 left-4 rounded-full bg-ink/60 px-3 py-1.5 backdrop-blur">{p.typeLabel}</span>
      {p.demo && <span className="label absolute top-4 right-4 rounded-full bg-sprout px-3 py-1.5 text-ink">Демо-пример</span>}
      <H className="display text-[clamp(1.3rem,2.2vw,2rem)]">{p.title}</H>
      <span className="mt-4 grid max-w-xl grid-cols-2 gap-x-6 gap-y-3 text-[0.92rem] leading-snug">
        <span>
          <span className="label mute2 block">Место</span>
          <span className="mt-1 block">
            <span className="ph">{p.district}</span>
          </span>
        </span>
        <span>
          <span className="label mute2 block">Объём</span>
          <span className="mt-1 block">
            <span className="ph">{p.volume}</span>
          </span>
        </span>
      </span>
      <span className="label mt-6 inline-flex items-center gap-2 text-sprout">
        Фото, работы и результат
        <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </a>
  );
}

/** Сетка проектов с фильтром. filter/onFilter — состояние фильтра (на странице оно живёт в URL). */
export function ProjectsGrid({
  filter,
  onFilter,
  showCount = false,
  items = projects,
}: {
  filter: WorkType | "all";
  onFilter: (v: WorkType | "all") => void;
  showCount?: boolean;
  items?: Project[];
}) {
  const found = items.filter((p) => filter === "all" || p.type === filter);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Фильтр по виду работ" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          {workTypes.map((t) => {
            const on = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={on}
                onClick={() => onFilter(t.id)}
                className={cn("hair shrink-0 rounded-full border px-5 py-2.5 text-[0.92rem] transition-colors duration-300", on ? "border-forest bg-forest text-bone" : "hover:bg-forest/8")}
              >
                {t.label}
              </button>
            );
          })}
        </div>
        {showCount && (
          <p className="num mute shrink-0 text-[0.9rem]" aria-live="polite">
            Показано: {found.length} из {items.length}
          </p>
        )}
      </div>

      {found.length > 0 ? (
        <ul className="mt-8 grid gap-4 lg:grid-cols-12 lg:gap-5">
          {found.map((p, i) => (
            <li key={p.slug + filter} className={cn("fade-up", found.length === 1 ? "lg:col-span-12" : SPANS[i % SPANS.length])} style={{ "--d": `${i * 70}ms` } as React.CSSProperties}>
              <ProjectCard p={p} level={3} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-10 rounded-3xl bg-forest/[0.06] px-6 py-14 text-center">
          <p className="display text-[clamp(1.5rem,2.6vw,2.2rem)]">В этом разделе пока нет проектов</p>
          <p className="mute mx-auto mt-3 max-w-md leading-relaxed">Карточки появляются по мере публикации выполненных работ. Посмотрите другие виды работ или напишите нам.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => onFilter("all")} className="hair inline-flex items-center gap-3 rounded-full border px-6 py-3 text-[0.95rem] font-medium transition-colors duration-300 hover:border-forest hover:bg-forest hover:text-bone">
              Показать все работы
            </button>
          </div>
        </div>
      )}
    </>
  );
}
