/** Общие элементы внутренних страниц: хлебные крошки, первый экран (два размера), призыв, навигация по блокам. */
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/utils/cn";
import { img } from "@/lib/images";
import { process } from "@/content";
import { paths } from "@/lib/routes";
import { ArrowRight, Button, Rings, SectionLabel } from "@/components/ui";
import Pic from "@/components/Pic";

export type PageProps = { onOpenPresentation: () => void };
export type Crumb = { label: string; href?: string };
export const HOME: Crumb = { label: "Главная", href: paths.home };

/** Программный фокус на H1 после перехода: скринридер объявляет заголовок новой страницы. */
export function useFocusH1() {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return ref;
}

export function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function Crumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Хлебные крошки" itemScope itemType="https://schema.org/BreadcrumbList">
      <ol className="label mute flex flex-wrap items-center gap-x-3 gap-y-1">
        {items.map((c, i) => (
          <li key={`${c.label}-${i}`} itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem" className="flex items-center gap-x-3">
            {i > 0 && <span aria-hidden="true">/</span>}
            {c.href ? (
              <a itemProp="item" href={c.href} className="transition-colors duration-300 hover:text-sprout">
                <span itemProp="name">{c.label}</span>
              </a>
            ) : (
              <span itemProp="name" aria-current="page" className="text-sprout">
                {c.label}
              </span>
            )}
            <meta itemProp="position" content={String(i + 1)} />
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Небольшая ссылка «раздел → страница» с точной подчёркивающей линией. */
export function PageLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} className={cn("label group inline-flex shrink-0 items-center gap-2", className)}>
      <span className="hair border-b pb-1 transition-colors duration-300 group-hover:border-transparent">{children}</span>
      <ArrowRight className="size-4 transition-transform duration-500 ease-expo group-hover:translate-x-1" />
    </a>
  );
}

/** Заголовок блока: подпись слева, пояснение справа. */
export function SectionHead({ n, label, title, text, tone = "light", className }: { n: string; label: string; title: ReactNode; text?: ReactNode; tone?: "light" | "dark"; className?: string }) {
  const dark = tone === "dark";
  return (
    <div className={className}>
      <SectionLabel n={n}>{label}</SectionLabel>
      <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-end">
        <h2 className={cn("display text-[clamp(1.8rem,4vw,4rem)] lg:col-span-7", dark ? "text-bone" : "text-forest")}>{title}</h2>
        {text && <p className={cn("max-w-md leading-relaxed lg:col-span-5 lg:justify-self-end", dark ? "mute text-bone" : "mute text-forest")}>{text}</p>}
      </div>
    </div>
  );
}

/**
 * Первый экран внутренней страницы. Два размера: large — для страниц-«витрин» (с фото или списком справа),
 * compact — для каталогов и чтения, чтобы не повторять большой баннер. toolbar — строка под заголовком
 * (фильтр, мета-данные). Секция после первого экрана получает data-push (наезд).
 */
