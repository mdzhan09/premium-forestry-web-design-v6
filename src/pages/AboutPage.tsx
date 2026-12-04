import { img } from "@/lib/images";
import { aboutGallery, docs, letters, passport, principles, team } from "@/content";
import { paths } from "@/lib/routes";
import { Button, Reveal, Rings, ScrubText, SectionLabel } from "@/components/ui";
import { EquipmentBody } from "@/components/sections/Equipment";
import { Stages } from "@/components/sections/Process";
import { DocsList, GalleryGrid, ReferenceLetters, TeamGrid, hasVisible } from "@/components/sections/Extras";
import { CtaBand, Figure, HeroPhoto, HOME, JumpLinks, PageHero, SectionHead, type PageProps } from "@/components/page/kit";

const DOCS_PLACEHOLDER = [
  ["Лицензии и допуски", "[перечень, номера, сроки действия]"],
  ["Опыт работы", "[с какого года, направления]"],
  ["Объём выполненных работ", "[площади, количество объектов]"],
  ["Специалисты", "[состав бригад и ИТР]"],
];

/** О компании: подход, команда и письма (если заполнены), ход работ, техника и база, галерея, документы. */
export default function AboutPage({ onOpenPresentation }: PageProps) {
  const hasPeople = team.length > 0 || letters.length > 0;
  const hasDocs = hasVisible(docs, ["title", "kind", "number", "issued"]);
  return (
    <>
      <PageHero
        crumbs={[HOME, { label: "О компании" }]}
        kicker="О компании · ХМАО — Югра"
        title={
          <>
            Отвечаем за лес, который <span className="serif-i text-sprout">вырастет</span>
          </>
        }
        lead="«ЮграЛесСтрой» выполняет лесохозяйственные работы в ХМАО — Югре: компенсационное лесовосстановление, лесосечные работы и расчистку, биологическую рекультивацию и лежнёвые дороги. Собственный питомник и производственная база."
        aside={<HeroPhoto src={img.fog} alt="Туман над хвойным лесом" />}
      >
        <JumpLinks
          className="w-full"
          items={[
            { id: "s-approach", label: "Подход" },
            { id: "s-process", label: "Как работаем" },
            { id: "s-base", label: "Техника и база" },
            { id: "s-docs", label: "Документы" },
          ]}
        />
      </PageHero>

      <section id="s-approach" className="on-light relative -mt-10 rounded-t-[2.5rem] bg-bone text-forest md:-mt-16 md:rounded-t-[4rem]" data-push>
        <div className="mx-auto grid max-w-[1760px] gap-12 px-5 pt-14 pb-24 sm:px-8 md:pt-20 md:pb-32 lg:grid-cols-12 lg:gap-16 lg:px-14">
          <div className="lg:col-span-7">
            <SectionLabel n="01">Подход к работе</SectionLabel>
            <h2 className="display mt-8 max-w-[24ch] text-[clamp(1.8rem,3.9vw,3.9rem)]">
              <ScrubText
                as="span"
                className="block"
                segments={["Посадка — лишь", { i: "середина" }, "проекта. Мы отвечаем за", { i: "весь путь" }, "— от выбора участка до сдачи результата лесничеству."]}
              />
            </h2>
            <ul className="mt-12">
              {principles.map((x) => (
                <li key={x.n} className="hair grid grid-cols-[2.6rem_1fr] gap-x-4 gap-y-2 border-t py-6 last:border-b">
                  <span className="label num mute2 pt-1.5">{x.n}</span>
                  <div>
                    <h3 className="text-[1.35rem] leading-tight font-medium tracking-[-0.025em] md:text-[1.7rem]">{x.title}</h3>
                    <p className="mute mt-2 max-w-lg leading-relaxed">{x.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <aside className="grid content-start gap-6 lg:col-span-5">
            <Figure src={img.fog} alt="Туман над хвойным лесом" ratio="aspect-[4/5]" sizes="(max-width: 1024px) 100vw, 30vw" />
            <dl className="hair grid grid-cols-1 gap-px overflow-hidden rounded-3xl border bg-forest/12 sm:grid-cols-2">
              {passport.map((x) => (
                <div key={x.k} className="bg-bone p-5 md:p-6">
                  <dt className="label mute2">{x.k}</dt>
                  <dd className="mt-2 text-[1.02rem] leading-snug">{x.v}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
        {hasPeople && (
          <div className="mx-auto grid max-w-[1760px] gap-14 px-5 pb-24 sm:px-8 md:pb-32 lg:grid-cols-12 lg:gap-16 lg:px-14">
            <TeamGrid items={team} tone="light" className="lg:col-span-7" />
            <ReferenceLetters items={letters} tone="light" className="lg:col-span-5" />
          </div>
        )}
      </section>

      <section id="s-process" className="on-dark relative -mt-10 rounded-t-[2.5rem] bg-graphite text-bone md:-mt-16 md:rounded-t-[4rem]">
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1760px] px-5 pt-20 pb-28 sm:px-8 md:pt-28 md:pb-36 lg:px-14">
          <SectionHead
            n="02"
            label="Как мы работаем"
            tone="dark"
            title={
              <>
                Пять этапов — <span className="serif-i text-sprout">одна</span> ответственность
              </>
            }
            text="Один подрядчик ведёт проект от исходных данных до приёмки: заказчику не нужно координировать исполнителей между собой."
          />
          <div className="mt-12 md:mt-16">
            <Stages idPrefix="about" />
          </div>
        </div>
      </section>

      <section id="s-base" className="on-light relative -mt-10 rounded-t-[2.5rem] bg-paper text-forest md:-mt-16 md:rounded-t-[4rem]">
        <div className="mx-auto max-w-[1760px] px-5 pt-20 pb-28 sm:px-8 md:pt-28 md:pb-36 lg:px-14">
          <SectionHead
            n="03"
            label="Ресурсы"
            title={
              <>
                Техника и <span className="serif-i">производственная</span> база
              </>
            }
            text="Работаем собственными силами: от питомника до техники на участке. Состав парка и характеристики базы заполняются данными компании."
          />
          <div className="mt-12 md:mt-16">
            <EquipmentBody />
          </div>
          <GalleryGrid items={aboutGallery} tone="light" className="mt-16" title="Производственная база и техника — галерея" />
        </div>
      </section>

      <section id="s-docs" className="on-dark relative -mt-10 rounded-t-[2.5rem] bg-graphite text-bone md:-mt-16 md:rounded-t-[4rem]">
        <div className="relative mx-auto max-w-[1760px] px-5 pt-20 pb-28 sm:px-8 md:pt-28 md:pb-36 lg:px-14 scroll-mt-20">
          <SectionHead
            n="04"
            label="Документы и подтверждения"
            tone="dark"
            title={
              <>
                Что можно <span className="serif-i text-sprout">проверить</span>
              </>
            }
            text="Блок заполняется данными компании. Мы не публикуем сведения о допусках, опыте и объёмах, пока они не подтверждены документами."
          />
          {hasDocs ? (
          <DocsList items={docs} tone="dark" className="mt-12" title="Документы компании" />
          ) : (
          <ul className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-bone/10 bg-bone/15 sm:grid-cols-2 lg:grid-cols-4">
            {DOCS_PLACEHOLDER.map(([k, v], i) => (
              <Reveal as="li" key={k} delay={i * 60} className="relative isolate overflow-hidden bg-graphite p-6 md:p-8">
                <Rings aria-hidden="true" className="absolute -right-[30%] -bottom-[35%] -z-10 w-[110%] text-sprout/25" count={10} gap={12} start={10} />
                <p className="text-[1.2rem] leading-tight font-medium tracking-[-0.02em]">{k}</p>
                <p className="mt-5">
                  <span className="ph">{v}</span>
                </p>
              </Reveal>
            ))}
          </ul>
          )}
          <div className="mt-10">
            <Button href={paths.contact} size="lg">
              Запросить документы
            </Button>
          </div>
        </div>
      </section>

      <CtaBand onOpenPresentation={onOpenPresentation} text="Познакомимся с вашей задачей и предложим схему работ с опорой на собственный питомник и базу." />
    </>
  );
}
