import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/utils/cn";
import { contacts, nurserySteps, process as steps, resources, services } from "@/content";
import { img } from "@/lib/images";
import { Button, LogoMark, Rings } from "@/components/ui";
import Pic from "@/components/Pic";

type Slide = { id: string; label: string; render: () => ReactNode };

function Frame({
  kicker,
  title,
  children,
  media,
}: {
  kicker: string;
  title: ReactNode;
  children?: ReactNode;
  media?: ReactNode;
}) {
  return (
    <div className="grid h-full gap-8 overflow-y-auto px-6 pt-24 pb-32 sm:px-12 lg:grid-cols-12 lg:gap-14 lg:px-20 lg:pt-28">
      <div className={cn("flex flex-col justify-center", media ? "lg:col-span-7" : "lg:col-span-12")}>
        <p className="label text-sprout">{kicker}</p>
        <h2 className="display mt-6 max-w-[17ch] text-[clamp(2rem,5.2vw,5.4rem)]">{title}</h2>
        {children && <div className="mt-8 max-w-3xl lg:mt-10">{children}</div>}
      </div>
      {media && <div className="min-h-[16rem] lg:col-span-5">{media}</div>}
    </div>
  );
}

const Photo = ({ src, alt, pos = "50% 50%" }: { src: string; alt: string; pos?: string }) => (
  <div className="relative h-full min-h-[16rem] overflow-hidden rounded-[1.75rem]">
    <Pic src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pos }} />
    <span className="label absolute bottom-4 left-4 rounded-full bg-ink/60 px-3 py-1.5 backdrop-blur">Иллюстрация</span>
  </div>
);

