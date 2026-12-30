/**
 * 76–80 Kensington Avenue, including the return along Baldwin. See K10, K12,
 * K13, K15 and K37 in docs/kensington.md. Local +u goes north along Kensington.
 * The cheese shop's entrance, store room, queue and collision plan stay put.
 */
import type { Geo, V2, V3 } from '../../core/geo.ts';
import { defineMaterial } from '../../core/materials.ts';
import { beam, Face, rect, sheet, slab } from './kit.ts';
import { type Win, shopfront, upper } from './eatery-house.ts';
import { awning, line, SF } from './storefront.ts';
import { GL, L } from './mats.ts';

const paint = (name: string, color: V3) => defineMaterial('lm.market.' + name, { color, rough: .57 });
const buff = defineMaterial('lm.market.buff', { color: [.78, .69, .54], rough: .9, tex: 'brick_buff' });
export const russet = defineMaterial('lm.market.red', { color: [.56, .31, .235], rough: .9, tex: 'brick_red' });
const sandstone = paint('band', [.78, .63, .44]), lintel = paint('lintel', [.22, .17, .155]);
const rose = paint('rose', [.92, .55, .66]), light = paint('blush', [1, .78, .83]), berry = paint('berry', [.78, .21, .43]);
const green = paint('leaf', [.165, .39, .18]), teal = paint('teal', [.02, .65, .67]), blue = paint('navy', [.085, .18, .37]);
const curtain = paint('shade', [.674, .693, .667]), pleat = paint('pleat', [.53, .546, .542]);
const wine = paint('wine', [.56, .17, .23]), gold = paint('gold', [.87, .74, .52]);
const W = 11.09, CUT = .87, BALDWIN = 11.65, JEWELLER = 5.32, TOP = 7.85;
export const CHEESE_WIDTH = 5.72;
const BLISSIE = 7.48, DECK = 8.77;

/** Buff brick string courses interrupted by short, three-course-high inlays. */
function band(g: Geo, f: Face, a: number, b: number, count: number, y: number): void {
  g.use(sandstone);
  const step = (b - a - .75) / (count + 1);
  for (let i = 1; i <= count; i++) {
    const x = a + .375 + step * i;
    sheet(g, f, rect(x - .105, y, x + .105, y + .206), [], .012);
  }
  for (const x of [a, b - .46]) sheet(g, f, rect(x, y, x + .46, y + .206), [], .012);
  sheet(g, f, rect(a, y + .58, b, y + .65), [], .012);
}

