/** Looking north from Dundas in December (K25) and September (S1). Keep the city's widths.
 * The first block is much more legible than the distant shopfronts.
 * Avoid inferring new tenant names from the partly obscured panels. */
import type { Survey, Sash } from './market-front.ts';
import { label } from '../signs/market-art.ts';

export function southAugusta(m: Survey) {
  const white = '#f2eadf', blue = '#193753';
  {
    const s = m.at('25 S1', -1395.9, -1054.3, 'Grace Hair Salon');
    s.mass(3.581, 8.19, 2.63, '#875639');
    const openings: Sash[] = [];
    for (const [x, small] of [[.097, 0], [.293, 1], [.49, 0], [.73, 1], [.891, 0]]) {
      const w = small ? .674 : .986;
      for (const side of [-1, 1]) openings.push([x + side * (w + .293) / 44.82, w, small ? 4.967 : 4.107, 6.406, 1, small ? 51 : 21, small ? 2 : 6]);
    }
    s.upper('umber', 'white', 'buff', 3.48, 8.19, openings);
    s.slab('bronze', 8.206, .113, 22.42, -6.012, .032, .219);
    s.glass('#918675', { sill: .419, pane: 1.838, base: '#986e51', cover: 'brick', door: [.683, 1.025] });
    s.panel(label('#eee4d2', 'Grace  Hair  Salon', 'brush', '#983936', .763, .433), 'cream', 3.068, .923, 5.171, 2.28, .051, .154, 1);
    s.slab('bronze', 3.503, .119, 5.173, 2.28, .136, .233);
    // The long brick flank turns the corner to Dundas. Its tenant sign
    // faces Augusta, while the entrance is on the other edge of the lot.
    const south = m.at('25', -1395.87, -1040.67, 'Bike House');
    south.glass('#735238', { cover: 'brick', sill: .82, base: '#784b38', door: [.791, .997] });
    // Suppress the duplicate walk-in on this blank side wall. The Dundas
    // entrance for Bike House on the next edge remains in the city.
    south.shop.type = 'vacant';
    south.shop.real = false;
    south.upper('umber', 'white', 'buff', .146, 3.48, [], false);
    south.panel({ paper: '#b23229', motif: 'border', accent: '#d6ac5b', lines: [
      ['Alexandra Park', 'bold', white, .851, .491, .509, .376],
      ['Lotto Grocery Beer', 'bold', white, .742, .236, .488, .779]
    ] }, 'yellow', 3.093, 1.028, 4.286, -.960, .134, .115, 1);
  }
  {
    const s = m.at('25 S1', -1395.87, -1065.84, 'Lotus Hair Salon', ['Yekun', 'other', 'convenience']);
    s.mass(3.97, 8.60, 1.424, '#8fa9a1', 'paint');
    s.glass('#36786f', { base: '#496761', sill: .378, pane: 1.113, door: [.632, 1.082] });
    s.upper('milk', 'shade', 'bronze', 3.832, 8.60, [[.49, 16.726, 4.152, 7.232, 13, 18, 18]]);
    s.awning('#268c82', 7.979, .772, .594, { valance: .092, width: 17.764, along: 4.38 });
    s.slab('teal', 8.60, .105, 17.87, 4.38, .039, .213);
    s.slab('forest', 3.564, 1.047, 17.48, 4.38, .023, .195);
    s.cooler(-1.935, 4.194);
    s.panel({ paper: '#dfdcd3', motif: 'border', accent: '#998d7c', lines: [
      ['YEKUN', 'bold', '#393a36', .465, .386, .5, .327]
    ] }, 'white', 3.519, .993, 4.386, -1.911, .213, .123, 1);
    const next = m.fill('25', 'w292084132', -1395.81, -1070.22, ['Vintage Outlet', 'fashion', 'streetwear'], [8.89, 17.571]);
    next.glass('#534e44', { base: '#333337', sill: .314, door: [.365, 1.051], pane: 1.608 });
    next.letters({ paper: 'none', lines: [
      ['Vintage', 'condensed', white, .769, .248, .5, .28], ['Outlet', 'condensed', white, .643, .247, .5, .649]
    ] }, 1.806, 1.164, 1.432, -2.855, .036, 0);
    next.panel({ paper: '#1d3435', motif: 'swirl', accent: '#46736a' }, 'forest', 3.518, 1.003, 4.342, 2.019, .236, .107);
  }
  {
    const s = m.at('25 S1', -1395.64, -1082.83, 'Augusta House', ['H.T. Coin Laundry', 'other', 'cleaners']);
    s.mass(3.557, 7.642, 2.069, '#b2ad96');
    s.glass('#3a3937', { sill: .48, pane: 1.718, door: [.456, 1.104] });
    s.upper('buff', 'charcoal', 'grey', 3.507, 7.643, [[.318, 1.085, 4.436, 6.34, 1, 48, 3], [.661, 1.073, 4.437, 6.34, 1, 49, 3]]);
    // Original flowing pattern around the two windows, leaving both openings clear.
    const swirl = { paper: '#27333b', motif: 'swirl', accent: '#3880a6' } as const;
    for (const [offset, w] of [[-2.637, 1.627], [-.09, 1.234], [2.499, 1.869]])
      s.panel(swirl, 'black', 5.419, 4.006, w, offset, .127, .051);
    for (const [y, h] of [[3.869, .893], [6.968, .92]]) s.panel(swirl, 'black', y, h, 6.944, 0, .131, .067);
    s.slab('black', 7.576, .251, 7.31, 0, .086, .231, true);
    s.panel({ paper: '#e2e3d8', lines: [
      ['H.T.', 'bold', '#ad925a', .147, .277, .139, .251],
      ['COIN LAUNDRY', 'condensed', blue, .673, .284, .568, .259],
      ['洗 衣 店', 'han', '#92824f', .421, .21, .558, .565],
      ['150  AUGUSTA AVE.', 'wide', blue, .7, .108, .5, .832]
    ] }, 'charcoal', 3.483, 1.319, 3.248, .788, .169, .199, 1);
    s.blade({ paper: '#f0eee7', lines: [
      ['H.T.', 'bold', '#9b803f', .241, .142, .5, .151],
      ['COIN', 'bold', blue, .602, .201, .5, .398],
      ['LAUNDRY', 'bold', blue, .838, .192, .5, .635],
      ['洗 衣 店', 'han', '#967536', .537, .128, .5, .846],
    ] }, 'white', 4.054, 1.364, 1.285, 2.731, .23, .194);
    s.awning('#1c4e63', 2.853, .325, .759, { width: 3.344, along: .701, valance: .154 });
  }
  {
    const s = m.at('25 S1', -1395.52, -1091.58, 'Casa Morales');
    s.mass(3.56, 7.468, 1.458, '#313032', 'paint');
    s.glass('#262425', { pane: 1.438, sill: .268, door: [.632, 1.189] });
    s.upper('charcoal', 'black', 'charcoal', 3.472, 7.466, [[.431, 7.302, 3.879, 6.729, 6, 48, 2]]);
    s.slab('charcoal', 3.573, 1.014, 9.912);
    for (const x of [.729, 2.506]) s.slab('yellow', 1.777, 3.24, .612, x, .047, .707);
  }
  {
    const s = m.at('25 S1', -1395.21, -1108.97, 'Midnight Arcade');
    s.mass(3.644, 7.591, 1.647, '#a29f97', 'render');
    s.glass('#18191a', { base: '#2a2728', pane: 1.416, sill: .517, door: [.362, 1.159] });
    s.upper('grey', 'white', 'grey', 3.569, 7.584, [[.482, 6.201, 4.111, 6.815, 5, 48, 2]]);
    s.slab('black', 3.831, .983, s.w + .233);
    s.blade({ paper: '#0c172f', motif: 'arcade', accent: '#d88838', lines: [
      ['MIDNIGHT', 'wide', '#d4e0ff', .898, .041, .5, .066], ['ARCADE', 'wide', '#67c9e3', .79, .04, .5, .125]
    ] }, 'black', 5.084, 1.269, 4.062, -3.537, .409, .231);
  }
}
