/**
 * SEO-данные страниц. После переноса на WordPress title, description, canonical, robots
 * и Schema.org выводит плагин SEO First RU — здесь подготовлены те же поля в той же структуре.
 * В демонстрации они применяются к <head> напрямую (applySeo).
 */
import { articles, company, projects, services } from "@/content";
import { siteConfig } from "./config";
import { wpPath } from "./routes";
import type { Route } from "./router";

export type Seo = {
  title: string;
  description: string;
  canonical: string;
  noindex: boolean;
  jsonLd: Record<string, unknown>[];
};

const url = (path: string) => `${siteConfig.siteUrl}${path}`;
const cut = (s: string, n = 165) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

const organization = () =>
  ({
    "@type": "Organization",
    "@id": url("/#organization"),
    name: company.name,
    description: company.description,
    url: url("/"),
    areaServed: company.region,
  }) as Record<string, unknown>;

const breadcrumbs = (items: { name: string; path: string }[]) =>
  ({
    "@type": "BreadcrumbList",
    itemListElement: items.map((x, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: x.name,
      item: url(x.path),
    })),
  }) as Record<string, unknown>;

const serviceSchema = (slug: string) => {
  const s = services.find((x) => x.slug === slug);
  if (!s) return [];
  return [
    {
      "@type": "Service",
      name: s.title,
      description: s.short,
      serviceType: s.title,
      areaServed: company.region,
      provider: { "@id": url("/#organization") },
    },
  ];
};