function masonry(g: Geo, f: Face, side: Face, hi: boolean): void {
  const sash = (u0: number, u1: number, v0 = 4.38, v1 = 6.19): Win =>
    ({ u0, u1, v0, v1, cols: 2, rows: [.42], frame: lintel, sill: lintel, lintel, glass: GL.clear });
  const C = CHEESE_WIDTH;
  upper(g, f, 0, 3.83, C, 6.85, buff, [
    { ...sash(.47, 2.45, 4.12, 5.86), frame: L.frameWhite },
    { ...sash(3.1, 5.13, 4.12, 5.86), frame: L.frameWhite }
  ], hi);
  // Shallow pediment, darker central keystone and two stepped brick lozenges.
  const path: V2[] = [[0, 6.99], [C / 2, 7.54], [C, 6.99]];
  g.use(buff);
  sheet(g, f, [[0, 6.85], [C, 6.85], ...path.slice().reverse()]);
  g.use(lintel);
  for (let i = 1; i < path.length; i++) {
    const [x, y] = path[i - 1]!, [a, b] = path[i]!;
    beam(g, f.p(x, y, -.08), f.p(a, b, -.08), .28, .072, [0, 1, 0]);
  }
  slab(g, f, 0, 6.55, C, 6.68, 0, .025);
  if (hi) {
    for (const [u, v] of [[1.28, 6.27], [4.41, 6.27], [C / 2, 7.07]] as const)
      for (let j = -2; j <= 2; j++) {
        const r = .24 - .066 * Math.abs(j);
        sheet(g, f, rect(u - r, v + .083 * j, u + r, v + .083 * (j + 1)), [], .015);
      }
    for (const y of [4.24, 5.06, 5.9, 6.48]) slab(g, f, 2.65, y, 2.98, y + .22, 0, .045);
  }
  upper(g, f, C, 3.81, BLISSIE, 7.47, russet, [sash(5.99, 7.25, 4.25, 6.07)], hi);
  upper(g, f, DECK, 4.05, W, TOP, russet, [sash(8.99, 10.78, 4.36, 6.5)], hi);
  upper(g, side, 0, 4.05, BALDWIN, TOP, russet, [sash(.35, 2.59, 4.36, 6.5), sash(6.77, 9.5, 4.38, 6.39)], hi);
  g.use(SF.iron);
  slab(g, f, C, 7.42, BLISSIE, 7.5, -.24, .04);
  slab(g, f, BLISSIE, 7.42, DECK, 7.5, -1.06, -.89);
  slab(g, f, DECK, TOP - .06, W, TOP, -.24, .04);
  // The little balcony is set back into the building. The recess has its own returns.
  g.use(russet);
  // Close the parapet on its roof side, including both edges of the setback.
  slab(g, f, DECK, 6.72, W - .08, 7.825, -.24, -.165);
  slab(g, side, .08, 6.73, BALDWIN, 7.825, -.24, -.165);
  slab(g, f, C, 6.72, BLISSIE, 7.42, -.31, -.174);
  slab(g, f, BLISSIE, 3.48, DECK, 3.93, -.9, -.028);
  slab(g, f, BLISSIE - .063, 3.88, BLISSIE, 7.46, -.96, -.005);
  slab(g, f, DECK, 3.9, DECK + .08, TOP, -.96, -.005);
  upper(g, f.sub(0, W, 0, -.92), BLISSIE, 3.93, DECK, 7.47, russet, [sash(BLISSIE + .14, DECK - .12, 4.02, 5.98)], hi);
  g.use(SF.iron);
  slab(g, f, BLISSIE, 3.91, DECK, 4.01, -.94, .065);
  for (const y of [4.07, 4.86]) slab(g, f, BLISSIE, y, DECK, y + .043, -.01, .038);
  if (hi) {
    for (let i = 0; i <= 12; ++i) {
      const x = BLISSIE + (DECK - BLISSIE) * i / 12;
      slab(g, f, x, 4.01, x + .017, 4.86, 0, .021);
    }
    g.use(gold);
    slab(g, f, 7.52, 4.03, 8.48, 4.23, -.37, -.12);
    for (let i = 0; i < 10; i++)
      g.use(green).ellipsoid(f.p(7.56 + i * .09, 4.27 + .08 * Math.sin(i), -.22), [.15, .16 + .08 * (i % 3), .16], 6, 4);
    // The pale roller shades stop at different heights behind the meeting rail.
    for (const [face, a, b, y, depth] of [
      [f, 6.05, 7.19, 6.01, .89], [f, 9.05, 10.72, 6.44, 1.15],
      [side, .41, 2.53, 6.44, 1.12], [side, 6.83, 9.44, 6.33, .42],
    ] as const) {
      const centre = (a + b) / 2;
      for (const [x0, x1, down] of [[a, centre, depth], [centre, b, depth * .84]] as const) {
        g.use(curtain);
        sheet(g, face, rect(x0, y - down, x1, y), [], -.122);
        g.use(pleat);
        for (let u = x0 + .052; u < x1 - .02; u += .085)
          sheet(g, face, rect(u, y - down, u + .009, y), [], -.119);
        slab(g, face, x0, y - down - .023, x1, y - down, -.126, -.11);
      }
    }
    band(g, f, C, BLISSIE, 2, 6.44);
    band(g, f, DECK, W, 3, 6.88);
    band(g, side, 0, 3.36, 3, 6.88);
    band(g, side, 8.01, BALDWIN, 4, 6.88);
    g.use(sandstone);
    sheet(g, side, rect(3.36, 6.88, 8.01, 7.086), [], .012);
    sheet(g, side, rect(3.36, 7.46, 8.01, 7.53), [], .012);
  }
}

