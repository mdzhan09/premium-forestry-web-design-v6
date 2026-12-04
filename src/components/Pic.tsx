import type { ImgHTMLAttributes } from "react";
import { imgMeta } from "@/lib/images";

/**
 * Изображение с заданными размерами и адаптивными вариантами (srcset: 640w + полный размер).
 * Аналог wp_get_attachment_image() в WordPress. Декоративным изображениям передавайте alt="".
 * sizes по умолчанию рассчитан на крупный блок; для карточек передайте свой, например «(max-width: 1024px) 100vw, 33vw».
 */
export default function Pic({
  sizes = "(max-width: 1024px) 100vw, 50vw",
  ...rest
}: ImgHTMLAttributes<HTMLImageElement> & { sizes?: string }) {
  const src = typeof rest.src === "string" ? rest.src : "";
  const m = imgMeta[src];
  const eager = rest.fetchPriority === "high" || rest.loading === "eager";
  return (
    <img
      {...rest}
      srcSet={m?.sm ? `${m.sm} 640w, ${src} ${m.w}w` : undefined}
      sizes={m?.sm ? sizes : undefined}
      width={rest.width ?? m?.w}
      height={rest.height ?? m?.h}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