export function seoFor(r: Route): Seo {
  const base = { canonical: url(wpPath(r)), noindex: siteConfig.demoMode };
  const home = { name: "Главная", path: "/" };
  switch (r.name) {
    case "services":
      return {
        ...base,
        title: `Услуги — ${company.name}`,
        description: cut(`Четыре направления работ в ${company.region}: компенсационное лесовосстановление, лесосечные работы и расчистка, биологическая рекультивация, лежнёвые дороги.`),
        jsonLd: [organization(), breadcrumbs([home, { name: "Услуги", path: "/uslugi/" }]), { "@type": "ItemList", itemListElement: services.map((s) => ({ "@type": "ListItem", name: s.title, url: url(wpPath({ name: "service", slug: s.slug, anchor: null, query: {} })) })) }],
      };
    case "service": {
      const s = services.find((x) => x.slug === r.slug);
      const path = wpPath(r);
      return {
        ...base,
        title: s ? `${s.title} — ${company.name}` : `Страница не найдена — ${company.name}`,
        description: cut(s ? s.short : "Страница не найдена"),
        jsonLd: [organization(), breadcrumbs([home, { name: "Услуги", path: "/uslugi/" }, { name: s?.title ?? "", path }]), ...serviceSchema(r.slug)],
      };
    }
    case "nursery":
      return {
        ...base,
        title: `Питомник посадочного материала — ${company.name}`,
        description: cut("Собственный питомник: контроль посадочного материала от происхождения семян до подготовки к посадке. Выращивание, отбор и доставка под график посадки."),
        jsonLd: [organization(), breadcrumbs([home, { name: "Питомник", path: "/pitomnik/" }])],
      };
    case "projects":
      return {
        ...base,
        title: `Выполненные работы — ${company.name}`,
        description: cut("Проекты лесовосстановления, расчистки, рекультивации и лежнёвых дорог: место, задача, объём, выполненные работы и подтверждённый результат."),
        jsonLd: [organization(), breadcrumbs([home, { name: "Выполненные работы", path: "/proekty/" }]), { "@type": "ItemList", itemListElement: projects.map((p) => ({ "@type": "ListItem", name: p.title, url: url(`/proekty/${p.slug}/`) })) }],
      };
    case "project": {
      const p = projects.find((x) => x.slug === r.slug);
      return {
        ...base,
        title: `${p ? p.task : "Проект"} — ${company.name}`,
        description: cut(p ? `${p.typeLabel}: ${p.task}. Район, объём, состав работ и результат.` : "Страница не найдена"),
        jsonLd: [organization(), breadcrumbs([home, { name: "Выполненные работы", path: "/proekty/" }, { name: p?.typeLabel ?? "", path: wpPath(r) }])],
      };
    }
    case "articles":
      return {
        ...base,
        title: `Статьи — ${company.name}`,
        description: cut("Полезные материалы о лесовосстановлении: этапы, документы, посадочный материал и практика работ."),
        jsonLd: [organization(), breadcrumbs([home, { name: "Статьи", path: "/stati/" }]), { "@type": "ItemList", itemListElement: articles.map((a) => ({ "@type": "ListItem", name: a.title, url: url(`/stati/${a.slug}/`) })) }],
      };
    case "article": {
      const a = articles.find((x) => x.slug === r.slug);
      const art = a
        ? ({
            "@type": "Article",
            headline: a.title,
            description: a.excerpt,
            image: a.img,
            articleSection: a.rubric,
            inLanguage: "ru-RU",
            author: { "@id": url("/#organization") },
            publisher: { "@id": url("/#organization") },
            ...(a.date ? { datePublished: a.date } : {}),
            ...(a.updated ? { dateModified: a.updated } : {}),
          } as Record<string, unknown>)
        : null;
      return {
        ...base,
        title: a ? `${a.title} — ${company.name}` : `Страница не найдена — ${company.name}`,
        description: cut(a ? a.excerpt : "Страница не найдена"),
        jsonLd: [organization(), breadcrumbs([home, { name: "Статьи", path: "/stati/" }, { name: a?.rubric ?? "", path: wpPath(r) }]), ...(art ? [art] : [])],
      };
    }
    case "about":
      return {
        ...base,
        title: `О компании — ${company.name}`,
        description: cut(`${company.name}: подход к работе, этапы, техника и производственная база, собственный питомник. ${company.region}.`),
        jsonLd: [organization(), breadcrumbs([home, { name: "О компании", path: "/o-kompanii/" }]), { "@type": "AboutPage", name: "О компании" }],
      };
    case "contact":
      return {
        ...base,
        title: `Контакты и расчёт проекта — ${company.name}`,
        description: cut("Заявка на расчёт лесовосстановления и других лесохозяйственных работ. Контакты и реквизиты компании."),
        jsonLd: [organization(), breadcrumbs([home, { name: "Контакты", path: "/kontakty/" }]), { "@type": "ContactPage", name: "Контакты" }],
      };
    case "notfound":
      return { ...base, canonical: url("/404/"), title: `Страница не найдена — ${company.name}`, description: "Страница не найдена.", jsonLd: [organization()] };
    default:
      return {
        ...base,
        title: `${company.name} — компенсационное лесовосстановление и лесохозяйственные работы в ${company.region}`,
        description: company.description,
        jsonLd: [organization(), { "@type": "WebSite", "@id": `${url("/")}#website`, url: url("/"), name: company.name, inLanguage: "ru-RU", publisher: { "@id": url("/#organization") } }],
      };
  }
}

function upsert(selector: string, create: () => HTMLElement, apply: (el: HTMLElement) => void) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  apply(el);
}

/** Применяет SEO-поля к <head> (title, description, canonical, robots, JSON-LD). */
export function applySeo(s: Seo) {
  document.title = s.title;
  upsert('meta[name="description"]', () => Object.assign(document.createElement("meta"), { name: "description" }), (el) => el.setAttribute("content", s.description));
  upsert('meta[name="robots"]', () => Object.assign(document.createElement("meta"), { name: "robots" }), (el) => el.setAttribute("content", s.noindex ? "noindex, nofollow" : "index, follow"));
  upsert('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" }), (el) => el.setAttribute("href", s.canonical));
  document.head.querySelectorAll('script[type="application/ld+json"][data-seo]').forEach((x) => x.remove());
  s.jsonLd.forEach((obj) => {
    const sc = document.createElement("script");
    sc.type = "application/ld+json";
    sc.dataset.seo = "seo-first-ru";
    sc.textContent = JSON.stringify({ "@context": "https://schema.org", ...obj });
    document.head.appendChild(sc);
  });
}
