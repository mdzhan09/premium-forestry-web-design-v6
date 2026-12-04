/**
 * Хвойные породы Югры для диорамы: ель, пихта, сосна обыкновенная, кедр сибирский, можжевельник.
 *
 * Кроны собираются из «лент» с текстурой хвои:
 *  — спрей: плоская перистая ветка, провисающая кончиком вниз;
 *  — занавес: свисающие вниз веточки под ветвью (так у ели получается ступенчатый силуэт);
 *  — «звёзды» из длинной хвои на концах сучьев (сосна, кедр).
 * Всё процедурное, высота дерева = 1. По несколько вариантов каждой породы убирают эффект «клонов».
 */
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { hash1, makeBarkTexture, makeFoliageAtlas, makePlumeTexture } from "./textures";

export type Geo = { trunk: THREE.BufferGeometry; crown: THREE.BufferGeometry; tuft?: boolean };

const V3 = THREE.Vector3;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

const BARK_GREY: [number, number, number] = [0.42, 0.31, 0.23];
const BARK_ORANGE: [number, number, number] = [1.15, 0.54, 0.22];

/** Растягивает UV по вертикали, чтобы кора повторялась, а не растягивалась. */
function uvV(g: THREE.BufferGeometry, k: number) {
  const uv = g.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * k);
}

function paint(g: THREE.BufferGeometry, fn: (x: number, y: number, z: number) => [number, number, number]) {
  const p = g.getAttribute("position");
  const arr = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) arr.set(fn(p.getX(i), p.getY(i), p.getZ(i)), i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
}

/* ───────── лента (спрей / занавес) ───────── */
type RibbonSpec = {
  segs: number;
  a: (u: number) => THREE.Vector3; // кромка v = 0
  b: (u: number) => THREE.Vector3; // кромка v = 1
  uv0: number; // 0.5 — спрей (верх атласа), 0 — занавес (низ атласа)
  vs?: number; // доля текстуры по v (1 — вся, по умолчанию 0.5)
  shade: (u: number, v: number) => number;
  tip: number; // насколько светлеет и желтеет к кончику
  ny: number; // вертикальная составляющая сглаженной нормали
};

