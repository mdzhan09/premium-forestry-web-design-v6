/**
 * Процедурные текстуры диорамы: всё рисуется на canvas при старте,
 * внешних файлов нет (быстро грузится, легко переносится в тему WordPress).
 */
import * as THREE from "three";

export type Rand = () => number;

export function mulberry(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ───────── шум ───────── */
export function h2(x: number, y: number, s: number) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}
export const h3 = (x: number, y: number, z: number, s = 0) => h2(Math.round(x * 400) + Math.imul(Math.round(z * 400), 9973), Math.round(y * 400), s);
export const hash1 = (n: number, s = 0) => h2(n, 7, s);

function vnoise(x: number, y: number, s: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = h2(ix, iy, s);
  const b = h2(ix + 1, iy, s);
  const c = h2(ix, iy + 1, s);
  const d = h2(ix + 1, iy + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x: number, y: number, s: number, oct = 4) {
  let sum = 0;
  let amp = 0.5;
  let f = 1;
  let norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * vnoise(x * f, y * f, s + i * 17);
    norm += amp;
    f *= 2;
    amp *= 0.5;
  }
  return sum / norm;
}

const clamp = (v: number, a = 0, b = 255) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
function tex(c: HTMLCanvasElement, aniso: number) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

/* ───────── срез почвы (передняя грань монолита) ───────── */
const LAYERS: { c: [number, number, number]; y: number; amp: number; f: number; ph: number }[] = [
  { c: [33, 25, 18], y: 17, amp: 2.5, f: 0.011, ph: 1.3 }, // подстилка
  { c: [58, 42, 30], y: 54, amp: 4, f: 0.007, ph: 2.1 }, // гумус
  { c: [186, 182, 166], y: 88, amp: 6, f: 0.005, ph: 0.4 }, // подзолистый горизонт
  { c: [128, 80, 46], y: 152, amp: 9, f: 0.004, ph: 3.3 }, // иллювиальный
  { c: [140, 124, 92], y: 9999, amp: 0, f: 0, ph: 0 }, // материнская порода
];

