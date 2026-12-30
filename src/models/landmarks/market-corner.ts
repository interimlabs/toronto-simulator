/**
 * 76–80 Kensington Avenue, including the return along Baldwin. See K10, K12,
 * K13, K15 and K37 in docs/kensington.md. Local +u goes north along Kensington.
 * The entrance, store room, serving line and collision plan use the same origin.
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
// K13. The relative positions of the party walls after perspective
// correction are 7.90, 11.94 and 14.20 m from the south boundary.
// The cheese shop's local origin is 1.10 m north of that boundary.
export const SOUTH_END = -1.1, NORTH_END = 17.18, CHEESE_EDGE = 6.80;
const W = NORTH_END, CUT = 1.04, BALDWIN = 11.65, JEWELLER = 6.88, TOP = 7.85;
const BLISSIE = 10.84, DECK = 13.10, CENTRE = (SOUTH_END + CHEESE_EDGE) / 2;
const openGreen = paint('openGreen', [.49, .89, .283]);
const deepRose = paint('deepRose', [.577, .167, .255]);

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
  const C = CHEESE_EDGE;
  upper(g, f, SOUTH_END, 4.235, C, 7.024, buff, [
    { ...sash(-.29, 2.18, 4.337, 5.878), frame: L.frameWhite },
    { ...sash(3.92, 6.01, 4.337, 5.878), frame: L.frameWhite }
  ], hi);
  // Shallow pediment, darker central keystone and two stepped brick lozenges.
  const path: V2[] = [[SOUTH_END, 7.097], [CENTRE, 7.812], [C, 7.097]];
  g.use(buff);
  sheet(g, f, [[SOUTH_END, 7.024], [C, 7.024], ...path.slice().reverse()]);
  g.use(lintel);
  for (let i = 1; i < path.length; i++) {
    const [x, y] = path[i - 1]!, [a, b] = path[i]!;
    beam(g, f.p(x, y, -.08), f.p(a, b, -.08), .28, .072, [0, 1, 0]);
  }
  slab(g, f, SOUTH_END, 6.655, C, 6.783, 0, .025);
  if (hi) {
    for (const [u, v] of [[.968, 6.267], [4.967, 6.267], [CENTRE, 7.263]] as const)
      for (let j = -2; j <= 2; j++) {
        const r = .24 - .066 * Math.abs(j);
        sheet(g, f, rect(u - r, v + .083 * j, u + r, v + .083 * (j + 1)), [], .015);
      }
    for (const y of [4.34, 5.18, 6.04, 6.48]) slab(g, f, 2.65, y, 2.98, y + .22, 0, .045);
  }
  upper(g, f, C, 4.133, BLISSIE, 7.57, russet, [sash(7.67, 9.983, 4.446, 6.083)], hi);
  upper(g, f, DECK, 4.56, W, TOP, russet, [sash(14.106, 16.52, 4.717, 6.248)], hi);
  upper(g, side, 0, 4.106, BALDWIN, TOP, russet, [sash(.691, 3.454, 4.717, 6.248), sash(7.588, 10.62, 4.536, 6.142)], hi);
  g.use(SF.iron);
  slab(g, f, C, 7.54, BLISSIE, 7.636, -.24, .04);
  slab(g, f, BLISSIE, 7.42, DECK, 7.5, -1.06, -.89);
  slab(g, f, DECK, TOP - .06, W, TOP, -.24, .04);
  // The little balcony is set back into the building. The recess has its own returns.
  g.use(russet);
  // Close the parapet on its roof side, including both edges of the setback.
  slab(g, f, DECK, 6.72, W - .08, 7.825, -.24, -.165);
  slab(g, side, .08, 6.73, BALDWIN, 7.825, -.24, -.165);
  slab(g, f, C, 6.72, BLISSIE, 7.42, -.31, -.174);
  slab(g, f, BLISSIE, 3.66, DECK, 3.956, -.9, -.028);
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
    slab(g, f, BLISSIE + .074, 4.03, DECK - .072, 4.23, -.37, -.12);
    for (let i = 0; i < 19; i++)
      g.use(green).ellipsoid(f.p(BLISSIE + .111 + i * .108, 4.27 + .08 * Math.sin(i), -.22), [.15, .16 + .08 * (i % 3), .16], 6, 4);
    // The pale roller shades stop at different heights behind the meeting rail.
    for (const [face, a, b, y, depth] of [
      [f, 7.73, 9.923, 6.023, .742], [f, 14.166, 16.46, 6.188, .778],
      [side, .751, 3.394, 6.188, .758], [side, 7.648, 10.56, 6.082, .489],
    ] as const) {
      const centre = (a + b) / 2;
      for (const [x0, x1, down] of [[a, centre, depth], [centre, b, depth * .84]] as const) {
        g.use(curtain);
        sheet(g, face, rect(x0, y - down, x1, y), [], -.122);
        g.use(pleat);
        for (let u = x0 + .052; u < x1 - .02; u += .085)
          sheet(g, face, rect(u, y - down, u + .009, y), [], -.119);
        slab(g, face, x0, y - down - .023, x1, y - down, -.126, -.11);
        g.use(lintel);
        const centrePane = (x0 + x1) / 2;
        slab(g, face, centrePane - .022, y - 1.46, centrePane + .022, y - .751, -.101, -.073);
      }
    }
    band(g, f, C, BLISSIE, 3, 6.612);
    band(g, f, DECK, W, 3, 6.88);
    band(g, side, 0, 3.806, 3, 6.88);
    band(g, side, 8.01, BALDWIN, 4, 6.88);
    g.use(sandstone);
    sheet(g, side, rect(3.806, 6.88, 8.01, 7.086), [], .012);
    sheet(g, side, rect(3.806, 7.46, 8.01, 7.53), [], .012);
  }
}

function pinkSign(g: Geo, f: Face, a: number, b: number, hi: boolean): void {
  const c = (a + b) * .5, w = b - a;
  g.use(berry);
  slab(g, f, a, 3.563, b, 4.71, -.025, .115);
  if (!hi) return;
  const n = Math.round(w / .23);
  for (let i = 0; i < n; ++i) for (let j = 0; j < 3; ++j) {
    g.use((i + j) % 2 ? light : rose);
    sheet(g, f, rect(a + i * w / n, 3.568 + .2 * j, a + (i + 1) * w / n, 3.568 + .2 * (j + 1)), [], .12);
  }
  // Lettering and flowers are independent drawings, without printed character artwork.
  for (const u of [a + .19, b - .19]) for (const v of [4.239, 4.511]) {
    g.use(light);
    for (let i = 0; i < 5; i++)
      g.ellipsoid(f.p(u + .067 * Math.sin(i * 1.257), v + .067 * Math.cos(i * 1.257), .126), [.041, .041, .041], 6, 4);
    g.use(gold).ellipsoid(f.p(u, v, .126), [.041, .041, .041], 6, 4);
  }
  line(g, f, 'roman', 'LOVE, CALISTA', c + .014, 3.717, .332, .87 * w, light, .132);
  line(g, f, 'roman', 'LOVE, CALISTA', c, 3.736, .332, .87 * w, deepRose, .138);
  line(g, f, 'sans', 'HOME OF THE', c, 4.442, .081, .976, light, .127);
  line(g, f, 'black', 'CUTEST THINGS', c, 4.262, .142, 1.556, SF.white, .127);
}

/** A display in both windows. Geometry lives behind glass so the shelves have parallax. */
function display(g: Geo, f: Face, a: number, b: number): void {
  g.use(light);
  slab(g, f, a, .22, b, 3.284, -1.01, -.955);
  for (let j = 0; j < 4; ++j) {
    const y = .851 + j * .437, n = Math.floor((b - a) / .25);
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
  const C = CHEESE_EDGE, side = Face.from(W, 0, W, -BALDWIN), angle = Face.from(W - CUT, 0, W, -CUT);
  masonry(g, f, side, hi);
  // The board is below a pediment that spans only the cheese store.
  g.use(blue);
  slab(g, f, SOUTH_END + .043, 3.073, C - .048, 4.274, 0, .14);
  if (hi) {
    line(g, f, 'narrow', 'GLOBAL CHEESE', CENTRE, 3.493, .601, 6.253, SF.white, .148, .008);
    for (const x of [SOUTH_END + .428, C - .428]) {
      // A pair of small globe devices at the ends of the blue panel.
      const disc = (size: number, ink: number, d: number) => {
        g.use(ink).cylinder(f.p(x, 3.807, d), f.p(x, 3.807, d + .009), size, size, 18);
      };
      disc(.316, SF.white, .145); disc(.288, blue, .155); disc(.223, SF.white, .165); disc(.205, rind, .175);
      g.use(gold);
      sheet(g, f, [[x - .144, 3.789], [x + .126, 3.712], [x + .13, 3.899], [x - .019, 3.964]], [], .188);
    }
    line(g, f, 'narrow', 'WHEN IT COMES TO CHEESE... WE SPEAK YOUR LANGUAGE!', CENTRE, 3.179, .16, 7.123, SF.white, .148);
  }
  shopfront(g, glass, f, { u0: C, u1: BLISSIE, top: 4.14, floor: .19, wall: teal, inner: SF.white, frame: teal, kind,
    bays: [{ k: 'pane', u0: C + .147, u1: 9.437, v0: .775, v1: 3.179, cols: [.891, 1.784], rows: [1.212] }, { k: 'door', u0: 9.554, u1: BLISSIE - .143, v1: 3.179, open: .12 }] });
  g.use(SF.black);
  slab(g, f, C, 3.234, BLISSIE, 4.401, .006, .127);
  g.use(teal);
  slab(g, f, C + .317, 3.409, BLISSIE - .316, 4.267, .13, .166);
  awning(g, f, C, BLISSIE, 3.322, { out: .713, drop: .18, hem: .11, scallops: 12, cloth: SF.white });
  if (hi) {
    line(g, f, 'black', 'Blissie', (C + BLISSIE) / 2, 3.646, .412, 1.875, rose, .176);
    for (const x of [7.682, 8.038, 9.613, 9.984])
      g.use(gold).ellipsoid(f.p(x, 3.553, .178), [.041, .041, .031], 7, 4);
    display(g, f, C + .16, 9.433);
  }
  for (const [wall, a, b] of [[f, BLISSIE, W - CUT], [side, CUT, JEWELLER]] as const) {
    const mid = (a + b) * .5;
    shopfront(g, glass, wall, { u0: a, u1: b, top: 3.966, floor: .19, wall: rose, inner: deepRose, frame: rose, kind,
      bays: [{ k: 'pane', u0: a + .045, u1: b - .045, v0: .857, v1: 3.393, cols: [(b - a) * .25, (b - a) * .5, (b - a) * .75], rows: [1.044] }] });
    for (const [u, v] of [[a + .015, mid - .04], [mid + .04, b - .015]] as const)
      awning(g, wall, u, v, 3.544, { out: 1.108, drop: .377, hem: .176, scallops: 13, cloth: SF.white, frame: SF.iron });
    if (hi) {
      display(g, wall, a + .063, b - .063);
      g.use(light);
      for (const y of [.268, .817]) slab(g, wall, a, y, b, y + .043, .002, .041);
      // Pastel cards taped to the inside of one pane and a row of warm bulbs.
      g.use(rose);
      slab(g, wall, a + .284, 2.076, a + .794, 2.721, -.081, -.072);
      for (let i = 0; i < 4; i++) {
        g.use(light);
        slab(g, wall, a + .34, 2.486 - i * .094, a + .731, 2.527 - i * .094, -.072, -.068);
      }
      for (let i = 0; i < 8; i++) {
        const t = (i + .5) / 8;
        g.use(SF.bulb).ellipsoid(wall.p(a + (b - a) * t, 3.096 - .066 * Math.sin(t * Math.PI), .104), [.026, .027, .024], 5, 3);
      }
    }
  }
  // Chamfered entry with a single transom and an address on the diagonal.
  shopfront(g, glass, angle, { u0: 0, u1: angle.len, top: 3.581, floor: .19, wall: rose, inner: deepRose, frame: rose, kind,
    bays: [{ k: 'door', u0: .06, u1: angle.len - .06, v1: 3.45, leaf: 2.28, open: 1.195 }] });
  g.use(light);
  g.face3([W - CUT, 3.562, 0], [W, 3.562, 0], [W, 3.562, -CUT]);
  g.use(rose);
  slab(g, f, W - CUT, 3.553, W, 4.625, -.12, 0);
  slab(g, side, 0, 3.559, JEWELLER, 4.629, -.115, 0);
  pinkSign(g, f, DECK - .03, W + .115, hi);
  pinkSign(g, side, -.115, JEWELLER, hi);
  if (hi) {
    g.use(lintel);
    sheet(g, angle, rect(.074, 2.309, angle.len - .074, 3.411), [], -.09);
    line(g, angle, 'black', '80', angle.len / 2, 2.593, .337, .593, gold, .029);
    for (const [wall, pos] of [[f, W - CUT - .254], [side, CUT + .235]] as const) {
      g.use(lintel);
      slab(g, wall, pos - .088, 2.381, pos + .088, 3.09, -.039, .033);
      for (let i = 0; i < 4; i++)
        line(g, wall, 'sans', 'OPEN'[i]!, pos, 2.927 - i * .16, .126, .129, openGreen, .038);
    }
    // Keep the display cases clear of the diagonal door swing.
    g.use(lintel);
    g.box(13.679, 1.843, -6.723, 7.023, 3.67, .119);
    g.box(10.346, 1.853, -3.391, .119, 3.69, 6.65);
    g.use(SF.dark);
    g.box(13.744, .09, -3.397, 6.87, .18, 6.739);
    g.use(rose);
    g.box(13.741, 3.481, -3.397, 6.87, .101, 6.739);
    for (let i = 0; i < 8; i++) {
      const x = 11.167 + .702 * i;
      g.use(SF.bulb).ellipsoid([x, 3.375, -3.455], [.057, .062, .057], 6, 4);
    }
    display(g, side.sub(0, BALDWIN, 0, -2.811), .651, 5.414);
  }
  shopfront(g, glass, side, { u0: JEWELLER, u1: BALDWIN, top: 4.141, floor: .18, wall: lintel, inner: SF.pale, frame: SF.iron, kind,
    bays: [{ k: 'pane', u0: 7.028, u1: 8.419, v1: 2.88 }, { k: 'door', u0: 8.491, u1: 9.539, v1: 2.88, open: 0 }, { k: 'pane', u0: 9.641, u1: 11.454, v1: 2.88, cols: [1.2] }] });
  g.use(SF.black);
  slab(g, side, JEWELLER, 2.98, BALDWIN, 4.256, 0, .13);
  awning(g, side, JEWELLER, BALDWIN, 3.102, { out: 1.06, drop: .54, hem: .14, ends: true, cloth: wine });
  if (hi) {
    line(g, side, 'light', 'LAYA SKYE', 9.264, 3.592, .329, 3.831, SF.white, .145);
    line(g, side, 'sans', 'J E W E L R Y', 9.264, 3.266, .137, 2.011, SF.white, .145);
    display(g, side, 7.05, 8.372);
    display(g, side, 9.69, 11.373);
  }
}

/** K13 and K37. The two bulkheads have painted stretcher bond and a
 * charcoal sill. Small price cards hang *inside* the glass. Keep everything
 * in the display bays out of the swing and the path to the cheese counter. */
const sage = paint('price', [.16, .69, .46]), porcelain = paint('milk', [.92, .862, .76]);
const rind = paint('wax', [.712, .142, .083]);
export function cheeseWindows(g: Geo, f: Face, colours: number[]) {
  for (const [a, b] of [[SOUTH_END, 2.31], [3.593, CHEESE_EDGE]] as const) {
    g.use(SF.joint);
    sheet(g, f, rect(a, .132, b, .671), [], .004);
    g.use(porcelain);
    for (let j = 0; j < 6; ++j) {
      const y = .137 + j * .089;
      for (let x = a - (j % 2) * .141; x < b - .01; x += .282)
        sheet(g, f, rect(Math.max(a, x), y, Math.min(b, x + .271), y + .08), [], .011);
    }
    g.use(SF.iron);
    slab(g, f, a, .667, b, .705, -.063, .048);
    // Folded metal shelf, set back from the glass. The upper strip
    // evokes the row of produce photographs without printing an image.
    g.use(SF.pale);
    slab(g, f, a + .363, .717, b - .242, .757, -.695, -.185);
    g.use(SF.dark);
    const lo = a + .401, high = b - .192;
    sheet(g, f, rect(lo, 2.343, high, 2.95), [], -.092);
    for (let j = 0; j < 9; ++j) {
      const u = lo + (high - lo) * (j + .5) / 9, w = (high - lo) / 18;
      g.use(colours[(j + 4) % colours.length]!);
      sheet(g, f, rect(u - w + .007, 2.379, u + w - .007, 2.92), [], -.09);
      g.use(colours[(j * 3 + 2) % colours.length]!);
      sheet(g, f, [[u - w, 2.403], [u + w, 2.403], [u + w, 2.578], [u - .03, 2.722], [u - w, 2.679]], [], -.087);
      sheet(g.use(SF.paper), f, rect(u - .075, 2.831, u + .075, 2.856), [], -.084);
    }
    for (let j = 0; j < 6; ++j) {
      const x = lo + .153 + (high - lo - .231) * j / 6;
      const ink = [sage, SF.paper, sage, blue, sage, SF.paper][j]!;
      const y = 1.811 + .041 * ((j * 2) % 3), w = .209 + .019 * (j % 3);
      g.use(ink);
      sheet(g, f, rect(x - w / 2, y, x + w / 2, 2.224), [], -.098);
      g.use(ink === blue ? SF.paper : SF.ink);
      for (const h of [2.174, 2.118, y + .042])
        sheet(g, f, rect(x - .37 * w, h, x + .37 * w, h + .019), [], -.095);
      for (let i = 0; i < 3; i++)
        sheet(g, f, rect(x - .073 + .055 * i, y + .094, x - .042 + .055 * i, y + .173), [], -.095);
    }
    // Short stacks of wheels and boxed goods at the sill, with pendant lamps.
    for (let i = 0; i < 10; ++i) {
      const x = lo + .106 + (high - lo - .25) * i / 9;
      for (let j = 0; j < 1 + (i * 3 + (a > 0 ? 2 : 0)) % 4; ++j) {
        const y = .758 + j * .104;
        g.use(i % 4 === 0 ? rind : colours[(i + j) % colours.length]!);
        if (i % 3 === 1) slab(g, f, x - .085, y, x + .085, y + .104, -.476, -.253);
        else g.cylinder(f.p(x, y, -.39), f.p(x, y + .104, -.39), .111, .111, 10);
      }
    }
    for (const x of [lo + .342, high - .411]) {
      g.use(SF.iron);
      beam(g, f.p(x, 2.497, -.645), f.p(x, 2.994, -.645), .012);
      g.use(SF.bulb).ellipsoid(f.p(x, 2.463, -.645), [.067, .081, .067], 8, 6);
    }
  }
  // Address on the recessed transom, and vented metal over the door.
  g.use(SF.iron);
  sheet(g, f, rect(2.389, 2.319, 3.514, 2.978), [], -.09);
  for (let i = 0; i < 9; ++i) {
    const x = 2.418 + i * .121;
    sheet(g.use(SF.steel), f, rect(x, 2.349, x + .042, 2.941), [], -.085);
  }
  g.use(SF.black);
  slab(g, f, 2.715, 2.46, 3.19, 2.819, -.082, -.058);
  line(g, f, 'sans', '76', 2.952, 2.54, .176, .303, SF.white, -.054);
}
