/**
 * Surveyed elevations are tiled and distance-culled with the shopfront meshes.
 * The wall underneath is still the source of the footprint, mass and collision.
 * No extra shader, texture page or per-frame walk over buildings.
 */
import { CURB_H } from '../shared/geo-ref.ts';
import { LANDING, RISER, TREAD } from '../shared/shops.ts';
import type { Geo, V2, V3 } from '../core/geo.ts';
import { defineMaterial, Emit, type TexName } from '../core/materials.ts';

interface Wall {
  g: Geo;
  tube(path: V3[], r: number, sides: number): void;
  p(x: number, y: number, z: number): V3;
  dir(x: number, y: number, z: number): V3;
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, faces: string): void;
  quad(a: V3, b: V3, c: V3, d: V3, uv?: [V2, V2, V2, V2]): void;
}

const mat = (name: string, color: V3, tex?: TexName) =>
  defineMaterial('street.front.' + name, { color, rough: tex ? .89 : .56, ...(tex ? { tex } : {}) });
// Append only. The order is used in signs.json.
const finishes = {
  red: mat('red', [.59, .33, .236], 'brick_red'),
  buff: mat('buff', [.73, .61, .45], 'brick_buff'),
  umber: mat('umber', [.405, .312, .226], 'brick_dark'),
  milk: mat('milk', [.825, .807, .75], 'brick_buff'),
  yellow: mat('yellow', [.97, .793, .152], 'brick_buff'),
  charcoal: mat('charcoal', [.157, .16, .17], 'brick_dark'),
  green: mat('green', [.558, .638, .405], 'brick_buff'),
  plaster: mat('plaster', [.833, .811, .758], 'plaster'),
  grey: mat('grey', [.59, .541, .512], 'plaster'),
  timber: mat('timber', [.51, .358, .245], 'wood_planks'),
  black: mat('black', [.117, .116, .125]),
  white: mat('white', [.904, .893, .858]),
  bronze: mat('bronze', [.306, .263, .232]),
  amber: mat('amber', [.908, .687, .117]),
  tile: mat('tile', [.785, .756, .696], 'plaster'),
  indigo: mat('indigo', [.211, .282, .394], 'brick_buff'),
  ochre: mat('ochre', [.728, .448, .24], 'brick_buff'),
  blue: mat('blue', [.315, .56, .626], 'plaster'),
  shade: mat('shade', [.598, .636, .635]),
  ashlar: mat('ashlar', [.636, .556, .438], 'pavers_brick'),
  jade: mat('jade', [.153, .365, .21]),
  carmine: mat('carmine', [.504, .134, .17]),
  wine: mat('wine', [.484, .152, .161], 'brick_red'),
  sky: mat('sky', [.357, .589, .712], 'brick_buff'),
  cobalt: mat('cobalt', [.15, .25, .477], 'brick_buff'),
  peach: mat('peach', [.767, .418, .358], 'brick_red'),
  weatherboard: mat('weatherboard', [.74, .751, .741], 'wood_planks'),
  olive: mat('olive', [.305, .327, .235], 'plaster'),
  rose: mat('rose', [.744, .474, .448], 'plaster'),
  flashing: mat('flashing', [.762, .148, .16]),
  slate: mat('slate', [.207, .221, .24], 'roof_gravel'),
  slateDark: mat('slateDark', [.164, .173, .195], 'roof_gravel'),
  slateLight: mat('slateLight', [.257, .276, .286], 'roof_gravel'),
};
export type Finish = keyof typeof finishes;
export const FINISHES = Object.keys(finishes) as Finish[];
const materials = Object.values(finishes);
const panes = ([[.245, .299, .322], [.29, .355, .391], [.447, .47, .452]] as V3[]).map((color, i) =>
  defineMaterial('street.front.pane' + i, { color, glass: true, rough: .167, noSnow: true, emissive: [1, .78, .49], emit: i === 2 ? .5 : .12, channel: Emit.Interior }));
const cm = (a: number) => a / 100;

/** A single-storey skin. Left/right/bottom/top in cm, three finish ids,
 * then ordered windows [left, right, sill, head, columns, transom %, detail].
 * Detail bits: 1 projecting lintel, 2 deep sill, 4 half-width bottom sashes,
 * 8 raised surround, 16 roller blinds, 32 opening light in the middle only,
 * 64 last two lights behind full blinds and without transoms.
 * Glass sits inside the reveal, in front of the shader wall.
 */