export function makeStrataTexture(
  CW: number,
  zones: { x0: number; x1: number; edge: string }[],
  aniso: number,
) {
  const CH = 256;
  const c = canvas(CW, CH);
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(CW, CH);
  const d = img.data;
  const r = mulberry(77);

  const bnd = new Float32Array(4);
  for (let x = 0; x < CW; x++) {
    for (let k = 0; k < 4; k++) {
      const L = LAYERS[k];
      bnd[k] =
        L.y +
        L.amp * (Math.sin(x * L.f * 6.283 + L.ph) * 0.6 + Math.sin(x * L.f * 14 + L.ph * 2) * 0.4) +
        (fbm(x * 0.02, k * 10, 5, 3) - 0.5) * L.amp;
    }
    for (let y = 0; y < CH; y++) {
      let k = 4;
      for (let q = 0; q < 4; q++) {
        if (y < bnd[q]) {
          k = q;
          break;
        }
      }
      let col = LAYERS[k].c;
      let rr = col[0];
      let gg = col[1];
      let bb = col[2];
      const nb = k < 4 ? bnd[k] - y : 99;
      const pb = k > 0 ? y - bnd[k - 1] : 99;
      if (nb < 1.8) {
        const t = 0.5 * (1 - nb / 1.8);
        const n = LAYERS[k + 1].c;
        rr = mix(rr, n[0], t);
        gg = mix(gg, n[1], t);
        bb = mix(bb, n[2], t);
      } else if (pb < 1.8) {
        const t = 0.5 * (1 - pb / 1.8);
        const p = LAYERS[k - 1].c;
        rr = mix(rr, p[0], t);
        gg = mix(gg, p[1], t);
        bb = mix(bb, p[2], t);
      }
      const m = (0.76 + 0.5 * fbm(x * 0.05, y * 0.11, 3, 3)) * (1 - 0.38 * Math.pow(y / CH, 2.2));
      const grain = (h2(x, y, 9) - 0.5) * 24;
      // светлый подзол — с пятнистостью
      const mott = k === 2 ? (fbm(x * 0.09, y * 0.2, 12, 2) - 0.5) * 36 : 0;
      const i = (y * CW + x) * 4;
      d[i] = clamp(rr * m + grain + mott);
      d[i + 1] = clamp(gg * m + grain + mott);
      d[i + 2] = clamp(bb * m + grain * 0.9 + mott);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // пластинчатые прожилки иллювиального горизонта
  ctx.lineCap = "round";
  for (let i = 0; i < 60; i++) {
    const x0 = r() * CW;
    const y0 = 100 + r() * 70;
    ctx.strokeStyle = `rgba(60,34,18,${0.12 + r() * 0.15})`;
    ctx.lineWidth = 0.6 + r() * 1.2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(x0 + 30, y0 + (r() - 0.5) * 8, x0 + 70, y0 + (r() - 0.5) * 10, x0 + 120 + r() * 80, y0 + (r() - 0.5) * 8);
    ctx.stroke();
  }
  // мицелий в гумусе
  for (let i = 0; i < 70; i++) {
    const x0 = r() * CW;
    const y0 = 22 + r() * 30;
    ctx.strokeStyle = `rgba(230,224,200,${0.1 + r() * 0.22})`;
    ctx.lineWidth = 0.5 + r() * 0.7;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(x0 + 10 + r() * 20, y0 + (r() - 0.5) * 12, x0 + 30 + r() * 50, y0 + (r() - 0.5) * 14);
    ctx.stroke();
  }
  // корни
  for (let i = 0; i < 110; i++) {
    const x0 = r() * CW;
    const y0 = 6 + r() * 14;
    const dx = (r() - 0.5) * 80;
    const dy = 34 + r() * 90;
    ctx.strokeStyle = `rgba(${22 + r() * 22},${14 + r() * 12},8,${0.6 + r() * 0.3})`;
    ctx.lineWidth = 0.7 + r() * 2.2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(x0 + (r() - 0.5) * 20, y0 + dy * 0.35, x0 + dx * 0.6, y0 + dy * 0.7, x0 + dx, y0 + dy);
    ctx.stroke();
    if (r() > 0.5) {
      ctx.lineWidth *= 0.5;
      ctx.beginPath();
      ctx.moveTo(x0 + dx * 0.5, y0 + dy * 0.55);
      ctx.quadraticCurveTo(x0 + dx * 0.8, y0 + dy * 0.6, x0 + dx * 0.5 + (r() - 0.5) * 60, y0 + dy * 0.95);
      ctx.stroke();
    }
  }
  // камни и галька
  const pal = ["#aaa38c", "#7f7765", "#5e5749", "#c9c2a9", "#8c7e66"];
  for (let i = 0; i < 560; i++) {
    const y = 100 + Math.pow(r(), 0.8) * 150;
    const x = r() * CW;
    const rx = 1.8 + Math.pow(r(), 2.2) * 9;
    const ry = rx * (0.55 + r() * 0.3);
    const a = r() * 3.14;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillStyle = pal[(r() * pal.length) | 0];
    ctx.strokeStyle = "rgba(10,8,5,0.45)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, 6.283);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.ellipse(-rx * 0.25, -ry * 0.3, rx * 0.5, ry * 0.35, 0, 0, 6.283);
    ctx.fill();
    ctx.restore();
  }
  // дёрн по верхней кромке — свой цвет у каждой зоны
  zones.forEach((z, zi) => {
    const rr = mulberry(500 + zi);
    ctx.fillStyle = z.edge;
    for (let x = Math.floor(z.x0); x < z.x1; x++) {
      const h = 6 + fbm(x * 0.07, zi, 7, 3) * 11;
      ctx.fillRect(x, 0, 1.2, h);
    }
    // стебельки
    for (let x = z.x0; x < z.x1; x += 2.2) {
      const h = 7 + fbm(x * 0.07, zi, 7, 3) * 11;
      ctx.beginPath();
      ctx.moveTo(x, h - 1);
      ctx.lineTo(x + 2.4, h - 1);
      ctx.lineTo(x + 1 + (rr() - 0.5) * 2, h + 3 + rr() * 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fillRect(z.x0, 0, z.x1 - z.x0, 1.6);
  });
  // затемнение к основанию (мягкая окклюзия)
  const g = ctx.createLinearGradient(0, 0, 0, CH);
  g.addColorStop(0, "rgba(0,0,0,0.0)");
  g.addColorStop(0.7, "rgba(0,0,0,0.05)");
  g.addColorStop(1, "rgba(0,0,0,0.38)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CW, CH);

  return tex(c, aniso);
}

/* ───────── верхняя поверхность зон ───────── */
export type TopKind = "gravel" | "soil" | "moss" | "forest";

export function makeTopTexture(kind: TopKind, aniso: number, seed = 1) {
  const W = 256;
  const H = 320;
  const c = canvas(W, H);
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(W, H);
  const d = img.data;
  const r = mulberry(seed * 131 + 7);

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const n1 = fbm(x * 0.0165, y * 0.0165, seed, 3);
      const n2 = fbm(x * 0.09, y * 0.09, seed + 9, 2);
      const gr = h2(x, y, seed + 3) - 0.5;
      let R = 0;
      let G = 0;
      let B = 0;
      if (kind === "gravel") {
        const m = 0.7 + 0.6 * n1;
        R = 94 * m + gr * 26;
        G = 91 * m + gr * 26;
        B = 80 * m + gr * 24;
      } else if (kind === "soil") {
        const m = 0.66 + 0.7 * n1;
        R = 114 * m + gr * 20;
        G = 82 * m + gr * 18;
        B = 54 * m + gr * 14;
      } else if (kind === "moss") {
        const t = smooth(clamp(n1 * 1.6 - 0.2, 0, 1));
        const m = 0.8 + 0.4 * n2;
        R = mix(34, 100, t) * m + gr * 14;
        G = mix(88, 140, t) * m + gr * 16;
        B = mix(48, 58, t) * m + gr * 10;
      } else {
        const moss = smooth(clamp((n1 - 0.45) * 4, 0, 1));
        const m = 0.8 + 0.45 * n2;
        const lr = mix(62, 26, moss);
        const lg = mix(46, 62, moss);
        const lb = mix(31, 40, moss);
        R = lr * m + gr * 14;
        G = lg * m + gr * 14;
        B = lb * m + gr * 10;
      }
      const i = (y * W + x) * 4;
      d[i] = clamp(R);
      d[i + 1] = clamp(G);
      d[i + 2] = clamp(B);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  ctx.lineCap = "round";

  if (kind === "gravel") {
    const pal = ["#b0aa98", "#7b766a", "#5a574e", "#c4bda8", "#8f897a"];
    for (let i = 0; i < 500; i++) {
      const x = r() * W;
      const y = r() * H;
      const rx = 1.2 + Math.pow(r(), 2) * 4.5;
      ctx.fillStyle = pal[(r() * pal.length) | 0];
      ctx.strokeStyle = "rgba(0,0,0,0.35)";
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, rx * 0.72, r() * 3, 0, 6.283);
      ctx.fill();
      ctx.stroke();
    }
  } else if (kind === "soil") {
    for (let i = 0; i < 300; i++) {
      const x = r() * W;
      const y = r() * H;
      const rx = 1.5 + Math.pow(r(), 2) * 6;
      ctx.fillStyle = r() > 0.5 ? "rgba(52,34,20,0.55)" : "rgba(168,128,90,0.4)";
      ctx.beginPath();
      ctx.ellipse(x, y, rx, rx * 0.7, r() * 3, 0, 6.283);
      ctx.fill();
    }
  } else if (kind === "moss") {
    for (let i = 0; i < 1700; i++) {
      const x = r() * W;
      const y = r() * H;
      const a = r() * 6.283;
      const l = 4 + r() * 8;
      ctx.strokeStyle = r() > 0.35 ? `rgba(176,210,104,${0.25 + r() * 0.3})` : `rgba(22,60,34,${0.3 + r() * 0.3})`;
      ctx.lineWidth = 0.7 + r() * 0.8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      ctx.stroke();
    }
    for (let i = 0; i < 30; i++) {
      ctx.fillStyle = "rgba(235,240,170,0.75)";
      ctx.beginPath();
      ctx.arc(r() * W, r() * H, 1 + r() * 1.5, 0, 6.283);
      ctx.fill();
    }
  } else {
    for (let i = 0; i < 1500; i++) {
      const x = r() * W;
      const y = r() * H;
      const a = r() * 6.283;
      const l = 6 + r() * 10;
      ctx.strokeStyle = r() > 0.3 ? `rgba(150,100,56,${0.25 + r() * 0.3})` : `rgba(20,14,9,${0.3 + r() * 0.3})`;
      ctx.lineWidth = 0.6 + r() * 0.7;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      ctx.stroke();
    }
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = "rgba(213,230,142,0.55)";
      ctx.beginPath();
      ctx.arc(r() * W, r() * H, 0.8 + r() * 1.3, 0, 6.283);
      ctx.fill();
    }
  }
  return tex(c, aniso);
}

/* ───────── спил пня: годичные кольца ───────── */
export function makeRingTexture(aniso: number) {
  const S = 256;
  const c = canvas(S, S);
  const ctx = c.getContext("2d")!;
  const r = mulberry(31);
  ctx.fillStyle = "#d3b183";
  ctx.fillRect(0, 0, S, S);
  const cx = S / 2 + 4;
  const cy = S / 2 - 3;
  const wob = (a: number, k: number) => 1 + 0.035 * Math.sin(a * 3 + k) + 0.02 * Math.sin(a * 5 + k * 1.7) + 0.012 * Math.sin(a * 9 + k * 2.3);
  for (let rad = 118, k = 0; rad > 3; rad -= 3 + r() * 4.5, k++) {
    ctx.beginPath();
    for (let a = 0; a <= 6.2832; a += 0.06) {
      const rr = rad * wob(a, k * 0.7);
      const x = cx + Math.cos(a) * rr;
      const y = cy + Math.sin(a) * rr;
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = `rgba(92,56,26,${0.35 + r() * 0.4})`;
    ctx.lineWidth = 0.7 + r() * 1.4;
    ctx.stroke();
  }
  // сердцевина и трещины
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 14);
  g.addColorStop(0, "rgba(70,40,18,0.9)");
  g.addColorStop(1, "rgba(70,40,18,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = "rgba(60,34,16,0.55)";
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    const a = r() * 6.283;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * (60 + r() * 55), cy + Math.sin(a) * (60 + r() * 55));
    ctx.stroke();
  }
  // кора по краю
  ctx.strokeStyle = "#3f2c1d";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, S / 2 - 1, 0, 6.283);
  ctx.stroke();
  return tex(c, aniso);
}

/* ───────── кассета питомника ───────── */
export function makeTrayTexture(cols: number, rows: number, aniso: number) {
  const cw = 32;
  const W = cols * cw;
  const H = rows * cw;
  const c = canvas(W, H);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#2a2a27";
  ctx.fillRect(0, 0, W, H);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const px = x * cw;
      const py = y * cw;
      ctx.fillStyle = "#3d3d39";
      ctx.beginPath();
      ctx.roundRect(px + 2, py + 2, cw - 4, cw - 4, 7);
      ctx.fill();
      const g = ctx.createRadialGradient(px + cw / 2, py + cw / 2, 1, px + cw / 2, py + cw / 2, cw * 0.46);
      g.addColorStop(0, "#2a1d12");
      g.addColorStop(1, "#150f09");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(px + 6, py + 6, cw - 12, cw - 12, 6);
      ctx.fill();
    }
  }
  return tex(c, aniso);
}

