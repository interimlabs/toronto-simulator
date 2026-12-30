/** West side between 218 and Nassau, and the first buildings to the north.
 * S5–S6. The shops around the corner have been built out to the pavement,
 * with a setback of over four metres to the upper house. */
import type { Survey, Sash } from './market-front.ts';
import { label, type Art } from '../signs/market-art.ts';
import { rowRoof } from '../../src/world/rowroofs.ts';

const black = '#1b191b', cream = '#f1e9d2', copper = '#c6a279';

export function nassau(m: Survey) {
  {
    const s = m.fill('S5', 'w414727977', -1389.44, -1331.05, ['Segovia Foods', 'grocery', 'market']);
    s.mass(3.493, 4.61, 2.61, '#222125', 'boards');
    s.glass('#292933', { sill: .211, base: '#1f2224', cover: 'boards', door: [.177, 1.037] });
    s.slab('alu', 4.633, .162, 5.361, 0, .029, .284, true);
    s.slab('black', 3.59, 1.831, 5.278, 0, .03, .197);
    s.panel({ paper: black, lines: [
      ['Segovia Foods', 'serif', cream, .413, .372, .255, .373],
      ['218  Augusta Avenue', 'sans', cream, .348, .142, .251, .726],
      ['SEGOVIA', 'wide', cream, .353, .298, .755, .412],
      ['Casa del Chorizo', 'serif', cream, .326, .176, .75, .713]
    ] }, 'black', 3.561, 1.31, 4.816, .027, .239, .14, 1);
    // Painted part of the metal shutters. The opening on the left stays clear.
    s.panel({ paper: '#1d2440', motif: 'swirl', accent: '#3e85aa' }, 'charcoal', 1.464, 2.391, 3.406, .639, .062, .06);
    for (let i = 0; i < 13; ++i) s.slab('navy', .432 + i * .171, .017, 3.402, .637, .117, .018);
  }
  {
    const s = m.at('01 S6', -1389.37, -1377.94, 'Dolce Gelato');
    const side = m.fill('01 S6', 'w414728046', -1391.64, -1375.05, ['Dolce Gelato', 'cafe', 'sweets']);
    s.mass(3.023, 3.083, 2.667, '#312d2c', 'boards');
    s.glass('#201f1d', { base: '#262526', cover: 'boards', sill: .738, door: [.769, 1.019], pane: 1.679 });
    side.glass('#242225', { base: '#242125', cover: 'boards', sill: .819, door: [.725, 1.027], pane: 1.327 });
    const board: Art = label(black, 'D O L C E    G E L A T O', 'sans', cream, .868, .348);
    s.hip(2.763, 1.084, .593, 1.247, 'black', true, false, [0, 5.499]);
    side.hip(2.763, 1.084, .593, 1.247, 'black', false, true);
    s.slab('charcoal', 3.437, .793, 4.167, .572, -4.662, 3.39);
    side.slab('charcoal', 3.44, .796, 3.267, -.657, -4.361, 3.1);
    for (const f of [s, side]) {
      f.panel(board, 'black', 2.68, .361, f.w + .286, 0, .561, .101);
      f.slab('black', 1.549, 2.752, .146, f.w / 2, .03, .141);
    }
    s.panel(board, 'black', 3.849, .861, 3.978, .542, -.165, .195, 1);
    for (const x of [-1.091, 2.081]) s.slab('charcoal', 3.322, .801, .077, x, -.281, .104);

    const behind = m.pier('w414728046', -1403.96, -1379.54, 3.667, 9.134, 2.487, '#b67570', 'paint');
    behind.row = { e: 2, n: 1, gables: 1 };
    behind.roof = 1;
    const top = rowRoof(behind)!.eave;
    s.upper('rose', 'black', 'grey', 3.605, top, [
      [.266, 1.058, 4.216, 6.556, 1, 39, 2], [.722, 1.091, 4.216, 6.556, 1, 39, 2],
    ], true, 2, behind);
    const windows = [.141, .389, .597, .748, .915].map((x): Sash => [x, 1.117, 4.256, 6.514, 1, 44, 2]);
    s.upper('rose', 'black', 'grey', 3.564, top, windows, true, 1, behind);
  }
  {
    const s = m.at('S6', -1389.33, -1385.3, "Ozzy's Burgers");
    s.glass('#272424', { base: '#463327', cover: 'boards', sill: .589, door: [.667, 1.107], pane: 1.51 });
    s.slab('charcoal', 3.273, 1.273, 9.853, .044, .08, .19);
    s.slab('cedar', 2.94, .542, 9.73, .047, .243, .101);
    s.letters(label('none', 'Ozzy’s Burgers', 'brush', cream, .763, .705), 3.543, .618, 3.84, .221, .273, .028);
    s.awning('#242122', 2.803, .184, .912, { valance: .122 });
  }
  {
    const s = m.at('S6', -1393.96, -1393.07, "Nina's Brunch Restaurant");
    s.mass(3.699, 7.329, 4.668, '#9f4439');
    s.building.roof = 0;
    delete s.building.row;
    s.glass('#e8e1d6', { base: '#e5dfd6', cover: 'raised', door: [.256, 1.094], pane: 1.373, sill: .463 });
    s.upper('red', 'white', 'buff', 3.663, 7.327, [[.486, 3.31, 4.328, 6.491, 3, 72, 2]]);
    s.slab('bronze', 7.347, .179, 4.643, 0, .089, .241);
    s.slab('walnut', 3.236, .172, s.w + .143, 0, .042, 1.715);
    for (const x of [-1.938, 1.938]) {
      s.slab('black', 3.171, .141, .069, x, 0, 1.771);
      s.slab('black', 1.687, 3.109, .069, x, 1.58, .085);
    }
    for (let j = 0; j < 9; j++) s.slab('cedar', 3.135, .093, .163, (j - 4) * .49, .215, 1.644);
    s.blade({ paper: black, lines: [
      ['Nina’s', 'brush', cream, .831, .509, .5, .374],
      ['B R U N C H', 'sans', cream, .572, .127, .496, .798],
    ] }, 'black', 3.088, .987, .737, 1.877, 1.293, .101);
  }
  {
    const s = m.at('S6', -1393.76, -1400.17, 'Little Pebbles Bagels And Cafe', ['Little Pebbles', 'cafe', 'cafe']);
    s.mass(3.894, 7.531, 6.792, '#7c6250');
    s.glass('#302a28', { base: '#342a27', cover: 'boards', sill: .314, door: [.518, 1.259], pane: 1.413 });
    s.upper('umber', 'shade', 'buff', 3.812, 7.534, [[.491, 4.016, 4.617, 6.469, 3, 25, 2]]);
    s.slab('charcoal', 7.532, .139, 6.812, 0, .039, .293);
    s.slab('black', 3.414, 1.543, 6.793, 0, .047, .167);
    for (let i = 0; i < 12; ++i) s.slab('charcoal', 2.799 + i * .117, .084, 6.792, 0, .201, .112);
    s.slab('corten', 4.169, .145, 6.826, 0, .069, .369);
    for (const x of [-3.092, -.568, .819, 3.112]) s.slab('corten', 1.503, 2.677, .094, x, .078, .181);
    s.letters({ paper: 'none', lines: [
      ['LITTLE PEBBLES', 'serif', '#e5c79d', .946, .463, .5, .381],
      ['C A F É', 'sans', copper, .182, .116, .5, .91]
    ] }, 3.437, 1.222, 4.745, .089, .331, .046);
    for (const [i, offset] of [.027, -.014, .021, -.007, .016].entries())
      s.letters({ paper: '#cba775', round: true, resolution: [32, 32] }, 3.19 + offset, .114, .164, .089 + (i - 2) * .231, .327, .04);
  }
}
