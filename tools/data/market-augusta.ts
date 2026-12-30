/** Augusta Avenue. Drawing numbers refer to the 2026 photo register. */
import { FacadeStyle, type BuildingsFile } from '../../src/shared/city-types.ts';
import type { Survey, Front } from './market-front.ts';
import { label, type Art } from '../signs/market-art.ts';

const white = '#f2efe6', black = '#1d1d20', gold = '#dfc685', red = '#a62421';
const kitchen: Art = { paper: '#f2eff0', lines: [
  ['KENSINGTON', 'heavy', '#583789', .49, .339, .289, .409],
  ['KITCHEN', 'heavy', '#b01762', .389, .339, .746, .409],
  ['T A S T E   T H E   T R E N D .    L O V E   T H E   F L A V O U R', 'serif', '#302732', .663, .11, .5, .75]
] };
const film: Art = { paper: '#181715', motif: 'reel', accent: '#bcac75', lines: [['FILM CAFE', 'sans', gold, .632, .379, .636, .637]] };

// K24. Thin black pickets on a wood frame, with the handrail and three
// posts facing the street. Both terraces stop short of the door on the right.
function terrace(s: Front, along: number, width: number, reach: number) {
  const x0 = along - width / 2, x1 = along + width / 2;
  const post = (u: number, z: number) => {
    s.slab('cedar', .746, 1.176, .118, u, z - .06, .12);
    s.slab('walnut', 1.299, .055, .15, u, z - .076, .152);
    s.slab('cedar', 1.35, .059, .118, u, z - .059, .118);
  };
  for (const x of [x0, along, x1]) post(x, reach);
  for (const h of [.273, 1.192]) {
    s.slab('cedar', h, .096, width, along, reach - .051, .102);
    for (const x of [x0, x1]) s.slab('cedar', h, .094, .103, x, .146, reach - .146);
  }
  const n = Math.floor(width / .164);
  for (let i = 1; i < n; i++) s.slab('black', .728, .859, .024, x0 + i / n * width, reach - .012, .024);
  for (const x of [x0, x1]) {
    post(x, .182);
    for (let i = 1; i <= 13; i++)
      s.slab('black', .729, .86, .023, x, .17 + (reach - .176) * i / 14, .024);
  }
}

function kitchenEaves(s: Front, words: string[], w = s.w, along = 0) {
  s.glass('#202023', { base: '#393332', sill: .586, pane: 1.45 });
  s.slab('black', 3.42, .92, w, along, .018, .165);
  s.awning('#292a2a', 3.44, .407, 1.23, { width: w, along, valance: .193 });
  const step = w / words.length;
  words.forEach((t, i) => {
    const u = along + step * (i + .5 - words.length / 2);
    s.panel(label(i % 2 ? '#9f1550' : '#34286c', t, 'bold', white, .853, .616), 'white', 3.009, .247, step * .863, u, 1.214, .093, 0);
  });
}

