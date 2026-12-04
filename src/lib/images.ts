/**
 * Реестр изображений. Каждое фото — полный размер и вариант 640 px для srcset;
 * размеры заданы явно (компонент Pic). В WordPress аналогом будет wp_get_attachment_image()
 * с srcset/sizes — достаточно подставить URL из медиафайла.
 *
 * Иллюстративные фотографии (Pexels, свободная лицензия) подлежат замене на собственные.
 */
import bog from "@/assets/img/bog.webp";
import bogSm from "@/assets/img/bog-640.webp";
import contactPine from "@/assets/img/contact-pine.webp";
import contactPineSm from "@/assets/img/contact-pine-640.webp";
import eqDozer from "@/assets/img/eq-dozer.webp";
import eqLoader from "@/assets/img/eq-loader.webp";
import eqLoaderSm from "@/assets/img/eq-loader-640.webp";
import fog from "@/assets/img/fog.webp";
import fogSm from "@/assets/img/fog-640.webp";
import heroBg from "@/assets/img/hero-bg.webp";
import heroBgSm from "@/assets/img/hero-bg-640.webp";
import nurseryGreenhouse from "@/assets/img/nursery-greenhouse.webp";
import nurseryGreenhouseSm from "@/assets/img/nursery-greenhouse-640.webp";
import nurserySpruce from "@/assets/img/nursery-spruce.webp";
import nurserySpruceSm from "@/assets/img/nursery-spruce-640.webp";
import nurseryTray from "@/assets/img/nursery-tray.webp";
import nurseryTraySm from "@/assets/img/nursery-tray-640.webp";
import poster from "@/assets/img/hero-poster.webp";
import posterSm from "@/assets/img/hero-poster-640.webp";
import roadLogs from "@/assets/img/road-logs.webp";
import roadLogsSm from "@/assets/img/road-logs-640.webp";
import sapling from "@/assets/img/sapling.webp";
import svcClear from "@/assets/img/svc-clear.webp";
import svcClearSm from "@/assets/img/svc-clear-640.webp";
import svcPlant from "@/assets/img/svc-plant.webp";
import svcPlantSm from "@/assets/img/svc-plant-640.webp";
import svcReclaim from "@/assets/img/svc-reclaim.webp";
import svcReclaimSm from "@/assets/img/svc-reclaim-640.webp";
import svcRoad from "@/assets/img/svc-road.webp";
import svcRoadSm from "@/assets/img/svc-road-640.webp";
import wetland from "@/assets/img/wetland.webp";
import wetlandSm from "@/assets/img/wetland-640.webp";
import youngConifer from "@/assets/img/young-conifer.webp";
import youngConiferSm from "@/assets/img/young-conifer-640.webp";

export const img = {
  heroBg,
  poster,
  fog,
  wetland,
  bog,
  nurseryGreenhouse,
  nurseryTray,
  nurserySpruce,
  contactPine,
  youngConifer,
  roadLogs,
  eqLoader,
  eqDozer,
  svcClear,
  svcReclaim,
  svcRoad,
  svcPlant,
  sapling,
};

export type ImageMeta = { sm?: string; w: number; h: number };

const meta = (full: string, w: number, h: number, sm?: string) => [full, { sm, w, h }] as const;

export const imgMeta: Record<string, ImageMeta> = Object.fromEntries([
  meta(bog, 1300, 867, bogSm),
  meta(contactPine, 1300, 866, contactPineSm),
  meta(eqDozer, 800, 1200),
  meta(eqLoader, 1300, 866, eqLoaderSm),
  meta(fog, 1300, 866, fogSm),
  meta(heroBg, 1600, 1066, heroBgSm),
  meta(nurseryGreenhouse, 1300, 866, nurseryGreenhouseSm),
  meta(nurserySpruce, 1200, 800, nurserySpruceSm),
  meta(nurseryTray, 1300, 866, nurseryTraySm),
  meta(poster, 1320, 703, posterSm),
  meta(roadLogs, 1300, 866, roadLogsSm),
  meta(sapling, 800, 1200),
  meta(svcClear, 1300, 865, svcClearSm),
  meta(svcPlant, 1000, 1500, svcPlantSm),
  meta(svcReclaim, 1200, 800, svcReclaimSm),
  meta(svcRoad, 1300, 866, svcRoadSm),
  meta(wetland, 1300, 731, wetlandSm),
  meta(youngConifer, 1300, 866, youngConiferSm),
]);
