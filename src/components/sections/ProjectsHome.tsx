import { useState } from "react";
import { paths } from "@/lib/routes";
import { SectionLabel } from "@/components/ui";
import { ProjectsGrid } from "@/components/sections/Projects";
import { Notice, PageLink } from "@/components/page/kit";
import type { WorkType } from "@/content";

/** Блок главной «Выполненные работы»: крупные фото-карточки, фильтр по виду работ, переход в каталог. */
export default function Projects() {
  const [filter, setFilter] = useState<WorkType | "all">("all");
  return (
    <section id="works" aria-labelledby="works-title" className="on-light relative -mt-10 rounded-t-[2.5rem] bg-bone text-forest md:-mt-16 md:rounded-t-[4rem]" data-push>
      <div className="mx-auto max-w-[1760px] px-5 pt-20 pb-24 sm:px-8 md:pt-32 md:pb-36 lg:px-14">
        <div className="flex items-center justify-between gap-6">
          <SectionLabel n="05">Выполненные работы</SectionLabel>
          <PageLink href={paths.projects} className="hidden sm:inline-flex">
            Все работы
          </PageLink>
        </div>
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
          <h2 id="works-title" className="display text-[clamp(2rem,5vw,5.2rem)] lg:col-span-7">
            Проекты: <span className="serif-i">фото</span>, объём и результат
          </h2>
          <Notice className="text-forest lg:col-span-5 lg:justify-self-end">
            <strong className="font-semibold">Демо-примеры.</strong> Карточки показывают структуру записи; фотографии иллюстративные и не подтверждают выполнение объектов.
          </Notice>
        </div>
        <div className="mt-10">
          <ProjectsGrid filter={filter} onFilter={setFilter} />
        </div>
        <p className="mt-10 sm:hidden">
          <PageLink href={paths.projects}>Все работы</PageLink>
        </p>
      </div>
    </section>
  );
}