export function augusta(m: Survey) {
  // 279 and 277 are paired counters on the same tan-brick wall. The
  // red-brick Koi address, 281, lies just beyond its north end (see below).
  {
    const s = m.at('03 24 S7', -1373.6, -1441.8, 'Koi JP Sushi', ['Tortillería El Trompo', 'bakery', 'bakery']);
    s.mass(4.07, 8.52, 4.97, '#a37550');
    s.upper('buff', 'shade', 'bronze', 3.996, 8.52, [
      [.166, 4.44, 4.286, 7.18, 3, 34, 34], [.50, 4.49, 4.286, 7.18, 3, 0, 2], [.832, 4.43, 4.286, 7.18, 3, 32, 50]
    ]);
    s.slab('bronze', 8.524, .138, 15.617, 5.144, .016, .254);
    s.glass('#252324', { sill: .38, pane: 1.074, base: '#413126' });
    s.panel({ paper: '#1d1d20', lines: [
      ['TORTILLERIA', 'bold', '#eed0a8', .583, .188, .465, .168],
      ['EL TROMPO', 'heavy', '#e54736', .804, .374, .475, .493],
      ['100% Natural   Gluten FREE', 'hand', white, .627, .147, .451, .815]
    ] }, 'black', 3.548, 1.416, s.w + .085, 0, .029, .157);
    s.awning('#242322', 3.06, .417, 1.44, { valance: .177 });
    terrace(s, -.842, 2.754, 2.494);
    // The open, empty blade frame seen above the awnings.
    for (const depth of [.053, 1.313]) s.slab('bronze', 6.21, 4.333, .071, 2.373, depth, .062);
    for (const y of [4.076, 8.344]) s.slab('bronze', y, .076, .078, 2.373, .029, 1.379);
  }
  {
    const s = m.at('03 24 S7', -1373.7, -1436.8, 'El Trompo');
    s.glass('#922821', { base: '#ac3e27', cover: 'brick', sill: .514, door: [.722, 1.037] });
    s.panel({ paper: '#b22f21', motif: 'top', lines: [
      ['TACOS AL PASTOR', 'heavy', '#fffaf0', .416, .156, .464, .13],
      ['EL', 'marker', '#fff6de', .102, .185, .342, .736],
      ['TROMPO', 'marker', '#fff6de', .326, .176, .607, .737]
    ] }, 'red', 3.565, 1.505, s.w + .04, 0, .021, .147);
    terrace(s, -.981, 2.931, 2.723);
    s.awning('#28272b', 3.022, .373, 2.751, { width: 3.422, along: -.912, valance: .142 });
    // Partial roll-down shade and yellow corner bracing. Leave the
    // entrance next to Orbital and the pavement beside it unobstructed.
    s.slab('charcoal', 2.236, .586, 2.925, -.981, 2.591, .038);
    for (const x of [.446, .579]) s.slab('yellow', 1.449, 2.576, .044, x, 2.611, .051);
    for (let i = 0; i < 7; i++) s.slab('yellow', .337 + i * .329, .038, .179, .513, 2.618, .047);
    s.slab('black', 2.532, .063, 3.115, -.98, 2.615, .086);
    for (const t of [-1, 1]) s.slab('red', 1.605, 2.9, .223, t * (s.w / 2 - .104), .022, .165);
  }
  {
    const s = m.at('03 24 S7', -1373.7, -1431.6, 'Orbital Arts');
    s.glass('#e2ddd1', { base: '#efe9da', sill: .354, door: [.33, 1.01] });
    s.panel({ paper: '#445675', motif: 'eye' }, 'white', 3.588, .933, s.w + .079, 0, .019, .177, 2);
    s.awning('#ec7841', 3.188, .737, 1.012, { valance: .247 });
    s.slab('white', 2.016, 3.719, .422, s.w * .5 - .107, 0, .224);
    // Vertical lettering on the white return and a metal chase over the jamb.
    s.slab('white', 4.746, 4.837, .221, -2.451, .041, .276);
    s.slab('alu', 6.433, 3.992, .306, -2.45, .044, .237);
    s.slab('white', 1.881, 3.758, .472, 2.346, .02, .241);
    s.diagonal({ ...label('#ece9e1', 'ORBITAL ARTS', 'bold', black, .95, .76), vertical: true },
      'white', 2.431, 2.363, .794, 2.804, -90, -.375);
  }
  {
    const s = m.at('01 03 07 S6', -1373.6, -1421.7, 'Bungalow');
    s.mass(3.56, 8.14, 4.81, '#eee9de', 'paint');
    s.glass('#a89883', { base: '#a5927a', cover: 'brick', pane: 1.339, sill: .69, door: [.488, 1.37] });
    s.steps(2, 2.477, 'stone');
    s.upper('milk', 'bronze', 'buff', 3.322, 8.14, [[.224, 2.349, 5.022, 7.087, 2, 35, 18], [.700, 2.621, 5.022, 7.087, 2, 35, 2]]);
    s.cooler(-1.802, 5.061, .565);
    s.slab('charcoal', 8.17, .124, s.w + .35, 0, -.02, .231);
    s.porch(3.119, 9.283, 1.479, .779);
    s.letters(label('none', 'bungalow', 'round', '#e66c25', .962, .92), 4.366, .655, 2.207, -3.254, .164, .08);
    s.slab('walnut', 2.801, .322, 1.473, -.107, .019, .07);
    s.letters(label('none', '273', 'serif', gold), 2.81, .251, .661, -.107, .098, .005);
  }
  {
    const s = m.at('03 07', -1373.7, -1414.6, 'The Burgernator');
    s.mass(4.271, 7.35, 4.38, '#48494a', 'paint');
    s.glass('#171719', { sill: .45, pane: 1.109, base: '#353334', door: [.307, .974] });
    s.upper('charcoal', 'bronze', 'black', 4.074, 7.35, [[.519, 2.425, 4.84, 6.58, 2, 36, 2]]);
    s.panel({ paper: '#181819', motif: 'bun', accent: '#edebe1' }, 'black', 4.226, .961, 2.946, .115, .026, .221, 2);
    s.panel({ paper: '#f1ece3', lines: [['T H E', 'tall', black, .127, .118, .5, .158], ['BURGERNATOR', 'tall', black, .596, .492, .5, .547]] }, 'black', 3.238, .883, 3.139, .128);
    s.blade({ paper: '#171719', accent: '#413839', round: true, lines: [
      ['THE', 'tall', white, .156, .091, .5, .28], ['BURGERNATOR', 'tall', white, .765, .218, .5, .473], ['269 AUGUSTA', 'sans', white, .476, .077, .5, .716],
    ] }, 'black', 4.555, 1.13, 1.13, 1.853, .184);
  }
  {
    const s = m.at('01 03 07', -1373.7, -1407.1, 'Birria Catrina');
    s.mass(3.88, 7.35, 5.219, '#67666a', 'paint');
    s.glass('#441a18', { cover: 'subway', base: '#a62924', sill: .591, door: [.398, 1.054] });
    s.upper('milk', 'black', 'charcoal', 3.789, 7.35, [[.496, 2.484, 4.65, 6.341, 2, 28, 2]], [0, .5]);
    s.upper('charcoal', 'black', 'charcoal', 3.789, 7.35, [[.512, 2.33, 4.63, 6.311, 2, 34, 18]], [.5, 1]);
    // Two adjacent factory bays, one in white paint, the other in charcoal.
    s.slab('red', 3.464, 1.024, 5.284, -2.566, .038, .171);
    s.letters(label('none', 'BIRRIA CATRINA', 'condensed', '#6a1315', .939, .751), 3.47, .865, 4.272, -2.216, .219, .043);
    s.blade({ paper: '#a61e1b', accent: '#efb88c', round: true, lines: [['BIRRIA', 'serif', white, .63, .174, .5, .358], ['CATRINA', 'serif', white, .747, .163, .5, .621]] }, 'red', 3.553, .81, .81, -4.732);
    s.awning('#211e20', 3.101, .454, .947, { width: 5.247, along: -2.535, valance: .191 });
    for (const x of [-4.983, -.134]) s.slab('red', 1.562, 2.922, .214, x, .021, .181);
  }
  {
    // The small dental unit is distinct from the much wider red storefront.
    const s = m.fill('01 07', 'w414728037', -1373.7, -1398.6, ['Dentist', 'office', 'clinic']);
    s.mass(3.578, 7.35, 3.031, '#a18b78', 'render');
    s.glass('#c7c1b5', { base: '#857164', sill: .355, pane: 1.424 });
    s.upper('grey', 'bronze', 'buff', 3.347, 7.35, [[.25, 1.27, 4.419, 6.337, 1, 0, 2], [.748, 1.27, 4.419, 6.337, 1, 0, 2]]);
    s.slab('stone', 3.158, .796, s.w, 0, .034, .121);
    s.letters(label('none', 'DENTIST', 'wide', white, .955, .89), 3.201, .532, 3.081, 0, .168, .056);
  }
  {
    // Public Butter shares the taller warehouse with an upstairs entrance.
    const s = m.at('03 05 07', -1394.2, -1422.1, 'Public Butter');
    s.mass(4.137, 12.07, 3.658, '#95513a');
    s.glass('#827d74', { pane: 1.49, sill: .231, door: [.659, 1.867], base: '#663f32' });
    const windows = (bottom: number, top: number) => [.102, .367, .568, .829].map((x, i): import('./market-front.ts').Sash =>
      [x, i === 3 ? 2.24 : 1.614, bottom, top, 2, 51, 0]);
    s.upper('red', 'white', 'buff', 4.113, 7.963, windows(4.661, 7.277));
    s.upper('red', 'white', 'buff', 7.963, 12.07, windows(8.592, 11.293));
    s.slab('charcoal', 12.086, .163, 14.741, -2.793, .012, .27);
    s.slab('charcoal', 3.476, 1.355, s.w + .149, 0, .031, .12);
    s.letters({ paper: 'none', lines: [
      ['PUBLIC', 'condensed', white, .372, .793, .218, .5], ['BUTTER', 'condensed', white, .388, .793, .638, .5],
      ['FOR THE', 'tall', white, .137, .264, .921, .322], ['MASSES', 'tall', white, .137, .264, .921, .694],
    ] }, 3.38, .766, 8.101, 0, .173, .038);
    s.letters({ paper: 'none', lines: [['Blue Banana', 'serif', '#4278a9', .94, .756, .493, .433], ['Market', 'sans', '#4477ac', .182, .183, .869, .881]] }, 7.964, .954, 7.959, -.263, .182, .06);
    s.awning('#c4972b', 4.165, .156, .438, { valance: .084, width: s.w + .13 });
  }
  {
    const s = m.at('05', -1394.3, -1415.1, 'Eloquence Tattoo');
    s.glass('#453932', { look: 'metal', sill: .436, door: [.39, 1.158], base: '#784532' });
    s.slab('corten', 3.377, 1.403);
    s.letters(label('none', '250', 'sans', white), 3.327, .667, 1.373, .475, .172, .021);
  }
  {
    const s = m.at('01', -1378.6, -1382.2, 'The Organic Press');
    s.mass(3.342, 4.50, 4.953, '#d0b887', 'render');
    s.glass('#74634a', { base: '#c3b085', sill: .627, pane: 2.016 });
    s.awning('#c1b38f', 3.217, .584, 1.294, { valance: .216, scallop: true });
    s.panel({ paper: '#ecc645', lines: [
      ['JEANS   T-SHIRTS   SWEAT SHIRTS   PANTS', 'tall', '#944932', .868, .31, .51, .303],
      ['JACKETS   WINTER COATS   SEASON ITEMS', 'tall', '#944932', .865, .31, .51, .701]
    ] }, 'bronze', 3.796, .939, 4.374, -3.634, .031, .155, 1);
    for (const x of [-5.723, -1.563]) s.slab('bronze', 3.469, 1.254, .066, x, -.223, .196);
  }
  {
    const s = m.at('02 09', -1378.8, -1358.5, 'Augusta Fruit Market', ['Kensington Kitchen', 'fastfood', 'counter']);
    kitchenEaves(s, ['CHEESE FOAM LATTE', 'ESPRESSO', 'ICE CREAM', 'MILKSHAKE', 'KOREAN FRIED CHICKEN'], s.w + .383);
    // The two streets meet under a projecting white panel at 45 degrees.
    s.diagonal(kitchen, 'white', 3.864, .847, 3.216, -s.centre - .617, 45, .459);
    for (const x of [-5.319, -.362, 5.327]) s.slab('black', 1.607, 3.012, .173, x, .787, .182);
  }
  {
    const s = m.at('02 09', -1375.7, -1364.2, 'Augusta Fruit Market', ['Kensington Kitchen', 'fastfood', 'counter']);
    kitchenEaves(s, ['HOT DOG', 'MILKSHAKE', 'KOREAN FRIED CHICKEN'], 6.03, .105);
    // Continue the low canopy and dark glazing on the Nassau return.
    s.upper('charcoal', 'bronze', 'grey', .177, 3.645, [
      [.722, 1.784, .661, 2.781, 2, 19, 6], [.907, 1.722, .661, 2.781, 2, 19, 6],
    ], [0, .638]);
    s.awning('#292a2a', 3.44, .407, 1.23, { width: 3.98, along: -4.899, valance: .193 });
  }
  {
    const s = m.at('01 06 09', -1389, -1356.7, 'Eative Film Cafe');
    s.glass('#637142', { base: '#80a557', sill: .792, pane: 1.669 });
    s.slab('charcoal', 3.588, 1.184, s.w + .297);
    s.awning('#242325', 3.37, .46, 1.133, { valance: .243, text: label('none', 'F I L M    C A F E', 'sans', gold), textWidth: 3.687 });
    s.panel(film, 'black', 4.353, 1.215, 4.27, 2.839, .019, .173, 1);
  }
  {
    const s = m.fill('01 09', 'w414728050', -1390.2, -1363.3, ['Eative Film Cafe', 'cafe', 'cafe']);
    s.glass('#87ac4a', { base: '#7d9e44', sill: .748, pane: .835 });
    s.panel(film, 'black', 4.492, 1.269, s.w + .196, 0, .024, .168, 1);
    s.slab('charcoal', 3.441, .924, s.w + .267);
    s.awning('#211e1b', 3.478, .233, .852, { valance: .19, width: s.w + .355 });
  }
  {
    const s = m.fill('06 09', 'w414728044', -1389.2, -1347.5, ['Daniel Safety Workwear', 'fashion', 'streetwear']);
    s.glass('#292720', { base: '#32302a', pane: 1.218, sill: .31, door: [.534, 1.171] });
    const sign: Art = { paper: '#c1a457', motif: 'boots', accent: '#987237', lines: [
      ['DANIEL SAFETY WORKWEAR Ltd.', 'condensed', '#292523', .745, .263, .5, .215],
      ['226 Augusta Ave. Toronto', 'bold', '#473223', .466, .135, .5, .494],
      ['Tel  (416) 593-9659', 'serif', '#453126', .376, .138, .5, .711],
      ['Fax  (416) 593-9341', 'serif', '#453126', .376, .138, .5, .891],
    ] };
    s.panel(sign, 'bronze', 4.176, 1.493, 5.578, .117, .057, .158, 1);
    s.awning('#2e2d28', 3.624, .684, 1.65, { valance: .19, width: s.w + .254 });
  }
  {
    const s = m.at('23 S3', -1390.4, -1246.4, 'Carlos House of Spice');
    s.glass('#402e25', { base: '#6d261f', sill: .631, pane: 1.49 });
    const board: Art = { paper: '#241e23', motif: 'peppers', lines: [
      ['Carlos’', 'hand', white, .218, .493, .136, .545], ['HOUSE OF', 'bold', white, .172, .24, .366, .446],
      ['spice', 'brush', white, .334, .635, .636, .412], ['SPICE OF YOUR LIFE', 'serif', white, .295, .113, .561, .855],
      ['Since 1975', 'sans', white, .125, .126, .908, .155],
    ] };
    s.panel(board, 'black', 3.975, 1.333, s.w + .183, 0, .04, .197);
    s.awning('#352622', 3.02, .349, 1.469, { valance: .191 });
    for (const t of [-1, 1]) s.panel({ paper: '#381819', motif: 'peppers' }, 'oxblood', 1.553, 2.72, .41, t * (s.w / 2 - .221), .025, .081);
  }
  {
    const s = m.at('23 S3', -1390.4, -1237.8, 'Pizzeria Via Mercanti');
    s.glass('#e2dad0', { sill: .614, base: '#75809a', pane: 1.647 });
    s.panel({ ...label('#15467d', 'PIZZERIA VIA MERCANTI', 'serif', '#d4dfdd', .751, .449), motif: 'border', accent: '#7088af' }, 'black', 3.991, 1.003, s.w * .77, -.32, .045, .167, 1);
    s.awning('#778ba8', 3.387, .438, 1.173, { valance: .223, width: s.w + .058 });
  }
  {
    const s = m.fill('36', 'w203542710', -1374.46, -1239.35, ['Lao-Chinese Association of Ontario', 'office', 'bureau']);
    s.mass(4.088, 4.611, 3.593, '#28292d', 'paint');
    s.building.roof = 0;
    delete s.building.row;
    s.glass('#312721', { sill: .506, base: '#262529', cover: 'brick', pane: 2.572, door: [.794, .824] });
    s.upper('charcoal', 'black', 'black', 2.973, 4.611, []);
    s.slab('black', 2.956, .158, 3.609, 0, .022, .248);
    s.panel({ paper: '#cbd0cf', motif: 'curtain' }, 'bronze', 1.651, 2.342, 1.937, -.609, .057, .06, 1);
    s.panel({ paper: '#bc4d51', lines: [
      ['安 省 寮 華 聯 誼 會', 'han', '#ebcc70', .772, .33, .523, .254],
      ['Lao-Chinese Association of Ontario', 'condensed', gold, .838, .206, .505, .577],
      ['215 Augusta Ave.  Toronto, Ontario', 'bold', gold, .79, .111, .489, .842],
    ] }, 'alu', 4.078, 1.055, s.w + .035, 0, .157, .134, 1);
    s.lamps(3.337, 2, .451);
  }
  {
    const s = m.fill('34', 'w804618128', -1374.43, -1126, ['Fu-Kien Society of Ontario', 'office', 'bureau']);
    s.mass(4.247, 8.286, 2.452, '#6a432f');
    // A single low ridgeline. The original twin gables cut through the sign.
    s.building.roof = 0;
    delete s.building.row;
    s.glass('#ebe2cf', { base: '#8b6850', cover: 'brick', sill: .889, pane: 1.352, door: [.509, 1.639] });
    s.upper('umber', 'white', 'buff', 3.542, 8.286, [
      [.133, 1.522, 4.546, 6.521, 1, 38, 22], [.363, 1.541, 4.546, 6.521, 1, 38, 22],
      [.645, 1.493, 4.546, 6.521, 1, 38, 22], [.864, 1.472, 4.546, 6.521, 1, 38, 22]
    ]);
    s.slab('bronze', 6.824, .218, s.w + .283, 0, .044, .387, true);
    s.tiledRoof(6.973, s.w + .403, 1.409, .814, true);
    s.tiledRoof(3.212, s.w + .414, 1.014, 1.404);
    for (const side of [-1, 1]) {
      s.slab('stone', .645, 1.035, 3.874, side * 3.215, .061, .374);
      s.slab('cream', 1.192, .115, 3.928, side * 3.215, .051, .447);
      s.slab('white', 2.086, 1.651, .107, side * 4.466, .132, .186);
    }
    for (const along of [-2.84, 3.066]) {
      s.slab('red', 1.593, 3.014, .297, along, .989, .318);
      for (const y of [.329, 2.897]) s.slab('cream', y, .216, .393, along, .955, .391);
    }
    s.panel(label('#ce291e', '加 東 福 建 同 鄉 會', 'han', '#ffd251', .858, .823), 'alu', 7.375, 1.053, 8.456, .472, .928, .149, 1);
    s.panel(label('#00504a', 'FU - KIEN  SOCIETY  OF  (ONT.)  CANADA', 'serif', white, .938, .605), 'alu', 6.691, .348, 8.456, .472, .927, .149, 1);
    for (const x of [-3.234, 4.101]) s.slab('bronze', 7.162, 1.346, .081, x, .158, .807);
  }
}

