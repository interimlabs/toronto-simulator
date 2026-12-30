/**
 * What the shops of Kensington Market put out on the pavement: cartons of greens and fruit, sacks of beans and nuts, fish on ice, buckets of flowers, rails and walls of
 * clothes, striped awnings over all of it; at the kerb painted posts and blue concrete blocks with plants, on the road a labyrinth of chalk and paint.
 * Original city photos dated 2017–26 (docs/credits/kensington.md). All new work here uses 2026 images (docs/kensington.md). Front to -Z; the origin of what hangs on a wall is in the wall. Placed by tools/data/market.ts.
 */
import { m4, rng, type V2, type V3 } from '../../core/geo.ts';
import { defineMaterial } from '../../core/materials.ts';
import type { Kit, PropSpec } from './kit.ts';
import { text } from './lettering.ts';
import { P } from './mats.ts';

const TAU = Math.PI * 2;
type C3 = [number, number, number];
const flat = (n: string, color: C3, rough = 0.85, o: Record<string, unknown> = {}): number => defineMaterial(`mk.${n}`, { color, rough, ...o });
/** Cloth of awnings: the coloured stripes take the colour of the instance. */
const CLOTH = flat('cloth', [1, 1, 1], 0.88, { tint: true, translucent: 0.35 }), PALE = flat('cloth.pale', [0.86, 0.84, 0.78], 0.88, { translucent: 0.35 });
const CARTON = flat('carton', [0.56, 0.41, 0.26], 0.92), PRINTS = [flat('carton.green', [0.13, 0.36, 0.17]), flat('carton.white', [0.82, 0.81, 0.76]), flat('carton.blue', [0.12, 0.26, 0.5]), flat('carton.yellow', [0.82, 0.62, 0.12]), flat('carton.red', [0.6, 0.12, 0.09])];
const TURF = flat('turf', [0.05, 0.24, 0.09], 0.95), JUTE = flat('jute', [0.55, 0.43, 0.28], 0.96), ICE = flat('ice', [0.86, 0.91, 0.94], 0.66, { translucent: 0.4 }), FISH = flat('fish', [0.5, 0.55, 0.58], 0.64), SNAPPER = flat('fish.red', [0.72, 0.3, 0.25], 0.64), SALMON = flat('fish.salmon', [0.88, 0.42, 0.26], 0.7);
const LETTUCE = flat('lettuce', [0.35, 0.56, 0.14], 0.8, { translucent: 0.3 }), KALE = flat('kale', [0.09, 0.25, 0.09], 0.85), CABBAGE = flat('cabbage', [0.6, 0.71, 0.4], 0.72), REDCAB = flat('cabbage.red', [0.3, 0.1, 0.25], 0.7), BROCCOLI = flat('broccoli', [0.12, 0.3, 0.12], 0.95), CARROT = flat('carrot', [0.88, 0.35, 0.05], 0.72), RADISH = flat('radish', [0.74, 0.07, 0.17], 0.68), PEPPER = [flat('pepper.red', [0.68, 0.05, 0.03], 0.64), flat('pepper.yellow', [0.92, 0.64, 0.04], 0.64), flat('pepper.green', [0.1, 0.36, 0.06], 0.64)];
const BANANA = flat('banana', [0.92, 0.74, 0.12], 0.72), PLANTAIN = flat('plantain', [0.32, 0.45, 0.1], 0.74), PINE = flat('pineapple', [0.64, 0.42, 0.11], 0.88), CROWN = flat('pineapple.crown', [0.16, 0.33, 0.14], 0.8), MELON = flat('melon', [0.13, 0.32, 0.09], 0.66), COCO = flat('coconut', [0.3, 0.18, 0.1], 0.96), YAM = flat('yam', [0.44, 0.22, 0.14], 0.94), AVOCADO = flat('avocado', [0.12, 0.17, 0.06], 0.84);
const BULK = ([['rice', [0.86, 0.83, 0.74]], ['lentil', [0.72, 0.31, 0.1]], ['bean', [0.27, 0.07, 0.06]], ['pea', [0.5, 0.56, 0.2]], ['almond', [0.52, 0.3, 0.15]], ['corn', [0.87, 0.64, 0.16]], ['turmeric', [0.82, 0.49, 0.03]], ['paprika', [0.6, 0.13, 0.04]]] as [string, C3][]).map(([n, c]) => flat(`bulk.${n}`, c, 0.95));
const PETALS = ([['pink', [0.89, 0.32, 0.5]], ['yellow', [0.96, 0.76, 0.1]], ['white', [0.92, 0.91, 0.87]], ['violet', [0.4, 0.2, 0.6]], ['red', [0.74, 0.04, 0.07]], ['orange', [0.93, 0.42, 0.07]]] as [string, C3][]).map(([n, c]) => flat(`petal.${n}`, c, 0.9, { translucent: 0.4 })), STEM = flat('stem', [0.18, 0.36, 0.13], 0.9);
const WEAR = ([['rose', [0.86, 0.36, 0.48]], ['sky', [0.34, 0.6, 0.78]], ['lemon', [0.9, 0.78, 0.26]], ['brick', [0.62, 0.17, 0.1]], ['sea', [0.05, 0.4, 0.38]], ['lilac', [0.55, 0.42, 0.7]], ['black', [0.045, 0.045, 0.05]], ['cream', [0.82, 0.76, 0.64]], ['tan', [0.5, 0.31, 0.16]], ['denim', [0.15, 0.24, 0.4]], ['forest', [0.1, 0.24, 0.14]], ['orange', [0.86, 0.4, 0.08]]] as [string, C3][]).map(([n, c]) => flat(`wear.${n}`, c, 0.93));
/** Work wear that is meant to be seen, and its silver bands. */
const HIVIS = [flat('hivis.orange', [1, 0.3, 0.03], 0.85), flat('hivis.lime', [0.72, 0.95, 0.08], 0.85)], BAND = flat('hivis.band', [0.74, 0.76, 0.76], 0.65);
const BLOCK = flat('block', [0.09, 0.33, 0.62], 0.86, { tex: 'concrete', texSize: 1.4 }), BLOCKBAND = flat('block.band', [0.83, 0.87, 0.88], 0.86, { tex: 'concrete', texSize: 1.4 });
const POST = flat('post', [1, 1, 1], 0.8, { tint: true }), CHALK = flat('chalk', [0.74, 0.74, 0.71], 0.97, { noSnow: true }), CHALKBLUE = flat('chalk.blue', [0.34, 0.5, 0.66], 0.97, { noSnow: true }), CHALKGOLD = flat('chalk.gold', [0.74, 0.62, 0.28], 0.97, { noSnow: true });