/* ───────── мягкое пятно (тени под деревьями, дымка) ───────── */
export function makeSoftTexture(size = 128, inner = 1) {
  const c = canvas(size, size);
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, `rgba(255,255,255,${inner})`);
  g.addColorStop(0.45, `rgba(255,255,255,${inner * 0.45})`);
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ───────── хвоя: помощники ───────── */
function strokeLine(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, v: number, w: number) {
  const g = clamp(v) | 0;
  ctx.strokeStyle = `rgb(${g},${g},${g})`;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

/** Хвоинки вдоль веточки по обе стороны (наклонены к вершине); на конце — пучок молодой светлой хвои. */
function needlesAlong(
  ctx: CanvasRenderingContext2D,
  r: Rand,
  x0: number,
  y0: number,
  ang: number,
  len: number,
  step: number,
  nl: [number, number],
  spread: number,
  v0: number,
  v1: number,
  w: number,
) {
  const dx = Math.cos(ang);
  const dy = Math.sin(ang);
  for (let d = 2; d <= len; d += step) {
    const px = x0 + dx * d;
    const py = y0 + dy * d;
    for (const side of [-1, 1]) {
      const a = ang + side * (spread + (r() - 0.5) * 0.45);
      const l = nl[0] + r() * (nl[1] - nl[0]);
      strokeLine(ctx, px, py, px + Math.cos(a) * l, py + Math.sin(a) * l, v0 + r() * (v1 - v0), w * (0.8 + r() * 0.5));
    }
  }
  for (let q = 0; q < 6; q++) {
    const a = ang + (q - 2.5) * 0.3;
    const l = nl[1] * 0.95;
    strokeLine(ctx, x0 + dx * len, y0 + dy * len, x0 + dx * len + Math.cos(a) * l, y0 + dy * len + Math.sin(a) * l, 200 + r() * 55, w * 1.15);
  }
}

/** Боковая ветка ели/пихты сверху: ось, пары побегов, вторичные веточки, мелкая хвоя. Ось по центру полосы. */
function drawSpray(ctx: CanvasRenderingContext2D, r: Rand, ox: number, oy: number, W: number, H: number) {
  const mid = oy + H / 2;
  ctx.lineCap = "round";
  strokeLine(ctx, ox + 6, mid, ox + W - 6, mid, 54, 11);
  const N = 40;
  const shoots: { x0: number; ang: number; len: number; side: number }[] = [];
  for (let i = 0; i < N; i++) {
    const t = (i + 0.5) / N;
    for (const side of [-1, 1]) {
      shoots.push({
        x0: ox + 10 + t * (W - 110),
        ang: side * (0.9 + (r() - 0.5) * 0.4),
        len: (1 - t * 0.86) * (H * 0.36) + 12 + r() * 14,
        side,
      });
    }
  }
  // тёмная «подложка» — плотный силуэт даже издали
  shoots.forEach((s) => strokeLine(ctx, s.x0, mid, s.x0 + Math.cos(s.ang) * s.len, mid + Math.sin(s.ang) * s.len, 62, 15));
  needlesAlong(ctx, r, ox + 8, mid, 0, W - 40, 2.6, [9, 15], 0.85, 100, 240, 1.5);
  shoots.forEach((s) => {
    strokeLine(ctx, s.x0, mid, s.x0 + Math.cos(s.ang) * s.len, mid + Math.sin(s.ang) * s.len, 46, 2.4);
    needlesAlong(ctx, r, s.x0, mid, s.ang, s.len, 2.4, [8, 12], 0.95, 92, 238, 1.3);
    for (let k = 0; k < 3; k++) {
      const d = s.len * (0.28 + 0.24 * k);
      const sx = s.x0 + Math.cos(s.ang) * d;
      const sy = mid + Math.sin(s.ang) * d;
      const sa = k === 1 ? s.ang + s.side * 0.55 : s.ang - s.side * 0.85;
      const sl = s.len * 0.34;
      strokeLine(ctx, sx, sy, sx + Math.cos(sa) * sl, sy + Math.sin(sa) * sl, 58, 8);
      needlesAlong(ctx, r, sx, sy, sa, sl, 2.5, [7, 10], 0.95, 92, 232, 1.2);
    }
  });
}

/** «Занавес»: свисающие вниз веточки ели. Верхний край — место крепления к ветке. */
function drawCurtain(ctx: CanvasRenderingContext2D, r: Rand, ox: number, oy: number, W: number, H: number) {
  ctx.lineCap = "round";
  strokeLine(ctx, ox, oy + 12, ox + W, oy + 12, 54, 28);
  const M = 72;
  const items: { x: number; ang: number; L: number }[] = [];
  for (let i = 0; i < M; i++) {
    items.push({
      x: ox + ((i + r() * 0.9) / M) * W,
      ang: Math.PI / 2 + (r() - 0.5) * 0.5,
      L: H * 0.3 + r() * H * 0.62,
    });
  }
  items.forEach((s) => strokeLine(ctx, s.x, oy + 6, s.x + Math.cos(s.ang) * s.L, oy + 6 + Math.sin(s.ang) * s.L, 62, 14));
  items.forEach((s) => {
    strokeLine(ctx, s.x, oy + 6, s.x + Math.cos(s.ang) * s.L, oy + 6 + Math.sin(s.ang) * s.L, 46, 2.2);
    needlesAlong(ctx, r, s.x, oy + 6, s.ang, s.L, 2.5, [8, 12], 0.9, 88, 230, 1.3);
    for (let k = 0; k < 3; k++) {
      const d = s.L * (0.22 + 0.24 * k);
      const sx = s.x + Math.cos(s.ang) * d;
      const sy = oy + 6 + Math.sin(s.ang) * d;
      const sa = s.ang + (k === 1 ? 0.6 : -0.75);
      const sl = s.L * 0.27;
      strokeLine(ctx, sx, sy, sx + Math.cos(sa) * sl, sy + Math.sin(sa) * sl, 58, 7);
      needlesAlong(ctx, r, sx, sy, sa, sl, 2.6, [7, 10], 0.9, 88, 226, 1.2);
    }
  });
}

/** Атлас хвои: верх — спрей ветки (v 0.5…1), низ — «занавес» веточек (v 0…0.5). */
export function makeFoliageAtlas(aniso: number) {
  const c = canvas(1024, 1024);
  const ctx = c.getContext("2d")!;
  const r = mulberry(1701);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 3, 1024, 506);
  ctx.clip();
  drawSpray(ctx, r, 0, 0, 1024, 512);
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 515, 1024, 506);
  ctx.clip();
  drawCurtain(ctx, r, 0, 512, 1024, 512);
  ctx.restore();
  const t = tex(c, aniso);
  t.premultiplyAlpha = false;
  return t;
}