/** South-east of Oxford. In the original downtown sheet this bay was a
 * distant residential box in town.bin. Extend the walkable shops to the
 * party wall. Survey control: C50H_SOUTH_1/36943, Ht 10.44 m, west wall
 * from -1373.58/-1453.43 to -1373.62/-1444.35. At the back keep the
 * low-detail service wings. The split at 281/283 is estimated from K24. */
export function oxford(m: Survey, city: BuildingsFile) {
  const main = 'city:50H_SOUTH_1:36943:281-283', end = 'city:50H_SOUTH_1:36943:285';
  function add(osm: string, outer: number[], seed: number) {
    const existing = city.buildings.find(b => b.osm === osm);
    if (existing) {
      if (JSON.stringify(existing.outer) !== JSON.stringify(outer)) throw new Error('Recheck the footprint at ' + osm);
      return;
    }
    city.buildings.push({ osm, outer, y0: 0, y1: 10.44, style: FacadeStyle.BrickVictorian,
      wall: [147, 77, 56], trim: [199, 181, 156], glass: [60, 71, 77],
      floorH: 3.163, groundH: 3.94, bayW: 3.091, balcony: 0, roof: 0, tier: 0, seed, use: 3, frontage: [0] });
  }
  add(main, [-1373.58, -1453.43, -1373.62, -1444.41, -1364.71, -1444.30, -1364.70, -1453.77], 40653);
  add(end, [-1374.03, -1457.88, -1374.19, -1453.96, -1373.58, -1453.43, -1364.70, -1453.77, -1364.72, -1458.52, -1372.38, -1458.49], 40654);
  {
    const s = m.fill('03 24 39 S7', main, -1373.6, -1448.92, ['Koi JP Sushi', 'restaurant', 'sushi'], [4.53, 8.904]);
    s.glass('#16171a', { base: '#533725', door: [.211, 1.046], sill: .481, pane: 1.217 });
    s.upper('red', 'bronze', 'buff', 3.669, 7.13, [[.507, 1.759, 4.728, 6.245, 1, 30, 6]], [.492, 1]);
    s.upper('red', 'bronze', 'buff', 7.13, 10.44, [[.507, 1.759, 8.153, 9.487, 1, 35, 6]], [.492, 1]);
    s.slab('bronze', 10.467, .117, 4.574, 0, .058, .16);
    s.panel({ paper: '#1d1d20', lines: [
      ['KOI : JAPAN', 'sans', white, .597, .42, .351, .4],
      ['Stylish Pocket Sushi', 'hand', white, .437, .146, .714, .822],
    ] }, 'black', 3.455, 1.028, s.w + .05, 0, .04, .159);
    s.blade(label('#ece6df', 'KOI', 'serif', black, .45, .48), 'white', 4.289, 1.023, .799, 1.786);
  }
  {
    const s = m.fill('03 24 S7', main, -1373.6, -1448.92, ['Milk & Cookies', 'bakery', 'sweets'], [.126, 4.53]);
    s.glass('#2a2521', { cover: 'brick', base: '#e4d14b', door: [.786, .953], sill: .392, pane: 1.416 });
    s.upper('buff', 'white', 'bronze', 3.951, 7.13, [[.498, 3.601, 4.571, 6.252, 2, 29, 6]], [0, .492]);
    s.upper('buff', 'white', 'bronze', 7.13, 10.44, [[.501, 3.609, 8.194, 9.72, 2, 31, 6]], [0, .492]);
    for (let i = 0; i < 12; i++) s.slab('stone', 6.461 + i * .136, .087, 3.577, -.056, .131, .065);
    s.slab('bronze', 10.464, .118, 4.446, -.085, .039, .211);
    for (const u of [-2.058, 2.067]) s.slab('yellow', 2.38, 4.388, .281, u, .026, .17);
    s.panel(label('#f0dd80', 'milk & cookies', 'round', '#552926', .84, .455), 'yellow', 3.279, .935, 3.969, -.032, .021, .219);
    s.panel({ paper: white, lines: [
      ['Tony’s', 'script', red, .296, .421, .463, .284], ['FOCACCIA', 'bold', black, .426, .274, .519, .725]
    ] }, 'white', 4.151, .829, 3.818, -.066, .127, .122);
  }
  {
    const s = m.fill('03 24 S7', end, -1374.11, -1455.92, ['La Cevichería', 'restaurant', 'bistro']);
    s.mass(3.786, 10.44, 1.788, '#49323a', 'paint');
    s.glass('#211d22', { base: '#1e1722', cover: 'boards', door: [.744, .929], sill: .72, pane: 1.348 });
    s.upper('charcoal', 'white', 'black', 3.688, 6.979, [[.231, 1.134, 4.199, 6.411, 1, 22, 2]]);
    s.upper('charcoal', 'white', 'black', 6.979, 10.44, [[.489, 1.699, 7.335, 9.83, 2, 0, 10]]);
    // Suggest the pink painted curves, retaining the opening on the left.
    s.panel({ paper: '#18131d', motif: 'swirl', accent: '#eb6992', resolution: [166, 256] }, 'black', 5.54, 3.285, 2.061, .806, .148, .035);
    s.hip(6.925, 3.419, .675, 0, 'black', false, false, [0, .911]);
    s.hip(6.925, 3.419, .675, 0, 'black', false, false, [2.918, 3.925]);
    s.slab('black', 10.35, .107, 4.189, 0, .023, .541);
    s.slab('black', 6.916, .175, 4.062, 0, .111, .581);
    s.slab('black', 3.445, .846, 3.953);
    s.awning('#1d191e', 3.217, .391, 1.53, { valance: .134 });
  }
  oxfordWest(m, add);
}