/** A round thing with few triangles, upper side only: what lies in a carton shows no more. */
function lump(k: Kit, c: V3, r: V3, n = 7): void {
  const g = k.g, top = g.v([c[0], c[1] + r[1], c[2]], [0, 1, 0]), b = g.vertexCount; for (const [q, y] of [[0.74, 0.67], [1, 0]] as const) for (let i = 0; i < n; i++) { const a = (i / n) * TAU, x = Math.cos(a) * q, z = -Math.sin(a) * q, l = Math.hypot(x / r[0], y / r[1], z / r[2]); g.v([c[0] + x * r[0], c[1] + y * r[1], c[2] + z * r[2]], [x / r[0] / l, y / r[1] / l, z / r[2] / l]); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; g.tri(top, b + i, b + j); g.tri(b + i, b + n + i, b + n + j); g.tri(b + i, b + n + j, b + j); }
}
/** Open carton of w x d with its flaps folded in; `print` is the coloured band on its sides. */
function carton(k: Kit, w: number, h: number, d: number, print: number): void {
  if (!k.near) { k.mat(CARTON).slab(0, 0, h, 0, w, d, 0, k.mid ? 'y' : 'yY'); if (k.mid) k.mat(print).slab(0, h * 0.25, h * 0.72, 0, w + 0.008, d + 0.008, 0, 'yY'); return; }
  k.mat(CARTON); for (const s of [-1, 1]) k.box(s * (w / 2 - 0.004), h / 2, 0, 0.008, h, d, 0).box(0, h / 2, s * (d / 2 - 0.004), w, h, 0.008, 0); k.slab(0, 0, 0.01, 0, w, d, 0, 'y');
  k.mat(print).box(0, h * 0.48, -d / 2 - 0.0015, w * 0.94, h * 0.5, 0.003, 0).box(0, h * 0.48, d / 2 + 0.0015, w * 0.94, h * 0.5, 0.003, 0); for (const s of [-1, 1]) k.box(s * (w / 2 + 0.0015), h * 0.48, 0, 0.003, h * 0.5, d * 0.9, 0);
  k.front(0, h * 0.48, -d / 2 - 0.0035, (f) => f.mat(P.paper).print(-w * 0.3, h * 0.16, w * 0.6, h * 0.3, 2, w * 97)); k.mat(P.black); for (const s of [-1, 1]) k.box(s * (w / 2 + 0.0035), h * 0.86, 0, 0.002, 0.025, 0.09, 0);
}
type Goods = { m: number; r: number; long?: number; high?: number; kind?: 'leaf' | 'bunch' | 'pine' | 'hand' };
/** Heaps the goods over an area of w x d at height y. */
function heap(k: Kit, g: Goods, w: number, y: number, d: number, R: () => number): void {
  k.mat(g.m); if (!k.near) { k.box(0, y + g.r * 0.7, 0, w * 0.94, g.r * 1.5, d * 0.94, 0, 'y'); return; } k.box(0, y - 0.004, 0, w * 0.98, 0.008, d * 0.98, 0, 'yxXzZ');
  const l = (g.long ?? 1) * g.r, nx = Math.max(1, Math.floor(w / (l * 1.85))), nz = Math.max(1, Math.floor(d / (g.r * 1.85)));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const u = (i + 0.5 + (j % 2 && nx > 2 ? 0.2 : -0.05)) / nx - 0.5, v = (j + 0.5) / nz - 0.5, x = u * w * 0.94, z = v * d * 0.94, up = y + 0.05 * (1 - (2 * u) ** 2) * (1 - (2 * v) ** 2) + R() * 0.012;
    if (g.kind === 'leaf') { k.mat(g.m); for (let q = 0; q < 5; q++) { const a = q * 2.4 + R(), t = 0.35 * g.r; lump(k, [x + Math.cos(a) * t, up + q * 0.006, z + Math.sin(a) * t], [g.r * (0.5 + 0.35 * R()), g.r * (0.75 + 0.3 * R()), g.r * (0.5 + 0.35 * R())], 5); } }
    else if (g.kind === 'bunch') { k.mat(g.m); for (let q = 0; q < 4; q++) lump(k, [x - l * 0.3 + q * l * 0.08, up, z + (q - 1.5) * g.r * 0.42], [l * 0.7, g.r * 0.36, g.r * 0.24], 6); k.mat(KALE); lump(k, [x + l * 0.62, up + 0.004, z], [l * 0.5, g.r * 0.6, g.r * 0.9], 6); }
    else if (g.kind === 'pine') { k.mat(g.m).ball([x, up + g.r * 1.25, z], [g.r, g.r * 1.3, g.r], 9, 6).mat(CROWN); for (let q = 0; q < 6; q++) { const a = q * 1.05 + R(), t = g.r * 0.55; k.cyl([x, up + g.r * 2.3, z], [x + Math.cos(a) * t, up + g.r * (3.3 + 0.5 * R()), z + Math.sin(a) * t], 0.012, 0.002, 4, false); } }
    else if (g.kind === 'hand') { k.mat(g.m); for (let q = 0; q < 5; q++) { const o = (q - 2) * g.r * 0.55; k.tube(k.path(5, (t) => [x + o * (1 - 0.6 * t), up + 0.02 + 0.055 * Math.sin(t * Math.PI), z + (t - 0.5) * l * 1.7]), (t) => 0.019 * (0.45 + 0.75 * Math.sin(Math.min(1, t * 1.1 + 0.12) * Math.PI) ** 0.5), 5); } }
    else lump(k, [x, up, z], [l, g.r * (g.high ?? 1), g.r]);
  }
}
/** Price on a card, stuck into the goods. */
const price = (k: Kit, x: number, y: number, z: number, s: string, card = P.white): void => { if (!k.near) return; k.mat(card).box(x, y, z, 0.13, 0.09, 0.003, 0).mat(P.greyWood).box(x, y - 0.08, z + 0.003, 0.007, 0.12, 0.004, 0); k.front(x, y, z - 0.0025, (f) => { f.mat(card === P.white ? P.ink : P.paper); text(f, s, 0, -0.02, 0.046, { align: 'c', weight: 1.4 }); const o = s.indexOf('.'); if (o > 0) f.rect((o - (s.length - 1) / 2) * 0.046 - 0.0035, -0.02, 0.008, 0.008); }); };

/** Two sloping rows of cartons on a bench covered with green turf, full of `goods`; more of them on the ground before it. */
const stall = (goods: Goods[], seed: number): PropSpec => ({
  lodDist: [9, 30], maxDist: 170, solid: 0.5,
  build(k) {
    const W = 1.76, tilt = 0.3, R = rng(seed);
    k.mat(TURF).prism('x', [[-0.36, 0.02], [0.42, 0.02], [0.42, 0.8], [0.05, 0.68], [0.05, 0.56], [-0.36, 0.42]], -W / 2, W / 2); if (k.near) { k.mat(P.greyWood); for (const s of [-1, 1]) k.slab(s * (W / 2 + 0.02), 0, 0.84, 0.4, 0.045, 0.045, 0.003).slab(s * (W / 2 + 0.02), 0, 0.46, -0.34, 0.045, 0.045, 0.003); k.box(0, 0.36, -0.372, W, 0.14, 0.02, 0.003); }
    for (let row = 0; row < 2; row++) for (let c = 0; c < 4; c++) { const i = row * 4 + c, g = goods[i % goods.length]!, x = -W / 2 + 0.22 + c * 0.44; k.at(m4.mul(m4.translate(x, row ? 0.75 : 0.5, row ? 0.23 : -0.16), m4.rotX(-tilt)), (q) => { if (q.mid) carton(q, 0.42, 0.13, 0.4, PRINTS[(i * 3 + seed) % PRINTS.length]!); heap(q, g, 0.4, 0.11, 0.38, R); price(q, 0.07 - (c % 2) * 0.13, 0.27, -0.12, `${1 + ((i * 5 + seed) % 5)}.${i % 2 ? '99' : '49'}`, i % 3 === 1 ? P.red : P.white); }); }
    if (k.mid) for (let c = 0; c < 3; c++) k.move(-0.58 + c * 0.58 + (R() - 0.5) * 0.05, 0, -0.62, (q) => { carton(q, 0.5, 0.24, 0.36, PRINTS[(c + seed) % PRINTS.length]!); heap(q, goods[(c * 2 + 5) % goods.length]!, 0.48, 0.2, 0.34, R); }, (R() - 0.5) * 0.14);
  },
});
export const mk_greens = stall([{ m: LETTUCE, r: 0.085, kind: 'leaf' }, { m: PEPPER[0]!, r: 0.045, high: 1.1 }, { m: KALE, r: 0.075, kind: 'leaf' }, { m: CARROT, r: 0.05, long: 2, kind: 'bunch' }, { m: CABBAGE, r: 0.088 }, { m: PEPPER[1]!, r: 0.045, high: 1.1 }, { m: BROCCOLI, r: 0.07, kind: 'leaf' }, { m: RADISH, r: 0.045, long: 1.8, kind: 'bunch' }, { m: REDCAB, r: 0.08 }, { m: PEPPER[2]!, r: 0.044, high: 1.1 }], 3);
export const mk_tropic = stall([{ m: BANANA, r: 0.075, long: 1.3, kind: 'hand' }, { m: PINE, r: 0.07, kind: 'pine' }, { m: AVOCADO, r: 0.036, long: 1.35 }, { m: COCO, r: 0.058 }, { m: PLANTAIN, r: 0.075, long: 1.3, kind: 'hand' }, { m: MELON, r: 0.12, long: 1.25 }, { m: YAM, r: 0.04, long: 2.2 }, { m: PINE, r: 0.07, kind: 'pine' }], 8);