export default function Presentation({ onCta }: { onCta: () => void }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const touch = useRef<number | null>(null);

  const slides: Slide[] = [
    {
      id: "cover",
      label: "Титул",
      render: () => (
        <div className="relative isolate flex h-full flex-col justify-end overflow-hidden px-6 pb-32 sm:px-12 lg:px-20">
          <Pic src={img.heroBg} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-50" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/50 to-ink/30" />
          <Rings className="absolute -top-[20%] -right-[10%] -z-10 w-[60rem] max-w-none text-sprout/25" count={18} gap={10} start={8} />
          <p className="label flex items-center gap-3 text-sprout">
            <LogoMark className="size-8" /> Презентация компании
          </p>
          <h2 className="display mt-8 text-[clamp(3rem,11vw,11rem)] leading-[0.9]">
            Югра<span className="serif-i text-sprout">Лес</span>Строй
          </h2>
          <p className="mute mt-8 max-w-xl text-lg leading-relaxed sm:text-xl">
            Лесохозяйственные работы в ХМАО — Югре. Компенсационное лесовосстановление от участка до сдачи результата.
          </p>
        </div>
      ),
    },
    {
      id: "task",
      label: "Задача",
      render: () => (
        <Frame
          kicker="01 · Задача заказчика"
          title={
            <>
              Восстановить лес — и <span className="serif-i text-sprout">подтвердить</span> результат
            </>
          }
          media={<Photo src={img.svcPlant} alt="Посадка саженца" pos="50% 40%" />}
        >
          <ol className="space-y-5">
            {[
              "Объекты строительства, добычи и энергетики меняют лесные участки — обязательства по восстановлению леса нужно выполнить.",
              "Недостаточно посадить: результат проверяют и принимают, поэтому важны уход и документы.",
              "Нужен подрядчик, который ведёт весь цикл и отвечает за итог.",
            ].map((t, k) => (
              <li key={k} className="flex gap-5 border-t border-bone/15 pt-5 text-[1.05rem] leading-relaxed">
                <span className="label num text-sprout">{String(k + 1).padStart(2, "0")}</span>
                <span className="mute">{t}</span>
              </li>
            ))}
          </ol>
        </Frame>
      ),
    },
    {
      id: "main",
      label: "Основное направление",
      render: () => (
        <Frame
          kicker="02 · Основное направление"
          title={
            <>
              Компенсационное <span className="serif-i text-sprout">лесовосстановление</span>
            </>
          }
        >
          <ol className="grid gap-px overflow-hidden rounded-3xl bg-bone/15 sm:grid-cols-2 lg:grid-cols-3">
            {services[0].includes.map((x, k) => (
              <li key={x} className="bg-ink p-6">
                <span className="label num text-sprout">{String(k + 1).padStart(2, "0")}</span>
                <p className="mt-4 text-[1.2rem] leading-snug font-medium tracking-[-0.02em]">{x}</p>
              </li>
            ))}
          </ol>
        </Frame>
      ),
    },
    {
      id: "others",
      label: "Другие направления",
      render: () => (
        <Frame kicker="03 · Смежные услуги" title={<>Другие <span className="serif-i text-sprout">направления</span></>}>
          <ul className="grid gap-4 sm:grid-cols-3">
            {services.slice(1).map((s) => (
              <li key={s.slug} className="overflow-hidden rounded-3xl bg-graphite-2">
                <Pic src={s.img} alt={s.alt} className="aspect-[4/3] w-full object-cover" />
                <div className="p-5">
                  <p className="label num text-sprout">{s.n}</p>
                  <p className="mt-3 text-lg leading-snug font-medium">{s.title}</p>
                </div>
              </li>
            ))}
          </ul>
        </Frame>
      ),
    },
    {
      id: "nursery",
      label: "Питомник",
      render: () => (
        <Frame
          kicker="04 · Собственный питомник"
          title={
            <>
              Контроль начинается <span className="serif-i text-sprout">до</span> посадки
            </>
          }
          media={<Photo src={img.nurseryGreenhouse} alt="Теплица питомника" />}
        >
          <ul className="space-y-4">
            {nurserySteps.map((s, k) => (
              <li key={s.title} className="flex gap-5 border-t border-bone/15 pt-4">
                <span className="label num text-sprout">{String(k + 1).padStart(2, "0")}</span>
                <span>
                  <span className="font-medium">{s.title}.</span> <span className="mute">{s.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </Frame>
      ),
    },
    {
      id: "path",
      label: "Путь проекта",
      render: () => (
        <Frame kicker="05 · Как мы работаем" title={<>Пять этапов <span className="serif-i text-sprout">пути</span></>}>
          <ol className="grid gap-4 sm:grid-cols-5">
            {steps.map((s) => (
              <li key={s.n} className="rounded-2xl border border-bone/15 p-5">
                <p className="label num text-sprout">{s.n}</p>
                <p className="mt-6 text-lg leading-tight font-medium">{s.title}</p>
              </li>
            ))}
          </ol>
        </Frame>
      ),
    },
    {
      id: "base",
      label: "Ресурсы",
      render: () => (
        <Frame
          kicker="06 · Ресурсы"
          title={<>Техника и <span className="serif-i text-sprout">база</span></>}
          media={<Photo src={img.eqLoader} alt="Погрузчик у штабелей древесины" />}
        >
          <ul className="space-y-4">
            {resources.map((r) => (
              <li key={r.id} className="flex flex-wrap items-baseline gap-x-5 gap-y-2 border-t border-bone/15 pt-4">
                <span className="label num text-sprout">{r.n}</span>
                <span className="font-medium">{r.title}</span>
                <span className="ph text-bone/70">[состав парка, кол-во]</span>
              </li>
            ))}
          </ul>
        </Frame>
      ),
    },
    {
      id: "next",
      label: "Следующий шаг",
      render: () => (
        <Frame kicker="07 · Следующий шаг" title={<>Рассчитаем <span className="serif-i text-sprout">ваш</span> проект</>}>
          <p className="mute max-w-xl text-lg leading-relaxed">
            Опишите задачу в заявке — подготовим предложение по участку, срокам и составу работ.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button size="lg" onClick={onCta}>
              Перейти к заявке
            </Button>
            <span className="ph text-bone/70">[PDF-версия презентации]</span>
          </div>
          <dl className="mt-10 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="label mute2">Телефон</dt>
              <dd className="mt-2"><span className="ph">{contacts.phone}</span></dd>
            </div>
            <div>
              <dt className="label mute2">Эл. почта</dt>
              <dd className="mt-2"><span className="ph">{contacts.email}</span></dd>
            </div>
          </dl>
        </Frame>
      ),
    },
  ];

  const last = slides.length - 1;
  const go = useCallback(
    (n: number) => {
      setI((cur) => {
        const next = Math.min(last, Math.max(0, n));
        setDir(next >= cur ? 1 : -1);
        return next;
      });
    },
    [last],
  );

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "PageDown") go(i + 1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp") go(i - 1);
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(last);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [go, i, last]);

  return (
    <div
      className="relative min-h-0 flex-1"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 60) go(i + (dx < 0 ? 1 : -1));
        touch.current = null;
      }}
    >
      <p className="sr-only" aria-live="polite">
        Слайд {i + 1} из {slides.length}: {slides[i].label}
      </p>
      <div
        key={i}
        role="group"
        aria-roledescription="слайд"
        aria-label={`${i + 1} из ${slides.length}: ${slides[i].label}`}
        className="absolute inset-0"
        style={{ animation: `${dir > 0 ? "slide-in" : "slide-in-back"} .7s var(--ease-expo) both` }}
      >
        {slides[i].render()}
      </div>

      <div className="absolute inset-x-0 bottom-0 z-20 flex items-center gap-4 bg-gradient-to-t from-ink via-ink/90 to-transparent px-6 pt-10 pb-6 sm:px-12 lg:px-20">
        <div role="group" aria-label="Слайды" className="flex flex-1 gap-1.5">
          {slides.map((s, k) => (
            <button
              key={s.id}
              type="button"
              onClick={() => go(k)}
              aria-label={`Слайд ${k + 1}: ${s.label}`}
              aria-current={k === i}
              className="group flex-1 py-3"
            >
              <span className="block h-[3px] overflow-hidden rounded-full bg-bone/20">
                <span className={cn("block h-full origin-left bg-sprout transition-transform duration-700 ease-expo", k <= i ? "scale-x-100" : "scale-x-0")} />
              </span>
            </button>
          ))}
        </div>
        <p className="label num mute hidden sm:block">
          {String(i + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => go(i - 1)}
            disabled={i === 0}
            aria-label="Предыдущий слайд"
            className="grid size-11 place-items-center rounded-full border border-bone/30 transition-colors hover:bg-bone hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-current"
          >
            <svg viewBox="0 0 20 20" className="size-5 rotate-180" fill="none" aria-hidden="true"><path d="M4 10h11m0 0-4.5-4.5M15 10l-4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button
            type="button"
            onClick={() => go(i + 1)}
            disabled={i === last}
            aria-label="Следующий слайд"
            className="grid size-11 place-items-center rounded-full bg-sprout text-ink transition-colors hover:bg-bone disabled:opacity-30"
          >
            <svg viewBox="0 0 20 20" className="size-5" fill="none" aria-hidden="true"><path d="M4 10h11m0 0-4.5-4.5M15 10l-4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