/** Garden Car surroundings. Sources K05, K39–40 and S7–8. The two
 * supporting cottages and the shallow additions used to be background.
 * Keep rear lanes, the garden setback and the stepping of the party wall. */
function oxfordWest(m: Survey, add: (id: string, polygon: number[], seed: number) => void) {
  const shutter = 'city:50H_SOUTH_1:36943:shutter', mural = 'city:50H_SOUTH_1:4230660:garden';
  // Low shuttered counter at the Oxford corner in front of 285.
  add(shutter, [-1377.85, -1461.75, -1377.81, -1454.12, -1374.19, -1453.96,
    -1374.03, -1457.88, -1372.39, -1459.47, -1363.24, -1459.6, -1363.21, -1463.14, -1375.74, -1463.23], 40655);
  {
    const s = m.fill('24 S7 S8', shutter, -1377.83, -1457.94, ['El Pastorcito', 'restaurant', 'bistro']);
    s.mass(3.12, 3.32, 2.927, '#211f20', 'boards');
    s.glass('#242226', { door: [.888, .959], base: '#302b2c', sill: .583, pane: 1.539 });
    s.panel({ paper: '#e7e3d9', motif: 'shutter', resolution: [341, 223], lines: [
      ['DRINK', 'block', '#a3302b', .201, .11, .142, .461], ['TACOS', 'block', '#a3302b', .205, .11, .876, .457],
    ] }, 'black', 1.484, 2.607, 4.331, -.793, .029, .156);
    s.slab('yellow', 2.866, .147, 4.371, -.793, .054, .18);
    s.panel({ paper: '#1d1b1c', lines: [
      ['TAQUERIA', 'bold', white, .713, .076, .49, .243],
      ['EL', 'sans', white, .211, .062, .5, .409],
      ['PASTORCITO', 'condensed', '#ce5e50', .935, .088, .5, .515],
    ] }, 'black', 1.619, 2.918, .811, -3.373, .055, .147);
    s.slab('black', 3.256, .307, 7.932, 0, .032, .786, true);
  }
  // The adjoining warehouse is a more subdued brown than 250. The rows
  // through 252–254 carry wide horizontal openings and in-window coolers.
  for (const other of [false, true]) {
    const s = other ? m.at('05 40 S7', -1394.78, -1434.95, 'Photo Signature Kensington Market') :
      m.fill('05 S7', 'w414727988', -1394.83, -1429.62, ['252 Augusta', 'other', 'vacant']);
    if (!other) s.shop.real = false;
    s.mass(3.962, 11.24, 4.738, '#683f33');
    s.glass('#241f22', { door: other ? [.756, 1.037] : [.84, 1.14], pane: 1.658, sill: .334, base: '#5a3933', cover: 'brick' });
    for (const y of [3.84, 7.54])
      s.upper('umber', 'black', 'umber', y, y + 3.7, [[.477, other ? 2.931 : 2.745, y + .551, y + 2.757, 2, 29, 6]]);
    s.cooler(other ? -.803 : .626, 4.389, .666);
    s.slab('bronze', 11.226, .191, s.w + .507, 0, .061, .277, true);
    s.slab('bronze', 3.946, .146, s.w + .377, 0, .062, .214);
    if (other) {
      s.slab('cedar', 3.353, 1.109, s.w + .309, 0, .042, .155);
      s.panel(label('#f3efe6', 'PHOTO SIGNATURE', 'tall', '#62606d', .842, .391), 'white', 3.343, .722, 2.971, -.067, .207, .048);
      s.panel({ ...label('#ac8bb3', 'P H O T O   B O O T H', 'tall', white, .775, .517), vertical: true }, 'white', 1.444, 2.508, .36, 2.054, .099, .117);
    } else {
      s.slab('walnut', 3.512, .813, 5.664, 0, .017, .122);
      s.awning('#5d5c56', 3.283, .247, .591, { valance: .131, width: 4.242, along: -.641, scallop: true, stripe: '#dcd5c4' });
      s.letters(label('none', '252', 'sans', white), 2.213, .264, .472, 1.861, .218, 0);
    }
  }
  // The sloping 2026 automatic mesh crosses this row in a sawtooth.
  // Keep the 2025 surveyed plan and use that part's 9.13 m height as the
  // row parameter. Pitch the roof along the short return per the photos.
  add(mural, [-1393.46, -1443.21, -1393.09, -1455.47, -1407.86, -1455.93, -1408.23, -1443.5,
    -1404.41, -1443.38, -1404.26, -1448.07, -1402.21, -1448, -1402.36, -1443.5], 40656);
  {
    const s = m.fill('40 S7 S8', mural, -1393.275, -1449.34, ['Augusta mural entrance', 'other', 'vacant']);
    s.shop.real = false;
    s.mass(3.45, 9.13, 3.01, '#6a3134', 'paint');
    s.building.roof = 1;
    s.building.row = { e: 1, n: 1, gables: 0, deep: 12.24 };
    s.building.bare = true;
    s.glass('#1f1d1e', { door: [.245, 1.376], base: '#49312a', sill: .485, pane: 1.744, cover: 'boards' });
    s.upper('wine', 'bronze', 'black', 3.3, 7.27, []);
    s.letters({ paper: 'none', motif: 'garden', resolution: [746, 633] }, 5.311, 10.35, 12.204, 0, .167, 0);
    // Side window and white projecting sill on the pink return.
    s.upper('carmine', 'black', 'milk', .186, 7.19, [[.283, 1.112, 4.186, 6.371, 1, 0, 2]], true, 7);
    s.slab('bronze', .195, .139, 12.194, 0, .026, .151);
    // Rail above the low terrace to the north. Empty in this view.
    for (let i = 0; i < 29; ++i) s.slab('cedar', 4.697, 1.193, .064, 6.139 + i * .174, -.054, .103);
    s.slab('walnut', 5.281, .098, 4.983, 8.575, -.096, .181);
  }
  // Set-back wing and the small kiosk in the gap to Photo Signature.
  // Neither warrants inventing another playable business.
  const annex = 'city:50H_SOUTH_1:4230660:wing', shed = 'city:50H_SOUTH_1:3963257';
  add(annex, [-1393.09, -1455.47, -1392.06, -1460.52, -1397.88, -1460.71, -1397.91, -1459.6,
    -1407.49, -1459.9, -1407.86, -1455.93], 40657);
  m.pier(annex, -1392.575, -1457.995, 3.842, 4.131, 4.31, '#743e3d', 'paint').bare = true;
  add(shed, [-1393.96, -1437.81, -1393.81, -1442.22, -1398.73, -1442.32, -1398.81, -1437.82], 40658);
  const kiosk = m.fill('40 S7', shed, -1393.885, -1440.015, ['Augusta kiosk', 'other', 'vacant']);
  kiosk.shop.real = false;
  kiosk.mass(3.127, 3.22, 2.252, '#353331', 'boards');
  kiosk.glass('#222122', { door: [.245, 1.027], base: '#302927', sill: .617 });
  kiosk.slab('black', 3.176, .282, 4.43, 0, .04, .186);
  kiosk.awning('#e4e3dd', 2.999, .417, 1.402, { valance: .126, along: .094, width: 3.318 });
}