function ribbon(o: RibbonSpec) {
  const pos: number[] = [];
  const uv: number[] = [];
  const col: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= o.segs; i++) {
    const u = i / o.segs;
    const tk = sstep(0.6, 1, u) * o.tip;
    for (let j = 0; j < 2; j++) {
      const p = j ? o.b(u) : o.a(u);
      pos.push(p.x, p.y, p.z);
      uv.push(u, o.uv0 + (o.vs ?? 0.5) * j);
      const sh = o.shade(u, j);
      col.push(sh * (1 + 0.16 * tk), sh * (1 + 0.3 * tk), sh * (1 - 0.3 * tk));
      const rr = Math.hypot(p.x, p.z) || 1;
      const n = new V3((p.x / rr) * 0.72, o.ny, (p.z / rr) * 0.72).normalize();
      nor.push(n.x, n.y, n.z);
    }
  }
  for (let i = 0; i < o.segs; i++) {
    const k = i * 2;
    idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

type BranchO = {
  y: number;
  yaw: number;
  len: number;
  slope: number; // подъём (+) / опускание (−) ветки на единицу длины
  droop: number; // провисание кончика
  up: number; // загиб кончика вверх
  width: number;
  roll: number;
  shade: number;
  hang: number; // высота «занавеса» (0 — нет)
  vDrop?: number; // опускание края ветки относительно оси (доля полуширины)
};

/**
 * Лапа ели/пихты: две половинки спрея, опущенные к краям (V-профиль — ветка видна и сверху,
 * и сбоку), и свисающий с края «занавес» веточек.
 */
function sprayBranch(parts: THREE.BufferGeometry[], o: BranchO) {
  const dx = Math.cos(o.yaw);
  const dz = Math.sin(o.yaw);
  const P = (u: number) => {
    const r = u * o.len;
    const h = o.slope * r - o.droop * o.len * u * u + o.up * o.len * sstep(0.78, 1, u) * 0.35;
    return new V3(dx * r, o.y + h, dz * r);
  };
  const w = o.width / 2;
  const cr = Math.cos(o.roll);
  const drop = o.vDrop ?? 0.55;
  const edge = (s: number) => new V3(-dz * cr * w * s, Math.sin(o.roll) * w - w * drop, dx * cr * w * s);
  const sh = (u: number) => o.shade * lerp(0.4, 1, Math.pow(u, 0.7));
  for (const s of [-1, 1]) {
    const e = edge(s);
    const outer = s < 0;
    parts.push(
      ribbon({
        segs: 3,
        a: (u) => (outer ? P(u).add(e) : P(u)),
        b: (u) => (outer ? P(u) : P(u).add(e)),
        uv0: 0.5,
        shade: (u, v) => sh(u) * (outer ? lerp(0.8, 1, v) : lerp(1, 0.8, v)),
        tip: 1,
        ny: 0.8,
      }),
    );
  }
  if (o.hang > 0) {
    const e = edge(1);
    parts.push(
      ribbon({
        segs: 3,
        a: (u) => P(u).add(e).add(new V3(0, -o.hang * (1 - 0.45 * u) * (0.8 + 0.2 * Math.sin(u * 3.1)), 0)),
        b: (u) => P(u).add(e),
        uv0: 0,
        shade: (u, v) => sh(u) * lerp(0.5, 0.95, v),
        tip: 0.6,
        ny: 0.4,
      }),
    );
  }
}

/* ───────── ель / пихта ───────── */
type SpruceO = {
  levels: number;
  wide: number;
  per: [number, number]; // веток в мутовке: внизу → вверху
  key: number;
  base?: number;
  pitch?: [number, number]; // наклон веток: внизу → вверху (минус = опущены)
  curtain?: number; // доля веток с занавесом
  inter?: boolean; // промежуточные мутовки — гуще
  width?: number;
};

function spruceTree(o: SpruceO): Geo {
  const base = o.base ?? 0.14;
  const top = 0.97;
  const span = top - base;
  const Rmax = 0.5 * o.wide;
  const pitch = o.pitch ?? [-0.38, 0.28];
  const parts: THREE.BufferGeometry[] = [];
  let id = 0;

  const level = (t: number, y: number, n: number, kLen: number, yawOff: number) => {
    const R = Rmax * Math.pow(1 - t, 0.92) + 0.03;
    for (let k = 0; k < n; k++) {
      id++;
      const h = (s: number) => hash1(id * 7 + s, o.key);
      const len = R * kLen * (0.85 + h(2) * 0.3);
      sprayBranch(parts, {
        y: y + (h(3) - 0.5) * 0.012,
        yaw: (k / n) * Math.PI * 2 + yawOff + (h(1) - 0.5) * 0.6,
        len,
        slope: lerp(pitch[0], pitch[1], Math.pow(t, 0.8)) * (0.8 + h(4) * 0.4),
        droop: lerp(0.26, 0.08, t),
        up: 0.6,
        width: len * (o.width ?? 0.74),
        roll: (h(5) - 0.5) * 0.5,
        shade: lerp(0.78, 1.08, t) * (0.88 + h(6) * 0.24),
        hang: h(7) < (o.curtain ?? 0.8) ? len * 0.46 * (1 - 0.3 * t) : 0,
      });
    }
  };

  for (let j = 0; j < o.levels; j++) {
    const t = j / (o.levels - 1);
    const n = Math.max(3, Math.round(lerp(o.per[0], o.per[1], t)));
    level(t, base + t * span, n, 1, j * 2.399);
    if (o.inter && j < o.levels - 1) {
      const t2 = (j + 0.5) / (o.levels - 1);
      level(t2, base + t2 * span, Math.max(3, n - 1), 0.72, j * 2.399 + 1.1);
    }
  }
  const cyl = new THREE.CylinderGeometry(0.01, 0.04, 0.86, 6, 1);
  cyl.translate(0, 0.43, 0);
  uvV(cyl, 3);
  paint(cyl, () => BARK_GREY);
  const core = new THREE.ConeGeometry(Rmax * 0.42, span * 0.95, 8, 1, true);
  core.translate(0, base + 0.02 + span * 0.475, 0);
  paint(core, () => [0.05, 0.12, 0.06]);
  const spike = new THREE.ConeGeometry(0.02, 0.17, 5);
  spike.translate(0, top - 0.005, 0);
  paint(spike, (_x, y) => [lerp(0.2, 0.42, clamp((y - 0.88) / 0.17, 0, 1)), lerp(0.3, 0.62, clamp((y - 0.88) / 0.17, 0, 1)), 0.14]);
  return { trunk: mergeGeometries([cyl, core, spike])!, crown: mergeGeometries(parts)! };
}

/* ───────── сосна / кедр: сучья и кисти длинной хвои ───────── */
/** Кисть хвои вдоль сучка: две пересекающиеся ленты (горизонтальная и наклонённая) дают объём. */
function plume(parts: THREE.BufferGeometry[], o: { p: THREE.Vector3; dir: THREE.Vector3; len: number; width: number; shade: number; lift: number; roll0: number }) {
  const up = new V3(0, 1, 0);
  const dir = o.dir.clone().normalize();
  for (let m = 0; m < 2; m++) {
    const side = new V3().crossVectors(dir, up).normalize().applyAxisAngle(dir, o.roll0 + m * 1.1);
    const w = side.multiplyScalar(o.width / 2);
    const P = (u: number) => o.p.clone().addScaledVector(dir, o.len * u).add(new V3(0, o.lift * o.len * u * u, 0));
    parts.push(
      ribbon({
        segs: 3,
        a: (u) => P(u).sub(w),
        b: (u) => P(u).add(w),
        uv0: 0,
        vs: 1,
        shade: (u) => o.shade * lerp(0.5, 1.05, Math.pow(u, 0.8)) * (m ? 0.9 : 1),
        tip: 0.8,
        ny: 0.7,
      }),
    );
  }
}

function limbTube(curve: THREE.CatmullRomCurve3, r0: number, r1: number) {
  const tub = 6;
  const rad = 5;
  const g = new THREE.TubeGeometry(curve, tub, 1, rad, false);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const t = Math.floor(i / (rad + 1)) / tub;
    const c = curve.getPointAt(t);
    const rr = lerp(r0, r1, t);
    p.setXYZ(i, c.x + (p.getX(i) - c.x) * rr, c.y + (p.getY(i) - c.y) * rr, c.z + (p.getZ(i) - c.z) * rr);
  }
  paint(g, () => BARK_GREY);
  return g;
}

