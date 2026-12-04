/**
 * Адреса сайта. В демонстрации используются hash-адреса (один HTML-файл),
 * в WordPress — обычные постоянные ссылки из wpPath. Ключи адресов совпадают один в один.
 */
import type { Route } from "./router";

export const paths = {
  home: "#/",
  services: "#/uslugi/",
  service: (slug: string) => (slug === "lesovosstanovlenie" ? "#/lesovosstanovlenie/" : `#/uslugi/${slug}/`),
  nursery: "#/pitomnik/",
  projects: "#/proekty/",
  projectsFiltered: (type: string) => `#/proekty/?vid=${encodeURIComponent(type)}`,
  project: (slug: string) => `#/proekty/${slug}/`,
  about: "#/o-kompanii/",
  contact: "#/kontakty/",
  calc: (serviceSlug?: string) => `#/kontakty/${serviceSlug ? `?usluga=${encodeURIComponent(serviceSlug)}` : ""}`,
  articles: "#/stati/",
  article: (slug: string) => `#/stati/${slug}/`,
  /** якорь внутри страницы: последний сегмент «@id» */
  anchor: (page: string, id: string) => `${page}@${id}`,
} as const;

/** Канонические адреса WordPress (для SEO First RU, sitemap и 301). */
export function wpPath(r: Route): string {
  switch (r.name) {
    case "home":
      return "/";
    case "services":
      return "/uslugi/";
    case "service":
      return r.slug === "lesovosstanovlenie" ? "/lesovosstanovlenie/" : `/uslugi/${r.slug}/`;
    case "nursery":
      return "/pitomnik/";
    case "projects":
      return "/proekty/";
    case "project":
      return `/proekty/${r.slug}/`;
    case "about":
      return "/o-kompanii/";
    case "contact":
      return "/kontakty/";
    case "articles":
      return "/stati/";
    case "article":
      return `/stati/${r.slug}/`;
    default:
      return "/404/";
  }
}
