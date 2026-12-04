import { img } from "@/lib/images";
import { nurseryFacts, nurseryGallery, orderSteps, plantSpecs } from "@/content";
import { paths } from "@/lib/routes";
import { Button, SectionLabel } from "@/components/ui";
import { NurserySteps } from "@/components/sections/Nursery";
import { GalleryGrid, PlantSpecsTable, hasVisible } from "@/components/sections/Extras";
import { CtaBand, Figure, HeroPhoto, HOME, PageHero, type PageProps } from "@/components/page/kit";

/** Питомник: контроль качества, порядок получения материала и блоки характеристик/галереи/каталога — только если заполнены. */
export default function NurseryPage({ onOpenPresentation }: PageProps) {
  // блоки характеристик и галереи выводятся, только когда есть что показывать
  const hasExtras = hasVisible(nurseryGallery, ["src", "alt"]) || hasVisible(plantSpecs, ["species", "age", "root", "height"]);
  return (
    <>
      <PageHero
        crumbs={[HOME, { label: "Питомник" }]}
        kicker="Собственный питомник"
        title={
          <>
            Свой питомник: <span className="serif-i text-sprout">контроль</span> начинается до&nbsp;посадки
          </>
        }
        lead="Выращиваем посадочный материал сами. Поэтому знаем его происхождение и состояние ещё до выезда на участок и подстраиваем выкопку и доставку под график посадки."
        aside={<HeroPhoto src={img.nurseryGreenhouse} alt="Теплица с рядами сеянцев" />}
      />

      <section id="s-quality" className="on-light relative -mt-10 rounded-t-[2.5rem] bg-paper text-forest md:-mt-16 md:rounded-t-[4rem]" data-push>
        <div className="mx-auto max-w-[1760px] px-5 pt-14 pb-24 sm:px-8 md:pt-20 md:pb-32 lg:px-14">
          <SectionLabel n="01">Контроль качества</SectionLabel>
          <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-end">
            <h2 className="display text-[clamp(1.9rem,4.2vw,4.2rem)] lg:col-span-7">
              Четыре этапа <span className="serif-i">контроля</span> посадочного материала
            </h2>
            <p className="mute max-w-md leading-relaxed text-forest lg:col-span-5 lg:justify-self-end">Качество партии формируется задолго до отгрузки: от происхождения семян до подготовки к посадке.</p>
          </div>
          <div className="mt-12 md:mt-16">
            <NurserySteps cta={paths.calc()} footer={false} />
          </div>
        </div>
      </section>

      <section id="s-order" className="on-dark relative -mt-10 rounded-t-[2.5rem] bg-graphite text-bone md:-mt-16 md:rounded-t-[4rem]">
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1760px] px-5 pt-20 pb-28 sm:px-8 md:pt-28 md:pb-36 lg:px-14">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <SectionLabel n="02">Как получить материал</SectionLabel>
              <h2 className="display mt-8 text-[clamp(1.9rem,4.2vw,4.2rem)]">
                От заявки до <span className="serif-i text-sprout">доставки</span> на участок
              </h2>
            </div>
            <Figure src={img.nurseryTray} alt="Кассета с сеянцами в руках специалиста" className="lg:col-span-5" />
          </div>
          <ol className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-bone/10 bg-bone/15 md:grid-cols-3">
            {orderSteps.map((x) => (
              <li key={x.n} className="bg-graphite p-6 md:p-8">
                <span className="label num text-sprout">{x.n}</span>
                <p className="mt-8 text-[1.35rem] leading-tight font-medium tracking-[-0.02em]">{x.title}</p>
                <p className="mute mt-3 leading-relaxed">{x.text}</p>
              </li>
            ))}
          </ol>
          <dl className="mt-4 grid gap-px overflow-hidden rounded-3xl border border-bone/10 bg-bone/15 sm:grid-cols-2 lg:grid-cols-3">
            {nurseryFacts.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-4 bg-graphite px-6 py-5">
                <dt className="label mute2">{k}</dt>
                <dd>
                  <span className="ph">{v}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mute2 mt-4 text-[0.85rem]">Параметры питомника заполняются данными компании.</p>
          <div className="mt-10">
            <Button href={paths.calc()} size="lg">
              <span className="sm:hidden">Запросить материал</span>
              <span className="hidden sm:inline">Запросить посадочный материал</span>
            </Button>
          </div>
        </div>
      </section>

      {hasExtras && (
        <section id="s-materials" className="on-light relative -mt-10 rounded-t-[2.5rem] bg-bone text-forest md:-mt-16 md:rounded-t-[4rem]">
          <div className="mx-auto max-w-[1760px] space-y-16 px-5 pt-20 pb-28 sm:px-8 md:pt-28 md:pb-36 lg:px-14">
            <GalleryGrid items={nurseryGallery} tone="light" title="Питомник — галерея" />
            <PlantSpecsTable items={plantSpecs} tone="light" />
          </div>
        </section>
      )}

      <CtaBand onOpenPresentation={onOpenPresentation} text="Нужен посадочный материал под график посадки? Расскажите о площади, породе и сроках — подготовим предложение." />
    </>
  );
}
