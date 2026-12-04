import { principles, passport } from "@/content";
import { img } from "@/lib/images";
import { ArrowRight, Reveal, Rings, ScrubText, SectionLabel } from "@/components/ui";
import { paths } from "@/lib/routes";
import Pic from "@/components/Pic";

export default function About() {
  return (
    <section data-push
      id="about"
      aria-labelledby="about-title"
      className="on-light relative -mt-10 rounded-t-[2.5rem] bg-bone text-forest md:-mt-16 md:rounded-t-[4rem]"
    >
      <div className="mx-auto max-w-[1760px] px-5 pt-24 pb-24 sm:px-8 md:pt-40 md:pb-36 lg:px-14">
        <div className="flex items-center justify-between gap-6">
          <SectionLabel n="01">О компании</SectionLabel>
          <a href={paths.about} className="label group hidden shrink-0 items-center gap-2 sm:inline-flex">
            <span className="hair border-b pb-1 transition-colors duration-300 group-hover:border-current">О компании</span>
            <ArrowRight className="size-4 transition-transform duration-500 ease-expo group-hover:translate-x-1" />
          </a>
        </div>

        <h2 id="about-title" className="mt-10 md:mt-16">
          <ScrubText
            as="span"
            className="display block max-w-[27ch] text-[clamp(2rem,5vw,5.3rem)]"
            segments={[
              "Посадка — лишь",
              { i: "середина" },
              "проекта. Мы отвечаем за",
              { i: "весь путь" },
              "— от выбора участка до сдачи результата лесничеству.",
            ]}
          />
        </h2>

        <div className="mt-16 grid gap-14 lg:mt-28 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <figure>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-forest/10">
                <Pic
                  src={img.fog}
                  alt="Туман над хвойным лесом"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <Rings
                  className="absolute -right-[35%] -bottom-[28%] w-[140%] text-forest/40"
                  count={16}
                  gap={11}
                  start={8}
                />
                <div className="label absolute top-5 left-5 rounded-full bg-bone/80 px-3 py-1.5 text-forest backdrop-blur">
                  ХМАО — Югра
                </div>
              </div>
              <figcaption className="label mute mt-4 flex justify-between gap-4">
                <span>Иллюстративное фото</span>
                <span className="num">61°00′ N · 69°00′ E</span>
              </figcaption>
            </figure>
          </Reveal>

          <div className="lg:col-span-7">
            <ul>
              {principles.map((p, i) => (
                <Reveal as="li" key={p.n} delay={i * 80}>
                  <div className="hair grid grid-cols-[2.6rem_1fr] gap-x-4 gap-y-3 border-t py-7 md:grid-cols-[4rem_1fr_1.15fr] md:gap-x-8 md:py-9">
                    <span className="label num mute pt-2">{p.n}</span>
                    <h3 className="text-[1.55rem] leading-[1.1] font-medium tracking-[-0.03em] md:text-[2rem]">{p.title}</h3>
                    <p className="mute col-start-2 max-w-md leading-relaxed md:col-start-3">{p.text}</p>
                  </div>
                </Reveal>
              ))}
            </ul>

            <Reveal>
              <dl className="hair mt-6 grid gap-px overflow-hidden rounded-3xl border bg-forest/12 sm:grid-cols-2">
                {passport.map((x) => (
                  <div key={x.k} className="bg-bone p-6 md:p-7">
                    <dt className="label mute2">{x.k}</dt>
                    <dd className="mt-3 text-[1.12rem] leading-snug">{x.v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 flex flex-wrap items-center gap-2 text-sm">
                <span className="mute">Данные для заполнения:</span>
                <span className="ph">[Лицензии и допуски]</span>
                <span className="ph">[Объём выполненных работ]</span>
                <span className="ph">[Опыт работы]</span>
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
