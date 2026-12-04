import { attachList, contacts, requisites } from "@/content";
import { Button, Rings, SectionLabel } from "@/components/ui";
import LeadForm from "@/components/sections/LeadForm";
import { HOME, PageHero, type PageProps } from "@/components/page/kit";

/** Контакты: способы связи на первом экране, единый блок расчёта (с предвыбором услуги из ?usluga=), реквизиты, карта. */
export default function ContactPage({ onOpenPresentation, query }: PageProps & { query: Record<string, string> }) {
  const preset = query.usluga;
  return (
    <>
      <PageHero
        crumbs={[HOME, { label: "Контакты" }]}
        kicker="Контакты · ХМАО — Югра"
        title={
          <>
            Рассчитать <span className="serif-i text-sprout">проект</span>
          </>
        }
        lead="Опишите задачу — подготовим предложение по лесовосстановлению или другому направлению. Работаем на территории ХМАО — Югры."
        aside={
          <dl className="divide-y divide-bone/15 border-y border-bone/15">
            {[
              ["Телефон", contacts.phone],
              ["Эл. почта", contacts.email],
              ["Адрес", contacts.address],
              ["Режим работы", contacts.hours],
            ].map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-6 py-4">
                <dt className="label mute2 shrink-0">{k}</dt>
                <dd className="text-right">
                  <span className="ph">{v}</span>
                </dd>
              </div>
            ))}
          </dl>
        }
      />

      <section id="s-form" className="on-light relative -mt-10 rounded-t-[2.5rem] bg-paper text-forest md:-mt-16 md:rounded-t-[4rem]">
        <div className="mx-auto grid max-w-[1760px] gap-12 px-5 pt-14 pb-24 sm:px-8 md:pt-20 md:pb-32 lg:grid-cols-12 lg:gap-16 lg:px-14">
          <div className="lg:col-span-7">
            <LeadForm cardClassName="bg-white" preset={preset} />
          </div>

          <aside className="space-y-12 lg:col-span-5 lg:pt-2">
            <div>
              <SectionLabel n="01">К заявке</SectionLabel>
              <p className="display mt-6 text-[clamp(1.6rem,2.6vw,2.4rem)]">Что приложить</p>
              <ul className="mt-6 space-y-3.5">
                {attachList.map((x) => (
                  <li key={x} className="mute flex gap-4 text-[1.02rem] leading-snug first-letter:uppercase">
                    <span aria-hidden="true" className="mt-[0.65em] h-px w-5 shrink-0 bg-moss" />
                    {x}
                  </li>
                ))}
              </ul>
            </div>

            <div id="s-requisites">
              <SectionLabel n="02">Реквизиты</SectionLabel>
              <dl className="hair mt-6 border-b">
                {requisites.map(([k, v]) => (
                  <div key={k} className="hair flex items-baseline justify-between gap-6 border-t py-3.5">
                    <dt className="mute text-[0.95rem]">{k}</dt>
                    <dd>
                      <span className="ph">{v}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mute2 mt-3 text-[0.85rem]">Реквизиты заполняются перед публикацией сайта.</p>
            </div>

            <div id="s-map" className="on-dark relative isolate overflow-hidden rounded-[2rem] bg-forest p-7 text-bone md:p-9">
              <Rings aria-hidden="true" className="absolute -right-[18%] -bottom-[55%] -z-10 w-[85%] text-sprout/30" count={16} gap={12} start={8} />
              <p className="label text-sprout">Карта проезда</p>
              <p className="display mt-5 text-[1.7rem] leading-tight">Офис и производственная база</p>
              <p className="mute mt-4 max-w-sm leading-relaxed">
                Карта появится после заполнения адреса: <span className="ph">[iframe Яндекс.Карт]</span>
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className="on-dark relative isolate -mt-10 overflow-hidden rounded-t-[2.5rem] bg-forest text-bone md:-mt-16 md:rounded-t-[4rem]">
        <div aria-hidden="true" className="grain absolute inset-0 -z-10" />
        <Rings aria-hidden="true" className="pointer-events-none absolute -top-[40%] -right-[10%] -z-10 w-[55rem] max-w-none text-sprout/20" count={18} gap={10} start={8} />
        <div className="relative mx-auto flex max-w-[1760px] flex-col gap-8 px-5 py-16 sm:px-8 md:flex-row md:items-center md:justify-between md:py-20 lg:px-14">
          <div>
            <p className="label text-sprout">Пока готовим расчёт</p>
            <h2 className="display mt-5 max-w-[16ch] text-[clamp(1.8rem,3.8vw,3.6rem)]">
              Посмотрите <span className="serif-i">презентацию</span> компании
            </h2>
          </div>
          <Button variant="ghost" size="lg" icon="play" onClick={onOpenPresentation} ariaHaspopup="dialog">
            Смотреть презентацию
          </Button>
        </div>
      </section>
    </>
  );
}