/** Cartons as they came off the van, stacked at the wall or the kerb. */
export const mk_cartons: PropSpec = {
  lodDist: [10, 32], maxDist: 170, solid: 0.45,
  build(k) {
    const R = rng(12); for (const [x, z, n, w] of [[-0.3, 0.05, 4, 0.5], [0.29, 0.02, 3, 0.52], [0.02, -0.42, 1, 0.5]] as const) for (let i = 0; i < n; i++) k.move(x + (R() - 0.5) * 0.05, i * 0.245, z + (R() - 0.5) * 0.04, (q) => { carton(q, w, 0.24, 0.36, PRINTS[(i * 2 + Math.round(x * 10) + 9) % PRINTS.length]!); if (i === n - 1) heap(q, n === 1 ? { m: CABBAGE, r: 0.08 } : n === 3 ? { m: LETTUCE, r: 0.08, kind: 'leaf' } : { m: CARTON, r: 0.02, long: 3 }, w * 0.95, 0.19, 0.34, R); }, (R() - 0.5) * 0.22);
  },
};
/** Sacks with rolled rims before a shop for spices, beans and nuts. */
export const mk_sacks: PropSpec = {
  lodDist: [10, 32], maxDist: 170, solid: 0.45,
  build(k) {
    const R = rng(5); if (k.mid) k.mat(P.greyWood).slab(0, 0.05, 0.09, 0, 1.76, 0.92, 0.003).slab(-0.7, 0, 0.05, 0, 0.09, 0.9, 0).slab(0.7, 0, 0.05, 0, 0.09, 0.9, 0);
    for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) { const x = -0.66 + i * 0.44, z = row ? 0.22 : -0.22, h = (row ? 0.62 : 0.42) + R() * 0.03, r = 0.185, m = BULK[(row * 4 + i) % BULK.length]!; k.mat(JUTE).turn(x, z, [[r * 0.86, 0.09], [r * 1.06, 0.14], [r * 1.08, h * 0.6], [r, h - 0.03], [r * 1.07, h], [r * 1.02, h + 0.025], [r * 0.9, h + 0.005]], k.pick(14, 8, 5)); k.mat(m).dome([x, h - 0.012, z], [0, 1, 0], r * 0.92, 0.05, 14, 2); price(k, x + 0.03, h + 0.13, z - 0.06, `${2 + ((i * 3 + row) % 6)}.${i % 2 ? '99' : '50'}`); if (k.near && (i + row) % 3 === 0) k.mat(P.stainless).cyl([x - 0.06, h + 0.05, z], [x - 0.11, h + 0.14, z + 0.08], 0.008, 0.008, 6).ball([x - 0.04, h + 0.035, z - 0.03], [0.045, 0.03, 0.05], 8, 5); }
  },
};
/** Bed of ice with whole fish, on trestles. */
export const mk_fish: PropSpec = {
  lodDist: [9, 30], maxDist: 170, solid: 0.5,
  build(k) {
    const W = 1.8, R = rng(31), tilt = 0.24; k.mat(P.stainless); for (const s of [-1, 1]) for (const z of [-0.36, 0.36]) if (k.mid) k.cyl([s * (W / 2 - 0.06), 0, z], [s * (W / 2 - 0.06), z > 0 ? 0.86 : 0.7, z], 0.018, 0.018, 8);
    k.at(m4.mul(m4.translate(0, 0.76, 0), m4.rotX(-tilt)), (q) => {
      q.mat(P.stainless).box(0, 0, 0, W, 0.03, 0.86, 0.004); for (const s of [-1, 1]) q.box(0, 0.05, s * 0.43, W, 0.1, 0.012, 0).box(s * W / 2, 0.05, 0, 0.012, 0.1, 0.86, 0); q.mat(ICE).box(0, 0.045, 0, W - 0.02, 0.07, 0.84, 0, 'y'); if (!q.mid) { q.mat(FISH).box(-0.3, 0.09, 0, 0.9, 0.03, 0.6, 0, 'y'); return; }
      for (let i = 0; i < 13; i++) { const x = -W / 2 + 0.12 + i * 0.13, m = i < 5 ? FISH : i < 8 ? SNAPPER : i < 10 ? SALMON : FISH; q.move(x + (R() - 0.5) * 0.02, 0.085, (R() - 0.5) * 0.05, (f) => { f.mat(m); if (i >= 8 && i < 10) { for (const z of [-0.22, 0, 0.22]) f.box(0, 0.015, z, 0.11, 0.03, 0.19, 0.008); return; } for (const z of [-0.2, 0.2]) { const l = 0.17 + R() * 0.02; f.ball([0, 0.012, z], [0.042, 0.022, l], 8, 6); if (f.near) { f.prism('y', [[0, z + l * 0.86], [-0.045, z + l * 1.28], [0, z + l * 1.17], [0.045, z + l * 1.28]], 0.008, 0.013); f.mat(P.white).dome([0.02, 0.03, z - l * 0.72], [0.3, 1, 0], 0.008, 0.003, 8, 1).mat(m); } } }, (R() - 0.5) * 0.16 + 0.12); }
      if (q.near) { q.mat(ICE); for (let i = 0; i < 90; i++) q.box((R() - 0.5) * (W - 0.08), 0.084 + R() * 0.012, (R() - 0.5) * 0.8, 0.02 + R() * 0.02, 0.014, 0.02 + R() * 0.015, 0, 'y'); } for (const [i, s] of (['11.99', '14.99', '9.99'] as const).entries()) price(q, -0.55 + i * 0.52, 0.2, 0.3, s);
    });
  },
};
/** Buckets of cut flowers on two steps. */
export const mk_flowers: PropSpec = {
  lodDist: [10, 32], maxDist: 170, solid: 0.45,
  build(k) {
    const R = rng(44); k.mat(P.greyWood).slab(0, 0, 0.3, 0.22, 1.7, 0.4, 0.003);
    for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) { const x = -0.63 + i * 0.42, z = row ? 0.22 : -0.2, y = row ? 0.3 : 0, m = PETALS[(i * 2 + row * 3) % PETALS.length]!; k.mat(i % 2 ? P.charcoal : P.galv).turn(x, z, [[0.1, y], [0.135, y + 0.29], [0.142, y + 0.3], [0.125, y + 0.285]], k.pick(14, 8, 5)); if (!k.mid) { k.mat(m).ball([x, y + 0.48, z], [0.18, 0.13, 0.18], 6, 4); continue; }
      k.plant('grass', x, y + 0.24, z, 0.34, k.pick(3, 2, 1), i, 0.15); const n = k.pick(17, 7, 1); for (let q = 0; q < n; q++) { const a = q * 2.4, t = 0.17 * Math.sqrt((q + 0.5) / n), h = y + 0.5 + 0.1 * R() - t * 0.35, b: V3 = [x + Math.cos(a) * t, h, z + Math.sin(a) * t]; if (k.near) k.mat(STEM).cyl([x + Math.cos(a) * 0.05, y + 0.25, z + Math.sin(a) * 0.05], b, 0.004, 0.004, 3, false); k.mat(m); const s = (0.028 + 0.014 * R()) * k.pick(1, 1.7, 1); lump(k, b, [s, s * 0.8, s], 6); } }
  },
};