/** Кисть длинной хвои вдоль сучка (сосна, кедр): ось слева, хвоя веером вперёд, форма — ланцет. */
export function makePlumeTexture(aniso: number) {
  const W = 512;
  const H = 256;
  const c = canvas(W, H);
  const ctx = c.getContext("2d")!;
  const r = mulberry(1702);
  const mid = H / 2;
  ctx.lineCap = "round";
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 2, W, H - 4);
  ctx.clip();
  const env = (d: number) => Math.pow(Math.sin(Math.PI * clamp(d / 490, 0.02, 0.98)), 0.75);
  // тёмное тело кисти
  ctx.fillStyle = "rgb(60,60,60)";
  ctx.beginPath();
  ctx.moveTo(6, mid);
  for (let d = 6; d <= 500; d += 10) ctx.lineTo(d, mid - env(d) * 52);
  for (let d = 500; d >= 6; d -= 10) ctx.lineTo(d, mid + env(d) * 52);
  ctx.closePath();
  ctx.fill();
  strokeLine(ctx, 6, mid, 500, mid, 50, 6);
  // хвоя: парами, веером вперёд; длиннее в середине кисти
  for (let d = 12; d <= 488; d += 2.1) {
    const e = env(d);
    for (const side of [-1, 1]) {
      for (let k = 0; k < 2; k++) {
        const a = side * (0.12 + Math.pow(r(), 0.8) * 1.0);
        const l = (18 + e * (50 + r() * 46)) * (0.75 + r() * 0.5);
        const x0 = d + (r() - 0.5) * 3;
        const x1 = x0 + Math.cos(a) * l;
        const y1 = mid + Math.sin(a) * l;
        const v = 84 + r() * 70;
        const mx = (x0 + x1) / 2;
        const my = mid + (y1 - mid) * 0.5 + (r() - 0.5) * 4;
        strokeLine(ctx, x0, mid, mx, my, v, 1.5 + r() * 0.5);
        strokeLine(ctx, mx, my, x1, y1, v + 55 + r() * 50, 1.3 + r() * 0.5);
      }
    }
  }
  // светлая «свеча» молодой хвои на конце
  for (let q = 0; q < 18; q++) {
    const a = (r() - 0.5) * 0.9;
    const l = 24 + r() * 26;
    strokeLine(ctx, 484, mid, 484 + Math.cos(a) * l, mid + Math.sin(a) * l, 190 + r() * 60, 1.8);
  }
  ctx.restore();
  const t = tex(c, aniso);
  t.premultiplyAlpha = false;
  return t;
}