export function PageHero({
  crumbs,
  kicker,
  title,
  lead,
  children,
  aside,
  image,
  size = "large",
  toolbar,
  meta,
}: {
  crumbs: Crumb[];
  kicker: string;
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  image?: { src: string; alt: string; pos?: string };
  size?: "large" | "compact";
  toolbar?: ReactNode;
  meta?: ReactNode;
}) {
  const h1 = useFocusH1();
  const compact = size === "compact";
  return (
    <section className={cn("on-dark relative isolate overflow-hidden bg-ink text-bone", compact ? "pb-10 md:pb-14" : "pb-20 md:pb-28")}>
      {image && (
        <>
          <Pic src={image.src} alt={image.alt} fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-45" style={image.pos ? { objectPosition: image.pos } : undefined} sizes="100vw" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/75 to-ink/35" />
          <span className="label absolute right-5 bottom-5 rounded-full bg-sprout px-3 py-1.5 text-ink sm:right-8 lg:right-14">Иллюстративное фото</span>
        </>
      )}
      <div aria-hidden="true" className="grain absolute inset-0 -z-10" />
      <Rings aria-hidden="true" className="pointer-events-none absolute -top-[38%] -right-[12%] -z-10 w-[60rem] max-w-none text-sprout/15" count={18} gap={11} start={8} />
      <div className={cn("fade-up mx-auto max-w-[1760px] px-5 sm:px-8 lg:px-14", compact ? "pt-28 md:pt-36" : "pt-28 md:pt-40")}>
        <Crumbs items={crumbs} />
        <div className={cn("mt-8 grid gap-8 md:mt-10", aside ? "lg:grid-cols-12 lg:items-center lg:gap-16" : "lg:grid-cols-12 lg:items-end lg:gap-12")}>
          <div className={cn(aside ? "lg:col-span-7" : "lg:col-span-8")}>
            <p className="label text-sprout">{kicker}</p>
            <h1 ref={h1} tabIndex={-1} className={cn("display mt-4 max-w-[18ch] outline-none", compact ? "text-[clamp(1.9rem,4.4vw,4.2rem)]" : "text-[clamp(2.3rem,6vw,6rem)]")}>
              {title}
            </h1>
            {meta}
          </div>
          {aside ? (
            <div className="lg:col-span-5">{aside}</div>
          ) : (
            lead && (
              <div className="lg:col-span-4">
                <p className={cn("mute leading-relaxed", compact ? "text-[1.02rem]" : "text-lg md:text-xl")}>{lead}</p>
                {children && <div className="mt-7 flex flex-wrap gap-3">{children}</div>}
              </div>
            )
          )}
          {aside && lead && (
            <p className={cn("mute max-w-2xl leading-relaxed lg:col-span-7", compact ? "text-[1.02rem]" : "text-lg md:text-xl")}>{lead}</p>
          )}
          {aside && children && <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">{children}</div>}
        </div>
        {toolbar && <div className="mt-10 md:mt-12">{toolbar}</div>}
      </div>
    </section>
  );
}

/** Фото в первом экране: рамка, годичные кольца позади, честная пометка «иллюстрация». */
export function HeroPhoto({ src, alt, pos }: { src: string; alt: string; pos?: string }) {
  return (
    <div className="relative mx-auto w-full max-w-[34rem]">
      <Rings aria-hidden="true" className="absolute -top-[14%] -right-[14%] -z-10 w-[75%] text-sprout/35" count={13} gap={13} start={8} />
      <div className="relative aspect-[4/3.3] overflow-hidden rounded-[2rem] bg-graphite-2">
        <Pic src={src} alt={alt} fetchPriority="high" className="h-full w-full object-cover" style={pos ? { objectPosition: pos } : undefined} sizes="(max-width: 1024px) 100vw, 34rem" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
        <span className="label absolute bottom-4 left-4 rounded-full bg-ink/60 px-3 py-1.5 text-bone backdrop-blur">Иллюстративное фото</span>
      </div>
    </div>
  );
}

/** Фрагмент фото в светлых и тёмных разделах. */
export function Figure({ src, alt, className, ratio = "aspect-[16/10]", pos, sizes = "(max-width: 1024px) 100vw, 40vw" }: { src: string; alt: string; className?: string; ratio?: string; pos?: string; sizes?: string }) {
  return (
    <figure className={cn("relative overflow-hidden rounded-[1.75rem] bg-forest/10", ratio, className)}>
      <Pic src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover" style={pos ? { objectPosition: pos } : undefined} sizes={sizes} />
      <span className="label absolute top-4 left-4 rounded-full bg-bone/85 px-3 py-1.5 text-forest backdrop-blur">Иллюстративное фото</span>
    </figure>
  );
}

export function CtaBand({ onOpenPresentation, title, text, service }: PageProps & { title?: ReactNode; text: string; service?: string }) {
  return (
    <section className="on-dark relative isolate -mt-10 overflow-hidden rounded-t-[2.5rem] bg-forest text-bone md:-mt-16 md:rounded-t-[4rem]">
      <Pic src={img.contactPine} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-35" sizes="100vw" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-forest via-forest/85 to-forest/40" />
      <div className="relative mx-auto flex max-w-[1760px] flex-col gap-9 px-5 py-20 sm:px-8 md:py-28 lg:flex-row lg:items-end lg:justify-between lg:px-14">
        <div className="fade-up">
          <p className="label text-sprout">Следующий шаг</p>
          <h2 className="display mt-5 max-w-[14ch] text-[clamp(2rem,4.6vw,4.6rem)]">
            {title ?? (
              <>
                Рассчитаем <span className="serif-i text-sprout">ваш</span> проект
              </>
            )}
          </h2>
          <p className="mute mt-5 max-w-md text-lg leading-relaxed">{text}</p>
        </div>
        <div className="fade-up flex flex-wrap gap-3 lg:shrink-0" style={{ "--d": "120ms" } as React.CSSProperties}>
          <Button href={paths.calc(service)} size="lg">
            Рассчитать проект
          </Button>
          <Button variant="ghost" size="lg" icon="play" onClick={onOpenPresentation} ariaHaspopup="dialog">
            Смотреть презентацию
          </Button>
        </div>
      </div>
    </section>
  );
}

/** Пять этапов проекта единой лентой (для мест, где нужна компактная версия без боковой панели). */
export function ProcessStrip({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const dark = tone === "dark";
  return (
    <ol className={cn("grid gap-px overflow-hidden rounded-3xl md:grid-cols-5", dark ? "border border-bone/10 bg-bone/15" : "bg-forest/12")}>
      {process.map((x) => (
        <li key={x.n} className={cn("flex flex-col p-6 md:p-7", dark ? "bg-graphite" : "bg-bone")}>
          <span className={cn("label num", dark ? "text-sprout" : "text-moss")}>{x.n}</span>
          <p className="mt-8 text-[1.25rem] leading-tight font-medium tracking-[-0.02em] md:mt-12">{x.title}</p>
          <p className="mute mt-3 text-[0.9rem] leading-snug">{x.out}</p>
        </li>
      ))}
    </ol>
  );
}

/** Честная пометка о том, что данные — шаблон для заполнения. */
export function Notice({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("hair flex max-w-xl gap-4 rounded-2xl border p-5 text-[0.92rem] leading-snug", className)}>
      <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-moss" />
      <p>{children}</p>
    </div>
  );
}

/** Кнопки-«якоря» для перехода к блокам страницы (hash занят маршрутизацией). */
export function JumpLinks({ items, className }: { items: { id: string; label: string }[]; className?: string }) {
  return (
    <nav aria-label="Содержание страницы" className={cn("flex flex-wrap gap-2", className)}>
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          onClick={() => scrollToId(it.id)}
          className="hair rounded-full border px-4 py-2.5 text-[0.9rem] transition-colors duration-300 hover:border-current focus-visible:border-current"
        >
          {it.label}
        </button>
      ))}
    </nav>
  );
}