/** One piece of clothing that hangs from (0, 0): shoulders along x, length `h`, flared by `flare`; sleeves of length `arm`. */
function garment(k: Kit, m: number, h: number, flare: number, arm: number, a: number, band = false): void {
  k.mat(m); const sh = 0.215, d = 0.055;
  if (!k.near) { k.prism('z', [[-0.07, 0], [-sh, -0.055], [-sh * 0.86, -0.3], [-sh * flare, -h], [sh * flare, -h], [sh * 0.86, -0.3], [sh, -0.055], [0.07, 0]], -d * 0.7, d * 0.7); }
  else k.g.surface(24, 9, (u, v): V3 => { const t = u * TAU, s = Math.min(1, v / 0.1), w = (0.07 + (sh - 0.07) * s ** 0.7) * (v < 0.1 ? 1 : v < 0.42 ? 1 - 0.14 * ((v - 0.1) / 0.32) : 0.86 + (flare - 0.86) * ((v - 0.42) / 0.58) ** 1.2), f = Math.max(0, v - 0.35), wave = 1 + f * (0.5 * Math.sin(6 * t + a) + 0.25 * Math.sin(9 * t - a)); return [Math.sin(t) * w, -h * v - 0.05 * s * Math.abs(Math.sin(t)) ** 2, -Math.cos(t) * d * (0.5 + 0.5 * s) * wave * (1 + 0.5 * f)]; });
  if (arm && k.mid) for (const s of [-1, 1]) k.tube(k.path(4, (t) => [s * (sh - 0.02 + 0.075 * t), -0.075 - arm * t, 0.012 * Math.sin(a + t * 3)]), (t) => 0.056 - 0.014 * t, 8);
  if (band && k.mid) { k.mat(BAND); for (const y of [-0.3, -0.46]) k.box(0, y, 0, sh * 1.85, 0.05, d * 2.35, 0.01); for (const s of [-1, 1]) k.box(s * 0.11, -0.17, 0, 0.05, 0.24, d * 2.3, 0.01); }
  if (k.near) k.mat(P.black).cyl([0, -0.01, 0], [0, 0.075, 0], 0.0025, 0.0025, 4, false);
}
/** A bar before the wall under the awning with clothes that face the street, one beside the other. */
const wall = (n: number, seed: number, one: (i: number, R: () => number) => Parameters<typeof garment> extends [Kit, ...infer Q] ? Q : never): PropSpec => ({
  lodDist: [11, 36], maxDist: 170, solid: 0,
  build(k) { const R = rng(seed), W = 1.8, y = 2.34; k.mat(P.wornIron).cyl([-W / 2, y, -0.16], [W / 2, y, -0.16], 0.012, 0.012, 7); if (k.mid) for (const s of [-1, 1]) k.cyl([s * (W / 2 - 0.05), y, 0], [s * (W / 2 - 0.05), y, -0.17], 0.01, 0.01, 6); for (let i = 0; i < n; i++) { const q = one(i, R); k.move(-W / 2 + ((i + 0.5) * W) / n, y - 0.07, -0.16 - (i % 2) * 0.05, (f) => garment(f, ...q), (R() - 0.5) * 0.5); } },
});
export const mk_dresses = wall(5, 6, (i, R) => [WEAR[[0, 4, 2, 5, 11][i]!]!, 0.95 + R() * 0.18, 1.35 + R() * 0.3, i % 2 ? 0 : 0.16, R() * 6]);
export const mk_jackets = wall(5, 9, (i, R) => [WEAR[[9, 8, 6, 10, 3][i]!]!, 0.66 + R() * 0.1, 0.95, 0.5, R() * 6]);
export const mk_tees = wall(6, 14, (i, R) => [WEAR[[6, 1, 7, 3, 2, 6][i]!]!, 0.66 + R() * 0.05, 0.9, 0.17, R() * 6]);
export const mk_hivis = wall(5, 21, (i, R) => [i === 3 ? WEAR[9]! : HIVIS[i % 2]!, 0.68 + R() * 0.06, 0.95, i % 2 ? 0 : 0.5, R() * 6, i !== 3]);
/** Rail on wheels with bright clothes: shirts of silk, dresses, a few coats. */
const clothingRail = (palette: number[], seed: number): PropSpec => ({
  lodDist: [9, 30], maxDist: 170, solid: 0.5,
  build(k) {
    const L = 1.6, H = 1.62, R = rng(seed); k.mat(P.wornIron); for (const s of [-1, 1]) { k.cyl([s * L / 2, 0.08, 0], [s * L / 2, H, 0], 0.014, 0.014, 8).tube([[s * L / 2, 0.07, -0.25], [s * L / 2, 0.07, 0.25]], 0.014, 6, true); } k.cyl([-L / 2 - 0.05, H, 0], [L / 2 + 0.05, H, 0], 0.014, 0.014, 8);
    const n = k.pick(21, 16, 7); for (let i = 0; i < n; i++) { const x = -L / 2 + 0.07 + ((i + 0.5) * (L - 0.14)) / n, long = R() < 0.45 ? 1.02 + R() * 0.2 : 0.7 + R() * 0.14, a = R() * 6; k.at(m4.mul(m4.translate(x, H - 0.06, 0), m4.rotY(Math.PI / 2 + (R() - 0.5) * 0.24)), (q) => { q.mat(palette[Math.floor(R() * palette.length)]!); const w = 0.21, t = ((L - 0.14) / n) * 0.46; if (!q.near) { q.prism('z', [[-0.05, 0], [-w, -0.06], [-w - 0.02, -long], [w + 0.02, -long], [w, -0.06], [0.05, 0]], -t, t); return; }
      q.g.surface(16, 6, (u, v): V3 => { const p = u * TAU, s = Math.min(1, v / 0.12), f = Math.max(0, v - 0.2); return [Math.sin(p) * (0.05 + (w - 0.05) * s ** 0.7) * (1 + 0.12 * f), -long * v - 0.05 * s * Math.sin(p) ** 2, -Math.cos(p) * t * (0.5 + 0.5 * s) * (1 + f * (0.5 * Math.sin(5 * p + a) + 0.3 * Math.sin(3 * p - a)))]; }); q.mat(P.black).cyl([0, 0, 0], [0, 0.075, 0], 0.0025, 0.0025, 4, false); }); }
  },
});
export const mk_rail = clothingRail(WEAR, 27);
/** V4 at Lost Boys and Lola. Indigo, faded blue, khaki and neutral shirts. */
const denim = [6, 9, 1, 9, 7, 10, 6, 8, 9, 9, 7, 6, 8, 7].map(i => WEAR[i]!);
export const mk_denim = clothingRail(denim, 38);
export const mk_linen = clothingRail([WEAR[0]!, WEAR[4]!, PRINTS[1]!, ...denim], 56);
/** Table with folded jeans, hats, boots and boxes of bits and pieces. */
export const mk_table: PropSpec = {
  lodDist: [9, 30], maxDist: 170, solid: 0.5,
  build(k) {
    const R = rng(63), W = 1.7; k.mat(P.greyWood); k.plank(0, 0.72, 0, W, 0.035, 0.78, 1); if (k.mid) for (const s of [-1, 1]) for (const z of [-0.33, 0.33]) k.slab(s * (W / 2 - 0.07), 0, 0.71, z, 0.045, 0.045, 0.003);
    for (let i = 0; i < 3; i++) for (let j = 0; j < k.pick(6, 3, 1); j++) { const n = k.pick(6, 3, 1); k.mat(WEAR[[9, 9, 6, 9, 8, 10][(i * 2 + j) % 6]!]!).box(-0.64 + i * 0.33, 0.74 + ((j + 0.5) * 0.21) / n, -0.16, 0.27 + R() * 0.02, 0.2 / n, 0.34, 0.012); } if (!k.mid) return;
    for (let i = 0; i < 4; i++) { const x = 0.32 + (i % 2) * 0.32, z = i < 2 ? -0.2 : 0.17, m = WEAR[[8, 7, 6, 3][i]!]!; k.mat(m).turn(x, z, [[0.165, 0.745], [0.17, 0.752], [0.095, 0.765], [0.088, 0.85], [0.05, 0.868], [0, 0.86]], 18).mat(P.black).cyl([x, 0.768, z], [x, 0.79, z], 0.097, 0.095, 18, false); }
    for (let i = 0; i < 4; i++) { const x = -0.7 + i * 0.22; k.mat(WEAR[i < 2 ? 8 : 6]!); for (const o of [-0.045, 0.045]) { k.box(x + o, 0.045, -0.2, 0.08, 0.09, 0.25, 0.02).cyl([x + o, 0.07, -0.12], [x + o, 0.34, -0.11], 0.047, 0.055, 10); } } k.move(0.5, 0, -0.05, (q) => carton(q, 0.5, 0.26, 0.4, PRINTS[1]!)); if (k.near) { k.mat(P.paper).slab(-0.31, 0.95, 1.13, -0.02, 0.3, 0.005, 0); k.front(-0.31, 1.03, -0.024, (f) => { f.mat(P.red); text(f, '2 FOR', 0, 0.015, 0.05, { align: 'c', weight: 1.5 }); f.mat(P.ink); text(f, '$30', 0, -0.065, 0.065, { align: 'c', weight: 1.7 }); }); k.mat(P.greyWood).slab(-0.31, 0.74, 0.96, -0.012, 0.012, 0.008, 0); }
  },
};

