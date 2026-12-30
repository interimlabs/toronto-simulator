/** Kensington Avenue south from Baldwin. References are in docs/kensington.md.
 * The landmark at the NW end of this run is built in market-corner.ts. */
import { rowRoof } from '../../src/world/rowroofs.ts';
import type { Survey, Front, Sash } from './market-front.ts';
import { label, type Art } from '../signs/market-art.ts';

const white = '#f5f1e5', dark = '#292729', green = '#256248', red = '#b63028';
const lostGen: Art = { paper: '#b53820', lines: [
  ['LOST GEN', 'marker', '#efbb76', .944, .552, .5, .389],
  ['LOST GEN', 'marker', '#174363', .915, .498, .5, .391],
  ['V I N T A G E', 'wide', '#f2d07c', .618, .171, .5, .803]
] };
const vintageBand = (s: Front) => {
  s.glass('#242226', { base: '#352a26', cover: 'brick', sill: .391, pane: 1.28, door: [.526, 1.063] });
  s.slab('charcoal', 3.28, 1.339, s.w + .33, 0, .015, .181);
  s.panel(lostGen, 'black', 3.231, .906, Math.min(3.159, s.w - .138), 0, .182, .102, 1);
  s.slab('black', 3.994, .132, s.w + .374, 0, .014, .756, true);
};
const produce = (s: Front, bays: Sash[], door: number, width: number) => {
  s.glass('#203932', { pane: 1.779, sill: .359, base: '#3a452e', look: 'garage', door: [door, width] });
  s.upper('red', 'black', 'grey', 3.716, 7.75, bays);
  s.slab('bronze', 3.582, .511, s.w + .344, 0, .017, .274);
  s.slab('bronze', 7.698, .238, s.w + .407, 0, .073, .297, true);
  s.slab('black', 3.798, .148, s.w + .413, 0, .026, .437, true);
  s.awning('#efe6d4', 3.559, .769, 1.826, { stripe: '#a73e36', width: s.w + .628, scallop: true, valance: .197 });
};