function pinkSign(g: Geo, f: Face, a: number, b: number, hi: boolean): void {
  const c = (a + b) * .5, w = b - a;
  g.use(berry);
  slab(g, f, a, 3.05, b, 4.12, -.025, .115);
  if (!hi) return;
  const n = Math.round(w / .23);
  for (let i = 0; i < n; ++i) for (let j = 0; j < 3; ++j) {
    g.use((i + j) % 2 ? light : rose);
    sheet(g, f, rect(a + i * w / n, 3.055 + .2 * j, a + (i + 1) * w / n, 3.055 + .2 * (j + 1)), [], .12);
  }
  // Lettering and flowers are independent drawings, without printed character artwork.
  for (const u of [a + .19, b - .19]) for (const v of [3.76, 3.987]) {
    g.use(light);
    for (let i = 0; i < 5; i++)
      g.ellipsoid(f.p(u + .067 * Math.sin(i * 1.257), v + .067 * Math.cos(i * 1.257), .126), [.041, .041, .041], 6, 4);
    g.use(gold).ellipsoid(f.p(u, v, .126), [.041, .041, .041], 6, 4);
  }
  line(g, f, 'roman', 'LOVE, CALISTA', c + .014, 3.204, .293, .89 * w, lintel, .132);
  line(g, f, 'roman', 'LOVE, CALISTA', c, 3.223, .293, .89 * w, gold, .138);
  line(g, f, 'sans', 'HOME OF THE', c, 3.919, .073, .88, light, .127);
  line(g, f, 'black', 'CUTEST THINGS', c, 3.74, .128, 1.4, SF.white, .127);
}

/** A display in both windows. Geometry lives behind glass so the shelves have parallax. */
function display(g: Geo, f: Face, a: number, b: number): void {
  g.use(light);
  slab(g, f, a, .22, b, 2.94, -1.01, -.955);
  for (let j = 0; j < 4; ++j) {
    const y = .73 + j * .433, n = Math.floor((b - a) / .25);
    g.use(SF.white);
    slab(g, f, a, y, b, y + .041, -.94, -.37);
    for (let i = 0; i < n; ++i) {
      const u = a + (b - a) * (i + .5) / n, h = .15 + .055 * ((i + 3 * j) % 4);
      g.use([teal, gold, rose, berry, SF.paper, green][(i + j * 2) % 6]!);
      if ((j + i) % 3) slab(g, f, u - .085, y + .04, u + .085, y + .04 + h, -.72, -.49);
      else g.ellipsoid(f.p(u, y + .155, -.57), [.105, .115, .105], 7, 5);
    }
  }
  g.use(SF.bulb);
  for (let i = 0; i < 5; i++) g.ellipsoid(f.p(a + (b - a) * (i + .5) / 5, 2.69, -.48), [.042, .05, .042], 6, 4);
}