/** Striped awning, 2.4 m wide, on two struts: several stand side by side. Its cloth begins 2.78 m up at the wall. */
const awning = (deep: number, striped: boolean): PropSpec => ({
  lodDist: [14, 45], maxDist: 260, solid: 0,
  build(k) {
    const W = 2.4, n = striped ? k.pick(12, 12, 6) : k.pick(6, 3, 1), rows = k.pick(4, 2, 1), y0 = 2.78, fall = 0.55, top = (t: number): V2 => [-0.02 - deep * t, y0 - fall * t - 0.035 * Math.sin(Math.PI * t)], front = top(1), g = k.g, nz = -fall / Math.hypot(fall, deep), ny = deep / Math.hypot(fall, deep);
    for (let c = 0; c < n; c++) {
      k.mat(striped && c % 2 ? PALE : CLOTH); const xa = -W / 2 + (W * c) / n, xb = -W / 2 + (W * (c + 1)) / n, val = 0.22; for (let r = 0; r < rows; r++) { const a = top(r / rows), b = top((r + 1) / rows), v = [g.v([xa, a[1], a[0]], [0, ny, nz]), g.v([xb, a[1], a[0]], [0, ny, nz]), g.v([xb, b[1], b[0]], [0, ny, nz]), g.v([xa, b[1], b[0]], [0, ny, nz])]; g.tri(v[0]!, v[1]!, v[2]!); g.tri(v[0]!, v[2]!, v[3]!); const u = v.map((_, i) => { const p = [[xa, a], [xb, a], [xb, b], [xa, b]][i] as [number, V2]; return g.v([p[0], p[1][1] - 0.004, p[1][0]], [0, -ny, -nz]); }); g.tri(u[0]!, u[2]!, u[1]!); g.tri(u[0]!, u[3]!, u[2]!); }
      const steps = k.pick(6, 3, 1), base = g.vertexCount; for (const s of [1, -1]) for (let i = 0; i <= steps; i++) { const x = xa + ((xb - xa) * i) / steps, h = val * (0.72 + 0.28 * Math.sin((i / steps) * Math.PI)); g.v([x, front[1], front[0] - 0.002 * s], [0, 0, -s]); g.v([x, front[1] - h, front[0] - 0.002 * s - 0.01], [0, 0, -s]); } for (let i = 0; i < steps; i++) { const q = base + i * 2, p = q + (steps + 1) * 2; g.tri(q, q + 2, q + 3); g.tri(q, q + 3, q + 1); g.tri(p, p + 3, p + 2); g.tri(p, p + 1, p + 3); }
    }
    if (!k.mid) return; k.mat(P.wornIron).cyl([-W / 2, front[1], front[0] + 0.012], [W / 2, front[1], front[0] + 0.012], 0.013, 0.013, 6); for (const s of [-1, 1]) k.cyl([s * (W / 2 - 0.02), front[1], front[0] + 0.02], [s * (W / 2 - 0.02), 2.05, 0], 0.012, 0.012, 6);
  },
});
export const mk_awning = awning(1.55, true), mk_awning_plain = awning(1.35, false), mk_awning_small = awning(1.05, true);

/** Wooden post at the kerb of Baldwin Street, painted by hand: every one in its own colours. */
const post = (seed: number): PropSpec => ({
  lodDist: [14, 45], maxDist: 150, solid: 0.09,
  build(k) {
    const R = rng(seed), H = 1.02, r = 0.062, seg = k.pick(16, 8, 5); let y = 0; const cols = [POST, PALE, WEAR[Math.floor(R() * WEAR.length)]!, POST, PETALS[Math.floor(R() * PETALS.length)]!, WEAR[1 + Math.floor(R() * 4)]!];
    for (let i = 0; y < H - 0.02; i++) { const h = Math.min(H - y, 0.06 + R() * 0.2); k.mat(cols[(i + seed) % cols.length]!).turn(0, 0, [[r, y], [r, y + h]], seg); if (k.near && h > 0.14) { k.mat(cols[(i + seed + 2) % cols.length]!); for (let q = 0; q < 5; q++) { const a = (q / 5) * TAU; k.dome([Math.sin(a) * (r - 0.0015), y + h / 2, Math.cos(a) * (r - 0.0015)], [Math.sin(a), 0, Math.cos(a)], 0.024, 0.004, 10, 1); } } y += h; }
    k.mat(POST).turn(0, 0, [[r, H], [r * 0.8, H + 0.03], [0, H + 0.045]], seg);
  },
});
export const mk_post_a = post(1), mk_post_b = post(2), mk_post_c = post(4);
/** Blue concrete block with a pale band and a box of plants, as they close off the curb-lane cafés. */
export const mk_block: PropSpec = {
  lodDist: [15, 45], maxDist: 240, solid: 0.55,
  build(k) {
    const W = 1.8, D = 0.6; k.mat(BLOCK).slab(0, 0.09, 0.5, 0, W, D, 0.03, 'Y'); if (k.mid) for (const s of [-1, 1]) k.slab(s * (W / 2 - 0.3), 0, 0.09, 0, 0.56, D, 0.01); k.mat(BLOCKBAND).slab(0, 0.5, 0.62, 0, W, D, 0, 'yY').mat(BLOCK).slab(0, 0.62, 0.76, 0, W, D, 0.03, 'y');
    for (const s of [-1, 1]) { k.mat(P.charcoal).slab(s * 0.42, 0.76, 0.98, 0, 0.72, 0.34, 0.01); const n = k.pick(5, 3, 1); for (let i = 0; i < n; i++) k.plant(i % 2 ? 'accent' : 'boxwood', s * 0.42 - 0.26 + ((i + 0.5) * 0.52) / n, 0.95, 0, k.pick(0.34, 0.42, 0.7), k.pick(3, 2, 2), i * 1.3, 0.2); }
  },
};
/** Seven rings of a labyrinth, chalk and paint on the asphalt, 7.2 m across. Lies flat; the origin is its middle. */
export const mk_labyrinth: PropSpec = {
  lodDist: [30, 60], maxDist: 130, solid: 0,
  build(k) {
    k.at(m4.mul(m4.translate(0, 0.007, 0), m4.rotX(-Math.PI / 2)), (q) => {
      for (let i = 0; i < 7; i++) { const r = 0.55 + i * 0.44, gap = 0.36 / r, a = -Math.PI / 2 + (i % 2 ? -0.5 : 0.5) / r; q.mat(i === 6 ? CHALKBLUE : CHALK).ring(0, 0, r - 0.032, r + 0.032, 0, 64, a + gap, a + TAU - gap); }
      q.mat(CHALK); for (const [x, y0, y1] of [[-0.24, -3.19, -1.87], [0.24, -2.75, -0.99], [0, -3.6, -2.31]] as const) q.stroke([[x, y0], [x, y1]], 0.06); q.mat(CHALKGOLD).dot(0, 0, 0.16).ring(0, 0, 0.24, 0.28, 0, 24); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; q.dot(Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0.055, 0.0005, 10); }
    });
  },
};

/** Faded, layered pavement art in the junction seen in K10–K13.
 * The colours and location come from the photographs. The small flowers
 * and incomplete rings are original, without names or written graffiti. */
const pastels = ([[.61, .361, .325], [.314, .476, .565], [.56, .492, .296], [.322, .506, .455], [.594, .438, .504], [.602, .582, .545]] as C3[])
  .map((c, i) => flat('petal.' + i, c, .975, { tex: 'asphalt_worn' }));
