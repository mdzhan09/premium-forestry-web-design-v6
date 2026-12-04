import { company, contacts, requisites, services } from "@/content";
import { paths } from "@/lib/routes";
import { LogoMark, Rings } from "@/components/ui";

const linkCls = "mute inline-block py-2 transition-colors duration-300 hover:text-sprout md:py-1";

const SITE = [
  { label: "О компании", href: paths.about },
  { label: "Питомник", href: paths.nursery },
  { label: "Выполненные работы", href: paths.projects },
  { label: "Статьи", href: paths.articles },
  { label: "Контакты", href: paths.contact },
];

export default function Footer({ onOpenPresentation }: { onOpenPresentation: () => void }) {
  const year = new Date().getFullYear();
  return (
    <footer className="on-dark relative -mt-10 overflow-hidden rounded-t-[2.5rem] bg-ink text-bone md:-mt-16 md:rounded-t-[4rem]">
      <Rings className="pointer-events-none absolute -top-[30%] -right-[18%] w-[70rem] max-w-none text-bone/10" count={22} gap={8} start={10} />
      <div className="relative mx-auto max-w-[1760px] px-5 pt-24 pb-8 sm:px-8 md:pt-36 lg:px-14">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <LogoMark className="size-11" />
              <p className="text-xl font-semibold tracking-[-0.03em]">{company.name}</p>
            </div>
            <p className="mute mt-6 max-w-xs leading-relaxed">Лесохозяйственные работы в ХМАО — Югре. Компенсационное лесовосстановление, собственный питомник.</p>
            <p className="label mute2 mt-6">{company.coords}</p>
          </div>

          <nav aria-label="Услуги" className="lg:col-span-3">
            <p className="label text-sprout">Услуги</p>
            <ul className="mt-5">
              {services.map((s) => (
                <li key={s.slug}>
                  <a href={paths.service(s.slug)} className={linkCls}>
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Навигация по сайту" className="lg:col-span-2">
            <p className="label text-sprout">Разделы</p>
            <ul className="mt-5">
              {SITE.map((x) => (
                <li key={x.href}>
                  <a href={x.href} className={linkCls}>
                    {x.label}
                  </a>
                </li>
              ))}
              <li>
                <button type="button" onClick={onOpenPresentation} aria-haspopup="dialog" className={linkCls}>
                  Презентация
                </button>
              </li>
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <p className="label text-sprout">Контакты и реквизиты</p>
            <dl className="mt-5 space-y-3 text-[0.95rem]">
              <div>
                <dt className="label mute2">Телефон</dt>
                <dd className="mt-1">
                  <span className="ph">{contacts.phone}</span>
                </dd>
              </div>
              <div>
                <dt className="label mute2">Эл. почта</dt>
                <dd className="mt-1">
                  <span className="ph">{contacts.email}</span>
                </dd>
              </div>
              <div className="hair border-t pt-3">
                <dt className="label mute2">Реквизиты</dt>
                <dd className="mt-2 flex flex-wrap gap-2">
                  {requisites.slice(0, 4).map(([k]) => (
                    <span key={k} className="ph">
                      [{k}]
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div aria-hidden="true" className="mt-20 overflow-hidden select-none md:mt-28">
          <span className="block text-[14.3vw] leading-[0.82] font-semibold tracking-[-0.06em] whitespace-nowrap text-transparent" style={{ WebkitTextStroke: "1px rgba(235,234,225,0.2)" }}>
            Югра<span className="serif-i text-sprout" style={{ WebkitTextStroke: "0" }}>Лес</span>Строй
          </span>
        </div>

        <div className="hair mt-8 flex flex-col gap-3 border-t pt-6 text-[0.82rem] md:flex-row md:items-center md:justify-between">
          <p className="mute">
            © {year} {company.name}. <span className="ph">[Юридическое лицо]</span>
          </p>
          <p className="mute2 max-w-xl md:text-right">
            Макет сайта: формы не подключены к серверу, фотографии иллюстративные (Pexels) и подлежат замене на собственные. <span className="ph">[Политика конфиденциальности]</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
