import { useEffect, useState } from "react";

/**
 * Маршрутизация демонстрации на hash-адресах (#/uslugi/…), чтобы макет работал из одного файла.
 * Поддерживает параметр «?ключ=значение» (фильтр каталога, предвыбор услуги в заявке)
 * и якорь внутри страницы — последний сегмент «@id».
 * В WordPress это обычные постоянные ссылки, см. lib/routes.ts.
 */
type PageName = "home" | "services" | "nursery" | "projects" | "about" | "contact" | "articles" | "notfound";

export type Query = Record<string, string>;
export type Route =
  | { name: PageName; anchor: string | null; query: Query }
  | { name: "service" | "project" | "article"; slug: string; anchor: string | null; query: Query };

const NF = (anchor: string | null, query: Query): Route => ({ name: "notfound", anchor, query });

export function parseHash(hash: string): Route {
  const safe = (s: string) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  };
  // обычный якорь (#contact) имеет смысл только на главной
  if (!hash.startsWith("#/")) return { name: "home", anchor: hash.length > 1 && hash !== "#top" ? safe(hash.slice(1)) : null, query: {} };

  const raw = hash.slice(2);
  const qi = raw.indexOf("?");
  const query: Query = {};
  if (qi >= 0) new URLSearchParams(raw.slice(qi + 1)).forEach((v, k) => (query[k] = v));

  let segs = raw.slice(0, qi >= 0 ? qi : undefined).split("/").map((x) => x.trim()).filter(Boolean).map(safe);
  let anchor: string | null = null;
  const last = segs[segs.length - 1];
  if (last?.startsWith("@")) {
    anchor = last.slice(1) || null;
    segs = segs.slice(0, -1);
  }
  const [a, b, c] = segs;
  if (!a) return { name: "home", anchor, query };
  if (c) return NF(anchor, query);
  switch (a) {
    case "uslugi":
      return b ? { name: "service", slug: b, anchor, query } : { name: "services", anchor, query };
    case "lesovosstanovlenie":
      return b ? NF(anchor, query) : { name: "service", slug: "lesovosstanovlenie", anchor, query };
    case "proekty":
      return b ? { name: "project", slug: b, anchor, query } : { name: "projects", anchor, query };
    case "stati":
      return b ? { name: "article", slug: b, anchor, query } : { name: "articles", anchor, query };
    case "pitomnik":
      return b ? NF(anchor, query) : { name: "nursery", anchor, query };
    case "o-kompanii":
      return b ? NF(anchor, query) : { name: "about", anchor, query };
    case "kontakty":
      return b ? NF(anchor, query) : { name: "contact", anchor, query };
    default:
      return NF(anchor, query);
  }
}

export const routeKey = (r: Route): string => ("slug" in r ? `${r.name}/${r.slug}` : r.name);
export const routeAnchor = (r: Route): string | null => r.anchor;

/** Ключ пункта меню, который соответствует маршруту (для aria-current). */
export function menuKey(r: Route): string | null {
  if (r.name === "home" || r.name === "notfound") return null;
  if (r.name === "service") return "services";
  if (r.name === "project") return "projects";
  if (r.name === "article") return "articles";
  return r.name;
}

/** Смена адреса без записи в историю — для фильтров и других состояний, которые не должны плодить кнопки «Назад». */
export function setHash(hash: string, replace = false) {
  if (replace) {
    history.replaceState(null, "", hash);
    window.dispatchEvent(new Event("hashchange"));
  } else {
    window.location.hash = hash;
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const on = () => setRoute(parseHash(window.location.hash));
    // клик по ссылке на текущую страницу — просто к началу
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[href^="#/"]') as HTMLAnchorElement | null;
      if (a && a.getAttribute("href") === window.location.hash) window.scrollTo({ top: 0, behavior: "smooth" });
    };
    window.addEventListener("hashchange", on);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", on);
      document.removeEventListener("click", onClick);
    };
  }, []);
  return route;
}