export const mk_pavement: PropSpec = {
  lodDist: [24, 51], maxDist: 94, solid: 0,
  build(k) {
    const rand = rng(2871);
    k.at(m4.mul(m4.translate(0, .008, 0), m4.rotX(-Math.PI / 2)), q => {
      for (let j = 0; j < 33; ++j) {
        const x = 9.8 * (rand() - .5), y = 4.42 * (rand() - .5), r = .18 + .64 * rand();
        const a = rand() * TAU, lift = .00013 * j;
        if (!k.mid && r < .53) continue;
        q.mat(pastels[j % pastels.length]!);
        for (let i = 0; i < 3; ++i) q.ring(x, y, r * .874, r, lift, 9, a + i * TAU / 3, a + (i + .86) * TAU / 3);
        if (k.mid) {
          q.mat(pastels[(j + 1) % pastels.length]!).ring(x, y, r * .211, r * .331, lift, 13);
          if (k.near) for (let i = 0; i < 6; ++i) {
            const b = a + TAU * i / 6;
            q.ring(x + Math.cos(b) * r * .57, y + Math.sin(b) * r * .57, r * .132, r * .227, lift, 9);
          }
        }
      }
    });
  },
};

/** Low timber planters in the forecourts beside Fitzroy Terrace. V3–V4. */
export const mk_windowbox: PropSpec = {
  lodDist: [16, 39], maxDist: 111, solid: .571,
  build(k) {
    const rand = rng(149);
    k.mat(P.greyWood).slab(0, 0, .393, 0, 1.487, .487, .016);
    k.mat(P.slat);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++) k.slab(0, .128 * j + .032, .128 * j + .149, side * .254, 1.576, .034, .006);
      for (const end of [-1, 1]) k.slab(end * .776, .012, .434, side * .252, .069, .069, .007);
    }
    k.mat(P.greyWood).slab(0, .41, .448, 0, 1.636, .589, .009);
    k.mat(P.charcoal).slab(0, .446, .456, 0, 1.499, .459, 0);
    const n = k.pick(9, 5, 3);
    for (let i = 0; i < n; i++) {
      const x = -.756 + (i + .5) * 1.51 / n, z = (rand() - .5) * .221;
      k.plant(i % 3 ? 'grass' : 'boxwood', x, .451, z, k.pick(.477, .573, .69), k.pick(3, 2, 2), rand() * 3.14, .2);
      if (!k.mid) continue;
      const t = .69 + rand() * .147;
      k.mat(STEM).cyl([x, .452, z], [x + .04, t, z], .006, .004, 4);
      k.mat(PETALS[i % 4 === 1 ? 1 : 5]!);
      lump(k, [x + .04, t, z], [.057, .065, .057], 6);
    }
  },
};

/** Two separate paintings. Small, worn yellow spiral on Kensington (V2),
 * two lines of lettering below a crown of leaves by the Garden Car (K39, S8). Both sit above the asphalt, below a shoe or a tyre. */
export const mk_spiral: PropSpec = {
  lodDist: [24, 55], maxDist: 104, solid: 0,
  build(k) {
    k.at(m4.mul(m4.translate(0, .008, 0), m4.rotX(-Math.PI / 2)), q => {
      q.mat(CHALKGOLD);
      const n = k.pick(289, 178, 87);
      const arc: V2[] = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n, a = 4.72 * TAU * t, r = .071 + 1.534 * t + .018 * Math.sin(a * 3);
        arc.push([r * Math.cos(a), r * Math.sin(a)]);
        if (i === n || (k.mid && (i + 27) % 61 === 0)) {
          if (arc.length > 1) q.stroke(arc, .057);
          arc.length = 0;
        }
      }
    });
  },
};
// S8. The words are hand painted across the lane. Keep the letters broad
// enough to read from the opposite sidewalk and break up the baseline a bit.
const peppermint = flat('chalk.mint', [.459, .741, .663], .96, { noSnow: true });
const blush = flat('chalk.pink', [.821, .471, .571], .96, { noSnow: true });
const capitals: Record<string, V2[][]> = {
  K: [[[.055,1],[.055,0]], [[.918,1],[.103,.493],[.917,0]]],
  E: [[[.972,1],[.082,.973],[.063,.04],[.935,0]], [[.079,.51],[.82,.525]]],
  N: [[[.044,0],[.08,1],[.952,.019],[.953,1]]],
  S: [[[.906,.905],[.686,1],[.314,.978],[.094,.856],[.069,.716],[.211,.565],[.78,.421],[.941,.289],[.903,.165],[.684,.036],[.323,0],[.06,.109]]],
  I: [[[.107,1],[.893,1]], [[.5,1],[.5,0]], [[.1,0],[.913,.021]]],
  G: [[[.891,.891],[.607,1],[.266,.967],[.091,.813],[.051,.462],[.109,.17],[.391,.023],[.701,.027],[.904,.153],[.91,.467],[.593,.464]]],
  T: [[[0,1],[1,.99]], [[.495,.969],[.501,0]]],
  O: [[[.418,.007],[.195,.086],[.073,.296],[.065,.723],[.24,.938],[.56,1],[.84,.912],[.94,.676],[.89,.25],[.714,.058],[.39,.007]]],
  m: [[[.023,0],[.024,.629],[.216,.69],[.419,.597],[.473,.031]], [[.416,.566],[.682,.702],[.898,.59],[.969,.034]]],
  a: [[[.781,.542],[.488,.703],[.193,.612],[.083,.368],[.169,.096],[.439,.025],[.772,.23]], [[.842,.689],[.764,.115],[.977,.015]]],
  r: [[[.214,0],[.163,.716]], [[.183,.466],[.524,.706],[.87,.689]]],
  k: [[[.109,1],[.077,0]], [[.837,.728],[.195,.356],[.94,0]]],
  e: [[[.113,.272],[.895,.451],[.829,.628],[.592,.724],[.27,.671],[.092,.474],[.098,.239],[.302,.095],[.613,.053],[.96,.162]]],
  t: [[[.454,1],[.414,.159],[.638,.014],[.915,.094]], [[.075,.707],[.902,.723]]],
};
export const mk_market_letters: PropSpec = {
  lodDist: [20, 43], maxDist: 110, solid: 0,
  build(k) {
    k.at(m4.mul(m4.translate(0, .009, 0), m4.rotX(-Math.PI / 2)), q => {
      // Facing west. Positive local X is north along Augusta.
      const p = (x: number, y: number): V2 => [-y, x];
      const word = (str: string, pitch: number, h: number, base: number, lower: boolean) => {
        for (const [i, c] of Array.from(str).entries()) {
          const x = (i - str.length / 2) * pitch, y = base + .037 * Math.sin(4 * i) - .013 * x * x;
          q.mat(lower ? peppermint : i % 3 === 1 ? blush : CHALK);
          for (const line of capitals[c]!)
            q.stroke(line.map(([u, v]) => p(x + pitch * (.08 + .777 * u) + .06 * v, y + h * v)), lower ? .081 : .065);
        }
      };
      word('KENSINGTON', .551, .842, -.129, false);
      word('market', .639, .873, -1.228, true);
      for (let i = 0; i < 12; i++) {
        const x = (i - 5.5) * .471, y = 1.008 - .014 * x * x;
        const pt = (a: number, b: number) => p(x + a * (i < 6 ? 1 : -1), y + b);
        q.mat(i % 3 === 0 ? peppermint : CHALK);
        q.stroke([pt(.128, 0), pt(-.085, .065), pt(-.202, .26), pt(-.166, .541), pt(.046, .402), pt(.148, .228)], .044, 0, true);
        if (q.mid) {
          q.stroke([pt(.163, -.05), pt(.009, .251), pt(-.145, .505)], .034, .0008);
          if (q.near) for (const v of [.115, .236]) {
            q.stroke([pt(.081 - v * .58, v), pt(-.149, v + .08)], .027, .0009);
          }
        }
      }
    });
  },
};