/** Липкое оглавление статьи: реальные ссылки-якоря (работают и как прямые адреса), подсветка текущего раздела. */
export function ArticleToc({ heads, active }: { heads: { id: string; text: string; href: string }[]; active: string }) {
  return (
    <nav aria-label="Содержание статьи" className="lg:sticky lg:top-28">
      <p className="label mute2">В этой статье</p>
      <ol className="mt-4">
        {heads.map((x) => (
          <li key={x.id}>
            <a
              href={x.href}
              aria-current={active === x.id ? "location" : undefined}
              className={cn(
                "group flex w-full items-start gap-3 py-2.5 text-[0.95rem] leading-snug no-underline transition-colors duration-300",
                active === x.id ? "font-medium text-forest" : "mute hover:text-forest",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "mt-[0.75em] h-px w-5 shrink-0 bg-forest/30 transition-all duration-500 ease-expo",
                  active === x.id ? "w-8 bg-moss group-hover:w-8" : "group-hover:bg-forest/60",
                )}
              />
              {x.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function NotFound() {
  const h1 = useFocusH1();
  return (
    <section className="on-dark bg-ink px-5 pt-40 pb-44 text-bone sm:px-8 lg:px-14">
      <div className="mx-auto max-w-[1760px]">
        <p className="label text-sprout">Ошибка 404</p>
        <h1 ref={h1} tabIndex={-1} className="display mt-5 max-w-[14ch] text-[clamp(2.2rem,6vw,5.5rem)] outline-none">
          Страница не найдена
        </h1>
        <p className="mute mt-6 max-w-md text-lg leading-relaxed">Возможно, адрес изменился. Перейдите на главную или выберите раздел в меню.</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Button href={paths.home}>На главную</Button>
          <Button href={paths.services} variant="ghost">
            Услуги
          </Button>
        </div>
      </div>
    </section>
  );
}
