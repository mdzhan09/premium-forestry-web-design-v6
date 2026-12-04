/**
 * «Срез леса» — 3D-диорама лесного цикла для первого экрана.
 * Монолит почвы с четырьмя зонами: питомник → посадка → молодой лес → взрослый лес.
 * Всё процедурное: геометрия, текстуры и свет генерируются кодом (без внешних моделей).
 *
 * Лес — строго хвойный, как в Югре: ель, пихта, сосна обыкновенная, кедр сибирский;
 * подлесок — можжевельник, ягель, папоротники, мхи.
 */
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildSpecies, createTreeMaterials, type Geo } from "./trees";
import {
  h3,
  makeRingTexture,
  makeSoftTexture,
  makeStrataTexture,
  makeTopTexture,
  makeTrayTexture,
  mulberry,
  type Rand,
} from "./textures";

const ZW = 2.2; // ширина зоны (x)
const ZD = 2.7; // глубина зоны (z)
const GAP = 0.09;
const DEPTH = 0.8; // толщина монолита
export const SLAB_W = ZW * 4 + GAP * 3;
const zx = (i: number) => (i - 1.5) * (ZW + GAP);
const TOP_H = [0.8, 0.84, 1.45, 2.6]; // высота «шапки» зоны — для меток и области наведения
const FLOOR_Y = -DEPTH - 0.6;
const STRATA_W = 2048;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutBack = (x: number) => {
  const c1 = 1.5;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);

const tint = (hex: string, r: Rand, h = 0.02, s = 0.1, l = 0.07) =>
  new THREE.Color(hex).offsetHSL((r() - 0.5) * h, (r() - 0.5) * s, (r() - 0.5) * l);

const std = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.94, metalness: 0, flatShading: true, ...extra });

/* ───────── набор деревьев ───────── */
type Spec = { x: number; z: number; s: number; ry: number; delay: number; phase: number; color: THREE.Color; y?: number };

class TreeSet {
  trunk: THREE.InstancedMesh;
  crown: THREE.InstancedMesh;
  blob: THREE.InstancedMesh;
  private d = new THREE.Object3D();
  constructor(
    private specs: Spec[],
    geo: Geo,
    trunkMat: THREE.Material,
    crownMat: THREE.Material,
    parent: THREE.Object3D,
    private blobR: number,
    blobGeo: THREE.BufferGeometry,
    blobMat: THREE.Material,
    shadows = true,
  ) {
    this.trunk = new THREE.InstancedMesh(geo.trunk, trunkMat, specs.length);
    this.crown = new THREE.InstancedMesh(geo.crown, crownMat, specs.length);
    this.blob = new THREE.InstancedMesh(blobGeo, blobMat, specs.length);
    specs.forEach((sp, i) => this.crown.setColorAt(i, sp.color));
    for (const m of [this.trunk, this.crown]) {
      m.castShadow = shadows;
      m.receiveShadow = true;
      m.frustumCulled = false;
      parent.add(m);
    }
    this.blob.frustumCulled = false;
    this.blob.renderOrder = 1;
    parent.add(this.blob);
  }
  update(tGrow: number, t: number, sway: boolean) {
    const d = this.d;
    for (let i = 0; i < this.specs.length; i++) {
      const sp = this.specs[i];
      const y = sp.y ?? 0;
      const g = easeOutBack(clamp((tGrow - sp.delay) / 1.3, 0, 1));
      const s = Math.max(0.0001, sp.s * g);
      const sw = sway ? Math.sin(t * 0.85 + sp.phase) * 0.026 : 0;
      d.position.set(sp.x, y, sp.z);
      d.rotation.set(sw * 0.6, sp.ry, sw);
      d.scale.setScalar(s);
      d.updateMatrix();
      this.trunk.setMatrixAt(i, d.matrix);
      this.crown.setMatrixAt(i, d.matrix);
      d.position.set(sp.x, y + 0.006, sp.z);
      d.rotation.set(0, 0, 0);
      d.scale.set(this.blobR * 2 * s, 1, this.blobR * 2 * s);
      d.updateMatrix();
      this.blob.setMatrixAt(i, d.matrix);
    }
    this.trunk.instanceMatrix.needsUpdate = true;
    this.crown.instanceMatrix.needsUpdate = true;
    this.blob.instanceMatrix.needsUpdate = true;
  }
}

function jitterGrid(r: Rand, cols: number, rows: number, margin: number, jitter: number) {
  const out: { x: number; z: number }[] = [];
  const w = ZW - margin * 2;
  const d = ZD - margin * 2;
  for (let c = 0; c < cols; c++) {
    for (let k = 0; k < rows; k++) {
      out.push({
        x: -w / 2 + ((c + 0.5) / cols) * w + (r() - 0.5) * jitter * (w / cols),
        z: -d / 2 + ((k + 0.5) / rows) * d + (r() - 0.5) * jitter * (d / rows),
      });
    }
  }
  return out;
}

/* ───────── сцена ───────── */
type Zone = {
  group: THREE.Group;
  topMat: THREE.MeshStandardMaterial;
  edgeMat: THREE.LineBasicMaterial;
  sets: TreeSet[];
  hl: number;
};

export type LabelPoint = { x: number; y: number; visible: boolean };

export type SceneOptions = {
  host: HTMLElement;
  canvas: HTMLCanvasElement;
  reduceMotion: boolean;
  onHover: (i: number | null) => void;
  onSelect: (i: number) => void;
  onLabels: (pts: LabelPoint[], compact: boolean) => void;
  /** Потеря WebGL-контекста: показываем статичный запасной вариант */
  onLost?: () => void;
  /** Пользователь взялся за модель (поворот) — автопоказ останавливается */
  onInteract?: () => void;
  /** вступительная анимация началась (деревья пошли в рост) — запасной кадр можно убирать */
  onGrow?: () => void;
};