/** Planters flanking the stone steps under Bungalow's gable. */
export const mk_boxwood: PropSpec = {
  lodDist: [15, 31], maxDist: 79, solid: .336,
  build(k) {
    k.mat(P.charcoal).turn(0, 0, [[.181, .014], [.203, .04], [.308, .302], [.31, .351], [.277, .351], [.257, .29]], 19);
    k.mat(P.soil).cyl([0, .235, 0], [0, .327, 0], .277, .269, 17);
    k.mat(TURF); lump(k, [0, .533, 0], [.357, .314, .359], 10);
    k.plant('boxwood', 0, .281, 0, .723, k.pick(6, 4, 2), 1.7, .1);
  },
};

const mint = flat('garden.mint', [.095, .606, .542], .52);
const teal = flat('garden.teal', [.047, .352, .341], .56);
const lime = flat('garden.lime', [.499, .705, .392], .64);
const rose = flat('garden.rose', [.788, .437, .562], .62);
const sky = flat('garden.sky', [.18, .608, .69], .63);
const wheat = flat('garden.wheat', [.774, .68, .443], .82);
const gardenPaint = [rose, teal, mint, lime, sky, teal, lime, wheat, teal, mint, sky, lime];

const pine = flat('garden.pine', [.035, .26, .251], .54);
const lilac = flat('garden.lilac', [.694, .546, .765], .61);
const jade = flat('garden.jade', [.18, .752, .663], .61);
const plum = flat('garden.plum', [.487, .197, .338], .57);
const ivory = flat('garden.ivory', [.9, .91, .806], .6);
const flow = [pine, sky, teal, jade, rose, pine, lime, mint, wheat, pine, teal, sky, mint, plum, lime, mint, lilac];

/** An irregular band of paint fitted to a panel. Shared boundary samples
 * let the base colours touch without any tubes or seams sticking out. */
function rivulets(k: Kit, n: number, rows: number, seed: number,
  map: (u: number, v: number) => V3, flip: boolean, colours: number[]) {
  const R = rng(seed), shift = R() * 5;
  const field = (i: number, j: number): V3 => {
    const h = j / rows;
    const w = .212 * Math.sin(i * 1.737 + j * 1.26) + .247 * Math.cos(shift + j * 1.659 + i * .32);
    return map(i <= 0 ? 0 : i === n ? 1 : (i + w) / n, h);
  };
  let left = Array.from({ length: rows + 1 }, (_, j) => field(0, j));
  for (let i = 0; i < n; ++i) {
    const right = left.map((_, j) => field(i + 1, j)), limit = R() * rows;
    k.mat(colours[Math.floor(R() * colours.length)]!);
    for (let j = 0; j < rows; ++j) {
      if (j === Math.floor(limit) && i % 4 !== 0)
        k.mat(colours[(i * 7 + j) % colours.length]!);
      const a = left[j]!, b = right[j]!, c = right[j + 1]!, d = left[j + 1]!;
      if (flip) k.g.quad(a, d, c, b);
      else k.g.quad(a, b, c, d);
    }
    left = right;
  }
}

/** The written side windows are sheet metal over the old glass, painted
 * right up to the seals. Separate strips at the shoulder and rubbing rail. */
function paintSides(k: Kit, side: number, axle: number) {
  const face = (x: number, u: number, y: number): V3 => [x * side, y, u];
  const seed = 7390 + side;
  // The arch lip carries its own trim. Stop the stripes above the tyres.
  rivulets(k, k.near ? 88 : 38, k.near ? 10 : 4, seed, (u, h) => {
    const z = 4.398 * (u - .5), at = Math.abs(Math.abs(z) - axle);
    const y = at > .448 ? .256 : .382 + Math.sqrt(Math.max(0, .431 ** 2 - at * at));
    return face(.895, z, y + h * (.823 - y));
  }, side > 0, flow);
  rivulets(k, k.near ? 54 : 27, k.near ? 9 : 4, seed + 3, (u, h) => {
    const z = -.927 + u * 2.357;
    const top = Math.min(1.463, 1.463 + (z + .365) * .905, 1.463 - (z - .933) * 1.031);
    return face(.882, z, .917 + h * (top - .917));
  }, side > 0, [mint, sky, jade, lime, teal, mint, sky, rose, jade, lime, mint, wheat]);
  const pt = (z: number, y: number): V3 => face(.898, z, y);
  const seal = (ring: V2[]) => k.mat(pine).tube(ring.map(([z, y]) => pt(z, y)), .011, 5);
  seal([[-1.062, .903], [-.403, 1.428], [-.303, 1.474], [.312, 1.474], [.345, .899], [-1.062, .903]]);
  seal([[.312, 1.474], [.898, 1.474], [1.007, 1.418], [1.535, .887], [.344, .9]]);
  seal([[-.873, .887], [-.859, .298], [-.799, .259], [.344, .259], [.345, .899]]);
  seal([[.344, .259], [.843, .259], [.978, .353], [1.004, .621], [1.248, .794], [1.449, .85]]);
  for (const z of [-axle, axle]) {
    const arc: V3[] = [];
    for (let i = 0; i <= 20; ++i) {
      const a = i * Math.PI / 20;
      arc.push(pt(z + .423 * Math.cos(a), .37 + .394 * Math.sin(a)));
    }
    k.mat(teal).tube(arc, .018, 6);
  }
  for (const [a, b] of [[-2.29, -1.81], [-.946, .948], [1.81, 2.238]] as const) {
    k.mat(pine).tube([pt(a, .429), pt(b, .429)], .021, 6);
    k.mat(mint).tube([pt(a, .45), pt(b, .45)], .009, 5);
  }
  // A mirror only on the driver's side and a small label in the rear window.
  if (side < 0) {
    k.mat(mint).box(-.97, .957, .997, .231, .104, .131, .033);
    k.mat(teal).box(-1.012, .956, .927, .144, .07, .015, .006);
    k.mat(jade).box(-.894, 1.153, -.369, .009, .195, .376, 0);
  }
  for (const z of [-.722, .452]) {
    k.mat(pine).box(.912 * side, .778, z, .036, .056, .161, .012);
    k.mat(teal).box(.931 * side, .789, z, .02, .028, .15, .008);
  }
}

/** Back panel, opening under the boot lip and rain of colour running
 * over both bumpers. The July image shows the whole end painted over. */
function trunk(k: Kit) {
  const rear = [teal, plum, rose, mint, teal, lilac, sky, jade, teal, wheat];
  k.mat(pine).box(0, .626, -2.38, 1.637, .257, .053, .019);
  k.mat(mint).box(0, .832, -2.157, 1.759, .089, .524, .033);
  k.mat(teal).box(0, .646, -2.411, .416, .21, .053, .009);
  k.mat(pine).box(0, .652, -2.443, .309, .16, .012, .005);
  k.mat(mint).box(0, .976, -1.911, 1.702, .281, .049, .021);
  for (const s of [-1, 1]) {
    k.mat(rose).box(s * .534, .639, -2.408, .572, .194, .039, .02);
    if (k.mid) {
      rivulets(k, k.near ? 12 : 7, k.near ? 5 : 3, 501 + s, (u, v) =>
        [s * .534 + (u - .5) * .546, .551 + v * .172, -2.43], true, rear);
      k.mat(mint).box(s * .534, .707, -2.432, .541, .014, .006, 0);
    }
  }
  if (!k.mid) return;
  rivulets(k, k.near ? 29 : 14, k.near ? 6 : 3, 322, (u, v) =>
    [(u - .5) * 1.661, .872 + v * .236, -1.938], true, [wheat, mint, sky, lilac, teal, lime, jade]);
  rivulets(k, k.near ? 29 : 14, k.near ? 6 : 3, 322, (u, v) =>
    [(u - .5) * 1.682, .879, -2.381 + v * .431], true, rear);
  if (k.near) k.at(m4.mul(m4.translate(0, .882, -2.278), m4.rotX(-Math.PI / 2)), q => {
    q.mat(ivory); text(q, 'KENSINGTON', 0, -.077, .148, { weight: 1.23, align: 'c', narrow: 1.07 });
  });
}

/** The summer Garden Car. Painted steel over the side windows, soil up to
 * the sills, and a raised bed where the windscreen used to be. K39–40.
 * Reinterpret the flowing bands and little blossoms in mesh colours. */
