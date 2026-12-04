import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import { articles, readingMinutes, services, type Block } from "@/content";
import { paths } from "@/lib/routes";
import { ArrowRight, ArrowUpRight, Button, Rings } from "@/components/ui";
import Pic from "@/components/Pic";
import { ArticleToc, CtaBand, Crumbs, HeroPhoto, HOME, NotFound, useFocusH1, type PageProps } from "@/components/page/kit";

function BlockView({ b, i }: { b: Block; i: number }) {
  if (b.t === "h") {
    return (
      <h2 id={`art-${i}`} className="display mt-14 mb-5 scroll-mt-28 text-[clamp(1.55rem,2.7vw,2.5rem)]">
        {b.text}
      </h2>
    );
  }
  if (b.t === "p") return <p className="mt-5 text-[1.08rem] leading-[1.75]">{b.text}</p>;
  if (b.t === "list") {
    return (
      <ul className="mt-7 grid gap-2.5 sm:grid-cols-2">
        {b.items.map((x) => (
          <li key={x} className="hair flex gap-3 rounded-2xl border bg-white/50 p-4 text-[0.98rem] leading-snug">
            <span aria-hidden="true" className="mt-[0.5em] size-1.5 shrink-0 rounded-full bg-moss" />
            {x}
          </li>
        ))}
      </ul>
    );
  }
  if (b.t === "quote") {
    return <blockquote className="serif-i mt-12 border-l-2 border-moss pl-6 text-[clamp(1.5rem,2.6vw,2.2rem)] leading-[1.18] text-forest">{b.text}</blockquote>;
  }
  if (b.t === "note") {
    return (
      <p className="mt-7 flex gap-3 rounded-2xl bg-forest/[0.06] p-5 text-[0.95rem] leading-snug">
        <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-[#c9852b]" />
        {b.text}
      </p>
    );
  }
  return (
    <figure className="mt-10">
      <div className="overflow-hidden rounded-[1.75rem] bg-forest/10">
        <Pic src={b.src} alt={b.alt} sizes="(max-width: 1024px) 100vw, 42rem" className="aspect-[16/9] w-full object-cover" />
      </div>
      <figcaption className="label mute mt-3">Иллюстративное фото</figcaption>
    </figure>
  );
}

/**
 * Страница статьи (single-stati.php): дата, оглавление с рабочими якорями (на мобильном сворачивается),
 * связанные услуги, другие материалы. Прямой адрес к разделу: #/stati/{slug}/@art-N.
 */
export default function ArticlePage({ slug, onOpenPresentation }: PageProps & { slug: string }) {
  const a = articles.find((x) => x.slug === slug);
  const h1 = useFocusH1();
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const [active, setActive] = useState("");

  const heads = useMemo(
    () =>
      a?.body
        .map((b, i) => ({ b, i }))
        .filter((x): x is { b: Extract<Block, { t: "h" }>; i: number } => x.b.t === "h")
        .map((x) => ({ id: `art-${x.i}`, text: x.b.text, href: paths.anchor(paths.article(a.slug), `art-${x.i}`) })) ?? [],
    [a],
  );

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || !heads.length) return;
    setActive(heads[0].id);
    const els = heads.map((x) => document.getElementById(x.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const on = entries.filter((e) => e.isIntersecting).sort((x, y) => x.boundingClientRect.top - y.boundingClientRect.top);
        if (on.length) setActive(on[0].target.id);
      },
      { rootMargin: "-12% 0px -72% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [heads]);

  if (!a) return <NotFound />;

  const idx = articles.indexOf(a);
  const prev = articles[(idx - 1 + articles.length) % articles.length];
  const next = articles[(idx + 1) % articles.length];
  const more = articles.filter((x) => x.slug !== a.slug && x.slug !== prev.slug && x.slug !== next.slug).slice(0, 2);
  const related = services.filter((s) => a.relatedServices.includes(s.slug));

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <header className="on-dark relative isolate overflow-hidden bg-ink text-bone">
        <div aria-hidden="true" className="grain absolute inset-0 -z-10" />
        <div className="fade-up mx-auto max-w-[1760px] px-5 pt-28 pb-12 sm:px-8 md:pt-36 md:pb-16 lg:px-14">
          <Crumbs items={[HOME, { label: "Статьи", href: paths.articles }, { label: a.rubric }]} />
          <div className="mt-8 grid gap-10 md:mt-10 lg:grid-cols-12 lg:items-center lg:gap-16">
            <div className="lg:col-span-7">
              <p className="label text-sprout">{a.rubric}</p>
              <h1 ref={h1} tabIndex={-1} className="display mt-4 max-w-[24ch] text-[clamp(1.8rem,4vw,4rem)] outline-none">
                {a.title}
              </h1>
              <p className="mute mt-6 max-w-2xl text-lg leading-relaxed">{a.excerpt}</p>
              <dl className="mute2 mt-7 flex flex-wrap gap-x-8 gap-y-3 text-[0.92rem]">
                <div className="flex items-baseline gap-2">
                  <dt className="label">Опубликовано</dt>
                  <dd className="font-mono">{a.date || "[дд.мм.гггг]"}</dd>
                </div>
                {a.updated && (
                  <div className="flex items-baseline gap-2">
                    <dt className="label">Обновлено</dt>
                    <dd className="font-mono">{a.updated}</dd>
                  </div>
                )}
                <div className="flex items-baseline gap-2">
                  <dt className="label">Автор</dt>
                  <dd>[специалист компании]</dd>
                </div>
                <div className="flex items-baseline gap-2">
                  <dt className="label">Чтение</dt>
                  <dd className="num">{readingMinutes(a)} мин</dd>
                </div>
              </dl>
            </div>
            <div className="lg:col-span-5">
              <HeroPhoto src={a.img} alt={a.alt} />
            </div>
          </div>
        </div>
      </header>

      <section className="on-light relative -mt-10 rounded-t-[2.5rem] bg-paper text-forest md:-mt-16 md:rounded-t-[4rem]">
        <div className="mx-auto grid max-w-[1760px] gap-12 px-5 pt-12 pb-24 sm:px-8 md:pt-16 md:pb-32 lg:grid-cols-12 lg:gap-16 lg:px-14">
          <div className="hidden lg:col-span-3 lg:block">
            <ArticleToc heads={heads} active={active} />
          </div>

          <article className="min-w-0 lg:col-span-8 xl:col-span-7">
            <details className="hair group mb-8 rounded-2xl border lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[1rem] font-medium [&::-webkit-details-marker]:hidden">
                Содержание
                <span aria-hidden="true" className="label mute2">{heads.length} разделов</span>
              </summary>
              <div className="border-t px-5 pt-2 pb-3">
                <ArticleToc heads={heads} active={active} />
              </div>
            </details>

            <p className="hair flex gap-3 rounded-2xl border p-4 text-[0.9rem] leading-snug">
              <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-moss" />
              <span>Материал подготовлен для макета сайта. Перед публикацией текст проверяет специалист компании.</span>
            </p>

            <div className="on-dark relative isolate mt-6 overflow-hidden rounded-3xl bg-forest p-7 text-bone md:p-9">
              <Rings aria-hidden="true" className="absolute -top-[40%] -right-[14%] -z-10 w-[60%] text-sprout/25" count={12} gap={12} start={10} />
              <p className="label text-sprout">Коротко</p>
              <ul className="mt-5 space-y-3.5">
                {a.points.map((x) => (
                  <li key={x} className="flex gap-4 text-[1.05rem] leading-snug">
                    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-sprout">
                      <path d="m4.5 10.5 3.5 3.5 7.5-8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {x}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4">
              {a.body.map((b, i) => (
                <BlockView key={i} b={b} i={i} />
              ))}
            </div>

            <div className="hair mt-14 flex flex-wrap items-center justify-between gap-4 border-y py-6">
              <p className="mute text-[0.95rem]">Материал был полезен? Отправьте его коллегам.</p>
              <Button variant="ghostLight" icon="none" onClick={share}>
                {copied ? "Ссылка скопирована" : "Скопировать ссылку"}
              </Button>
            </div>

            <div className="mt-8 flex items-center gap-5 rounded-3xl bg-bone p-6">
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-forest text-sprout">
                <Rings className="size-9" count={5} gap={9} start={5} strokeWidth={1.4} />
              </span>
              <div>
                <p className="text-[1.1rem] font-medium tracking-[-0.01em]">[Автор материала]</p>
                <p className="mute mt-1 text-[0.92rem] leading-snug">[Должность, специализация]. Блок автора заполняется данными компании.</p>
              </div>
            </div>

            {related.length > 0 && (
              <div className="mt-12">
                <p className="label mute2">Связанные услуги</p>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {related.map((s) => (
                    <li key={s.slug}>
                      <a href={paths.service(s.slug)} className="group flex h-full items-start justify-between gap-4 rounded-3xl bg-forest p-6 text-bone">
                        <span>
                          <span className="label text-sprout">{s.n}</span>
                          <span className="mt-3 block text-[1.05rem] leading-snug font-medium">{s.title}</span>
                        </span>
                        <ArrowUpRight className="size-5 shrink-0 transition-transform duration-500 ease-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="label mute2 mt-12">Другие материалы</p>
            <nav aria-label="Соседние статьи" className="mt-4 grid gap-4 sm:grid-cols-2">
              {[
                { a: prev, dir: "Предыдущая", back: true },
                { a: next, dir: "Следующая", back: false },
              ].map(({ a: x, dir, back }) => (
                <a key={x.slug} href={paths.article(x.slug)} className={cn("group flex items-center justify-between gap-4 rounded-3xl bg-forest p-6 text-bone", back && "sm:flex-row-reverse")}>
                  <span>
                    <span className="label text-sprout">{dir}</span>
                    <span className="mt-3 block text-[1.02rem] leading-snug font-medium">{x.title}</span>
                  </span>
                  <ArrowRight className={cn("size-5 shrink-0 transition-transform duration-500 ease-expo", back ? "rotate-180 group-hover:-translate-x-1" : "group-hover:translate-x-1")} />
                </a>
              ))}
            </nav>
            {more.length > 0 && (
              <ul className="hair mt-4 border-b">
                {more.map((x) => (
                  <li key={x.slug} className="hair border-t">
                    <a href={paths.article(x.slug)} className="group flex items-start gap-5 py-5 transition-[padding] duration-500 ease-expo hover:pl-3">
                      <span className="min-w-0 flex-1">
                        <span className="label mute2 block">{x.rubric}</span>
                        <span className="mt-1.5 block text-[1.05rem] leading-snug font-medium">{x.title}</span>
                      </span>
                      <ArrowUpRight className="mt-1 size-5 shrink-0" />
                    </a>
                  </li>
                ))}
              </ul>
            )}

            <a href={paths.articles} className="group mt-8 inline-flex items-center gap-3 text-[0.98rem] font-medium">
              <span className="hair border-b pb-0.5 transition-colors duration-300 group-hover:border-transparent">Все статьи</span>
              <ArrowRight className="size-4 transition-transform duration-500 ease-expo group-hover:translate-x-1" />
            </a>
          </article>
        </div>
      </section>

      <CtaBand onOpenPresentation={onOpenPresentation} service={related[0]?.slug} text="Нужно применить это на своём участке? Опишите задачу — подготовим расчёт работ." />
    </>
  );
}