type TuftTreeO = {
  trunkTop: number;
  baseR: number;
  topR: number;
  bend: number;
  orange: boolean;
  limbs: number;
  y0: number;
  y1: number;
  len: [number, number]; // длина сучьев: снизу → сверху
  tuft: [number, number]; // размер пучка: снизу → сверху
  el: [number, number]; // угол возвышения сучьев
  along: number[]; // положения пучков вдоль сучка (1 = кончик)
  key: number;
};

function tuftTree(o: TuftTreeO): Geo {
  const bend = (y: number) => Math.sin(y * 3.1) * o.bend * y;
  const trunkG = new THREE.CylinderGeometry(o.topR, o.baseR, o.trunkTop, 8, 12);
  trunkG.translate(0, o.trunkTop / 2, 0);
  uvV(trunkG, o.trunkTop / 0.3);
  const tp = trunkG.getAttribute("position");
  for (let i = 0; i < tp.count; i++) tp.setX(i, tp.getX(i) + bend(tp.getY(i)));
  paint(trunkG, (_x, y) => {
    const k = o.orange ? sstep(0.3, 0.62, y / o.trunkTop) : 0;
    return [lerp(BARK_GREY[0], BARK_ORANGE[0], k), lerp(BARK_GREY[1], BARK_ORANGE[1], k), lerp(BARK_GREY[2], BARK_ORANGE[2], k)];
  });
  const flare = new THREE.CylinderGeometry(o.baseR, o.baseR * 1.75, 0.07, 8, 1);
  flare.translate(0, 0.035, 0);
  uvV(flare, 0.25);
  paint(flare, () => BARK_GREY);
  const trunkParts: THREE.BufferGeometry[] = [trunkG, flare];
  const crown: THREE.BufferGeometry[] = [];

  for (let i = 0; i < o.limbs; i++) {
    const h = (s: number) => hash1(i * 11 + s, o.key);
    const t = o.limbs === 1 ? 0 : i / (o.limbs - 1);
    const y = lerp(o.y0, o.y1, t) + (h(1) - 0.5) * 0.02;
    const yaw = i * 2.399 + h(2) * 0.8;
    const len = lerp(o.len[0], o.len[1], t) * (0.8 + h(3) * 0.4);
    const el = lerp(o.el[0], o.el[1], t) + (h(4) - 0.5) * 0.3;
    const d = new V3(Math.cos(yaw) * Math.cos(el), Math.sin(el), Math.sin(yaw) * Math.cos(el));
    const b0 = new V3(bend(y), y, 0);
    const curve = new THREE.CatmullRomCurve3([
      b0.clone(),
      b0.clone().addScaledVector(d, len * 0.4).add(new V3(0, len * 0.02, 0)),
      b0.clone().addScaledVector(d, len * 0.75).add(new V3(0, len * 0.1, 0)),
      b0.clone().addScaledVector(d, len).add(new V3(0, len * 0.24, 0)),
    ]);
    trunkParts.push(limbTube(curve, o.baseR * 0.26, 0.004));
    const size = lerp(o.tuft[0], o.tuft[1], t) * (0.85 + h(5) * 0.3);
    const shade = 0.88 + h(8) * 0.24;
    // кисти по сучку: на конце — длинная, ближе к стволу — короче, плюс боковые и «стоячая» сверху
    o.along.forEach((a, k) => {
      const p0 = curve.getPoint(a * 0.82);
      const tan = curve.getTangent(a * 0.82);
      const s = size * lerp(0.5, 1, a) * (0.9 + hash1(i * 5 + k, o.key + 9) * 0.2);
      const rl = hash1(i * 3 + k, o.key + 4);
      plume(crown, { p: p0, dir: tan.clone().add(new V3(0, 0.08, 0)), len: s * 0.62, width: s * 0.56, shade: shade * lerp(0.7, 1, a), lift: 0.14, roll0: rl * 0.6 });
      if (k % 2 === 0) {
        for (const sg of [-1, 1]) {
          const dd = tan.clone().applyAxisAngle(new V3(0, 1, 0), sg * (0.7 + rl * 0.4)).add(new V3(0, 0.08, 0));
          plume(crown, { p: p0, dir: dd, len: s * 0.44, width: s * 0.4, shade: shade * 0.85, lift: 0.18, roll0: rl });
        }
      } else {
        plume(crown, { p: p0.clone().add(new V3(0, s * 0.04, 0)), dir: tan.clone().add(new V3(0, 0.75, 0)), len: s * 0.4, width: s * 0.4, shade: shade * 1.05, lift: 0.1, roll0: rl * 2 });
      }
    });
  }
  for (let k = 0; k < 4; k++) {
    plume(crown, { p: new V3(bend(o.y1), o.y1 - 0.02, 0), dir: new V3(Math.cos(k * 1.57) * 0.5, 1.2, Math.sin(k * 1.57) * 0.5), len: o.tuft[1] * 0.55, width: o.tuft[1] * 0.4, shade: 1.05, lift: 0.1, roll0: k });
  }
  return { trunk: mergeGeometries(trunkParts)!, crown: mergeGeometries(crown)!, tuft: true };
}