export function kensington(m: Survey) {
  // K19 and K22. Each of these short edges is a separate city part.
  // They belong to the adjoining masonry, not six extra tenant bays.
  m.pier('w414728016', -1281.55, -1258.3, 3.94, 7.51, 3.866, '#78563c');
  m.pier('w414728007', -1281.51, -1260.22, 3.232, 7.69, 3.628, '#b39876');
  m.pier('w414728007', -1281.43, -1262.13, 3.232, 7.69, 3.628, '#b39876');
  m.pier('w414728002', -1281.41, -1264.13, 3.232, 7.69, 3.628, '#b39876');
  m.pier('w264857475', -1282.05, -1236.52, 4.445, 10.437, 3.647, '#774a32');
  m.pier('w414728018', -1282.2, -1222.47, 4.065, 11.99, 1.673, '#8a4937');
  {
    const s = m.at('18 19', -1282, -1239.9, 'Tutti Frutti');
    s.mass(3.74, 6.127, 4.9, '#674535');
    s.glass('#2b2927', { base: '#2b403a', pane: 1.709, sill: .309, door: [.316, 1.053] });
    s.upper('umber', 'bronze', 'umber', 3.531, 6.129, []);
    s.slab('bronze', 4.572, 2.533, s.w + .227, 0, .063, .2);
    s.slab('bronze', 5.91, .23, s.w + .372, 0, .052, .394, true);
    s.slab('bronze', 3.391, .158, s.w + .374, 0, .105, .32, true);
    const sign: Art = { paper: '#e9ece3', motif: 'bulbs', accent: green, lines: [
      ['TUTTI FRUTTI', 'round', '#578368', .671, .206, .5, .276],
      ['FAMOUS FOODS', 'wide', '#165339', .649, .132, .491, .479],
      ['LTD.', 'bold', green, .041, .072, .839, .51],
      ['DRY FRUITS & NUTS   -   IMPORTED & DOMESTIC', 'tall', dark, .776, .077, .5, .655],
      ['CHEESES   -   COLD CUTS   -   EUROPEAN DELICATESSEN', 'tall', dark, .789, .077, .5, .759]
    ] };
    s.panel(sign, 'black', 4.609, 1.88, s.w - .311, 0, .264, .16, 1);
    s.blade({ paper: '#eceae0', motif: 'bands', accent: '#c6a031', lines: [
      ['HEALTH FOOD', 'serif', '#223456', .834, .283, .5, .314],
      ['VITAMIN', 'serif', '#21354b', .628, .21, .553, .705],
    ] }, 'bronze', 4.606, 1.273, 1.166, -1.99, .291, .189);
    s.awning('#227164', 3.393, .756, 1.482, { scallop: true, valance: .177, width: s.w + .179 });
  }
  {
    const s = m.at('18 19 20', -1281.72, -1246.13, 'Bazar', ['Bazaar', 'other', 'gifts']);
    s.mass(3.719, 7.614, 4.807, '#97a676', 'paint');
    s.glass('#272325', { base: '#51453c', pane: 1.129, door: [.264, .979] });
    s.upper('green', 'white', 'green', 3.529, 7.619, [[.536, 1.993, 4.36, 6.237, 3, 51, 18]]);
    s.slab('sage', 7.712, .216, 2.35, .109, .037, .158);
    s.slab('black', 3.692, .132, s.w + .289);
    s.awning('#c5bfb0', 3.643, .824, 1.633, { valance: .204, width: s.w + .091 });
    s.blade({ paper: '#8db65b', lines: [
      ['B   A', 'round', white, .433, .137, .5, .179],
      ['Z   A', 'round', white, .433, .137, .5, .373],
      ['A   R', 'round', white, .433, .137, .5, .562],
      ['G I F T', 'sans', white, .395, .066, .5, .737],
      ['S H O P', 'sans', white, .435, .066, .5, .842]
    ] }, 'sage', 4.139, 1.027, 1.171, 2.246, .165, .079);
  }
  {
    const s = m.fill('18 19 20', 'w414728016', -1281.65, -1251.63, ['Vintage Depot', 'fashion', 'streetwear']);
    s.mass(4.187, 7.52, 3.89, '#855a40');
    s.glass('#2c2624', { base: '#443122', cover: 'boards', door: [.737, .98] });
    s.upper('umber', 'bronze', 'bronze', 4.093, 7.52, [[.485, 2.684, 4.538, 6.452, 1, 27, 22]]);
    s.cooler(.857, 4.552, .694);
    s.panel({ paper: '#594535', motif: 'wood' }, 'walnut', 3.858, 1.384, s.w + .268, 0, .039, .183);
    s.letters(label('none', 'Vintage Depot', 'serif', white, .964, .89), 3.757, .439, 2.871, .143, .238, .041);
    s.awning('#ecca53', 3.18, .487, 1.567, { valance: .219, width: s.w + .186 });
  }
  {
    const s = m.at('18 19 20', -1281.51, -1255.51, 'Tres Piggies');
    s.mass(3.946, 7.512, 3.868, '#855a40');
    s.glass('#292b27', { sill: .488, pane: 1.34, base: '#568a8a' });
    s.upper('umber', 'bronze', 'bronze', 3.694, 7.515, [[.509, 2.328, 4.566, 6.401, 1, 25, 22]]);
    s.cooler(-.637, 4.578, .638);
    s.slab('bronze', 3.41, .783, s.w + .17);
    s.awning('#48b7bb', 3.735, .956, 1.448, { valance: .245, width: s.w + .163 });
  }
  // A narrow yellow entrance on the right, a dark clothing bay on the left.
  {
    const s = m.at('18 20 37', -1267.88, -1250.56, 'Tribal Eye');
    s.mass(4.242, 7.696, 3.777, '#e9e4dc', 'boards');
    s.glass('#34291c', { base: '#e4b51e', pane: 1.443, sill: .677, door: [.836, 1.079] });
    s.upper('plaster', 'white', 'white', 4.206, 7.696, [
      [.72, 1.062, 4.891, 6.993, 1, 0, 2], [.886, 1.028, 4.897, 6.981, 1, 0, 2]
    ]);
    s.panel({ paper: '#282930', motif: 'ribbed' }, 'black', 3.625, 1.464, 6.027, -2.03, .04, .158);
    s.slab('black', 1.766, 3.079, 1.379, .138, .016, .194);
    s.blade({ paper: '#232329', lines: [
      ['KENSINGTON', 'tall', white, .659, .129, .5, .215], ['LOFTS', 'tall', white, .38, .128, .5, .406],
      ['FOR RENT', 'tall', white, .559, .147, .5, .632],
    ] }, 'black', 3.164, .788, .813, -.16, .218);
    s.panel({ paper: '#efe1b7', accent: '#69a879', motif: 'triangles', lines: [
      ['T R I B A L', 'sans', dark, .546, .364, .436, .464], ['E Y E', 'bold', dark, .224, .184, .695, .695]
    ] }, 'bronze', 3.695, 1.383, 4.081, 3.018, .061, .177, 1);
    for (const x of [1.098, 4.908]) s.slab('yellow', 1.601, 2.964, .231, x, .015, .171);
    s.awning('#125289', 3.038, .386, .669, { valance: .183, width: 3.906, along: 3.016 });
  }

  {
    // 58. Two storeys of wide transoms, separated by bands of brown cladding.
    const s = m.fill('22', 'w264857474', -1282.17, -1225.45, ['Kensington Market', 'fashion', 'streetwear']);
    s.mass(3.915, 10.465, 2.167, '#755147', 'boards');
    s.glass('#643a27', { base: '#734734', cover: 'brick', pane: 1.517, sill: .37, door: [.731, .927] });
    for (const y of [3.89, 7.18]) {
      s.upper('timber', 'bronze', 'bronze', y, y + 3.29, [[.486, 4.086, y + .624, y + 2.747, 2, 31, 22]]);
      s.panel({ paper: '#75574e', motif: 'ribbed' }, 'bronze', y + .111, .943, s.w - .048, 0, .138, .184);
      s.slab('bronze', y + 1.704, 2.176, .106, .447, .113, .224);
    }
    s.cooler(1.635, 7.804, .572);
    s.panel({ paper: '#805d51', motif: 'ribbed' }, 'bronze', 10.22, .56, s.w - .061, 0, .152, .174);
    s.panel(label('#166190', 'KENSINGTON MARKET', 'condensed', '#f0cf26', .922, .649), 'bronze', 3.577, .677, 3.518, -.395, .288, .148);
    s.letters(label('none', '58', 'bold', white), 2.173, .245, .289, -2.174, .045);
    s.awning('#e3d9c5', 3.102, .422, .808, { width: 2.872, valance: .155, along: -.378, scallop: true });
  }
  {
    // 60. Preserve the entrance into the mall alongside Exile.
    const s = m.fill('22', 'w264857475', -1282.1, -1231.71, ['Exile', 'fashion', 'streetwear'], [.18, 5.25, 'Sunnys Chinese']);
    s.mass(4.447, 10.437, 3.647, '#774a32');
    s.glass('#594325', { sill: .321, pane: 1.663, base: '#d19d24', door: [.663, 1.261] });
    for (const y of [4.388, 7.414])
      s.upper('umber', 'bronze', 'buff', y, y + 3.026, [[.39, 1.52, y + .412, y + 2.63, 1, 44, 2], [.731, 1.373, y + .412, y + 2.63, 1, 44, 18]]);
    s.slab('yellow', 3.872, 1.32, s.w + .104, 0, .044, .208);
    s.slab('yellow', 5.301, 10.263, .505, 2.421, .041, .431);
    s.slab('yellow', 3.352, 2.307, .321, -2.352, .041, .388);
    s.panel({ paper: '#e1ab2a', motif: 'stars', accent: '#952923', lines: [['EXILE', 'slab', '#94231f', .49, .667]] }, 'yellow', 3.613, .734, 4.289, 0, .261, .091);
    s.letters(label('none', 'EXILE', 'marker', '#ce3030', .929, .847), 4.522, .985, 2.824, .428, .418, .087);
    s.awning('#23668d', 3.173, .531, 1.056, { stripe: '#edc359', scallop: true, valance: .258, width: s.w - .411 });
    s.letters(label('none', '60', 'bold', white), 2.113, .234, .278, -2.394, .441);
    const inner = m.at('22', -1282.07, -1234.24, 'Sunnys Chinese');
    inner.glass('#25231f', { base: '#503321', sill: .536, door: [.521, 1.135] });
    inner.slab('bronze', 3.736, 1.421);
  }
  {
    const s = m.fill('21 22', 'w414728018', -1282.13, -1215.74, ['Kensington Variety', 'convenience', 'convenience'], [8.98, 12.10, 'Mystik Cafe']);
    s.mass(4.065, 11.99, 1.673, '#8a4937');
    s.glass('#292629', { sill: .496, base: '#302927', door: [.512, 1.083] });
    for (const y of [4.02, 8.005]) {
      const row = Array.from({ length: 8 }, (_, i): Sash => [(.5 + i) / 8, .922, y + .554, y + 3.024, 1, 48, (i % 3 ? 18 : 2)]);
      s.upper('red', 'black', 'buff', y, y + 3.985, row);
    }
    s.cooler(-1.87, 4.46, .572);
    s.slab('charcoal', 3.981, .281, 12.337, -4.401, .024, .424, true);
    s.slab('black', 3.426, .865, s.w + .073);
    s.panel(label('#ebe9dd', 'KENSINGTON VARIETY', 'bold', '#23608a', .853, .356), 'white', 3.36, .772, s.w - .471, .11, .155, .115, 1);
    const cafe = m.at('21 22', -1282.07, -1217.37, 'Mystik Cafe');
    cafe.glass('#569acd', { base: '#61a3cf', sill: .341, door: [.596, 1.03] });
    cafe.slab('blue', 3.331, 1.045);
    cafe.blade({ paper: '#e7e3d9', round: true, accent: dark, lines: [
      ['MYSTIK', 'bold', dark, .529, .19, .5, .358], ['CAFE', 'round', '#246a91', .414, .16, .5, .629]
    ] }, 'black', 2.837, .707, .707, -.729);
  }
  {
    const fruit = ['Kensington Fruit Market', 'grocery', 'market'] as const;
    const s = m.at('21', -1271, -1216.29, 'Kensington Jerk & Pasta', [...fruit]);
    s.mass(3.834, 7.75, 2.714, '#a44935');
    // The roof behind is visible but the red corner carries a flat parapet.
    s.building.roof = 0;
    delete s.building.row;
    produce(s, [[.168, 1.251, 4.638, 6.611, 1, 28, 3], [.443, 1.227, 4.658, 6.638, 1, 28, 3], [.843, 1.207, 4.666, 6.624, 1, 27, 3]], .137, 1.126);
    s.awning('#eee4cf', 3.23, .622, 2.149, { valance: .116, width: 4.788, along: 3.558, round: true });
    const bevel = m.fill('21', 'w414727966', -1269.43, -1207.21, [...fruit]);
    produce(bevel, [[.328, 1.204, 4.516, 6.593, 1, 28, 2], [.763, 1.243, 4.527, 6.607, 1, 28, 2]], .483, 1.701);
    const side = m.at('21', -1262.43, -1204.2, 'For Lease', [...fruit]);
    produce(side, [[.177, 1.246, 4.519, 6.57, 1, 28, 2], [.442, 1.224, 4.513, 6.592, 1, 28, 2], [.71, 1.208, 4.514, 6.578, 1, 28, 2]], .632, 1.376);
  }
  {
    // Follow all three edges of the grey building. Retain the existing cafe
    // south of the corner on the last, much longer edge.
    const lost = ['Lost Gen Vintage', 'fashion', 'streetwear'] as const;
    const s = m.fill('38', 'w414727962', -1269.93, -1192.895, [...lost]);
    s.mass(4.086, 7.321, 2.878, '#676870', 'render');
    vintageBand(s);
    s.upper('grey', 'bronze', 'white', 3.919, 7.325, [[.423, 1.013, 4.578, 6.711, 1, 33, 3], [.814, .712, 4.596, 6.697, 1, 33, 3]]);
    s.slab('white', 7.339, .087, s.w + .329, 0, .031, .216);
    const bevel = m.fill('38', 'w414727962', -1272.03, -1190.85, [...lost]);
    vintageBand(bevel);
    bevel.upper('grey', 'bronze', 'white', 3.916, 7.327, [[.297, .826, 4.579, 6.723, 1, 33, 3], [.72, .851, 4.579, 6.723, 1, 33, 3]]);
    bevel.slab('white', 7.339, .087, bevel.w + .328, 0, .031, .216);
    const ave = m.fill('38', 'w414727962', -1272.65, -1182.47, [...lost], [.30, 5.44, 'Tibet Cafe']);
    vintageBand(ave);
    ave.upper('grey', 'bronze', 'white', 3.916, 7.327, [
      [.069, .86, 4.571, 6.689, 1, 31, 3], [.223, 1.595, 4.156, 6.729, 2, 0, 1],
      [.434, .964, 4.569, 6.712, 1, 38, 3], [.662, .964, 4.569, 6.712, 1, 38, 3], [.881, .964, 4.569, 6.712, 1, 38, 3]
    ]);
    ave.balcony(4.135, 2.751, .883, .278);
    ave.slab('white', 7.339, .087, 14.274, 4.263, .026, .219);
  }
  {
    // K38 shows the end of the cafe. Keep the inherited black band and
    // window treatment but centre them on the reduced shop, not the corner.
    const cafe = m.at('38', -1272.66, -1179.895, 'Tibet Cafe');
    cafe.glass('#252529', { base: '#ad7534', sill: .54, pane: 1.57, door: [.837, 1.122] });
    cafe.slab('black', 3.394, 1.077, cafe.w + .078);
    cafe.letters({ paper: 'none', lines: [
      ['T I B E T', 'sans', white, .647, .743, .346, .511],
      ['CAFE', 'bold', '#e4bf82', .249, .343, .83, .693]
    ] }, 3.32, .437, 2.388);
    cafe.slab('black', 3.994, .132, cafe.w + .296, 0, .026, .643, true);
  }
  {
    // K33 shows the salon at street level. V1 shows its brick gable.
    const s = m.at('33 V1', -1268.16, -1053.28, 'Dreamland Hair Salon');
    s.mass(4.217, 9.618, 2.3, '#794034');
    s.building.roof = 1;
    s.building.row = { e: s.shop.e, n: 1 };
    s.upper('umber', 'black', 'milk', 4.221, rowRoof(s.building)!.eave, [
      [.32, 1.685, 4.693, 6.897, 2, 77, 3], [.79, .967, 4.628, 6.86, 1, 76, 3],
    ]);
    s.slab('cream', 7.145, .245, s.w + .36, 0, .114, .09);
    s.glass('#a39e90', { base: '#963f31', cover: 'brick', sill: .777, pane: 2.886, door: [.72, .896] });
    s.panel({ paper: '#dcd9ca', motif: 'ribbed' }, 'cream', 3.673, 1.122, s.w + .277, 0, .021, .091);
    s.slab('white', 4.24, .132, s.w + .341, 0, .017, .246, true);
    s.awning('#e9e6c8', 3.507, .277, .953, { stripe: '#879588', scallop: true, valance: .201, width: s.w + .188 });
    s.letters({ paper: 'none', lines: [
      ['怡 園 髮 屋', 'han', red, .956, .473, .5, .283], ['Dreamland Hair Salon', 'bold', '#ac2924', .9, .219, .476, .811],
    ] }, 1.924, .896, 2.317, -.827, .038, 0);
    s.letters(label('none', '7', 'serif', white, .82, .877), 2.53, .171, .13, 1.057, .038, 0);
    s.blade({ paper: '#eeeee5', motif: 'scissors', accent: red, lines: [
      ['怡 園 髮 屋', 'han', red, .867, .425, .5, .311],
      ['Dreamland Hair Salon', 'brush', red, .872, .169, .5, .653],
      ['7 Kensington Ave', 'bold', red, .618, .124, .5, .854]
    ] }, 'white', 3.455, 1.495, .883, 2.107, .202, .193);
  }
}