export class ForestScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(26, 1, 0.1, 80);
  private zones: Zone[] = [];
  private hits: THREE.Mesh[] = [];
  private rings: THREE.LineLoop[] = [];
  private mists: { s: THREE.Sprite; x: number; k: number }[] = [];
  private dust!: THREE.Points;
  private dustSeed: Float32Array = new Float32Array(0);
  private drops: { geo: THREE.BufferGeometry; speed: Float32Array; dz: Float32Array; nx: number[] } | null = null;
  private raycaster = new THREE.Raycaster();
  private disposables: { dispose: () => void }[] = [];
  private aniso = 4;
  private blobGeo!: THREE.BufferGeometry;
  private blobMat!: THREE.Material;
  private treeTime: { value: number } = { value: 0 };
  private soft!: THREE.Texture;
  private ready = false;
  private disposed = false;
  /** Лёгкий режим для узких экранов: меньше сеянцев и подлеска */
  private lite = typeof window !== "undefined" && window.innerWidth < 700;

  private w = 1;
  private h = 1;
  private compact = false;
  private anchorY = 0.6;
  private lastCompact = false;
  /** на узких экранах камера следует за активной зоной; на широких «стопкой» — видно весь срез */
  private follow = false;
  private baseR = 14;
  private shiftX = 0;
  private shiftY = 0;

  private raf = 0;
  private running = false;
  private last = 0;
  private t = 0;
  private growT = -0.25;
  /** время вступительной анимации по часам, а не по кадрам: на медленном устройстве она не «залипает» */
  private wall = 0;
  private grew = false;

  private ptr = { x: 0, y: 0, active: false };
  private yawP = 0;
  private pitchP = 0;
  private dragYaw = 0;
  private dragging = false;
  private lastX = 0;
  private moved = 0;

  private highlight = 0;
  private focus = 0;
  private hoverIdx: number | null = null;
  private focusX = 0;
  private curR = 14;
  private reduce: boolean;
  private tmp = new THREE.Vector3();

  constructor(private o: SceneOptions) {
    this.reduce = o.reduceMotion;
    const renderer = new THREE.WebGLRenderer({
      canvas: o.canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer = renderer;
    this.aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // мягкое окружение для бликов на плёнке и скользящего света
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = env;
    this.scene.environmentIntensity = 0.34;
    this.track(env);
    pmrem.dispose();

    const soft = this.track(makeSoftTexture(128, 1));
    this.blobGeo = this.track(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
    this.blobMat = this.track(
      new THREE.MeshBasicMaterial({
        map: soft,
        color: 0x000000,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    );

    this.soft = soft;

    if (this.reduce) this.growT = 99;

    o.canvas.addEventListener("webglcontextlost", this.onContextLost);
    const host = o.host;
    host.addEventListener("pointermove", this.onMove);
    host.addEventListener("pointerdown", this.onDown);
    host.addEventListener("pointerleave", this.onLeave);
    window.addEventListener("pointerup", this.onUp);
    window.addEventListener("pointercancel", this.onUp);
  }

  /** Пошаговая сборка сцены: между этапами отдаём управление браузеру, чтобы страница не «замирала». */
  async build() {
    const tick = () =>
      new Promise<void>((res) => {
        let done = false;
        const f = () => {
          if (!done) {
            done = true;
            res();
          }
        };
        requestAnimationFrame(f);
        window.setTimeout(f, 90);
      });
    this.buildLights();
    await tick();
    if (this.disposed) return;
    await this.buildZones(tick);
    if (this.disposed) return;
    this.buildFloor();
    this.buildAtmosphere(this.soft);
    await tick();
    if (this.disposed) return;
    if (this.renderer.extensions.has("KHR_parallel_shader_compile")) {
      try {
        await this.renderer.compileAsync(this.scene, this.camera);
      } catch {
        /* шейдеры скомпилируются при первом кадре */
      }
    }
    this.ready = !this.disposed;
  }

  /* ---------- построение ---------- */
  private track<T extends { dispose: () => void }>(x: T): T {
    this.disposables.push(x);
    return x;
  }

  private buildLights() {
    this.scene.add(new THREE.HemisphereLight(0xdcebe2, 0x10201a, 1.0));
    const sun = new THREE.DirectionalLight(0xffefd2, 3.0);
    sun.position.set(-6.5, 9.5, 7.5);
    sun.castShadow = true;
    const sm = window.innerWidth < 700 ? 1024 : 2048;
    sun.shadow.mapSize.set(sm, sm);
    const sc = sun.shadow.camera;
    sc.left = -10;
    sc.right = 10;
    sc.top = 8;
    sc.bottom = -8;
    sc.near = 1;
    sc.far = 40;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 3;
    this.scene.add(sun);
    const rim = new THREE.DirectionalLight(0xd5e68e, 1.6);
    rim.position.set(7, 4, -9);
    this.scene.add(rim);
    const fill = new THREE.DirectionalLight(0x9fc4b0, 0.45);
    fill.position.set(5, 2, 9);
    this.scene.add(fill);
  }

  private async buildZones(tick: () => Promise<void>) {
    const A = this.aniso;

    // хвойные породы Югры — по нескольку вариантов каждой, чтобы деревья не были клонами
    const S = buildSpecies();
    const juniper = this.track(S.juniper);
    [...S.seedling, ...S.sapling, ...S.spruceMid, ...S.spruceTall, ...S.fir, ...S.pine, ...S.cedar].forEach((g) => {
      this.track(g.trunk);
      this.track(g.crown);
    });

    await tick();
    if (this.disposed) return;

    // материалы кроны и ствола (с лёгким колыханием хвои)
    const mats = createTreeMaterials(A);
    mats.all.forEach((d) => this.track(d));
    this.treeTime = mats.uTime;
    const crownMat = mats.crown;
    const tuftMat = mats.tuft;
    const trunkMat = mats.trunk;
    const rockMat = this.track(std("#ffffff", { roughness: 1 }));
    const barkMat = this.track(std("#8a6a52", { roughness: 1, map: mats.barkTex }));
    const ringTex = this.track(makeRingTexture(A));
    const ringMat = this.track(new THREE.MeshStandardMaterial({ map: ringTex, roughness: 0.9 }));

    // единая текстура среза: слои почвы непрерывны через все зоны
    const zoneEdges = ["#77756a", "#4b3524", "#43834b", "#285640"];
    const strata = this.track(
      makeStrataTexture(
        STRATA_W,
        zoneEdges.map((edge, i) => ({
          x0: ((i * (ZW + GAP)) / SLAB_W) * STRATA_W,
          x1: ((i * (ZW + GAP) + ZW) / SLAB_W) * STRATA_W,
          edge,
        })),
        A,
      ),
    );
    const topKinds = ["gravel", "soil", "moss", "forest"] as const;

    // общие мелкие геометрии
    const boxUnit = this.track(new THREE.BoxGeometry(1, 1, 1));
    const blockGeo = this.track(new THREE.BoxGeometry(ZW, DEPTH, ZD));
    const edgeGeo = this.track(new THREE.EdgesGeometry(blockGeo));
    const rockGeo = this.track(
      (() => {
        const g = new THREE.IcosahedronGeometry(0.5, 1);
        const p = g.getAttribute("position");
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i);
          const y = p.getY(i);
          const z = p.getZ(i);
          const s = 1 + (h3(x, y, z, 5) - 0.5) * 0.42;
          p.setXYZ(i, x * s, y * s * 0.8, z * s);
        }
        return g;
      })(),
    );
    const moundGeo = this.track(new THREE.IcosahedronGeometry(0.5, 1).scale(1, 0.28, 1));
    const coneGeo = this.track(new THREE.IcosahedronGeometry(0.5, 0).scale(0.62, 0.62, 1.1));
    const lichenGeo = this.track(new THREE.CylinderGeometry(0.5, 0.56, 0.018, 7));
    const tuftGeo = this.track(
      mergeGeometries(
        Array.from({ length: 6 }, (_, i) => {
          const g = new THREE.ConeGeometry(0.011, 0.14, 3, 1, true);
          g.translate(0, 0.07, 0);
          g.rotateZ(0.25 + (i % 3) * 0.16);
          g.rotateY(i * 1.07);
          return g;
        }),
      )!,
    );
    const fernGeo = this.track(
      mergeGeometries(
        Array.from({ length: 9 }, (_, i) => {
          const g = new THREE.BoxGeometry(0.03, 0.004, 0.2);
          g.translate(0, 0, 0.1);
          g.rotateX(-0.45 - (i % 3) * 0.18);
          g.rotateY((i / 9) * Math.PI * 2);
          return g;
        }),
      )!,
    );

    for (let i = 0; i < 4; i++) {
      await tick();
      if (this.disposed) return;
      const r = mulberry(1000 + i * 77);
      const group = new THREE.Group();
      group.position.x = zx(i);
      this.scene.add(group);

      // монолит: боковые грани — срез, верх — своя текстура
      const sideTex = (u0: number, rep: number) => {
        const t = strata.clone();
        t.needsUpdate = true;
        t.repeat.set(rep, 1);
        t.offset.set(u0, 0);
        return this.track(t);
      };
      const mkSide = (t: THREE.Texture) =>
        this.track(new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.1, roughness: 0.96 }));
      const front = mkSide(sideTex((i * (ZW + GAP)) / SLAB_W, ZW / SLAB_W));
      const flank = mkSide(sideTex(0.12 + i * 0.17, ZD / SLAB_W));
      const topTex = this.track(makeTopTexture(topKinds[i], A, i + 1));
      const topMat = this.track(
        new THREE.MeshStandardMaterial({
          map: topTex,
          bumpMap: topTex,
          bumpScale: 0.8,
          roughness: 0.97,
          emissive: new THREE.Color("#d5e68e"),
          emissiveIntensity: 0,
        }),
      );
      const bottom = this.track(std("#0c0a08"));
      const block = new THREE.Mesh(blockGeo, [flank, flank, topMat, bottom, front, front]);
      block.position.y = -DEPTH / 2;
      block.castShadow = true;
      block.receiveShadow = true;
      group.add(block);

      const edgeMat = this.track(new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.13 }));
      const edges = new THREE.LineSegments(edgeGeo, edgeMat);
      edges.position.y = -DEPTH / 2;
      group.add(edges);


      const hitH = TOP_H[i] + DEPTH;
      const hit = new THREE.Mesh(new THREE.BoxGeometry(ZW, hitH, ZD), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.y = -DEPTH + hitH / 2;
      hit.userData.zone = i;
      group.add(hit);
      this.hits.push(hit);

      const sets: TreeSet[] = [];
      const base = 0.2 + i * 0.6;
      const mk = (specs: Spec[], vars: Geo[], br: number, shadows = true) => {
        vars.forEach((geo, vi) => {
          const part = specs.filter((_, k) => k % vars.length === vi);
          if (part.length) {
            sets.push(new TreeSet(part, geo, trunkMat, geo.tuft ? tuftMat : crownMat, group, br, this.blobGeo, this.blobMat, shadows));
          }
        });
      };
      const spec = (p: { x: number; z: number }, s: number, color: string, jit = 0.7, y = 0): Spec => ({
        ...p,
        y,
        s,
        ry: r() * 6.28,
        delay: base + r() * jit,
        phase: r() * 6.28,
        color: tint(color, r, 0.03, 0.14, 0.1),
      });

      /* ---------- 01 питомник ---------- */
      if (i === 0) {
        const trayTex = this.track(makeTrayTexture(12, 5, A));
        const plastic = this.track(std("#2a2a27", { roughness: 0.6 }));
        const trayTop = this.track(new THREE.MeshStandardMaterial({ map: trayTex, roughness: 0.55 }));
        const trayGeo = this.track(new THREE.BoxGeometry(0.9, 0.06, 0.38));
        const seedSpecs: Spec[] = [];
        const tagPos: [number, number][] = [];
        [-0.88, -0.3, 0.3, 0.88].forEach((cz) => {
          [-0.47, 0.47].forEach((cx) => {
            const tray = new THREE.Mesh(trayGeo, [plastic, plastic, trayTop, plastic, plastic, plastic]);
            tray.position.set(cx, 0.03, cz);
            tray.castShadow = true;
            tray.receiveShadow = true;
            group.add(tray);
            tagPos.push([cx + (cx < 0 ? -0.5 : 0.5), cz]);
            for (let k = 0; k < 12; k++) {
              for (let q = 0; q < 5; q++) {
                if (r() < (this.lite ? 0.45 : 0.07)) continue;
                seedSpecs.push(
                  spec(
                    { x: cx - 0.45 + (k + 0.5) * 0.075, z: cz - 0.19 + (q + 0.5) * 0.076 },
                    0.13 + r() * 0.05,
                    "#86c456",
                    0.6,
                    0.062,
                  ),
                );
              }
            }
          });
        });
        mk(seedSpecs, S.seedling, 0.5, false);

        // бирки учёта партий на кассетах
        const tagG = this.track(
          mergeGeometries([
            new THREE.BoxGeometry(0.008, 0.13, 0.008).translate(0, 0.065, 0),
            new THREE.BoxGeometry(0.014, 0.07, 0.1).translate(0, 0.14, 0),
          ])!,
        );
        const tags = new THREE.InstancedMesh(
          tagG,
          this.track(std("#f2f2ea", { emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.12 })),
          tagPos.length,
        );
        const td = new THREE.Object3D();
        tagPos.forEach(([x, z], k) => {
          td.position.set(x, 0.02, z);
          td.rotation.y = (r() - 0.5) * 0.3;
          td.updateMatrix();
          tags.setMatrixAt(k, td.matrix);
        });
        tags.castShadow = true;
        group.add(tags);

        // плёночный тоннель
        const R = 1.06;
        const skinGeo = this.track(new THREE.CylinderGeometry(R, R, 1.96, 36, 1, true, 0, Math.PI));
        skinGeo.rotateZ(Math.PI / 2);
        skinGeo.scale(1, 0.62, 1);
        const skin = new THREE.Mesh(
          skinGeo,
          this.track(
            new THREE.MeshPhysicalMaterial({
              color: 0xe3f4ea,
              transparent: true,
              opacity: 0.12,
              roughness: 0.12,
              metalness: 0,
              clearcoat: 1,
              clearcoatRoughness: 0.08,
              envMapIntensity: 1.6,
              side: THREE.DoubleSide,
              depthWrite: false,
            }),
          ),
        );
        skin.position.y = 0.04;
        group.add(skin);
        const steel = this.track(std("#e9f1ea", { roughness: 0.38, metalness: 0.55 }));
        const ribGeo = this.track(new THREE.TorusGeometry(R, 0.016, 5, 40, Math.PI));
        ribGeo.rotateY(Math.PI / 2);
        ribGeo.scale(1, 0.62, 1);
        [-0.94, -0.47, 0, 0.47, 0.94].forEach((x) => {
          const rib = new THREE.Mesh(ribGeo, steel);
          rib.position.set(x, 0.04, 0);
          rib.castShadow = true;
          group.add(rib);
        });
        const ridge = new THREE.Mesh(boxUnit, steel);
        ridge.scale.set(1.96, 0.02, 0.02);
        ridge.position.set(0, 0.04 + R * 0.62, 0);
        group.add(ridge);
        [-R, R].forEach((z) => {
          const rail = new THREE.Mesh(boxUnit, steel);
          rail.scale.set(1.96, 0.03, 0.03);
          rail.position.set(0, 0.03, z);
          group.add(rail);
        });

        // система полива
        const pipeMat = this.track(std("#cfd6d2", { roughness: 0.32, metalness: 0.65 }));
        const pipe = new THREE.Mesh(this.track(new THREE.CylinderGeometry(0.016, 0.016, 1.9, 8).rotateZ(Math.PI / 2)), pipeMat);
        pipe.position.set(0, 0.52, 0);
        group.add(pipe);
        const postGeo = this.track(new THREE.CylinderGeometry(0.013, 0.013, 0.52, 6));
        [-0.92, 0.92].forEach((x) => {
          const post = new THREE.Mesh(postGeo, pipeMat);
          post.position.set(x, 0.26, 0);
          group.add(post);
        });
        const nozzleX = [-0.78, -0.47, -0.16, 0.16, 0.47, 0.78];
        const nozzleGeo = this.track(new THREE.ConeGeometry(0.022, 0.05, 6).rotateX(Math.PI));
        nozzleX.forEach((x) => {
          const n = new THREE.Mesh(nozzleGeo, pipeMat);
          n.position.set(x, 0.485, 0);
          group.add(n);
        });
        this.buildDroplets(group, nozzleX);
      }

      /* ---------- 02 посадка ---------- */
      if (i === 1) {
        const furrowMat = this.track(std("#34241a", { roughness: 1 }));
        const rows = [-1.0, -0.5, 0, 0.5, 1.0];
        const specs: Spec[] = [];
        const pineSpecs: Spec[] = [];
        const stakes: THREE.Vector3[] = [];
        rows.forEach((z, ri) => {
          const f = new THREE.Mesh(boxUnit, furrowMat);
          f.scale.set(1.96, 0.028, 0.13);
          f.position.set(0, 0.014, z);
          f.receiveShadow = true;
          group.add(f);
          for (let k = 0; k < 7; k++) {
            const x = -0.9 + k * 0.3 + (ri % 2 ? 0.15 : 0) - 0.07;
            if (x > 0.95) continue;
            // у лесовода в центре кадра — один ряд ещё не досажен
            if (ri === 2 && k > 3) continue;
            const p = { x, z: z + (r() - 0.5) * 0.04 };
            // ряды чередуют ель и сосну — культуры смешанные
            if ((ri + k) % 3 === 0) pineSpecs.push(spec(p, 0.3 + r() * 0.06, "#3f8a58", 0.6));
            else specs.push(spec(p, 0.27 + r() * 0.07, "#5fae4f", 0.6));
            if (r() > 0.78) stakes.push(new THREE.Vector3(x + 0.1, 0, z + 0.07));
          }
        });
        mk(specs, S.sapling, 0.42, false);
        mk(pineSpecs, S.pine, 0.3, false);

        // учётные вешки — светлый акцент
        const stakeG = this.track(
          mergeGeometries([
            new THREE.BoxGeometry(0.016, 0.26, 0.016).translate(0, 0.13, 0),
            new THREE.BoxGeometry(0.1, 0.06, 0.008).translate(0.05, 0.23, 0),
          ])!,
        );
        const stakeMesh = new THREE.InstancedMesh(
          stakeG,
          this.track(std("#d5e68e", { emissive: new THREE.Color("#d5e68e"), emissiveIntensity: 0.55 })),
          Math.max(1, stakes.length),
        );
        const dm = new THREE.Object3D();
        stakes.forEach((p, k) => {
          dm.position.copy(p);
          dm.rotation.y = r() * 1.2 - 0.6;
          dm.updateMatrix();
          stakeMesh.setMatrixAt(k, dm.matrix);
        });
        stakeMesh.count = stakes.length;
        stakeMesh.castShadow = true;
        group.add(stakeMesh);

        // пни от расчистки — со спилом и годичными кольцами
        this.addStumps(
          group,
          [
            { x: -0.62, z: -1.2, r: 0.11, h: 0.12 },
            { x: 0.82, z: 1.2, r: 0.1, h: 0.1 },
            { x: -0.95, z: 1.12, r: 0.085, h: 0.08 },
          ],
          barkMat,
          ringMat,
        );

        // лесовод с мечом Колесова и ведром саженцев — идёт по несаженому ряду
        const worker = this.buildWorker();
        worker.position.set(0.5, 0, 0);
        worker.scale.setScalar(0.92);
        worker.rotation.y = 1.3;
        group.add(worker);
        const basket = this.buildBasket(S.seedling[0], trunkMat, crownMat);
        basket.position.set(0.95, 0.028, 0.5);
        basket.scale.setScalar(1.5);
        basket.rotation.y = 0.6;
        group.add(basket);
      }

      /* ---------- 03 молодой лес ---------- */
      if (i === 2) {
        const pts = jitterGrid(r, 6, 7, 0.22, 0.85).filter(() => r() > 0.14);
        const sp: Spec[] = [];
        const fi: Spec[] = [];
        const pi: Spec[] = [];
        const ce: Spec[] = [];
        pts.forEach((p) => {
          const k = r();
          if (k < 0.34) sp.push(spec(p, 0.55 + r() * 0.38, "#3f9a50", 0.8));
          else if (k < 0.66) fi.push(spec(p, 0.6 + r() * 0.4, "#2a8260", 0.8));
          else if (k < 0.84) pi.push(spec(p, 0.52 + r() * 0.3, "#4d9a62", 0.8));
          else ce.push(spec(p, 0.5 + r() * 0.26, "#2f8062", 0.8));
        });
        mk(sp, S.spruceMid, 0.4);
        mk(fi, S.fir, 0.3);
        mk(pi, S.pine, 0.32);
        mk(ce, S.cedar, 0.36);
        // единичные высокие сосны — растут быстрее ели и выходят в первый ярус
        const tall: Spec[] = jitterGrid(r, 2, 2, 0.55, 1).map((p) => spec(p, 0.95 + r() * 0.3, "#4d9a62", 0.9));
        mk(tall, S.pine, 0.34, false);
        this.scatter(group, moundGeo, 12, r, { color: "#5a9a52", scale: [0.1, 0.24], y: 0, mat: rockMat });
        // подлесок: молодые ели в просветах
        const under: Spec[] = jitterGrid(r, 5, 5, 0.2, 1)
          .filter(() => r() > (this.lite ? 0.8 : 0.55))
          .map((p) => spec(p, 0.34 + r() * 0.2, "#4aa45a", 1));
        mk(under, S.sapling, 0.28, false);
        this.scatter(group, tuftGeo, 90, r, { color: "#76a850", scale: [0.7, 1.4], y: 0 });
        this.scatter(group, juniper, 12, r, { color: "#4f8a70", scale: [0.12, 0.24], y: 0.01, mat: crownMat, shadows: true });
        this.scatter(group, lichenGeo, 14, r, { color: "#b9c6a6", scale: [0.07, 0.17], y: 0.004, mat: rockMat });
        this.scatter(group, rockGeo, 5, r, { color: "#8d9486", scale: [0.07, 0.15], y: 0.02, mat: rockMat, shadows: true });
        this.scatter(group, coneGeo, 16, r, { color: "#6b4a30", scale: [0.03, 0.055], y: 0.012, mat: rockMat });
        this.addStumps(group, [{ x: 0.85, z: 1.15, r: 0.08, h: 0.07 }], barkMat, ringMat);
      }

      /* ---------- 04 взрослый лес ---------- */
      if (i === 3) {
        const pts = jitterGrid(r, 4, 5, 0.36, 0.85).filter(() => r() > 0.12);
        const sl: Spec[] = [];
        const fi: Spec[] = [];
        const pi: Spec[] = [];
        const ce: Spec[] = [];
        pts.forEach((p) => {
          const k = r();
          if (k < 0.36) sl.push(spec(p, 1.5 + r() * 0.9, "#238a4c", 0.9));
          else if (k < 0.6) fi.push(spec(p, 1.6 + r() * 0.8, "#1a7556", 0.9));
          else if (k < 0.82) pi.push(spec(p, 1.9 + r() * 0.6, "#4a9a62", 0.9));
          else ce.push(spec(p, 1.25 + r() * 0.45, "#2a7c5e", 0.9));
        });
        mk(sl, S.spruceTall, 0.4);
        mk(fi, S.fir, 0.3);
        mk(pi, S.pine, 0.38);
        mk(ce, S.cedar, 0.45);
        this.scatter(group, moundGeo, 14, r, { color: "#4f8a4a", scale: [0.12, 0.28], y: 0, mat: rockMat });
        const under: Spec[] = jitterGrid(r, 5, 6, 0.2, 1)
          .filter(() => r() > (this.lite ? 0.85 : 0.6))
          .map((p) => spec(p, 0.4 + r() * 0.3, "#3f9a50", 1));
        mk(under, S.sapling, 0.3, false);
        this.scatter(group, tuftGeo, 70, r, { color: "#4f8a4c", scale: [0.7, 1.5], y: 0 });
        this.scatter(group, fernGeo, 16, r, { color: "#3f7a45", scale: [0.7, 1.3], y: 0.01 });
        this.scatter(group, juniper, 12, r, { color: "#3f7a62", scale: [0.13, 0.26], y: 0.01, mat: crownMat, shadows: true });
        this.scatter(group, lichenGeo, 22, r, { color: "#aab99a", scale: [0.07, 0.2], y: 0.004, mat: rockMat });
        this.scatter(group, rockGeo, 6, r, { color: "#7f8a7c", scale: [0.08, 0.18], y: 0.02, mat: rockMat, shadows: true });
        this.scatter(group, coneGeo, 20, r, { color: "#6b4a30", scale: [0.03, 0.055], y: 0.012, mat: rockMat });
        // упавший ствол
        const logGeo = this.track(new THREE.CylinderGeometry(0.07, 0.078, 0.78, 10));
        const log = new THREE.Mesh(logGeo, [barkMat, ringMat, ringMat]);
        log.rotation.z = Math.PI / 2;
        log.rotation.y = 0.35;
        log.position.set(0.1, 0.075, 1.12);
        log.castShadow = true;
        log.receiveShadow = true;
        group.add(log);
      }

      this.zones.push({ group, topMat, edgeMat, sets, hl: 0 });
    }
  }

  private scatter(
    group: THREE.Group,
    geo: THREE.BufferGeometry,
    n: number,
    r: Rand,
    o: { color: string; scale: [number, number]; y: number; mat?: THREE.Material; shadows?: boolean },
  ) {
    const mat = o.mat ?? this.track(std("#ffffff", { side: THREE.DoubleSide }));
    const m = new THREE.InstancedMesh(geo, mat, n);
    const d = new THREE.Object3D();
    for (let k = 0; k < n; k++) {
      d.position.set((r() - 0.5) * (ZW - 0.3), o.y, (r() - 0.5) * (ZD - 0.3));
      const s = lerp(o.scale[0], o.scale[1], r());
      d.scale.setScalar(s);
      d.rotation.set(0, r() * 6.28, 0);
      d.updateMatrix();
      m.setMatrixAt(k, d.matrix);
      m.setColorAt(k, tint(o.color, r, 0.05, 0.22, 0.14));
    }
    m.castShadow = !!o.shadows;
    m.receiveShadow = true;
    group.add(m);
  }

  private addStumps(
    group: THREE.Group,
    list: { x: number; z: number; r: number; h: number }[],
    bark: THREE.Material,
    ring: THREE.Material,
  ) {
    list.forEach((s) => {
      const geo = this.track(new THREE.CylinderGeometry(s.r, s.r * 1.12, s.h, 14));
      const m = new THREE.Mesh(geo, [bark, ring, bark]);
      m.position.set(s.x, s.h / 2, s.z);
      m.rotation.y = s.x * 7;
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    });
  }

  /**
   * Лесовод с мечом Колесова — инструментом ручной посадки лесных культур.
   * Пропорции взрослого человека (рост = 1, около 7,5 «голов»); поза задаётся точками,
   * положения локтей и коленей рассчитываются двухзвенным IK.
   */
  private buildWorker() {
    const g = new THREE.Group();
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    const UP = V(0, 1, 0);
    const sm = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
      this.track(new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...extra }));

    const skin = sm("#c9926d", { roughness: 0.7 });
    const vest = sm("#d3df4a", { roughness: 0.55, emissive: "#6b7a14", emissiveIntensity: 0.3 });
    const stripe = sm("#f4f5f0", { roughness: 0.3, metalness: 0.35, emissive: "#ffffff", emissiveIntensity: 0.18 });
    const shirt = sm("#34423a");
    const pants = sm("#3d4a55");
    const boot = sm("#2b1d15", { roughness: 0.7 });
    const helmet = sm("#f3f2ea", { roughness: 0.3 });
    const wood = sm("#9a7650");
    const steel = sm("#c6ced2", { roughness: 0.3, metalness: 0.85 });
    const dark = sm("#1c1511");

    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D = g) => {
      const m = new THREE.Mesh(this.track(geo), mat);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    const ball = (parent: THREE.Object3D, p: THREE.Vector3, rx: number, ry: number, rz: number, mat: THREE.Material) => {
      const m = add(new THREE.SphereGeometry(1, 20, 14), mat, parent);
      m.position.copy(p);
      m.scale.set(rx, ry, rz);
      return m;
    };
    /** Кость: конус между двумя точками (ra — у начала, rb — у конца). */
    const bone = (a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, mat: THREE.Material) => {
      const m = add(new THREE.CylinderGeometry(rb, ra, a.distanceTo(b), 14, 1), mat);
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
      return m;
    };
    /** Двухзвенный IK: возвращает точку среднего сустава и достижимый конец цепочки. */
    const ik = (S: THREE.Vector3, H: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3) => {
      const d = H.clone().sub(S);
      const len = Math.min(d.length(), l1 + l2 - 0.004);
      const dir = d.normalize();
      const a = (l1 * l1 - l2 * l2 + len * len) / (2 * len);
      const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
      const out = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
      return { mid: S.clone().addScaledVector(dir, a).addScaledVector(out, h), end: S.clone().addScaledVector(dir, len) };
    };

    /* туловище: жилет со сигнальными полосами, пояс, бёдра */
    const P = V(0, 0.52, -0.01);
    const N = V(0, 0.845, 0.1);
    const L = N.distanceTo(P);
    const lean = Math.atan2(N.z - P.z, N.y - P.y);
    const tg = new THREE.Group();
    tg.position.copy(P);
    tg.rotation.x = lean;
    g.add(tg);
    const lathe = (pts: [number, number][], mat: THREE.Material) => {
      const m = add(new THREE.LatheGeometry(pts.map(([r, u]) => new THREE.Vector2(r, u * L)), 36), mat, tg);
      m.scale.z = 0.74;
      return m;
    };
    lathe([[0.094, 0], [0.096, 0.062]], dark);
    lathe(
      [[0.097, 0.06], [0.098, 0.15], [0.097, 0.3], [0.108, 0.48], [0.122, 0.69], [0.127, 0.86], [0.107, 0.94], [0.058, 0.985], [0.04, 1]],
      vest,
    );
    lathe([[0.102, 0.155], [0.1015, 0.245]], stripe);
    lathe([[0.1152, 0.52], [0.1215, 0.61]], stripe);
    ball(tg, V(0, -0.012, 0), 0.094, 0.078, 0.07, pants);
    /** точка из системы туловища в систему фигуры */
    const fromTorso = (x: number, y: number, z: number) =>
      V(x, P.y + y * Math.cos(lean) - z * Math.sin(lean), P.z + y * Math.sin(lean) + z * Math.cos(lean));

    /* шея и голова в каске */
    const head = new THREE.Group();
    head.position.copy(N).add(V(0, 0.084, 0.012));
    head.rotation.x = 0.32;
    g.add(head);
    bone(N.clone().add(V(0, -0.012, 0)), head.position.clone().add(V(0, -0.03, -0.004)), 0.027, 0.025, skin);
    ball(head, V(0, 0, 0), 0.056, 0.068, 0.062, skin);
    ball(head, V(0, -0.012, 0.063), 0.011, 0.012, 0.011, skin);
    ball(head, V(-0.056, -0.006, 0.004), 0.013, 0.018, 0.012, skin);
    ball(head, V(0.056, -0.006, 0.004), 0.013, 0.018, 0.012, skin);
    const dome = add(new THREE.SphereGeometry(0.068, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2), helmet, head);
    dome.position.set(0, 0.012, -0.004);
    dome.scale.set(1.03, 0.92, 1.1);
    const brim = add(new THREE.CylinderGeometry(0.083, 0.086, 0.006, 30), helmet, head);
    brim.position.set(0, 0.014, 0.006);
    brim.rotation.x = 0.1;
    const crest = add(new THREE.BoxGeometry(0.016, 0.012, 0.07), helmet, head);
    crest.position.set(0, 0.07, -0.004);

    /* меч Колесова: узкий клинок в земле, длинное черенке — обе руки на рукояти */
    const B = V(0, -0.03, 0.4);
    const T = V(0, 0.7, 0.17);
    const toolLen = T.distanceTo(B);
    const hands = [0.94, 0.8].map((t) => B.clone().lerp(T, t));

    /* руки: плечо жилета, тёмный рукав, кисть на рукояти */
    [1, -1].forEach((side, i) => {
      const S = fromTorso(side * 0.117, 0.86 * L, 0.004);
      const H = hands[i];
      const wrist = H.clone().add(S.clone().sub(H).normalize().multiplyScalar(0.034));
      const { mid: E, end: W } = ik(S, wrist, 0.155, 0.145, V(side * 0.45, -0.3, -0.75));
      ball(g, S, 0.043, 0.043, 0.043, vest);
      bone(S, E, 0.035, 0.029, shirt);
      ball(g, E, 0.03, 0.03, 0.03, shirt);
      bone(E, W, 0.029, 0.023, shirt);
      ball(g, H, 0.031, 0.03, 0.033, skin);
    });

    /* ноги: одна нога впереди, ботинки стоят на почве */
    const feet: [number, THREE.Vector3][] = [
      [-1, V(-0.078, 0.045, 0.105)],
      [1, V(0.086, 0.045, -0.09)],
    ];
    for (const [side, A] of feet) {
      const J = V(side * 0.06, 0.515, -0.01);
      const { mid: K } = ik(J, A, 0.25, 0.245, V(0, 0.2, 1));
      bone(J, K, 0.06, 0.046, pants);
      ball(g, K, 0.047, 0.047, 0.047, pants);
      bone(K, A, 0.046, 0.033, pants);
      bone(A, V(A.x, 0.1, A.z), 0.034, 0.037, boot);
      ball(g, V(A.x, 0.033, A.z + 0.024), 0.041, 0.033, 0.078, boot);
    }

    /* сам инструмент */
    const tool = new THREE.Group();
    tool.position.copy(B);
    tool.rotation.x = Math.atan2(T.z - B.z, T.y - B.y);
    g.add(tool);
    const bl = 0.23;
    const shape = new THREE.Shape();
    shape.moveTo(-0.024, bl);
    shape.lineTo(-0.05, bl * 0.78);
    shape.quadraticCurveTo(-0.056, bl * 0.45, -0.02, bl * 0.16);
    shape.lineTo(0, 0);
    shape.lineTo(0.02, bl * 0.16);
    shape.quadraticCurveTo(0.056, bl * 0.45, 0.05, bl * 0.78);
    shape.lineTo(0.024, bl);
    shape.closePath();
    const bladeGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.004,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.005,
      bevelSegments: 1,
      curveSegments: 6,
    });
    bladeGeo.rotateY(Math.PI / 2);
    bladeGeo.translate(-0.002, 0, 0);
    add(bladeGeo, steel, tool);
    const socket = add(new THREE.CylinderGeometry(0.0125, 0.0125, 0.1, 12), steel, tool);
    socket.position.y = 0.22;
    const handle = add(new THREE.CylinderGeometry(0.0095, 0.0095, toolLen - 0.2, 10), wood, tool);
    handle.position.y = (toolLen + 0.2) / 2;
    ball(tool, V(0, toolLen, 0), 0.011, 0.011, 0.011, wood);
    // щель в почве от клинка
    const slit = add(new THREE.BoxGeometry(0.02, 0.006, 0.12), dark);
    slit.position.set(B.x, 0.002, B.z + 0.045);

    return g;
  }

  /** Плетёная посадочная корзина с саженцами — стоит впереди, у конца ряда. */
  private buildBasket(seedling: Geo, trunkMat: THREE.Material, crownMat: THREE.Material) {
    const g = new THREE.Group();
    const sm = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
      this.track(new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...extra }));
    const wicker = sm("#c2a878", { side: THREE.DoubleSide });
    const wickerDark = sm("#8a6f47");
    const steel = sm("#c6ced2", { roughness: 0.3, metalness: 0.85 });
    const dark = sm("#2a2118");
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
      const m = new THREE.Mesh(this.track(geo), mat);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
      return m;
    };
    add(new THREE.CylinderGeometry(0.062, 0.048, 0.1, 22, 1, true), wicker).position.y = 0.05;
    add(new THREE.CylinderGeometry(0.048, 0.048, 0.006, 22), dark).position.y = 0.004;
    // обручи плетения
    [
      [0.03, 0.0522],
      [0.06, 0.0564],
      [0.098, 0.0615],
    ].forEach(([y, r]) => add(this.track(new THREE.TorusGeometry(r, 0.0036, 6, 26).rotateX(Math.PI / 2)), wickerDark).position.y = y);
    const bail = add(this.track(new THREE.TorusGeometry(0.061, 0.0028, 6, 26, Math.PI)), steel);
    bail.position.y = 0.1;
    bail.rotation.x = 1.25;
    // саженцы с закрытой корневой системой, наклонены к краям
    const n = 8;
    const st = new THREE.InstancedMesh(seedling.trunk, trunkMat, n);
    const sc = new THREE.InstancedMesh(seedling.crown, crownMat, n);
    const d = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const a = i * 2.4;
      const rr = 0.018 + (i % 3) * 0.009;
      d.position.set(Math.cos(a) * rr, 0.04, Math.sin(a) * rr);
      d.rotation.set(Math.sin(a) * 0.4, i * 1.3, -Math.cos(a) * 0.4);
      d.scale.setScalar(0.16 + (i % 3) * 0.02);
      d.updateMatrix();
      st.setMatrixAt(i, d.matrix);
      sc.setMatrixAt(i, d.matrix);
      sc.setColorAt(i, new THREE.Color("#8fcc5c"));
    }
    for (const m of [st, sc]) {
      m.castShadow = true;
      m.frustumCulled = false;
      g.add(m);
    }
    return g;
  }

  private buildDroplets(group: THREE.Group, nozzleX: number[]) {
    const n = 90;
    const r = mulberry(55);
    const pos = new Float32Array(n * 3);
    const speed = new Float32Array(n);
    const dz = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = nozzleX[i % nozzleX.length] + (r() - 0.5) * 0.05;
      pos[i * 3 + 1] = 0.08 + r() * 0.4;
      pos[i * 3 + 2] = (r() - 0.5) * 0.1;
      speed[i] = 0.3 + r() * 0.3;
      dz[i] = (r() > 0.5 ? 1 : -1) * (0.07 + r() * 0.16);
    }
    const geo = this.track(new THREE.BufferGeometry());
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(
      geo,
      this.track(
        new THREE.PointsMaterial({
          size: 0.034,
          map: this.track(makeSoftTexture(32, 1)),
          color: 0xe3f6ff,
          transparent: true,
          opacity: 0.8,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
    );
    pts.frustumCulled = false;
    group.add(pts);
    this.drops = { geo, speed, dz, nx: nozzleX };
  }

  private buildFloor() {
    // тень монолита на «полу»
    const floor = new THREE.Mesh(
      this.track(new THREE.PlaneGeometry(60, 40)),
      this.track(new THREE.ShadowMaterial({ opacity: 0.45 })),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = FLOOR_Y;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const blob = new THREE.Mesh(
      this.track(new THREE.PlaneGeometry(15, 8.5)),
      this.track(
        new THREE.MeshBasicMaterial({
          map: this.track(makeSoftTexture(256, 0.85)),
          color: 0x000000,
          transparent: true,
          depthWrite: false,
        }),
      ),
    );
    blob.rotation.x = -Math.PI / 2;
    blob.position.set(0.4, FLOOR_Y + 0.002, 0);
    this.scene.add(blob);

    // годичные кольца на полу
    const N = 180;
    for (let k = 0; k < 11; k++) {
      const pts: number[] = [];
      const base = 5.3 + k * 0.95;
      const seed = k * 0.9 + 0.4;
      for (let a = 0; a < N; a++) {
        const th = (a / N) * Math.PI * 2;
        const w = 1 + 0.03 * Math.sin(th * 3 + seed) + 0.018 * Math.sin(th * 5 + seed * 1.7) + 0.01 * Math.sin(th * 9 + seed * 2.3);
        pts.push(Math.cos(th) * base * w * 1.12, 0, Math.sin(th) * base * w * 0.86);
      }
      const geo = this.track(new THREE.BufferGeometry());
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      const mat = this.track(new THREE.LineBasicMaterial({ color: 0xd5e68e, transparent: true, opacity: 0.3 * (1 - k / 13) }));
      const loop = new THREE.LineLoop(geo, mat);
      loop.position.set(0.3, FLOOR_Y + 0.004, 0);
      loop.userData.base = 0.3 * (1 - k / 13);
      loop.userData.k = k;
      this.scene.add(loop);
      this.rings.push(loop);
    }
  }

  private buildAtmosphere(soft: THREE.Texture) {
    // пыльца в световых лучах
    const n = 150;
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n * 3);
    const r = mulberry(4242);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (r() - 0.5) * 15;
      pos[i * 3 + 1] = -0.5 + r() * 5;
      pos[i * 3 + 2] = (r() - 0.5) * 7;
      seed[i * 3] = r() * 6.28;
      seed[i * 3 + 1] = 0.15 + r() * 0.3;
      seed[i * 3 + 2] = r() * 6.28;
    }
    this.dustSeed = seed;
    const geo = this.track(new THREE.BufferGeometry());
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.dust = new THREE.Points(
      geo,
      this.track(
        new THREE.PointsMaterial({
          size: 0.075,
          map: soft,
          color: 0xe6f2b4,
          transparent: true,
          opacity: 0.6,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
    );
    this.dust.frustumCulled = false;
    this.scene.add(this.dust);

    // низкая дымка вокруг основания
    for (let k = 0; k < 6; k++) {
      const mat = this.track(
        new THREE.SpriteMaterial({ map: soft, color: 0xcfe6d6, transparent: true, opacity: 0.13, depthWrite: false }),
      );
      const s = new THREE.Sprite(mat);
      const x = -5.6 + k * 2.3;
      s.position.set(x, FLOOR_Y + 0.55 + (k % 2) * 0.35, -1.6 + (k % 3) * 1.6);
      s.scale.set(7.5, 2.4, 1);
      this.scene.add(s);
      this.mists.push({ s, x, k });
    }
  }

  /* ---------- публичный API ---------- */
  setHighlight(i: number) {
    this.highlight = i;
    if (this.reduce) this.renderOnce();
  }
  setFocus(i: number) {
    this.focus = i;
    if (this.reduce) this.renderOnce();
  }
  setLayout(compact: boolean, anchorY: number) {
    this.compact = compact;
    this.anchorY = anchorY;
    if (this.w > 1) this.resize(this.w, this.h);
  }
  setReduceMotion(v: boolean) {
    this.reduce = v;
    if (v) {
      this.growT = 99;
      this.renderOnce();
    }
  }

  resize(w: number, h: number) {
    this.w = Math.max(1, w);
    this.h = Math.max(1, h);
    const dpr = Math.min(window.devicePixelRatio || 1, this.w < 700 ? 1.6 : 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.w, this.h, false);
    const a = this.w / this.h;
    this.camera.aspect = a;
    const vf = THREE.MathUtils.degToRad(this.camera.fov);
    const tanH = Math.tan(vf / 2) * a;
    const wantW = this.compact
      ? clamp(5.2 + (this.w - 390) / 90, 5.2, SLAB_W * 1.15)
      : a < 1.25
        ? SLAB_W * 1.34
        : SLAB_W * 1.98;
    const wantH = this.compact ? 4 : 6.6;
    this.follow = this.compact && wantW < SLAB_W * 0.92;
    this.baseR = Math.max(wantW / (2 * tanH), wantH / (2 * Math.tan(vf / 2)));
    this.shiftX = this.compact ? 0 : a < 1.25 ? 0.03 : 0.135;
    this.shiftY = this.compact ? clamp(this.anchorY - 0.5, -0.4, 0.45) : a < 1.25 ? 0.24 : 0.125;
    this.camera.setViewOffset(this.w, this.h, -this.w * this.shiftX, -this.h * this.shiftY, this.w, this.h);
    this.camera.updateProjectionMatrix();
    if (this.curR === 14) this.curR = this.baseR * 1.2;
    if (this.compact !== this.lastCompact) {
      this.lastCompact = this.compact;
      this.curR = this.baseR;
    }
    if (this.reduce || !this.running) this.renderOnce();
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    if (this.reduce) {
      this.renderOnce();
      return;
    }
    this.raf = requestAnimationFrame(this.frame);
  }
  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    cancelAnimationFrame(this.pending);
    this.pending = 0;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.stop();
    const host = this.o.host;
    host.removeEventListener("pointermove", this.onMove);
    host.removeEventListener("pointerdown", this.onDown);
    host.removeEventListener("pointerleave", this.onLeave);
    window.removeEventListener("pointerup", this.onUp);
    window.removeEventListener("pointercancel", this.onUp);
    this.o.canvas.removeEventListener("webglcontextlost", this.onContextLost);
    this.scene.traverse((obj) => {
      const m = obj as THREE.InstancedMesh;
      if (m.isInstancedMesh) m.dispose();
    });
    this.disposables.forEach((d) => d.dispose());
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  /* ---------- ввод ---------- */
  private interactive(e: Event) {
    return !!(e.target as HTMLElement | null)?.closest?.("a,button,input,select,textarea,[role=button]");
  }

  private toNdc(e: PointerEvent) {
    const r = this.o.canvas.getBoundingClientRect();
    return new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  }

  private pick(e: PointerEvent): number | null {
    this.raycaster.setFromCamera(this.toNdc(e), this.camera);
    const hit = this.raycaster.intersectObjects(this.hits, false)[0];
    return hit ? (hit.object.userData.zone as number) : null;
  }

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.stop();
    this.o.onLost?.();
  };

  private onMove = (e: PointerEvent) => {
    const r = this.o.host.getBoundingClientRect();
    this.ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    this.ptr.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    this.ptr.active = true;
    if (this.dragging) {
      const dx = e.clientX - this.lastX;
      this.lastX = e.clientX;
      this.moved += Math.abs(dx);
      this.dragYaw = clamp(this.dragYaw + dx * 0.0042, -0.9, 0.9);
    }
    if (e.pointerType === "mouse" && !this.dragging && !this.interactive(e)) {
      const z = this.pick(e);
      if (z !== this.hoverIdx) {
        this.hoverIdx = z;
        this.o.onHover(z);
      }
      this.o.host.style.cursor = z !== null ? "pointer" : "grab";
    }
    if (this.reduce) this.renderOnce();
  };
  private onDown = (e: PointerEvent) => {
    if (e.button !== 0 || this.interactive(e)) return;
    this.dragging = true;
    this.o.onInteract?.();
    this.lastX = e.clientX;
    this.moved = 0;
  };
  private onUp = (e: PointerEvent) => {
    if (!this.dragging) return;
    this.dragging = false;
    if (this.moved < 6 && !this.interactive(e)) {
      const z = this.pick(e);
      if (z !== null) this.o.onSelect(z);
    }
    if (this.reduce) this.renderOnce();
  };
  private onLeave = () => {
    this.ptr.active = false;
    if (this.hoverIdx !== null) {
      this.hoverIdx = null;
      this.o.onHover(null);
    }
  };

  /* ---------- цикл ---------- */
  private frame = (now: number) => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.wall += Math.min(1, (now - this.last) / 1000);
    this.last = now;
    this.growT = this.wall - 0.25;
    this.step(dt);
    this.renderer.render(this.scene, this.camera);
  };

  /** Статичный режим: любые изменения сливаются в один кадр на ближайший rAF. */
  private pending = 0;
  private renderOnce() {
    if (this.pending || !this.ready) return;
    this.pending = requestAnimationFrame(() => {
      this.pending = 0;
      this.step(1);
      this.renderer.render(this.scene, this.camera);
    });
  }

  private step(dt: number) {
    const reduce = this.reduce;
    const k = (rate: number) => (reduce ? 1 : 1 - Math.exp(-rate * dt));
    if (!reduce) {
      this.t += dt;
      if (this.growT > 0.1 && !this.grew) {
        this.grew = true;
        this.o.onGrow?.();
      }
    }

    this.treeTime.value = this.t;

    // камера
    const px = this.ptr.active ? this.ptr.x : 0;
    const py = this.ptr.active ? this.ptr.y : 0;
    this.yawP += ((reduce ? 0 : px * 0.17) - this.yawP) * k(2.6);
    this.pitchP += ((reduce ? 0 : py * 0.05) - this.pitchP) * k(2.6);
    if (!this.dragging) this.dragYaw -= this.dragYaw * k(0.9);

    const targetFocusX = this.follow ? zx(this.focus) : zx(this.focus) * 0.06;
    this.focusX += (targetFocusX - this.focusX) * k(3.2);
    const intro = reduce ? 1 : easeOutCubic(clamp((this.growT + 0.25) / 3.2, 0, 1));
    const zoom = this.follow ? [1, 1, 1.12, 1.42][this.focus] : 1;
    this.curR += (this.baseR * zoom - this.curR) * k(2.4);
    const R = this.curR;

    const idle = reduce || this.ptr.active || this.dragging ? 0 : Math.sin(this.t * 0.22) * 0.045;
    const yaw = -0.14 + idle + this.yawP + this.dragYaw;
    const el = 0.43 + this.pitchP;
    const tx = this.focusX;
    const ty = 0.62;
    this.camera.position.set(tx + R * Math.sin(yaw) * Math.cos(el), ty + R * Math.sin(el), R * Math.cos(yaw) * Math.cos(el));
    this.camera.lookAt(tx, ty, 0);

    // зоны
    for (let i = 0; i < this.zones.length; i++) {
      const z = this.zones[i];
      const want = i === this.highlight ? 1 : 0;
      z.hl += (want - z.hl) * k(6);
      z.group.position.y = z.hl * 0.17;
      z.topMat.emissiveIntensity = z.hl * 0.16;
      z.edgeMat.opacity = 0.13 + z.hl * 0.5;
      for (const s of z.sets) s.update(this.growT, this.t, !reduce);
    }

    // кольца на полу
    for (const ring of this.rings) {
      const kk = ring.userData.k as number;
      const m = ring.material as THREE.LineBasicMaterial;
      const pulse = reduce ? 1 : 0.65 + 0.35 * Math.sin(this.t * 0.9 - kk * 0.55);
      m.opacity = (ring.userData.base as number) * pulse * intro;
    }

    if (!reduce) {
      // пыльца
      const pos = this.dust.geometry.getAttribute("position") as THREE.BufferAttribute;
      const sd = this.dustSeed;
      for (let i = 0; i < pos.count; i++) {
        pos.setY(i, ((pos.getY(i) + 0.5 + sd[i * 3 + 1] * dt) % 5) - 0.5);
        pos.setX(i, pos.getX(i) + Math.sin(this.t * 0.3 + sd[i * 3]) * 0.002);
      }
      pos.needsUpdate = true;

      // капли полива
      if (this.drops) {
        const dp = this.drops.geo.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < dp.count; i++) {
          let y = dp.getY(i) - this.drops.speed[i] * dt;
          let z = dp.getZ(i) + this.drops.dz[i] * dt;
          let x = dp.getX(i);
          if (y < 0.075) {
            y = 0.49;
            z = (Math.random() - 0.5) * 0.04;
            x = this.drops.nx[i % this.drops.nx.length] + (Math.random() - 0.5) * 0.04;
          }
          dp.setXYZ(i, x, y, z);
        }
        dp.needsUpdate = true;
      }

      // дымка
      for (const m of this.mists) {
        m.s.position.x = m.x + Math.sin(this.t * 0.08 + m.k) * 0.9;
        (m.s.material as THREE.SpriteMaterial).opacity = (0.1 + 0.05 * Math.sin(this.t * 0.2 + m.k * 1.7)) * intro;
      }
    }

    // метки
    const pts: LabelPoint[] = [];
    for (let i = 0; i < 4; i++) {
      this.tmp.set(zx(i), TOP_H[i] + this.zones[i].group.position.y + 0.1, 0);
      this.tmp.project(this.camera);
      pts.push({
        x: (this.tmp.x * 0.5 + 0.5) * this.w,
        y: (-this.tmp.y * 0.5 + 0.5) * this.h,
        visible: this.tmp.z < 1,
      });
    }
    this.o.onLabels(pts, this.compact);
  }
}
