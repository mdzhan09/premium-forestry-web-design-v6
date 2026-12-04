/** Единая точка доступа к данным сайта. Тексты и изображения — только отсюда. */
export * from "./types";
export * from "./site";
export * from "./services";
export * from "./projects";
export * from "./articles";

/**
 * Карточка считается заполненной, когда все обязательные поля содержат текст
 * (не пусто и не место для заполнения вида «[…]»). Компоненты «О компании» и «Питомника»
 * выводят только такие карточки.
 */
export function filled<T extends object>(item: T, keys: (keyof T & string)[]): boolean {
  return keys.every((k) => {
    const v = item[k];
    return typeof v === "string" && v.trim() !== "" && !v.trim().startsWith("[");
  });
}
