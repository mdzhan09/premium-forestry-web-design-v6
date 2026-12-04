/**
 * Типы данных сайта. Повторяют структуру записей WordPress:
 *  — Service   → тип записей «Услуги»               (поля ACF: includes, for_whom, inputs, faq …)
 *  — Project   → тип записей «Выполненные работы»   (поля: district, task, volume, works, result, gallery)
 *  — Article   → тип записей «Полезные материалы»   (блоки текста: h / p / list / quote / note / img)
 * Значения в квадратных скобках («[…]») — незаполненные места: компоненты их не выдают за факт.
 */

export type Service = {
  slug: string;
  n: string;
  title: string;
  short: string;
  lead: string;
  main?: boolean;
  img: string;
  alt: string;
  imgPos?: string;
  /** состав работ */
  includes: string[];
  /** для кого услуга */
  forWhom: string;
  /** исходные данные для расчёта */
  inputs: string[];
  /** что получает заказчик на каждом из пяти этапов (по порядку процесса) */
  stageResults: string[];
  faq: { q: string; a: string }[];
};

export type ProcessStage = { n: string; title: string; text: string; out: string };

export type WorkType = "reforest" | "clearing" | "reclaim" | "roads";

export type Project = {
  slug: string;
  type: WorkType;
  typeLabel: string;
  title: string;
  district: string;
  task: string;
  volume: string;
  works: string[];
  result: string;
  img: string;
  alt: string;
  gallery: { src: string; alt: string }[];
  /** демо-пример: данные не подтверждены, показывается с пометкой */
  demo: boolean;
};

export type Block =
  | { t: "h"; text: string }
  | { t: "p"; text: string }
  | { t: "list"; items: string[] }
  | { t: "quote"; text: string }
  | { t: "note"; text: string }
  | { t: "img"; src: string; alt: string };

export type Article = {
  slug: string;
  title: string;
  rubric: string;
  excerpt: string;
  points: string[];
  img: string;
  alt: string;
  /** дд.мм.гггг; пусто — пока материал не опубликован */
  date: string;
  updated: string;
  relatedServices: string[];
  body: Block[];
};

/* ───────── блоки «О компании» и «Питомник»: показываются только заполненные карточки ───────── */
export type DocItem = { title: string; kind: string; number: string; issued: string; file: string; demo?: boolean };
export type ReferenceLetter = { org: string; person: string; text: string; year: string; demo?: boolean };
export type TeamMember = { name: string; role: string; photo: string; bio: string; demo?: boolean };
export type GalleryItem = { src: string; alt: string; width: number; height: number; caption: string; demo?: boolean };
export type PlantSpec = { species: string; age: string; root: string; height: string; note: string; demo?: boolean };
export type SaleItem = { name: string; spec: string; price: string; stock: string; demo?: boolean };
