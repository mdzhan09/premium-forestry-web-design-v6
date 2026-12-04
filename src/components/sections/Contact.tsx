import { attachList, contacts } from "@/content";
import { paths } from "@/lib/routes";
import { img } from "@/lib/images";
import { SectionLabel } from "@/components/ui";
import LeadForm from "@/components/sections/LeadForm";
import { PageLink } from "@/components/page/kit";
import Pic from "@/components/Pic";

export default function Contact() {
  return (
    <section data-push
      id="contact"
      aria-labelledby="contact-title"
      className="on-dark relative isolate -mt-10 overflow-hidden rounded-t-[2.5rem] bg-forest text-bone md:-mt-16 md:rounded-t-[4rem]"
    >
      <Pic src={img.contactPine} alt="" loading="lazy" decoding="async" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-45" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-forest via-forest/80 to-forest" />
      <div aria-hidden="true" className="grain absolute inset-0 -z-10" />

      <div className="mx-auto max-w-[1760px] px-5 pt-24 pb-24 sm:px-8 md:pt-40 md:pb-36 lg:px-14">
        <div className="flex items-center justify-between gap-6">
          <SectionLabel n="08">Контакты</SectionLabel>
          <PageLink href={paths.contact} className="hidden sm:inline-flex">
            Страница контактов
          </PageLink>
        </div>

        <div className="mt-10 grid gap-14 lg:mt-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 id="contact-title" className="display text-[clamp(2.4rem,5.6vw,5.8rem)]">
              Рассчитать <span className="serif-i text-sprout">проект</span>
            </h2>
            <p className="mute mt-7 max-w-md text-lg leading-relaxed">
              Опишите задачу — подготовим предложение по лесовосстановлению или другому направлению. Работаем в ХМАО — Югре.
            </p>

            <dl className="mt-12 text-[1.05rem]">
              {[
                ["Телефон", contacts.phone],
                ["Эл. почта", contacts.email],
                ["Адрес", contacts.address],
                ["Режим работы", contacts.hours],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[8.5rem_1fr] items-baseline gap-4 border-t border-bone/15 py-4 last:border-b">
                  <dt className="label mute2">{k}</dt>
                  <dd>
                    <span className="ph">{v}</span>
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-10">
              <p className="label text-sprout">Что приложить к заявке</p>
              <ul className="mute mt-4 space-y-2.5 leading-snug">
                {attachList.map((x) => (
                  <li key={x} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[0.6em] h-px w-4 shrink-0 bg-sprout" />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            <LeadForm />
          </div>
        </div>
      </div>
    </section>
  );
}