const pineTree = (key: number): Geo =>
  tuftTree({ trunkTop: 0.94, baseR: 0.04, topR: 0.013, bend: 0.03, orange: true, limbs: 16, y0: 0.6, y1: 0.93, len: [0.15, 0.045], tuft: [0.22, 0.14], el: [0.12, 0.62], along: [1, 0.8, 0.6, 0.4], key });

const cedarTree = (key: number): Geo =>
  tuftTree({ trunkTop: 0.8, baseR: 0.056, topR: 0.022, bend: 0.012, orange: false, limbs: 26, y0: 0.3, y1: 0.86, len: [0.2, 0.07], tuft: [0.26, 0.15], el: [0.05, 0.5], along: [1, 0.8, 0.6, 0.4, 0.2], key });

/** Можжевельник: низкий стелющийся хвойный кустарник. */
function juniperShrub() {
  const parts: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 14; k++) {
    const h = (s: number) => hash1(k * 5 + s, 77);
    const len = 0.24 + h(1) * 0.2;
    sprayBranch(parts, {
      y: 0.015 + h(2) * 0.05,
      yaw: k * 2.399,
      len,
      slope: 0.3 + h(3) * 0.35,
      droop: 0.45,
      up: 0.6,
      width: len * 0.6,
      roll: (h(4) - 0.5) * 0.6,
      shade: 0.8 + h(5) * 0.3,
      hang: k % 2 ? len * 0.25 : 0,
    });
  }
  return mergeGeometries(parts)!;
}

