/** Around Augusta and Baldwin. S3–S4, 27 September 2026.
 * Retail additions follow the mapped outlines. Carry an upper-storey
 * treatment across them without inserting a second line of shop doors. */
import type { Front, Survey, Sash } from './market-front.ts';
import { label } from '../signs/market-art.ts';
import { rowRoof } from '../../src/world/rowroofs.ts';
const black = '#19191b', cream = '#f2ead7', white = '#f6f3e8';

function cornice(s: Front, y: number, w: number, along = 0) {
  s.slab('bronze', y, .109, w, along, .108, .221);
  s.slab('walnut', y - .203, .217, w, along, .07, .141, true);
}

export function junction(m: Survey) {
  {
    const s = m.at('S3', -1395.08, -1259.68, "King's Café");
    s.mass(4.106, 8.54, 3.394, '#53583d', 'render');
    s.glass('#e5e1d7', { cover: 'raised', base: '#656554', door: [.132, 1.349], pane: 2.393, sill: .913 });
    s.steps(3, 2.336, 'stone', 1, 1.7);
    s.side(4.321, 'ramp');
    s.upper('olive', 'shade', 'grey', 3.767, 8.54,
      [.204, .738].map((x): Sash => [x, 2.721, 4.94, 6.812, 2, 0, 2]));
    s.slab('bronze', 8.547, .121, 10.221, 0, .052, .225);
    s.slab('forest', 3.778, 1.295, 10.157, 0, .047, .137);
    s.letters(label('none', "King’s Cafe", 'marker', cream, .925, .892), 3.899, .844, 5.432, .25, .198, .096);
    s.panel(label('#a54133', 'V E G E T A R I A N    R E S T A U R A N T', 'sans', cream, .898, .632),
      'oxblood', 3.197, .331, 5.828, .178, .201, .089);
    s.lamps(2.965, 3, .462);
    for (const x of [-4.803, -2.493, 4.756]) s.slab('white', 1.682, 2.862, .138, x, .026, .141);
  }
  {
    const s = m.at('S3', -1395.05, -1267.63, 'French Toast');
    s.mass(3.571, 9.543, 2.852, '#884532');
    s.glass('#292623', { cover: 'brick', base: '#874936', sill: .78, pane: .955, door: [.717, 1.088] });
    s.upper('red', 'white', 'buff', 3.434, rowRoof(s.building)!.eave, [
      [.259, 1.199, 4.131, 6.888, 1, 45, 3], [.721, 1.239, 4.151, 6.891, 1, 45, 3]
    ]);
    s.slab('black', 3.163, .856, s.w, 0, .031, .189);
    s.letters(label('none', 'French Toast', 'script', cream), 3.133, .516, 2.737, 0, .227, .033);
    s.awning('#242326', 2.993, .381, 1.102, { valance: .159 });
  }
  {
    const s = m.at('S3', -1394.65, -1273.46, 'Greelz');
    s.mass(4.249, 5.97, 5.706, '#432e28', 'boards');
    s.glass('#2b2522', { base: '#4f372b', cover: 'boards', pane: 1.313, door: [.613, 1.069], sill: .595 });
    s.upper('timber', 'bronze', 'bronze', 4.11, 5.97, [], [0, .501]);
    s.slab('bronze', 5.983, .129, 5.868, 0, .041, .28);
    for (let i = 0; i < 6; i++) s.slab('cedar', 4.408 + i * .24, .218, 5.701, 0, .146, .116);
    s.panel({ paper: '#1c2431', lines: [
      ['GREELZ', 'marker', '#ffc738', .811, .546, .5, .378],
      ['in Kensington', 'hand', white, .553, .177, .49, .784],
    ] }, 'navy', 3.752, 1.482, 5.642, -.047, .104, .215, 1);
    s.awning('#22242a', 3.263, .61, 1.263, { width: s.w + .058, valance: .154, text: label('none', 'G R E E L Z', 'sans', white), textWidth: 1.897 });
    s.lamps(4.507, 2, .681);
  }
  {
    const s = m.at('S3', -1378.66, -1264.95, 'Taco Gus', ['Gus Tacos', 'fastfood', 'counter']);
    s.mass(3.493, 3.762, 2.417, '#e8e3d6', 'paint');
    s.glass('#24201c', { base: '#eadfd4', cover: 'subway', sill: .565, pane: 1.435, door: [.167, .993] });
    s.slab('white', 3.708, .199, 5.06, 0, .046, .359);
    s.slab('black', 3.371, 1.037, 4.897, 0, .017, .384);
    // Two cuts, one over the other, form the pale keyline of the red letters.
    s.letters(label('none', 'GUS TACOS', 'block', white, .951, .88), 3.37, .737, 4.457, .026, .412, .056);
    s.letters(label('none', 'GUS TACOS', 'block', '#d93427', .946, .839), 3.368, .737, 4.457, .026, .476, .014);
    s.panel(label('#f8f3e8', 'Taqueria', 'brush', black), 'black', 2.419, .527, 2.785, .714, .044, .082, 1);
    s.letters(label('none', '225', 'sans', black), 1.851, .204, .374, -1.584, .055, 0);
    s.slab('black', 2.842, .083, 4.928, 0, .02, .735);
  }
  {
    // 227 and 229 share a terrace. Keep the little shop at 225 clear.
    const s = m.at('S3 S4', -1374.45, -1268.79, 'Augusta Coffee Bar');
    s.mass(3.832, 4.376, 3.51, '#262528', 'boards');
    s.building.roof = 0;
    delete s.building.row;
    s.glass('#252629', { base: '#393333', cover: 'boards', pane: 1.492, door: [.328, 1.094] });
    s.steps(3, 1.697, 'cedar', 0, 2.8);
    s.side(-3.515, 'deck');
    s.side(1.337, 'deck');
    const band = { paper: '#191e27', motif: 'ribbed', resolution: [491, 98] } as const;
    s.panel({ ...band, resolution: [491, 98] }, 'charcoal', 3.94, 1.269, 6.986);
    s.slab('black', 4.649, .15, 7.046, 0, .044, .235);
    s.awning('#ed8f31', 3.43, .252, 2.942, { width: 4.882, along: -1.061, valance: .093 });
    s.slab('black', 1.895, 2.643, .085, 1.276, 2.771, .088);
    s.panel({ paper: '#2c2223', motif: 'swirl', accent: '#c57343' }, 'bronze', 1.921, 2.497, 1.608, .444, .053, .071);
    const north = m.fill('S3 S4', 'w203542710', -1374.50, -1275.79, ['Augusta Coffee Bar', 'cafe', 'cafe']);
    north.mass(3.947, 4.453, 3.54, '#201f20', 'boards');
    north.glass('#252427', { sill: .573, door: [.711, 1.163], pane: 1.545, base: '#544336', cover: 'boards' });
    north.steps(3, 1.632, 'cedar', 0, 2.8);
    north.side(-3.494, 'deck');
    north.side(3.486, 'deck');
    north.panel({ ...band, resolution: [491, 98] }, 'charcoal', 3.94, 1.269, 6.996);
    north.slab('black', 4.649, .15, 7.095, 0, .044, .235);
    north.awning('#ed8f31', 3.43, .252, 2.942, { width: 7.006, valance: .093 });
    for (const x of [-3.414, -.326, 3.429]) {
      north.slab('black', 1.892, 2.645, .081, x, 2.766, .082);
      north.slab('black', 3.138, .072, .074, x, .102, 2.852);
    }
    north.panel({ paper: '#293652', motif: 'facets', resolution: [112, 112] }, 'black', 4.029, .938, 1.092, -.116, .214, .07);
    const side = m.fill('S4 V6', 'w203542710', -1367.58, -1279.17, ['Augusta Coffee Bar', 'cafe', 'cafe']);
    side.glass('#232022', { base: '#352726', cover: 'boards', sill: .614, pane: 1.849, door: [.442, 1.171] });
    side.panel(label('#f6f1ed', 'AUGUSTA  COFFEE', 'sans', black, .803, .43), 'white', 3.832, 1.471, 6.788, 3.314, .024, .191);
    side.panel(label('#17191c', 'coffee', 'script', cream, .437, .346), 'black', 3.841, 1.487, 6.984, -3.552, .036, .157);
    side.slab('black', 4.65, .15, 13.823, 0, .044, .235);
  }
  {
    // 235 Augusta is shared by two counters. The clipped face is the
    // churro window. The long run of red brick belongs to the older mass.
    const a = m.at('S4', -1377.88, -1295.04, 'Okay Maguey');
    const c = m.fill('S4 V6', 'w414728015', -1376.29, -1291.24, ['I Love Churros', 'bakery', 'bakery']);
    const b = m.fill('S4 V6', 'w414728015', -1369.88, -1290.10, ['Okay Maguey', 'restaurant', 'bistro']);
    a.mass(3.036, 3.102, 2.349, '#382f2c', 'boards');
    a.glass('#252124', { base: '#525154', sill: .972, pane: 1.849, door: [.177, .944] });
    c.glass('#211f1d', { base: '#74716b', sill: 1.003, pane: 1.55, door: [.817, .884] });
    b.glass('#232323', { base: '#616f4d', sill: .989, pane: 1.771, door: [.205, .923] });
    a.hip(2.871, 1.078, .558, 1.373, 'flashing', false, true);
    c.hip(2.871, 1.078, .558, 1.373, 'flashing', true, true);
    b.hip(2.871, 1.078, .558, 1.373, 'flashing', true, false);
    a.slab('charcoal', 3.503, .893, 5.474, 0, -3.468, 2.075);
    b.slab('charcoal', 3.497, .894, 9.483, 0, -2.219, .842);
    c.slab('charcoal', 3.483, .895, 2.241, .083, -2.323, .959);
    for (const s of [a, c, b]) {
      s.slab('black', 2.593, .336, s.w + .301, 0, .054, .141);
      for (const x of [-1, 1]) s.slab('charcoal', 1.457, 2.598, .109, x * s.w * .5, .026, .159);
    }
    c.slab('cedar', 1.039, .084, 2.279, -.559, .048, .292);
    c.letters(label('none', 'CHURROS', 'sans', white, .971, .73), 1.818, .221, 1.442, -.426, .053, 0);
    a.slab('cedar', 1.047, .085, 3.207, .813, .034, .295);
    a.letters(label('none', 'CHURROS', 'block', white, .93, .818), .643, .47, 2.963, .806, .044, 0);
    a.panel({ paper: black, lines: [
      ['I', 'bold', white, .033, .574, .113, .499],
      ['CHURROS', 'block', white, .648, .524, .594, .494],
    ] }, 'charcoal', 6.73, .839, 5.406, .029, -3.089, .114, 0);
    a.letters({ paper: 'none', motif: 'heart', accent: '#e23135' }, 6.737, .778, .736, -1.562, -2.962, .023);
    a.slab('bronze', 7.284, .141, 5.645, .027, -3.247, .322);
    // Small peaked, pale green boards along Baldwin.
    for (const x of [-1.377, .906, 3.184]) {
      b.letters({ paper: 'none', motif: 'peak', resolution: [144, 67] }, 3.215, .963, 2.153, x, .596, .032);
      b.letters({ paper: 'none', motif: 'lattice', resolution: [166, 34] }, 1.316, .411, 2.099, x, .582, .022);
      b.letters({ paper: 'none', motif: 'pennants', resolution: [173, 31] }, 2.557, .334, 2.12, x, .59, .018);
      b.slab('cedar', 1.464, 2.584, .098, x - 1.054, .484, .115);
      b.slab('cedar', 1.092, .098, 2.149, x, .061, .521);
    }
    b.panel(label('#aab789', 'Okay Maguey', 'round', '#25342a', .778, .383), 'forest', .663, .742, 2.159, .906, .084, .111);
    const u = m.at('S4 V6', -1364.415, -1291.86, 'Nomnom Fruit');
    u.mass(3.922, 7.31, 2.496, '#884d37');
    delete u.building.row;
    delete u.building.skin;
    u.building.roof = 0;
    const sashes = (xs: number[]): Sash[] => xs.map((x, i) =>
      [x, i % 3 ? .972 : 1.118, 4.179, 6.121, 1, 42, i % 2 ? 2 : 3]);
    u.upper('red', 'white', 'buff', 3.817, 7.31, sashes([.07, .207, .314, .429, .541, .652, .784, .906]));
    u.upper('red', 'black', 'buff', 3.721, 7.31, sashes([.177, .496, .812]), true, 0);
    cornice(u, 7.28, 21.619, .486);
    u.slab('walnut', 6.706, .726, 21.446, .484, .097, .139);
    u.slab('bronze', 6.32, .108, 21.506, .484, .107, .209);
    for (const x of [-5.283, 4.976]) u.slab('corten', 5.091, 2.441, .228, x, .051, .21);
    // V6 shows the dessert counter behind a red canvas awning. Its white
    // menu cards sit inside the glass. Only the east bay is fully visible.
    u.glass('#262121', { base: '#af302c', cover: 'panel', sill: .924, pane: 1.776, door: [.408, 1.066] });
    u.slab('red', 3.566, .811, 5.416, 2.864, .023, .111);
    u.awning('#bb3335', 3.969, .937, 1.046, { width: 5.577, along: 2.777, valance: .154,
      ramp: true, text: label('none', 'Nomnom Fruit', 'soft', cream, .916, .793), textWidth: 3.551, textHeight: .672 });
    for (const x of [.226, 5.419]) u.slab('red', 1.718, 3.177, .144, x, .037, .121);
    for (const x of [.633, 2.896, 5.137]) {
      u.slab('black', 4.209, .039, .049, x, .082, .666);
      u.slab('black', 4.158, .089, .221, x, .617, .213);
    }
  }
}