export function corner(g: Geo, glass: Geo | null, f: Face, hi: boolean, kind: number): void {
  const C = CHEESE_WIDTH, side = Face.from(W, 0, W, -BALDWIN), angle = Face.from(W - CUT, 0, W, -CUT);
  masonry(g, f, side, hi);
  // The board is below a pediment that spans only the cheese store.
  g.use(blue);
  slab(g, f, .04, 2.92, C - .05, 3.85, 0, .14);
  if (hi) {
    line(g, f, 'narrow', 'GLOBAL CHEESE', C / 2, 3.248, .474, 4.97, SF.white, .148, .008);
    line(g, f, 'narrow', 'WHEN IT COMES TO CHEESE... WE SPEAK YOUR LANGUAGE!', C / 2, 3.016, .117, 5.1, SF.white, .148);
  }
  shopfront(g, glass, f, { u0: C, u1: BLISSIE, top: 3.81, floor: .19, wall: teal, inner: SF.white, frame: teal, kind,
    bays: [{ k: 'pane', u0: C + .08, u1: 6.45, v0: .57, v1: 2.8 }, { k: 'door', u0: 6.47, u1: BLISSIE - .035, v1: 2.8, open: .12 }] });
  g.use(SF.black);
  slab(g, f, C, 2.96, BLISSIE, 3.93, .006, .127);
  g.use(teal);
  slab(g, f, C + .14, 3.16, BLISSIE - .14, 3.81, .13, .166);
  awning(g, f, C, BLISSIE, 3.02, { out: .57, drop: .18, hem: .11, scallops: 12, cloth: SF.white });
  if (hi) {
    line(g, f, 'black', 'Blissie', (C + BLISSIE) / 2, 3.316, .273, 1.07, rose, .17);
    display(g, f, C + .03, 6.44);
  }
  for (const [wall, a, b] of [[f, BLISSIE, W - CUT], [side, CUT, JEWELLER]] as const) {
    const mid = (a + b) * .5;
    shopfront(g, glass, wall, { u0: a, u1: b, top: 3.95, floor: .19, wall: rose, inner: light, frame: rose, kind,
      bays: [{ k: 'pane', u0: a + .045, u1: b - .045, v0: .61, v1: 2.83, cols: [(b - a) * .25, (b - a) * .5, (b - a) * .75], rows: [1.3] }] });
    for (const [u, v] of [[a + .015, mid - .04], [mid + .04, b - .015]] as const)
      awning(g, wall, u, v, 3.02, { out: .82, drop: .34, hem: .15, scallops: 11, cloth: SF.white, frame: SF.iron });
    if (hi) display(g, wall, a + .063, b - .063);
  }
  // Chamfered entry with a single transom and an address on the diagonal.
  shopfront(g, glass, angle, { u0: 0, u1: angle.len, top: 3.07, floor: .19, wall: rose, inner: light, frame: rose, kind,
    bays: [{ k: 'door', u0: .06, u1: angle.len - .06, v1: 2.91, leaf: 2.28, open: 0 }] });
  g.use(light);
  g.face3([W - CUT, 3.057, 0], [W, 3.057, 0], [W, 3.057, -CUT]);
  g.use(rose);
  slab(g, f, W - CUT, 3.05, W, 4.06, -.12, 0);
  slab(g, side, 0, 3.05, JEWELLER, 4.06, -.115, 0);
  pinkSign(g, f, DECK - .03, W + .115, hi);
  pinkSign(g, side, -.115, JEWELLER, hi);
  if (hi) {
    g.use(lintel);
    sheet(g, angle, rect(.118, 2.309, angle.len - .118, 2.871), [], -.09);
    line(g, angle, 'black', '80', angle.len / 2, 2.427, .241, .39, gold, .029);
    g.use(light);
    g.box(8.78, 1.57, -4.31, 4.48, 3.1, .1);
    g.box(6.63, 1.56, -2.17, .11, 3.12, 4.3);
    g.box(8.81, .09, -2.16, 4.55, .18, 4.31);
    g.box(8.81, 2.99, -2.16, 4.55, .1, 4.31);
  }
  shopfront(g, glass, side, { u0: JEWELLER, u1: BALDWIN, top: 4.05, floor: .18, wall: lintel, inner: SF.pale, frame: SF.iron, kind,
    bays: [{ k: 'pane', u0: 5.51, u1: 7.54, v1: 2.88 }, { k: 'door', u0: 7.69, u1: 8.76, v1: 2.88, open: 0 }, { k: 'pane', u0: 8.9, u1: 11.41, v1: 2.88, cols: [1.2] }] });
  g.use(SF.black);
  slab(g, side, JEWELLER, 2.98, BALDWIN, 4.08, 0, .13);
  awning(g, side, JEWELLER, BALDWIN, 3.03, { out: 1.06, drop: .54, hem: .14, ends: true, cloth: wine });
  if (hi) {
    line(g, side, 'light', 'LAYA SKYE', 8.45, 3.51, .36, 3.92, SF.white, .145);
    line(g, side, 'sans', 'J E W E L R Y', 8.45, 3.232, .134, 2.02, SF.white, .145);
    display(g, side, 5.56, 7.48);
    display(g, side, 9, 11.25);
  }
}