/* ───────── набор пород ───────── */
export function buildSpecies() {
  const seedling = [spruceTree({ levels: 5, wide: 1.3, per: [5, 3], base: 0.2, key: 900, curtain: 0, pitch: [-0.1, 0.3], width: 0.7 })];
  const sapling = [301, 302].map((key) => spruceTree({ levels: 9, wide: 1.05, per: [7, 4], base: 0.16, key, curtain: 0.5, pitch: [-0.25, 0.3] }));
  const spruceMid = [101, 102].map((key) => spruceTree({ levels: 13, wide: 0.86, per: [10, 5], key, inter: true, curtain: 0.9 }));
  const spruceTall = [201, 202, 203].map((key) =>
    spruceTree({ levels: 17, wide: 0.58, per: [11, 5], key, inter: true, curtain: 0.95, pitch: [-0.45, 0.2] }),
  );
  const fir = [401, 402].map((key) =>
    spruceTree({ levels: 22, wide: 0.5, per: [10, 5], key, inter: true, curtain: 0.7, pitch: [-0.12, 0.45], width: 0.62 }),
  );
  const pine = [11, 12, 13].map(pineTree);
  const cedar = [23, 24].map(cedarTree);
  const juniper = juniperShrub();
  return { seedling, sapling, spruceMid, spruceTall, fir, pine, cedar, juniper };
}

/* ───────── материалы ───────── */
export function createTreeMaterials(aniso: number) {
  const uTime = { value: 0 };
  const atlas = makeFoliageAtlas(aniso);
  const tuftTex = makePlumeTexture(aniso);
  const barkTex = makeBarkTexture(aniso);

  // лёгкое колыхание: смещение растёт с высотой и удалённостью от оси ствола
  const wind = (m: THREE.MeshStandardMaterial) => {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uTime;")
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          float wr = length(position.xz) * (0.4 + position.y);
          float ph = position.y * 7.0 + position.x * 5.0 + position.z * 4.0;
          transformed.x += sin(uTime * 1.7 + ph) * 0.02 * wr;
          transformed.z += cos(uTime * 1.3 + ph * 1.1) * 0.02 * wr;
          transformed.y += sin(uTime * 2.3 + ph) * 0.008 * wr;`,
        );
    };
    m.customProgramCacheKey = () => "tree-wind";
    return m;
  };

  const foliage = (map: THREE.Texture) => {
    const m = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      map,
      alphaTest: 0.5,
      alphaToCoverage: true,
      side: THREE.DoubleSide,
      roughness: 0.85,
      metalness: 0,
    });
    m.color.setScalar(1.9); // компенсируем затемнение текстурой хвои
    return wind(m);
  };
  const crown = foliage(atlas);
  const tuft = foliage(tuftTex);
  tuft.color.setScalar(1.7);
  const trunk = wind(new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, map: barkTex, roughness: 1, metalness: 0 }));
  return { crown, tuft, trunk, barkTex, uTime, all: [atlas, tuftTex, barkTex, crown, tuft, trunk] as { dispose: () => void }[] };
}
