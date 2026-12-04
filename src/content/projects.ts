/** Выполненные работы (проекты). Источник для WordPress: записи типа «Выполненные работы». */
import { img } from "@/lib/images";
import { services } from "./services";
import type { Project, WorkType } from "./types";

export const workTypes: { id: WorkType | "all"; label: string }[] = [
  { id: "all", label: "Все" },
  { id: "reforest", label: "Лесовосстановление" },
  { id: "clearing", label: "Лесосечные работы" },
  { id: "reclaim", label: "Рекультивация" },
  { id: "roads", label: "Лежневые дороги" },
];

/**
 * Демо-примеры. Все записи помечены demo: true и показываются с пометкой «Демо-пример».
 * Поля в скобках заполняются фактическими данными компании; фотографии иллюстративные.
 */
export const projects: Project[] = [
  {
    slug: "lesovosstanovlenie-01",
    type: "reforest",
    typeLabel: "Лесовосстановление",
    title: "[Название объекта]",
    district: "[район / лесничество]",
    task: "Компенсационное лесовосстановление после строительства",
    volume: "[__ га]",
    works: services[0].includes,
    result: "[подтверждённый результат: принят лесничеством, год]",
    img: img.youngConifer,
    alt: "Молодые хвойные деревья на опушке леса",
    gallery: [{ src: img.fog, alt: "Туман над хвойным лесом" }, { src: img.wetland, alt: "Вид сверху на лес и заболоченный участок" }],
    demo: true,
  },
  {
    slug: "lesosechnye-raboty-01",
    type: "clearing",
    typeLabel: "Лесосечные работы",
    title: "[Название объекта]",
    district: "[район / лесничество]",
    task: "Лесосечные работы и расчистка участка под трассу",
    volume: "[__ га / __ м³]",
    works: services[1].includes,
    result: "[подтверждённый результат: статус сдачи, год]",
    img: img.svcClear,
    alt: "Лесозаготовительная машина среди сосен",
    gallery: [{ src: img.roadLogs, alt: "Лесная дорога вдоль штабелей брёвен" }],
    demo: true,
  },
  {
    slug: "rekultivaciya-01",
    type: "reclaim",
    typeLabel: "Рекультивация",
    title: "[Название объекта]",
    district: "[район / лесничество]",
    task: "Биологическая рекультивация нарушенных земель",
    volume: "[__ га]",
    works: services[2].includes,
    result: "[подтверждённый результат: принят комиссией, год]",
    img: img.wetland,
    alt: "Вид сверху на лес и заболоченный участок",
    gallery: [{ src: img.svcReclaim, alt: "Росток на подготовленной почве" }],
    demo: true,
  },
  {
    slug: "lezhnevaya-doroga-01",
    type: "roads",
    typeLabel: "Лежневые дороги",
    title: "[Название объекта]",
    district: "[район / лесничество]",
    task: "Устройство лежнёвой дороги для проезда техники",
    volume: "[__ м]",
    works: services[3].includes,
    result: "[подтверждённый результат: дорога передана заказчику, год]",
    img: img.roadLogs,
    alt: "Лесная дорога вдоль штабелей брёвен",
    gallery: [{ src: img.bog, alt: "Сосновое редколесье с озёрами на болоте" }],
    demo: true,
  },
  {
    slug: "lesovosstanovlenie-02",
    type: "reforest",
    typeLabel: "Лесовосстановление",
    title: "[Название объекта]",
    district: "[район / лесничество]",
    task: "Компенсационное лесовосстановление на заболоченных землях",
    volume: "[__ га]",
    works: services[0].includes,
    result: "[подтверждённый результат: принят лесничеством, год]",
    img: img.bog,
    alt: "Сосновое редколесье с озёрами на болоте",
    gallery: [{ src: img.youngConifer, alt: "Молодые хвойные деревья на опушке леса" }],
    demo: true,
  },
];
