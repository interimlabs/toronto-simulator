/** Kensington Avenue south of St Andrew. Look up V1–V4 and K33 in
 * docs/kensington.md. The eave is derived from the same roof as the renderer. */
import type { Front, Survey } from './market-front.ts';
import { label, type Art } from '../signs/market-art.ts';
import { rowRoof } from '../../src/world/rowroofs.ts';

const cream = '#f2e9d3', white = '#faf7ef', black = '#1c1c20';
const number = (s: Front, text: string, along: number, y = 2.58) =>
  s.letters(label('none', text, 'bold', white, .893, .821), y, .165, .115 * text.length, along, .046, 0);
function pitched(s: Front, n: number, gables: number, second?: [number, number, number]) {
  const b = s.building;
  b.roof = 1;
  b.row = { e: s.shop.e, n, gables };
  if (second) b.skin = { tone: second, tone2: second };
  const r = rowRoof(b);
  if (!r) throw new Error('Cannot fit gable at ' + s.shop.name);
  return r.eave;
}
function cap(s: Front, eave: number, w = s.w + .31, off = 0) {
  s.slab('white', eave - .125, .159, w, off, .121, .204, true);
}
export function vintage(m: Survey) {
  // East side. The two photographed projections are on separate city
  // polygons. Continue the roof profile over the next house with a porch.
  const house = m.pier('w414740468', -1268.13, -1048.08, 3.96, 9.68, 2.276, '#753d34');
  house.roof = 1;
  house.row = { e: 0, n: 1 };
  house.trim = [225, 212, 193];
  {
    // A rack of clothing stands beside the salon. No business name is
    // legible. Leave the signboard blank instead of asserting a tenant.
    const s = m.at('V1', -1268.07, -1058.76, 'For Lease', ['Vintage clothing', 'fashion', 'streetwear']);
    s.shop.real = false;
    s.mass(4.19, 9.642, 2.42, '#813d33');
    const top = pitched(s, 1, 1);
    s.glass('#c5b49e', { base: '#987355', look: 'wood', cover: 'boards', sill: .654, pane: 1.72, door: [.192, .943] });
    s.upper('red', 'white', 'milk', 4.162, top, [
      [.215, .944, 4.641, 6.941, 1, 74, 3], [.65, 1.996, 4.324, 7.165, 2, 77, 3]
    ]);
    s.slab('cream', 3.667, 1.115, s.w + .297, 0, .06, .137);
    s.slab('white', 4.225, .115, s.w + .336, 0, .019, .538, true);
    cap(s, top);
  }
  // West side. One large shop used to cover both the balcony and the wood
  // surround. The right-hand unit is entered up steps at the left jamb.
  {
    const v = m.fill('V1', 'w414740481', -1288.14, -1079.24, ['Tibetan Village', 'other', 'gifts'], [6.11, 12.01, 'Hi']);
    const s = m.at('V1', -1288.16, -1076.295, 'Hi', ['Hi Vintage', 'fashion', 'streetwear']);
    s.mass(4.132, 9.49, 2.16, '#c0c1bb', 'boards');
    const top = pitched(s, 2, 3, [140, 52, 49]);
    s.glass('#393432', { base: '#574334', cover: 'boards', look: 'wood', pane: 1.679, door: [.817, .939] });
    s.upper('weatherboard', 'white', 'white', 4.082, top, [
      [.259, 1.374, 4.58, 6.796, 2, 46, 2], [.672, 1.216, 4.189, 6.829, 1, 71, 3]
    ], [0, .501]);
    s.balcony(4.118, s.w + .089, 1.201);
    s.slab('walnut', 3.615, .86, s.w + .106, 0, .017, .21);
    for (const x of [-2.748, 2.75]) s.slab('walnut', 2.06, 3.904, .155, x, .976, .165);
    const hi: Art = { paper: '#e8c348', round: true, accent: black, lines: [
      ['Hi', 'heavy', '#1c3834', .572, .411, .522, .428],
      ['Hi', 'heavy', '#50beb1', .552, .394, .5, .41],
      ['VINTAGE', 'bold', black, .548, .114, .5, .733]
    ] };
    s.letters(hi, 3.496, 1.26, 1.26, -.105, .258, .038);
    cap(s, top, 6.098, -.082);
    v.glass('#302b27', { base: '#803f30', cover: 'brick', pane: 1.846, sill: .515, door: [.166, .928] });
    v.steps(5, 1.641, 'cedar');
    v.upper('wine', 'white', 'milk', 4.078, top, [
      [.187, 1.147, 4.668, 6.825, 1, 46, 3], [.574, .897, 4.674, 6.821, 1, 48, 3], [.826, .885, 4.674, 6.821, 1, 48, 3],
    ], [.501, 1]);
    v.slab('cedar', 3.587, 1.009, v.w + .177, 0, .013, .223);
    for (const off of [-2.7, -1.152, 2.764]) v.slab('cedar', 2.124, 2.109, .289, off, .011, .128);
    v.letters(label('none', 'Tibetan Village', 'sans', white, .951, .742), 3.423, .55, 3.621, .751, .247, .034);
    v.slab('cream', 4.116, .161, v.w + .287, 0, .026, .463, true);
    cap(v, top, 6.084, .076);
    v.slab('black', .643, .517, 2.849, .754, .006, .068);
    for (const at of [.036, 1.463]) v.slab('grey', .641, .377, 1.301, at, .067, .021);
  }
  {
    const s = m.at('V1 V2', -1288.18, -1094.63, 'Urban Catwalk');
    s.mass(3.824, 9.187, 2.761, '#704030');
    // The house is 2.32 m behind the store. Keep its gable there so the
    // short flat extension into the forecourt does not cut through the roof.
    s.building.roof = 1;
    s.building.row = { e: 8, n: 1 };
    s.building.skin = { tone: [94, 60, 51], tone2: [107, 60, 43] };
    const top = rowRoof(s.building)!.eave;
    s.slab('bronze', top - .061, .166, 5.229, 0, .102, .222, true);
    s.glass('#2b312c', { pane: 1.387, base: '#6e4739', cover: 'brick', door: [.788, 1.137] });
    s.upper('umber', 'bronze', 'buff', 3.798, top, [
      [.273, 1.017, 4.553, 6.662, 1, 51, 3], [.715, 1.029, 4.556, 6.66, 1, 49, 3],
    ]);
    const sign: Art = { paper: '#247452', lines: [
      ['URBAN CATWALK', 'marker', '#f3ce68', .935, .429, .5, .364],
      ['WHOLESALE & RETAIL', 'bold', cream, .626, .153, .5, .776]
    ] };
    s.panel(sign, 'walnut', 3.343, .91, s.w + .134, 0, .056, .21, 1);
    s.slab('bronze', 3.881, .17, s.w + .414, 0, .051, .411, true);
    s.blade({ paper: sign.paper, lines: [
      ['URBAN', 'marker', '#f8ce64', .862, .244, .5, .228],
      ['CATWALK', 'marker', '#f8ce64', .873, .266, .5, .539],
      ['WHOLESALE & RETAIL', 'bold', white, .855, .124, .5, .832],
    ] }, 'bronze', 3.387, 1.238, .952, 2.243, .161, .084);
  }
  // The parapet and blue gable share a wall in the footprint. Limit each
  // finish to its own half and suppress the first of the two roof peaks.
  {
    const a = m.at('V2', -1287.9, -1102.7, 'Last Temptation');
    a.mass(4.244, 9.341, 2.645, '#944133');
    const top = pitched(a, 2, 2, [95, 160, 194]);
    a.glass('#232323', { look: 'wood', cover: 'raised', sill: .65, pane: 1.356, door: [.713, .992] });
    a.upper('red', 'white', 'milk', 4.141, top, [
      [.307, 1.082, 4.675, 6.644, 1, 48, 3], [.719, 1.074, 4.675, 6.644, 1, 49, 3]
    ], [0, .524]);
    a.slab('black', 3.503, 1.43, a.w + .177, -.088, .012, .213, true);
    a.panel({ paper: '#1e1b1c', lines: [
      ['LAST', 'thin', cream, .199, .268, .16, .364], ['TEMPTATION', 'thin', '#efdab2', .65, .797, .632, .498]
    ] }, 'black', 3.554, 1.199, a.w + .116, -.043, .249, .072, 1);
    a.slab('bronze', top - .423, .215, a.w + .193, -.09, .111, .37, true);
    a.upper('red', 'black', 'black', top - .001, top + .254, [], [0, .524]);
    a.slab('corten', top + .011, .443, a.w + .195, -.085, -.337, .376);
    a.slab('bronze', top + .279, .096, a.w + .228, -.085, -.361, .614);
    a.awning('#272628', 2.98, .369, 1.27, { width: a.w, valance: .16 });
    const s = m.at('V2', -1287.9, -1107.9, 'Courage My Love');
    s.glass('#e8e2d4', { look: 'wood', cover: 'boards', base: '#5d93b5', pane: 1.44, door: [.311, .998] });
    s.upper('sky', 'shade', 'white', 4.097, top, [[.503, 1.421, 4.421, 6.455, 3, 0, 2]], [.524, 1]);
    s.slab('sky', 3.66, 1.139, s.w + .195, .087, .027, .15);
    s.slab('sky', 4.197, .192, s.w + .223, .078, .017, .49, true);
    s.letters({ paper: 'none', motif: 'beads', resolution: [482, 127] }, 4.694, 1.141, s.w - .37, .055, .336, 0);
    s.awning('#f5f1df', 3.224, .409, 1.322, { scallop: true, valance: .324, textWidth: 3.89, textHeight: .155,
      text: label('none', 'COURAGE MY LOVE', 'serif', '#214062', .9, .906) });
  }
  {
    // Muted paired fronts before the lane. Some shop windows were screened
    // by racks on the day of the walk. Retain the mapped uses.
    const s = m.at('V2', -1289.95, -1114.95, 'Sub Rosa Vintage');
    s.mass(3.77, 9.33, 2.171, '#b5c2a7', 'paint');
    const top = pitched(s, 2, 2, [131, 61, 49]);
    s.glass('#403930', { base: '#c3beaa', cover: 'boards', sill: .701, look: 'wood', door: [.507, 1.081] });
    s.upper('green', 'white', 'milk', 3.657, top, [[.6, 1.555, 4.402, 6.608, 2, 46, 3]], [0, .5]);
    s.upper('red', 'white', 'milk', 3.657, top, [[.273, .961, 4.35, 6.623, 1, 48, 3], [.612, .961, 4.35, 6.623, 1, 48, 3]], [.5, 1]);
    s.slab('white', 3.68, .165, s.w + .418, 0, .078, 1.308, true);
    s.slab('walnut', 3.266, .555, s.w + .254);
    s.letters(label('none', 'Sub Rosa Vintage', 'serif', cream), 3.285, .442, 2.136, 1.976);
    for (const off of [-3.752, -.866, 3.79]) s.slab('white', 1.951, 3.588, .106, off, 1.106, .115);
    cap(s, top);
    const shop = m.at('V2 V3', -1288.99, -1124.01, 'Cocktail Emporium');
    shop.mass(3.983, 9.339, 2.372, '#e3dfd1', 'paint');
    const eave = pitched(shop, 2, 2, [199, 200, 192]);
    shop.glass('#222126', { base: '#ddd9ce', pane: 1.7, cover: 'brick', sill: .86, door: [.7, .961] });
    shop.upper('milk', 'black', 'milk', 3.875, eave, [
      [.112, .952, 4.512, 6.617, 1, 44, 3], [.337, 1.08, 4.513, 6.624, 1, 42, 3],
      [.585, 1.127, 4.508, 6.614, 1, 38, 3], [.814, 1.329, 4.45, 6.758, 2, 0, 3]
    ]);
    shop.slab('white', 3.521, .901, shop.w + .25);
    shop.letters(label('none', 'Cocktail Emporium', 'serif', black), 3.513, .39, 2.556, -1.93);
    shop.steps(3, 1.916, 'cedar', 1);
    number(shop, '22', shop.w * .2, 2.916);
    cap(shop, eave);
  }
  {
    const s = m.at('V3', -1287.14, -1135.83, 'The Pearl', ['The Pearl Harbor Gift Shop', 'beauty', 'spa']);
    s.mass(4.446, 9.837, 2.097, '#e3ded2', 'paint');
    s.glass('#1e1e1e', { base: '#877b68', cover: 'raised', sill: .493, look: 'wood', pane: 1.581, door: [.154, 1.023] });
    s.steps(2, 1.786, 'stone', 1);
    const fika = m.at('V3 V4', -1288.95, -1144.53, 'Fika Cafe');
    const eave = pitched(fika, 2, 3, [85, 135, 155]);
    s.building.wall = [131, 56, 48];
    s.upper('charcoal', 'black', 'black', 4.245, eave + .373, [
      [.205, 1.161, 4.626, 7.136, 2, 52, 0], [.495, 1.204, 4.626, 7.136, 2, 52, 0],
      [.786, 1.197, 4.626, 7.136, 2, 52, 0]
    ]);
    s.slab('black', eave + .484, .306, s.w + .528, 0, -.376, .76, true);
    for (const u of [-3.722, 3.713]) s.slab('black', 4.249, 8.271, .322, u, -.134, .361);
    s.slab('black', 4.334, .257, s.w + .358, 0, .029, .383, true);
    const gold = '#d7b47c';
    s.panel({ paper: '#181619', lines: [
      ['H E R E   I T   I S', 'bold', cream, .382, .139, .5, .141],
      ['The Pearl', 'script', '#dfc19d', .76, .494, .5, .476],
      ['H  A  R  B  O  R', 'sans', '#aca384', .577, .158, .5, .86]
    ] }, 'black', 3.539, 1.405, s.w - .193, 0, .018, .192);
    s.slab('black', .547, .782, 5.426, .975, .005, .065);
    s.panel(label('#847964', 'G I F T   S H O P', 'tall', cream, .842, .724), 'black', .672, .681, 5.238, .986, .083, .105, 1);
    const panes = ['SCRIPT', 'BOLD', 'JAPANESE', 'BLACK & GREY'];
    for (const [i, word] of panes.entries()) {
      s.letters({ paper: 'none', lines: [
        [word, 'bold', gold, .86, .325, .5, .288],
        [['WRITING', 'TRADITIONAL', 'BODYSUITS', 'PORTRAITS'][i]!, 'bold', gold, .862, .326, .5, .71]
      ] }, 2.607, .389, 1.245, -2.451 + 1.616 * i, .051, 0);
    }
    s.letters(label('none', 'No 24', 'serif', gold), 2.109, .413, 1.136, -2.528, .063, 0);
    s.letters({ paper: 'none', lines: [
      ['EXPERT', 'serif', gold, .789, .153, .5, .118], ['ARTISTS', 'serif', gold, .722, .158, .5, .346],
      ['TATTOOING', 'bold', cream, .928, .181, .5, .674], ['DONE HERE', 'bold', cream, .83, .183, .5, .889],
    ] }, 1.74, 1.178, 1.249, .816, .038, 0);
    // West elevation at the café. Preserve the single set-back lot, with
    // separate colours for the two gables, and leave the front window visible.
    fika.glass('#eee6d6', { base: '#34555a', cover: 'boards', sill: .78, pane: 2.316, look: 'wood', door: [.562, 1.029] });
    fika.upper('wine', 'white', 'milk', 4.218, eave, [
      [.3, .834, 4.573, 7.052, 1, 72, 3], [.598, 1.487, 4.474, 7.113, 2, 74, 3]
    ], [0, .5]);
    fika.upper('blue', 'white', 'white', 4.218, eave, [
      [.25, 1.426, 4.52, 7.094, 2, 73, 3], [.71, 1.022, 4.591, 7.064, 1, 72, 3]
    ], [.5, 1]);
    fika.steps(4, 1.616, 'walnut', 3);
    // Panel and two sash windows on the smaller house behind the porch.
    fika.upper('wine', 'white', 'milk', .149, 4.173, [[.249, .919, 1.162, 3.37, 1, 71, 3],
      [.583, 1.21, 1.091, 3.337, 2, 70, 3], [.843, .948, .48, 3.221, 1, 77, 0]], [0, .461]);
    fika.slab('cream', 3.849, .426, 4.573, -2.431, .147, .16);
    fika.slab('teal', 3.594, 1.112, 4.756, 2.346);
    fika.slab('cream', 4.178, .19, fika.w + .335, 0, .091, 1.323, true);
    for (const x of [-4.501, -.498, 4.556]) fika.slab('white', 2.125, 3.961, .092, x, 1.163, .089);
    fika.letters({ paper: 'none', motif: 'creeper', resolution: [452, 336] }, 2.998, 3.092, 4.877, 2.345, 1.298, 0);
    fika.letters(label('none', 'FIKA', 'thin', white, .89, .87), 2.189, .506, .885, 2.78, .038, 0);
    fika.blade({ paper: '#384447', motif: 'horse', accent: white,
      lines: [['FIKA', 'thin', white, .53, .16, .5, .807]] }, 'charcoal', 3.049, .648, .765, 1.597, 1.391);
    cap(fika, eave);
  }
  {
    // After Fitzroy Terrace the row returns to two-storey porches. Keep
    // the mapped shop name, with the smaller sign behind the clothes.
    const s = m.at('V4', -1288.068, -1160.4, 'Space Vintage');
    s.mass(4.251, 9.432, 2.16, '#decbb0', 'paint');
    const top = pitched(s, 4, 15, [192, 97, 79]);
    s.glass('#958263', { base: '#c8a973', cover: 'boards', look: 'wood', door: [.59, 1.11], sill: .773, pane: 2.348 });
    s.upper('milk', 'white', 'milk', 4.127, top, [
      [.398, 1.415, 4.624, 6.9, 2, 71, 3], [.778, 1.395, 4.571, 6.894, 2, 71, 3]
    ], [0, .503]);
    s.upper('peach', 'white', 'milk', 4.121, top, [
      [.146, 1.502, 4.597, 6.94, 2, 71, 3], [.358, .946, 4.514, 6.957, 1, 72, 3],
      [.627, 1.118, 4.45, 6.93, 1, 70, 3], [.824, 1.398, 4.429, 7.047, 2, 73, 3]
    ], [.503, 1]);
    s.slab('cream', 3.596, 1.027, s.w + .138);
    s.slab('cream', 4.125, .236, s.w + .288, 0, .017, 1.294, true);
    for (const x of [-6.69, -2.387, -.138, 3.089, 6.717]) s.slab('cream', 2.142, 3.996, .127, x, 1.104, .164);
    s.letters(label('none', 'Space Vintage', 'script', '#4c3933'), 3.586, .569, 2.218, 1.276);
    s.steps(3, 1.832, 'cedar');
    cap(s, top);
  }
  {
    const s = m.at('V4', -1284.97, -1170.31, 'Lost Boys Vintage');
    const lola = m.at('V4', -1287.38, -1174.99, 'Lola');
    s.mass(3.877, 9.307, 2.208, '#694234');
    const eave = pitched(lola, 1, 1);
    s.glass('#242426', { sill: .571, base: '#8b312b', cover: 'boards', pane: 2.267, door: [.799, .927] });
    s.steps(1, 1.259, 'stone');
    s.upper('umber', 'bronze', 'umber', 3.793, eave + .087, [
      [.265, .943, 4.433, 6.692, 1, 48, 3], [.699, .955, 4.447, 6.693, 1, 48, 3]
    ]);
    s.slab('charcoal', 3.317, .982, s.w + .135);
    s.slab('black', 3.903, .243, s.w + .225, 0, .087, .436, true);
    s.slab('charcoal', eave - .057, .298, s.w + .215, 0, .07, .379, true);
    s.panel({ paper: '#e5a237', lines: [
      ['L O S T B O Y S', 'block', black, .887, .296, .5, .293],
      ['V I N T A G E', 'block', black, .816, .284, .5, .731]
    ] }, 'charcoal', 3.232, .89, 1.546, 1.141, .191, .096);
    s.letters({ paper: 'none', lines: [
      ['We Buy', 'script', '#ecb651', .413, .745, .245, .503], ['SELL', 'wide', '#bc3c23', .39, .343, .714, .297],
      ['TRADE', 'wide', '#619779', .449, .338, .722, .742]
    ] }, 2.464, .412, 1.985, -.735, .062, 0);
    lola.glass('#443630', { base: '#483332', cover: 'raised', look: 'wood', door: [.724, .954], pane: 2.882 });
    lola.upper('weatherboard', 'white', 'white', 3.841, eave, [
      [.292, 1.267, 4.125, 6.674, 2, 79, 3], [.69, 1.131, 4.566, 6.718, 1, 47, 3]
    ]);
    lola.slab('bronze', 3.357, .997, lola.w + .086);
    lola.letters(label('none', 'LOLA', 'serif', '#daba79', .962, .898), 3.342, .457, 1.851, -.003, .173, .075);
    lola.balcony(3.994, lola.w + .14, 1.106);
    lola.lamps(3.802, 3, .64);
    cap(lola, eave);
  }
  {
    const s = m.fill('V4', 'w414727985', -1287.34, -1182.06, ['Butterfly', 'jewelry', 'gifts'], [.18, 4.47, 'CrazyLoko Vintage']);
    s.mass(4.159, 9.392, 2.202, '#234b84', 'paint');
    const top = pitched(s, 2, 2, [163, 155, 142]);
    s.glass('#222434', { base: '#bd3670', pane: 1.76, door: [.741, .939] });
    s.upper('cobalt', 'black', 'carmine', 4.076, top + .242, [
      [.263, .902, 4.534, 6.936, 1, 74, 3], [.726, .906, 4.529, 6.891, 1, 76, 3]
    ], [0, .5]);
    s.slab('blue', top + .249, .138, s.w + .177, -.079, -.328, .726);
    s.panel({ paper: '#b82563', accent: '#f8ecf4', motif: 'butterflies', lines: [
      ['Butterfly', 'script', white, .942, .448, .486, .318]
    ] }, 'white', 3.534, 1.722, s.w + .186, -.062, .069, .212, 1);
    s.lamps(4.464, 3, .749);
    s.awning('#e65b8c', 2.801, .293, .878, { stripe: white, round: true, valance: .153, width: 1.581, along: 1.024 });
    const v = m.at('V4', -1287.327, -1184.21, 'CrazyLoko Vintage');
    v.glass('#292628', { base: '#6e4035', cover: 'brick', door: [.253, .917], sill: .482, pane: 1.429 });
    v.upper('weatherboard', 'white', 'white', 4.087, top, [[.29, 1.117, 4.652, 6.9, 1, 66, 3], [.685, 1.15, 4.67, 6.901, 1, 73, 3]], [.5, 1]);
    v.steps(4, 1.506, 'stone', 3);
    v.slab('bronze', 3.598, 1.008);
    v.panel({ paper: '#e1b438', lines: [
      ['CrazyLoko', 'marker', black, .589, .654, .351, .481], ['VINTAGE', 'condensed', black, .296, .648, .804, .504]
    ] }, 'black', 3.52, .521, v.w - .622, 0, .186, .074, 1);
    cap(v, top, v.w + .154, .071);
  }
}
