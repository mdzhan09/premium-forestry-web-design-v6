/**
 * Блоки «О компании» и «Питомник»: документы, рекомендательные письма, команда, галерея,
 * характеристики посадочного материала и каталог продаж.
 *
 * Правило вывода: карточка показывается, только если заполнены её обязательные поля
 * (см. filled в content/index.ts). Исключение — записи с флагом demo: это демо-наполнение
 * макета, оно видно только при siteConfig.demoMode и помечается «Демо». На рабочем сайте
 * (demoMode = false) остаются только заполненные карточки из записей WordPress.
 * Каталог продаж (SalesCatalog) не подключён к страницам: добавляется только при подтверждённом ассортименте.
 */
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { filled, type DocItem, type GalleryItem, type PlantSpec, type ReferenceLetter, type SaleItem, type TeamMember } from "@/content";
import { siteConfig } from "@/lib/config";
import { Rings } from "@/components/ui";
import Pic from "@/components/Pic";

type Tone = "light" | "dark";
type Key = string;

/** Записи, которые можно показывать: заполненные — всегда, демо — только в деморежиме. */
export function visible<T extends object>(items: T[], keys: Key[]): T[] {
  return items.filter((it) => {
    const demo = "demo" in it && (it as { demo?: boolean }).demo;
    return demo ? siteConfig.demoMode : filled(it, keys as (keyof T & string)[]);
  });
}
export const hasVisible = <T extends object>(items: T[], keys: Key[]) => visible(items, keys).length > 0;

function DemoTag({ className }: { className?: string }) {
  return <span className={cn("label num rounded-full border border-dashed px-2 py-0.5 opacity-80", className)}>Демо</span>;
}

function Wrap({ title, tone, demo, children, className, note }: { title: string; tone: Tone; demo: boolean; children: ReactNode; className?: string; note?: string }) {
  const dark = tone === "dark";
  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h3 className={cn("display text-[clamp(1.5rem,2.4vw,2.2rem)]", dark ? "text-bone" : "text-forest")}>{title}</h3>
        {demo && <DemoTag className={dark ? "text-bone" : "text-forest"} />}
      </div>
      {demo && (
        <p className={cn("mute mt-3 max-w-xl text-[0.88rem] leading-snug", dark ? "text-bone" : "text-forest")}>
          Демо-наполнение макета: эти карточки заменяются материалами компании. Незаполненные карточки на сайт не выводятся.
        </p>
      )}
      {note && <p className={cn("mute mt-3 max-w-xl text-[0.88rem] leading-snug", dark ? "text-bone" : "text-forest")}>{note}</p>}
      <div className="mt-8">{children}</div>
    </div>
  );
}

export function DocsList({ items, tone = "light", title = "Документы", className }: { items: DocItem[]; tone?: Tone; title?: string; className?: string }) {
  const rows = visible(items, ["title", "kind", "number", "issued"]);
  if (!rows.length) return null;
  const dark = tone === "dark";
  return (
    <Wrap title={title} tone={tone} demo={rows.some((d) => d.demo)} className={className}>
      <ul className={cn("grid gap-px overflow-hidden rounded-3xl", dark ? "border border-bone/10 bg-bone/15" : "bg-forest/12")}>
        {rows.map((d) => (
          <li key={d.title} className={cn("grid gap-x-6 gap-y-3 p-5 md:grid-cols-[1fr_auto] md:items-center md:p-6", dark ? "bg-graphite text-bone" : "bg-bone text-forest")}>
            <div className="min-w-0">
              <p className={cn("label flex flex-wrap items-center gap-2", dark ? "text-sprout" : "text-moss")}>
                {d.kind}
                {d.demo && <DemoTag />}
              </p>
              <p className="mt-2 text-[1.05rem] leading-snug font-medium">{d.title}</p>
            </div>
            <dl className="flex flex-wrap items-baseline gap-x-6 gap-y-1 text-[0.9rem]">
              <div>
                <dt className={cn("label mute2", dark ? "text-bone" : "text-forest")}>Номер</dt>
                <dd className="mt-1 font-mono">{d.number}</dd>
              </div>
              <div>
                <dt className={cn("label mute2", dark ? "text-bone" : "text-forest")}>Выдан</dt>
                <dd className="mt-1 font-mono">{d.issued}</dd>
              </div>
              {d.file && !d.file.startsWith("[") && (
                <a href={d.file} download className="inline-flex items-center gap-2 underline underline-offset-4">
                  Скачать
                </a>
              )}
            </dl>
          </li>
        ))}
      </ul>
    </Wrap>
  );
}

