import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { paths } from "@/lib/routes";
import { menuKey, routeAnchor, routeKey, useRoute } from "@/lib/router";
import { applySeo, seoFor } from "@/lib/seo";
import { initScrollFx } from "@/lib/scrollfx";
import { A11yProvider } from "@/state/a11y";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PresentationModal from "@/components/PresentationModal";
import { NotFound } from "@/components/page/kit";
import Home from "@/pages/Home";
import ServicesPage from "@/pages/ServicesPage";
import ServicePage from "@/pages/ServicePage";
import NurseryPage from "@/pages/NurseryPage";
import ProjectsPage from "@/pages/ProjectsPage";
import ProjectPage from "@/pages/ProjectPage";
import AboutPage from "@/pages/AboutPage";
import ContactPage from "@/pages/ContactPage";
import ArticlesPage from "@/pages/ArticlesPage";
import ArticlePage from "@/pages/ArticlePage";

/**
 * Многостраничность на hash-маршрутах (lib/router.ts). В WordPress каждый маршрут — своя страница/шаблон темы.
 */
export default function App() {
  const route = useRoute();
  const key = routeKey(route);
  const anchor = routeAnchor(route);
  const prev = useRef<{ key: string; anchor: string | null } | null>(null);
  const [presentation, setPresentation] = useState(false);
  const openPresentation = useCallback(() => setPresentation(true), []);
  const closePresentation = useCallback(() => setPresentation(false), []);
  const toContact = useCallback(() => {
    setPresentation(false);
    window.setTimeout(() => {
      const h = window.location.hash;
      if (!h.startsWith("#/")) document.getElementById("contact")?.scrollIntoView({ block: "start" });
      else window.location.hash = paths.contact;
    }, 80);
  }, []);

  /* SEO: title, description, canonical, robots, Schema.org (в WordPress выводит SEO First RU) */
  useEffect(() => {
    applySeo(seoFor(route));
  }, [route]);

  /* «наезд» секций и стопка карточек */
  useEffect(() => initScrollFx(), []);

  /* прокрутка и восстановление позиции при смене страницы */
  useEffect(() => {
    const p = prev.current;
    const changed = !p || p.key !== key;
    prev.current = { key, anchor };
    if (anchor) {
      const t = window.setTimeout(() => {
        if (changed) window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        const el = document.getElementById(anchor);
        if (!el) return;
        el.scrollIntoView({ block: "start" });
        // поправка: секция могла быть сдвинута эффектом «наезда» в момент прокрутки
        window.setTimeout(() => {
          const top = el.getBoundingClientRect().top;
          if (Math.abs(top - 80) > 8 && Math.abs(top - 80) < 120) el.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" });
        }, 750);
      }, 70);
      return () => window.clearTimeout(t);
    }
    if (changed) window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    else if (p?.anchor) window.scrollTo({ top: 0, behavior: "smooth" as ScrollBehavior });
  }, [key, anchor]);

  const pp = { onOpenPresentation: openPresentation };
  let page: ReactNode;
  switch (route.name) {
    case "home":
      page = <Home {...pp} />;
      break;
    case "services":
      page = <ServicesPage {...pp} />;
      break;
    case "service":
      page = <ServicePage {...pp} slug={route.slug} />;
      break;
    case "nursery":
      page = <NurseryPage {...pp} />;
      break;
    case "projects":
      page = <ProjectsPage {...pp} query={route.query} />;
      break;
    case "project":
      page = <ProjectPage {...pp} slug={route.slug} />;
      break;
    case "about":
      page = <AboutPage {...pp} />;
      break;
    case "contact":
      page = <ContactPage {...pp} query={route.query} />;
      break;
    case "articles":
      page = <ArticlesPage {...pp} />;
      break;
    case "article":
      page = <ArticlePage {...pp} slug={route.slug} />;
      break;
    default:
      page = <NotFound />;
  }

  const isHome = route.name === "home";

  return (
    <A11yProvider>
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
        className="sr-only-focusable fixed top-3 left-3 z-[100] rounded-full bg-sprout px-5 py-3 text-sm font-medium text-ink"
      >
        Перейти к содержанию
      </a>
      <Header onOpenPresentation={openPresentation} solid={!isHome} home={isHome} current={menuKey(route)} />
      <main id="main" tabIndex={-1} className="outline-none">
        <div key={key} className="page-enter">
          {page}
        </div>
      </main>
      <Footer onOpenPresentation={openPresentation} />
      <PresentationModal open={presentation} onClose={closePresentation} onCta={toContact} />
    </A11yProvider>
  );
}