/** Кора: серая карта — неровные вертикальные пластины и редкие трещины (цвет задают вершины ствола). */
export function makeBarkTexture(aniso: number) {
  const W = 128;
  const H = 256;
  const c = canvas(W, H);
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const n1 = fbm(x * 0.055, y * 0.014, 33, 4);
      const ridge = 1 - Math.abs(2 * n1 - 1);
      const fine = fbm(x * 0.22, y * 0.07, 41, 2);
      const v = 78 + 118 * Math.pow(ridge, 1.7) * (0.6 + 0.6 * fine) + (h2(x, y, 5) - 0.5) * 18;
      const i = (y * W + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = clamp(v);
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const r = mulberry(55);
  ctx.strokeStyle = "rgba(20,14,10,0.4)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 40; i++) {
    const x = r() * W;
    const y = r() * H;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (r() - 0.5) * 8, y + 6 + r() * 16);
    ctx.stroke();
  }
  const t = tex(c, aniso);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Табличка на передней грани монолита — как подпись у музейного макета. */
export function makePlaqueTexture(num: string, label: string) {
  const W = 512;
  const H = 72;
  const c = canvas(W, H);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "rgba(9,13,11,0.68)";
  ctx.beginPath();
  ctx.roundRect(2, 2, W - 4, H - 4, 14);
  ctx.fill();
  ctx.strokeStyle = "rgba(235,234,225,0.28)";
  ctx.lineWidth = 2;
  ctx.stroke();
  if ("letterSpacing" in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = "3px";
  ctx.textBaseline = "middle";
  ctx.font = '600 30px "JetBrains Mono Variable", ui-monospace, Menlo, monospace';
  ctx.fillStyle = "#d5e68e";
  ctx.fillText(num, 26, H / 2 + 1);
  ctx.fillStyle = "rgba(235,234,225,0.92)";
  ctx.fillText(label.toUpperCase(), 100, H / 2 + 1);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