export function ReferenceLetters({ items, tone = "light", title = "Рекомендательные письма", className }: { items: ReferenceLetter[]; tone?: Tone; title?: string; className?: string }) {
  const rows = visible(items, ["org", "person", "text"]);
  if (!rows.length) return null;
  const dark = tone === "dark";
  return (
    <Wrap title={title} tone={tone} demo={rows.some((l) => l.demo)} className={className}>
      <ul className="grid gap-4">
        {rows.map((l) => (
          <li key={l.org + l.person} className={cn("relative isolate overflow-hidden rounded-3xl p-6 md:p-7", dark ? "bg-graphite text-bone" : "bg-bone text-forest")}>
            <Rings aria-hidden="true" className={cn("absolute -right-[25%] -bottom-[40%] -z-10 w-[70%]", dark ? "text-sprout/20" : "text-forest/10")} count={10} gap={12} start={10} />
            <div className="flex items-center justify-between gap-4">
              <p className={cn("label", dark ? "text-sprout" : "text-moss")}>Письмо заказчика</p>
              {l.demo && <DemoTag />}
            </div>
            <p className="serif-i mt-5 block text-[1.35rem] leading-[1.25]">{l.text}</p>
            <p className="mt-6 text-[1rem] font-medium">{l.org}</p>
            <p className={cn("mute2 text-[0.9rem]", dark ? "text-bone" : "text-forest")}>
              {l.person}
              {l.year ? `, ${l.year}` : ""}
            </p>
          </li>
        ))}
      </ul>
    </Wrap>
  );
}

export function TeamGrid({ items, tone = "light", title = "Команда", className }: { items: TeamMember[]; tone?: Tone; title?: string; className?: string }) {
  const rows = visible(items, ["name", "role"]);
  if (!rows.length) return null;
  const dark = tone === "dark";
  return (
    <Wrap title={title} tone={tone} demo={rows.some((m) => m.demo)} className={className}>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((m) => (
          <li key={m.name + m.role} className={cn("overflow-hidden rounded-3xl", dark ? "bg-graphite text-bone" : "bg-bone text-forest")}>
            {m.photo && !m.photo.startsWith("[") ? (
              <Pic src={m.photo} alt={`${m.name} — ${m.role}`} sizes="(max-width: 640px) 100vw, 30vw" className="aspect-[4/5] w-full object-cover" />
            ) : (
              <div className={cn("relative grid aspect-[4/5] place-items-center", dark ? "bg-graphite-2" : "bg-forest/[0.06]")}>
                <Rings aria-hidden="true" className={cn("w-2/3", dark ? "text-sprout/40" : "text-forest/25")} count={11} gap={13} start={12} />
              </div>
            )}
            <div className="p-5">
              <p className="text-[1.1rem] font-medium tracking-[-0.01em]">{m.name}</p>
              <p className={cn("mute mt-1 text-[0.95rem] leading-snug", dark ? "text-bone" : "text-forest")}>{m.role}</p>
              {m.bio && <p className={cn("mute2 mt-3 text-[0.9rem] leading-snug", dark ? "text-bone" : "text-forest")}>{m.bio}</p>}
            </div>
          </li>
        ))}
      </ul>
    </Wrap>
  );
}

export function GalleryGrid({ items, tone = "light", title = "Галерея", className }: { items: GalleryItem[]; tone?: Tone; title?: string; className?: string }) {
  const rows = visible(items, ["src", "alt"]);
  if (!rows.length) return null;
  return (
    <Wrap title={title} tone={tone} demo={rows.some((g) => g.demo)} className={className}>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {rows.map((g, i) => (
          <li key={g.src} className={cn("relative overflow-hidden rounded-2xl bg-forest/10", i % 5 === 0 ? "col-span-2 row-span-2" : "")}>
            <Pic src={g.src} alt={g.alt} width={g.width || undefined} height={g.height || undefined} sizes="(max-width: 768px) 50vw, 25vw" className="h-full w-full object-cover" />
            <span className="label absolute bottom-3 left-3 rounded-full bg-ink/60 px-3 py-1.5 text-bone backdrop-blur">{g.demo ? "Иллюстративное фото" : g.caption || "Фото"}</span>
          </li>
        ))}
      </ul>
    </Wrap>
  );
}