export const mk_garden_car: PropSpec = {
  lodDist: [17, 46], maxDist: 136, solid: 1,
  build(k) {
    const rand = rng(3286), axle = 1.382;
    const lower: V2[] = [[-2.376, .391], [-2.376, .722], [-2.265, .806], [-1.207, .895],
      [.947, .913], [2.22, .838], [2.347, .726], [2.342, .326], [2.208, .226]];
    for (const z of [axle, -axle]) {
      lower.push([z + .407, .219]);
      const n = k.pick(12, 7, 5);
      for (let i = 0; i <= n; i++) lower.push([z + .406 * Math.cos(Math.PI * i / n), .368 + .375 * Math.sin(Math.PI * i / n)]);
      lower.push([z - .406, .219]);
    }
    lower.push([-2.236, .219]);
    k.mat(teal).prism('x', lower, -.892, .892, { bevel: .021 });
    k.mat(P.dark).box(0, .339, .003, 1.41, .228, 4.331, .055);
    k.mat(mint);
    // The planted bed is open between the painted steel sides.
    for (const sign of [-1, 1]) {
      const side: V2[] = [[-1.954, .804], [-.958, 1.044], [-.397, 1.482], [-.261, 1.517], [.876, 1.517],
        [1.09, 1.47], [1.66, .864], [1.831, .813]];
      k.mat(mint).prism('x', side, sign * .843 - .037, sign * .843 + .037);
      k.mat(mint).slab(.892 * sign, .814, .852, -.045, .038, 4.172, .012);
      if (k.mid) {
        paintSides(k, sign, axle);
        k.move(sign * .907, .654, 1.985, q => {
          q.mat(rose);
          for (let i = 0; i < 6; i++) q.dot(.104 * Math.cos(i * TAU / 6), .104 * Math.sin(i * TAU / 6), .067, .001, 9);
          q.mat(wheat).dot(0, 0, .076, .004, 12);
        }, sign * Math.PI / 2);
      }
      for (const z of [-axle, axle]) {
        const cx = .801 * sign;
        k.mat(P.rubber).cyl([cx - .11, .345, z], [cx + .11, .345, z], .345, .345, 26);
        const disc = (m: number, r: number, offset: number) => k.mat(m).cyl([cx, .345, z], [cx + offset * sign, .345, z], r, r, 21);
        disc(P.dark, .224, .118);
        if (!k.mid) continue;
        k.mat(P.rubber).torus([cx + .115 * sign, .345, z], [1, 0, 0], .28, .058, 23, 6);
        disc(P.black, .192, .126); disc(P.charcoal, .167, .131); disc(P.dark, .095, .136);
        if (k.near) {
          for (let j = 0; j < 10; ++j) {
            const a = TAU * j / 10, y = .345 + .131 * Math.sin(a), u = z + .131 * Math.cos(a);
            k.mat(P.black).cyl([cx + .132 * sign, y, u], [cx + .136 * sign, y, u], .021, .021, 7);
          }
          // Scuffed rim paint on the street side, dark steel on the curb side.
          for (let i = 0; i < 5; ++i) {
            const group: V3[] = [];
            for (let j = 0; j <= 6; ++j) {
              const a = TAU * (i + j * .087) / 5;
              group.push([cx + .13 * sign, .345 + .197 * Math.sin(a), z + .197 * Math.cos(a)]);
            }
            k.mat(sign > 0 ? ivory : P.charcoal).tube(group, .012, 5);
          }
        }
        if (k.near) for (let i = 0; i < 5; i++) {
          const a = i * TAU / 5;
          k.mat(P.galv).cyl([cx, .345 + .064 * Math.cos(a), z + .064 * Math.sin(a)],
            [cx + .14 * sign, .345 + .064 * Math.cos(a), z + .064 * Math.sin(a)], .011, .011, 6);
        }
      }
    }
    for (const sign of [-1, 1]) {
      const z = 2.321 * sign;
      k.mat(mint).box(0, .382, z, 1.824, .228, .272, .068);
      if (k.mid) rivulets(k, k.near ? 28 : 15, k.near ? 6 : 3, 327 + sign, (u, v) =>
        [(u - .5) * 1.728, .306 + v * .146, 2.46 * sign], sign < 0, gardenPaint);
      for (const y of [.333, .391, .424])
        k.mat(y === .391 ? pine : teal).box(0, y, 2.459 * sign, 1.767, .012, .014, .002);
    }
    trunk(k);
    k.mat(mint).box(0, .812, 2.11, 1.742, .094, .475, .027);
    for (const x of [-.572, .572]) {
      k.mat(P.charcoal).box(x, .631, 2.369, .553, .192, .057, .024);
      k.mat(mint).box(x, .634, 2.397, .503, .143, .065, .017);
    }
    if (k.mid) {
      k.mat(pine).box(0, .637, 2.362, .571, .165, .046, .018);
      for (let i = 0; i < 4; ++i) k.mat(teal).box(0, .579 + i * .037, 2.39, .562, .012, .02, .002);
      for (let j = 0; j < 18; ++j) {
        const x = -.829 + .098 * j;
        k.mat(gardenPaint[j % gardenPaint.length]!).box(x, .863, 2.108, .064, .007, .349, 0);
      }
    }
    k.mat(P.soil).box(0, .848, 0, 1.695, .069, 3.768, .008);
    const n = k.pick(53, 27, 14);
    for (let i = 0; i < n; ++i) {
      const x = (rand() - .5) * 1.417, z = -1.867 + 3.666 * (i + .5) / n;
      const crown = Math.max(0, 1 - Math.abs((z - .15) / 1.63));
      const h = .851 + .269 * crown;
      if (k.mid && h > 1) k.mat(TURF).ball([x * .757, h + .077, z], [.439, .317, .421], 7, 4);
      k.plant(i % 3 ? 'grass' : 'boxwood', x, h, z, .227 + crown * .296 + .243 * rand(), k.pick(4, 3, 2), i * 2.31, .197);
    }
    for (let i = 0; i < k.pick(12, 8, 5); i++) {
      const x = (rand() - .5) * .94, z = .643 + rand() * 1.156, y = 1.518 + rand() * .499;
      k.mat(STEM).cyl([x * .42, .865, z], [x, y, z], .013, .007, 5);
      k.plant('boxwood', x, y - .447, z, .612, k.pick(4, 3, 2), i * 1.579, .147);
    }
    if (k.mid) for (let j = 0; j < 22; j++) {
      const x = (rand() - .5) * 1.565, z = j < 10 ? -1.887 : 1.86;
      k.plant('trailing', x, .567, z, .219, 2, .51 * j, .288);
    }
    // Mixed heights and an asymmetric crown, as seen from opposite
    // sidewalks. A narrow planted strip runs under the wheels by the curb.
    if (k.mid) {
      for (let i = 0; i < k.pick(14, 7, 3); ++i) {
        const a = i * 2.39, x = .13 + Math.sin(a) * .54, z = .19 + Math.cos(a) * .54;
        const h = 1.553 + .56 * rand() + .151 * Math.cos(a);
        k.mat(STEM).tube([[x * .5, 1, z], [x, h - .32, z], [x + .086, h, z + .037]], .013, 5);
        k.plant(i % 4 ? 'boxwood' : 'grass', x, h - .452, z, .822, k.pick(5, 3, 2), a, .27);
      }
      for (let i = 0; i < k.pick(28, 12, 6); ++i) {
        const z = -2.28 + (i + rand()) * 4.55 / (k.near ? 28 : 12);
        k.plant('grass', -.874 + .083 * rand(), .014, z, .139 + .153 * rand(), 3, i, .29);
      }
    }
    if (k.mid) for (let j = 0; j < 19; ++j) {
      const x = (rand() - .5) * 1.572, z = -1.796 + 2.117 * rand(), y = 1.039 + rand() * .883;
      k.mat(j % 3 ? STEM : wheat).cyl([x, .864, z], [x + .049, y, z + .124], .006, .004, 4);
      if (k.near) k.mat(PETALS[j % 5]!).ball([x + .049, y, z + .124], [.047, .03, .042], 6, 3);
    }
  },
};