/** K02 + K09. A low wraparound shop, a single pitched house with the
 * ridge running along Nassau, then a taller flat building facing Augusta.
 * City roof group G50H_SOUTH_1/36950. Preserve the ground perimeter,
 * shop identifiers and entries, including the neighbouring pizza shop. */
export function kitchenRoofs(m: Survey, city: BuildingsFile) {
  const s = [...m.fronts.values()].find(q => q.shop.name === 'Kensington Kitchen' && q.shop.e === 0)!;
  if (s.building.osm !== 'w373502057') throw new Error('Check Nassau corner outline.');
  s.mass(3.71, 3.71, 2.68, '#564342');
  s.building.roof = 0;
  delete s.building.row;
  delete s.building.skin;
  s.building.bare = true;

  const raise = (id: string, corners: number[], y: number, seed: number, brick: boolean) => {
    const osm = 'city:50H_SOUTH_1:36950:' + id;
    const v: BuildingsFile['buildings'][number] = {
      osm, outer: corners, y0: 3.71, y1: y, style: FacadeStyle.BrickVictorian, groundH: 2.97, floorH: 2.97,
      wall: brick ? [69, 87, 109] : [191, 185, 175], glass: [73, 76, 78], trim: [122, 111, 98],
      balcony: 0, roof: Number(brick), bare: true, bayW: 3.037, tier: 0, use: 3, seed, frontage: [],
    };
    // Edge 3 faces Nassau. No cross gables.
    if (brick) v.row = { e: 3, n: 1, gables: 0 };
    else v.coat = 'render';
    const i = city.buildings.findIndex(b => b.osm === osm);
    if (i < 0) city.buildings.push(v); else city.buildings[i] = v;
    return v;
  };
  // The grouped City mass has no pitched end. Estimate the setbacks
  // from the visible eave and both side windows in K02 / K09.
  const house = raise('nassau', [
    -1377.81, -1362.961, -1377.88, -1356.78, -1362.57, -1356.648, -1362.512, -1362.905
  ], 7.45, 40660, true);
  // Paired white sashes in the painted end and individual double-hung windows in red brick.
  s.upper('indigo', 'white', 'bronze', 3.71, 6.53, [
    [.269, 1.21, 4.379, 5.893, 1, 47, 6], [.701, 1.21, 4.379, 5.893, 1, 47, 6],
  ], true, 0, house);
  s.upper('red', 'white', 'bronze', 3.71, 6.532, [
    [.188, .854, 4.476, 5.991, 1, 49, 2], [.432, .873, 4.476, 5.991, 1, 49, 2],
    [.659, .917, 4.476, 5.991, 1, 49, 2], [.875, .91, 4.476, 5.991, 1, 49, 2],
  ], true, 3, house);
  const inner = raise('inner', [
    -1374.49, -1356.75, -1374.57, -1352.84, -1359.28, -1352.529, -1359.26, -1356.609
  ], 7.45, 40662, false);
  s.upper('plaster', 'white', 'grey', 3.71, 7.45, [[.506, 1.285, 4.473, 6.073, 2, 55, 2]], true, 0, inner);
  const flats = raise('augusta', [
    -1373.91, -1352.81, -1374.15, -1346.77, -1358.83, -1346.199, -1358.62, -1352.495
  ], 9.65, 40661, false);
  const next = city.buildings.find(b => b.osm === 'w373502054' && b.outer[0] === -1374.15);
  if (!next || next.outer.length !== 8) throw new Error('Check Augusta south of Nassau.');
  next.y1 = 10.4;
  next.bare = true;
  for (const [b, base, sill, head, top, w] of [
    [flats, 3.71, 4.496, 5.873, 6.683, 1.928],
    [flats, 6.683, 7.293, 8.781, 9.65, 1.928],
    [next, 4.025, 4.917, 6.459, 7.256, 1.34],
    [next, 7.256, 7.847, 9.212, 10.4, 1.34],
  ] as const)
    s.upper('plaster', 'bronze', 'grey', base, top, [
      [.233, w, sill, head, 2, 70, 6], [.746, w, sill, head, 2, 70, 6],
    ], true, 0, b);
  // The northern reveal is visible from the corner, between the pitched
  // house and the first higher parapet. Close the eaves at both ends.
  s.upper('plaster', 'grey', 'grey', 6.545, 9.65, [], true, 3, flats);
}