export function PlantSpecsTable({ items, tone = "light", title = "Характеристики посадочного материала", className }: { items: PlantSpec[]; tone?: Tone; title?: string; className?: string }) {
  const rows = visible(items, ["species", "age", "root", "height"]);
  if (!rows.length) return null;
  const dark = tone === "dark";
  const cols: [Key, string][] = [
    ["species", "Порода"],
    ["age", "Возраст"],
    ["root", "Корневая система"],
    ["height", "Высота"],
    ["note", "Примечание"],
  ];
  const cell = (s: PlantSpec, k: Key) => String(s[k as keyof PlantSpec] ?? "");
  const th = cn("label p-4 font-normal md:p-5", dark ? "text-bone/70" : "text-forest/70");
  const td = "p-4 align-top md:p-5";
  const line = dark ? "border-bone/10" : "border-forest/10";
  return (
    <Wrap
      title={title}
      tone={tone}
      demo={rows.some((s) => s.demo)}
      className={className}
      note="Таблица заполняется по фактическим партиям питомника: порода, возраст, тип корневой системы, высота."
    >
      {/* телефон и узкие экраны: карточки вместо широкой таблицы — без горизонтальной прокрутки */}
      <ul className={cn("grid gap-3 md:hidden", dark ? "text-bone" : "text-forest")}>
        {rows.map((s) => (
          <li key={s.species + s.age} className={cn("rounded-2xl border p-5", line, dark ? "bg-graphite" : "bg-bone")}>
            <p className="text-[1.05rem] font-medium">{s.species}</p>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-[0.92rem]">
              {cols.slice(1).map(([k, label]) => (
                <div key={k}>
                  <dt className={cn("label mute2", dark ? "text-bone" : "text-forest")}>{label}</dt>
                  <dd className="mt-1">{cell(s, k)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <div className={cn("hidden overflow-x-auto rounded-3xl md:block", dark ? "border border-bone/10" : "bg-forest/10")}>
        <table className={cn("w-full min-w-[40rem] border-collapse text-left text-[0.95rem]", dark ? "text-bone" : "text-forest")}>
          <thead>
            <tr>
              {cols.map(([k, label]) => (
                <th key={k} scope="col" className={th}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.species + s.age} className={cn("border-t", line)}>
                {cols.map(([k]) => (
                  <td key={k} className={td}>
                    {cell(s, k)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Wrap>
  );
}

/** Каталог продаж: компонент готов, но не подключён к страницам — только при подтверждённом ассортименте. */
export function SalesCatalog({ items, tone = "light", title = "Посадочный материал в наличии", className }: { items: SaleItem[]; tone?: Tone; title?: string; className?: string }) {
  const rows = visible(items, ["name", "spec", "price"]);
  if (!rows.length) return null;
  const dark = tone === "dark";
  return (
    <Wrap title={title} tone={tone} demo={rows.some((s) => s.demo)} className={className}>
      <ul className="grid gap-4 md:grid-cols-3">
        {rows.map((s) => (
          <li key={s.name + s.spec} className={cn("rounded-3xl p-6", dark ? "bg-graphite text-bone" : "bg-bone text-forest")}>
            <p className="text-[1.1rem] font-medium">{s.name}</p>
            <p className={cn("mute2 mt-1 text-[0.92rem]", dark ? "text-bone" : "text-forest")}>{s.spec}</p>
            <p className="num mt-5 text-[1.25rem]">{s.price}</p>
            {s.stock && <p className={cn("mute2 mt-1 text-[0.85rem]", dark ? "text-bone" : "text-forest")}>{s.stock}</p>}
          </li>
        ))}
      </ul>
    </Wrap>
  );
}
