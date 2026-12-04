/**
 * «Наезд» при прокрутке: следующая секция (или карточка стопки) плавно заходит на свободный край
 * предыдущей. Величина привязана к положению прокрутки, поэтому эффект одинаков работает
 * вниз и вверх. Нативная прокрутка не перехватывается: только чтение позиции в rAF.
 *
 * Разметка: элементу с data-push задаётся --ov (величина перекрытия в px).
 * Без JavaScript или при включённом уменьшении движения элементы остаются в конечной позиции.
 */
/** Величина перекрытия из CSS-переменной --ov (допускает px и rem; getComputedStyle не приводит rem к px). */
function overlapPx(el: Element): number {
  const raw = getComputedStyle(el).getPropertyValue("--ov").trim();
  const v = parseFloat(raw);
  if (!Number.isFinite(v)) return 0;
  return raw.endsWith("rem") ? v * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) : v;
}

export function initScrollFx(): () => void {
  if (typeof window === "undefined" || !("requestAnimationFrame" in window)) return () => {};
  const reduce = () => document.documentElement.classList.contains("reduce-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce()) return () => {};

  let raf = 0;
  const state = new WeakMap<Element, number>();

  const update = () => {
    raf = 0;
    if (reduce()) {
      document.querySelectorAll<HTMLElement>("[data-push]").forEach((el) => (el.style.transform = ""));
      return;
    }
    const vh = window.innerHeight || 1;
    document.querySelectorAll<HTMLElement>("[data-push]").forEach((el) => {
      const ov = overlapPx(el);
      if (!ov) return;
      const card = el.hasAttribute("data-push-card");
      const cur = state.get(el) ?? 0;
      const top = el.getBoundingClientRect().top - cur; // позиция без учёта собственного сдвига
      const dist = Math.max(160, Math.min(vh * (card ? 0.38 : 0.6), card ? 320 : 560));
      const p = Math.min(1, Math.max(0, (vh - top) / dist));
      const next = p >= 1 ? 0 : ov * (1 - p);
      if (Math.abs(next - cur) > 0.05) {
        el.style.transform = next > 0.05 ? `translate3d(0, ${next.toFixed(1)}px, 0)` : "";
        state.set(el, next);
      }
      el.classList.toggle("is-riding", next > 0.05);
    });
  };
  const on = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };

  window.addEventListener("scroll", on, { passive: true });
  window.addEventListener("resize", on);
  window.addEventListener("load", on);
  document.addEventListener("DOMContentLoaded", on);
  const t1 = window.setTimeout(on, 60);
  const t2 = window.setTimeout(on, 700);
  update();
  return () => {
    window.removeEventListener("scroll", on);
    window.removeEventListener("resize", on);
    window.removeEventListener("load", on);
    document.removeEventListener("DOMContentLoaded", on);
    window.clearTimeout(t1);
    window.clearTimeout(t2);
    if (raf) cancelAnimationFrame(raf);
  };
}