export function storey(q: Wall, p: number[], detail: number): void {
  const a = cm(p[2]!), b = cm(p[3]!), y = cm(p[4]!), top = cm(p[5]!);
  const wall = materials[p[6]!]!, trim = materials[p[7]!]!, cap = materials[p[8]!]!;
  const depth = .147, plane = .037;
  const panel = (x0: number, x1: number, y0: number, y1: number) => {
    if (x1 <= x0 || y1 <= y0) return;
    q.g.use(wall);
    q.quad([x0, y0, depth], [x1, y0, depth], [x1, y1, depth], [x0, y1, depth],
      [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  };
  let last = a;
  for (let i = 9; i < p.length; i += 7) {
    const l = cm(p[i]!), r = cm(p[i + 1]!), v = cm(p[i + 2]!), h = cm(p[i + 3]!);
    const n = p[i + 4]!, cross = p[i + 5]!, flags = p[i + 6]!;
    panel(last, l, y, top);
    panel(l, r, y, v);
    panel(l, r, h, top);
    last = r;
    q.g.use(wall);
    q.box(l - .008, l, v, h, plane, depth, 'r');
    q.box(r, r + .008, v, h, plane, depth, 'l');
    q.box(l, r, v - .01, v, plane, depth, 't');
    q.box(l, r, h, h + .01, plane, depth, 'b');
    const sash = (a: number, b: number, bottom: number, top: number) => {
      q.g.use(trim);
      q.box(a, b, bottom, top, plane, .094, detail ? 'flrtb' : 'f');
    };
    const centreLight = !!(flags & 32);
    const step = (r - l) / n, rail = v + (h - v) * cross / 100;
    for (let j = 0; j < n; j++) {
      const x = l + j * step;
      q.g.use(panes[((j + i) % 5 === 0 && n > 2) ? 2 : (i + j) % 2]!);
      q.quad([x, v, plane], [x + step, v, plane], [x + step, h, plane], [x, h, plane]);
      const drawn = !!(flags & 64) && j >= n - 2;
      if (((flags & 16) || drawn) && detail) {
        const down = drawn ? h - v - .029 : (h - v) * (.35 + .15 * ((j + i) % 4));
        q.g.use(finishes.shade);
        q.box(x + .018, x + step - .018, h - down, h, plane, plane + .006, 'f');
        if (detail > 1) {
          q.g.use(finishes.white);
          for (let t = h - .123; t > h - down + .06; t -= .121)
            q.box(x + .031, x + step - .031, t, t + .008, plane + .006, plane + .009, 'f');
        }
        q.g.use(finishes.grey);
        q.box(x + .018, x + step - .018, h - down, h - down + .021, plane, plane + .014, 'f');
      }
      if (j && detail) sash(x - .031, x + .031, v, h);
      if (!drawn && cross && (flags & 4) && detail > 1) sash(x + step / 2 - .022, x + step / 2 + .022, v, rail);
    }
    if (detail) {
      sash(l, l + .062, v, h);
      sash(r - .062, r, v, h);
      sash(l + .062, r - .062, h - .066, h);
      sash(l + .062, r - .062, v, v + .058);
      if (cross && centreLight) {
        const x = (l + r) / 2;
        sash(x - step / 2, x + step / 2, rail - .028, rail + .028);
        sash(x - .019, x + .019, v, rail);
      } else if (cross) sash(l, flags & 64 ? r - step * 2 : r, rail - .028, rail + .028);
    }
    q.g.use(cap);
    if (flags & 1) q.box(l - .088, r + .088, h, h + .145, .129, .211, 'flrtb');
    if (flags & 2) q.box(l - .082, r + .082, v - .108, v, .115, .235, 'flrtb');
    if (flags & 8) {
      for (const x of [l - .14, r]) q.box(x, x + .14, v - .08, h + .17, depth, .222, 'flrtb');
      q.box(l - .14, r + .14, h + .17, h + .37, depth, .23, 'flrtb');
      q.box(l - .14, r + .14, v - .48, v - .08, depth, .199, 'flrtb');
    }
  }
  panel(last, b, y, top);
  q.g.use(wall);
  q.box(a, b, y, top, -.02, depth, 'lrtb');
  // The little square tiles on the butcher's shop. Continuous, inset joints
  // are represented by thin strips which stay on the masonry around openings.
  if (wall === finishes.tile && detail > 0) {
    const tint = finishes.grey, t = .005, z = depth + .003;
    q.g.use(tint);
    const left = cm(p[9]!), right = cm(p[10]!), low = cm(p[11]!), high = cm(p[12]!);
    for (let u = a + .27; u < b; u += .27) {
      if (u <= left || u >= right) q.box(u, u + t, y, top, depth, z, 'f');
      else { q.box(u, u + t, y, low, depth, z, 'f'); q.box(u, u + t, high, top, depth, z, 'f'); }
    }
    for (let v = y + .27; v < top; v += .27) {
      if (v <= low || v >= high) q.box(a, b, v, v + t, depth, z, 'f');
      else { q.box(a, left, v, v + t, depth, z, 'f'); q.box(right, b, v, v + t, depth, z, 'f'); }
    }
  }
}

/** A timber porch with a stone-faced gable, twin sloping soffits,
 * battens and feet on the pavement. u, eaves, width, rise, projection in cm. */
export function porch(q: Wall, p: number[], detail: number): void {
  const u = cm(p[2]!), y = cm(p[3]!), half = cm(p[4]!) / 2, h = cm(p[5]!), d = cm(p[6]!);
  for (const turn of [-1, 1]) {
    const a = u + turn * half, post = a - turn * .185;
    const roof = (off: number, size: number, material: number) => {
      q.g.use(material);
      const point = (j: number, z: number, delta = 0): V3 => [u + j * turn * half, y + h * (1 - j) + delta, z];
      const l = turn === 1 ? 0 : 1, r = 1 - l;
      q.quad(point(l, off), point(r, off), point(r, off, size), point(l, off, size));
      q.quad(point(l, off, size), point(r, off, size), point(r, 0, size), point(l, 0, size));
      q.quad(point(l, 0), point(r, 0), point(r, off), point(l, off));
    };
    roof(d, .14, finishes.timber);
    q.g.use(finishes.timber);
    q.box(post - .067, post + .067, .12, y + .07, d - .31, d - .17, 'flrktb');
    q.box(post - .08, post + .08, y - .14, y, .012, d - .06, 'flrktb');
    if (detail) {
      q.g.use(finishes.charcoal);
      q.box(post - .08, post + .08, .11, .31, d - .32, d - .16, 'flrktb');
      for (let j = 0; j < 6; ++j) {
        const x = a + (u - a) * (j + .5) / 6, v = y + h * (j + .5) / 6;
        q.g.use(finishes.bronze);
        q.box(x - .026, x + .026, v + .105, v + .179, 0, d, 'flrkt');
      }
    }
  }
  // A triangular facing under the edge closes the pediment. Use an explicit
  // plane so the stone courses continue into the jambs on both sides.
  q.g.use(finishes.ashlar);
  const front = d - .055;
  const i = q.g.v(q.p(u - half, y, front), q.dir(0, 0, 1), -half, y);
  q.g.v(q.p(u + half, y, front), q.dir(0, 0, 1), half, y);
  q.g.v(q.p(u, y + h, front), q.dir(0, 0, 1), 0, y + h);
  q.g.tri(i, i + 1, i + 2);
  for (const x of [u - half + .158, u + half - .158]) q.box(x - .158, x + .158, .13, y, d - .36, d - .035, 'flrkt');
  q.g.use(finishes.timber);
  q.box(u - half, u + half, y - .052, y + .01, d - .17, d + .01, 'flrktb');
}

/** Projecting steel balcony at the angled corner on St Andrew.
 * Run the guard around the returns, and keep the rails at distance. */
export function balcony(q: Wall, p: number[], detail: number): void {
  const u = cm(p[2]!), y = cm(p[3]!), half = cm(p[4]!) / 2, d = cm(p[5]!);
  const a = u - half, b = u + half;
  q.g.use(finishes.bronze);
  q.box(a - .05, b + .05, y - .14, y, .05, d + .045, 'flrtb');
  for (const v of [y + .12, y + 1]) {
    q.box(a - .02, b + .02, v, v + .043, d - .028, d + .028, 'flrtb');
    for (const x of [a, b]) q.box(x - .025, x + .025, v, v + .043, .1, d, 'flrtb');
  }
  const rail = (x: number, z: number, w: number) => q.box(x - w, x + w, y, y + 1, z - w, z + w, 'flrk');
  const n = detail ? Math.ceil((b - a) / .129) : 3;
  for (let j = 0; j <= n; j++) rail(a + j / n * (b - a), d, j % 8 === 0 || j === n ? .031 : .014);
  if (detail) for (let z = d - .13; z > .18; z -= .13) for (const x of [a, b]) rail(x, z, .014);
}

/** Projecting clay-tile canopy at 171 Augusta. The smaller gold cap tiles
 * occupy the centre, the deep green glazed rolls extend over both flanks.
 * Section follows the change of pitch at the turned-out eaves. */
export function tiledRoof(q: Wall, p: number[], detail: number): void {
  const u = cm(p[2]!), y = cm(p[3]!), w = cm(p[4]!), rise = cm(p[5]!), d = cm(p[6]!);
  const a = u - w / 2, b = a + w, red = !!p[7], cover = red ? finishes.carmine : finishes.jade;
  const at = (t: number) => y + rise * (1 - t) * (1 - .21 * t);
  const m = detail ? 5 : 1;
  q.g.use(cover);
  for (let i = 0; i < m; ++i) {
    const v = i / m, t = (i + 1) / m, t0 = d * v, t1 = d * t;
    q.quad([a, at(t), t1], [b, at(t), t1], [b, at(v), t0], [a, at(v), t0]);
    q.quad([a, at(v) - .112, t0], [b, at(v) - .112, t0], [b, at(t) - .112, t1], [a, at(t) - .112, t1]);
    for (const x of [a, b]) {
      const l = x === a ? v : t, r = x === a ? t : v;
      q.quad([x, at(l) - .113, d * l], [x, at(r) - .113, d * r], [x, at(r), d * r], [x, at(l), d * l]);
    }
  }
  q.g.use(red ? finishes.carmine : finishes.wine);
  q.box(a, b, y - .201, y, d - .125, d + .011, 'flrtb');
  if (!detail) return;
  const n = Math.ceil(w / .209), step = w / n;
  for (let i = 0; i < n; ++i) {
    const x = a + step * (i + .5), cap = !red && Math.abs(x - u) < 2.03;
    const radius = step * .38, ribs = detail > 1 ? 5 : 3;
    const point = (j: number, t: number): V3 => {
      const angle = j / ribs * Math.PI;
      return [x - radius * Math.cos(angle), at(t) + radius * Math.sin(angle), d * t];
    };
    for (let j = 0; j < ribs; j++) {
      for (let k = 0; k < m; k++) {
        const v = k / m, t = (k + 1) / m;
        q.g.use(cap && k === m - 1 ? finishes.amber : cover);
        q.quad(point(j, t), point(j + 1, t), point(j + 1, v), point(j, v));
      }
      q.quad(point(j, 1), [x - .019, y - .027, d], [x + .019, y - .027, d], point(j + 1, 1));
    }
  }
}

/** Iron guards at the shop steps. Run the horizontal part across the
 * landing and keep the sloping run parallel to the nosings. */
export function handrail(q: Wall, p: number[], detail: number): void {
  const c = cm(p[2]!), half = cm(p[3]!) / 2 - .059, n = p[4]!, mask = p[5]!;
  const landing = p[6] ? cm(p[6]) : LANDING, y = CURB_H + RISER * n, toe = landing + (n - 1) * TREAD;
  q.g.use(finishes.black);
  for (const sign of [-1, 1]) {
    if (!(mask & (sign < 0 ? 1 : 2))) continue;
    const x = c + sign * half, foot = landing - .096;
    const post = (z: number, base: number, top: number, r: number) =>
      q.box(x - r, x + r, base, top, z - r, z + r, 'flrkt');
    post(.135, y, y + .915, .026);
    post(foot, y, y + .915, .026);
    if (n > 1) post(toe - .096, CURB_H + RISER, CURB_H + RISER + .915, .026);
    for (const h of [.151, .913]) {
      q.box(x - .025, x + .025, y + h - .025, y + h + .025, .074, foot + .04, 'flrktb');
      if (n > 1) q.tube([[x, y + h, foot], [x, CURB_H + RISER + h, toe - .096]], .028, detail > 1 ? 7 : 4);
    }
    if (detail) {
      for (let i = 1; i < 4; i++) post(.135 + (foot - .135) * i / 4, y + .15, y + .915, .012);
      for (let i = 1; i < (n - 1) * 2; i++) {
        const base = y - RISER * i / 2;
        post(foot + TREAD * i / 2, base + .15, base + .915, .011);
      }
    }
  }
}

/** Hip roof with staggered courses. Ends narrow as they approach the wall.
 * Trapezoids on neighbouring walls meet along the bisector of their edges. */
export function hip(q: Wall, p: number[], detail: number): void {
  const a = cm(p[2]!), b = cm(p[3]!), c = cm(p[4]!), d = cm(p[5]!);
  const base = cm(p[6]!), rise = cm(p[7]!), out = cm(p[8]!), back = cm(p[9]!);
  const trim = materials[p[10]!]!, slate = [finishes.slate, finishes.slateDark, finishes.slateLight];
  const u = (t: number) => a + t * (c - a), v = (t: number) => b + t * (d - b);
  const at = (x: number, t: number, lift: number): V3 => [x, base + rise * t + lift, out + (back - out) * t];
  q.g.use(finishes.slateDark);
  q.quad(at(a, 0, -.007), at(b, 0, -.007), at(d, 1, -.007), at(c, 1, -.007));
  q.quad(at(a, 0, -.077), at(c, 1, -.077), at(d, 1, -.077), at(b, 0, -.077));
  const n = detail ? Math.ceil(Math.hypot(out - back, rise) / .166) : 1;
  for (let i = 0; i < n; ++i) {
    const t = i / n, h = (i + 1) / n, l = u(t), r = v(t), w = r - l;
    const step = detail > 1 ? .391 : w + 1, phase = detail > 1 && i % 2 ? step / 2 : 0;
    for (let j = 0; j * step - phase < w; ++j) {
      const x = Math.max(0, j * step - phase), x1 = Math.min(w, (j + 1) * step - phase);
      if (x1 - x < .008) continue;
      const l0 = l + x, r0 = l + x1, l1 = u(h) + x / w * (v(h) - u(h)), r1 = u(h) + x1 / w * (v(h) - u(h));
      q.g.use(slate[(i * 13 + j * 7 + i * j) % 5 % 3]!);
      q.quad(at(l0, t, .017), at(r0, t, .017), at(r1, h, 0), at(l1, h, 0),
        [[l0, 0], [r0, 0], [r1, .17], [l1, .17]]);
      if (detail) {
        q.g.use(finishes.slateDark);
        q.quad(at(l0, t, -.01), at(r0, t, -.01), at(r0, t, .017), at(l0, t, .017));
      }
    }
  }
  q.g.use(trim);
  q.box(a - .009, b + .009, base - .174, base + .035, out - .074, out + .024, 'flrbtk');
  q.box(c - .015, d + .015, base + rise - .052, base + rise + .072, back - .055, back + .074, 'flrbtk');
  for (const side of [u, v]) {
    const x = side(0), y = side(1);
    const points = [at(x, 0, -.089), at(y, 1, -.089), at(y, 1, .012), at(x, 0, .012)] as const;
    if (side === u) q.quad(...points);
    else q.quad(points[3], points[2], points[1], points[0]);
    if (detail) {
      q.g.use(finishes.slateLight);
      q.tube([at(x, 0, .019), at(y, 1, .019)], .026, 5);
      q.g.use(trim);
    }
  }
}

/** The flank of a landing. A concrete wedge with an open end for a ramp,
 * or a level timber deck, in either case with a guard along the street. */
export function platform(q: Wall, p: number[], detail: number): void {
  const a = cm(p[2]!), b = cm(p[3]!), d = cm(p[4]!), l = CURB_H + cm(p[5]!), r = CURB_H + cm(p[6]!), wood = !!p[7];
  const foot = CURB_H - .041, z = d - .051;
  q.g.use(wood ? finishes.timber : finishes.ashlar);
  q.quad([a, l, d], [b, r, d], [b, r, 0], [a, l, 0], [[a, d], [b, d], [b, 0], [a, 0]]);
  q.quad([a, foot, d], [b, foot, d], [b, r, d], [a, l, d], [[a, 0], [b, 0], [b, r], [a, l]]);
  q.quad([a, foot, 0], [a, foot, d], [a, l, d], [a, l, 0]);
  q.quad([b, foot, d], [b, foot, 0], [b, r, 0], [b, r, d]);
  if (detail && wood) {
    q.g.use(finishes.bronze);
    for (let x = a + .13; x < b; x += .13) q.box(x - .003, x + .003, foot, l, d, d + .005, 'f');
    for (let t = .127; t < d; t += .127) q.box(a, b, l, l + .004, t, t + .006, 't');
  }
  q.g.use(wood ? finishes.black : finishes.shade);
  const n = Math.ceil((b - a) / (wood && detail ? .128 : .94));
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = a + t * (b - a), y = l + t * (r - l), k = wood && i % 7 ? .013 : .024;
    q.box(x - k, x + k, y, y + .917, z - k, z + k, 'flrk');
  }
  if (wood) {
    q.box(a - .02, b + .02, l + .083, l + .123, z - .027, z + .027, 'flrtbk');
    q.g.use(finishes.timber);
    q.box(a - .03, b + .03, l + .89, l + .954, z - .056, z + .056, 'flrtbk');
  } else {
    for (const h of [.096, .914]) q.tube([[a, l + h, z], [b, r + h, z]], h < .2 ? .019 : .033, detail ? 8 : 4);
  }
}
