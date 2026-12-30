/** East side of Augusta across from the laundry and Bellevue Square.
 * S1–S3 in the register. Follow the bays in order, including the blank
 * panels where temporary closure notices obscured the permanent sign. */
import type { Front, Survey } from './market-front.ts';
import { label, type Art } from '../signs/market-art.ts';
import { rowRoof } from '../../src/world/rowroofs.ts';

const ivory = '#f1ebe0', ink = '#212122', gold = '#e8ac34', navy = '#172140';

function flat(f: Front) {
  f.building.roof = 0;
  delete f.building.row;
}

function pergola(s: Front, width: number, height: number, reach: number, dark: boolean) {
  const post = dark ? 'charcoal' : 'cedar';
  for (const side of [-1, 1]) {
    const u = side * (width / 2 - .129);
    s.slab(post, (height + .15) / 2, height - .15, .137, u, reach - .183, .143);
    s.slab('charcoal', .304, .297, .154, u, reach - .192, .157);
  }
  for (const z of [.026, reach - .237]) s.slab(post, height, .18, width, 0, z, .147);
  const n = Math.ceil(width / .469);
  for (let i = 0; i < n; i++)
    s.slab('cedar', height + .145, .115, .062, width * ((i + .5) / n - .5), .046, reach + .073);
}

export function eastAugusta(m: Survey) {
  {
    const s = m.at('S1', -1375.35, -1081.39, 'For Lease', ['155A Augusta', 'other', 'vacant']);
    s.shop.real = false;
    flat(s);
    s.mass(3.533, 7.201, 2.419, '#924832');
    s.glass('#202326', { base: '#544c41', sill: .624, pane: 1.285, door: [.791, .922] });
    s.upper('red', 'black', 'buff', 3.472, 7.2, [[.507, 2.265, 4.127, 6.183, 2, 39, 3]]);
    s.slab('charcoal', 7.206, .158, 4.925, 0, .039, .211, true);
    s.awning('#e5dfd2', 3.351, .572, 1.168, { stripe: '#a7988b', scallop: true, valance: .238, width: s.w + .266 });
    s.letters(label('none', '155A', 'bold', ivory), 2.51, .239, .543, 1.29, .047, 0);
  }
  {
    // The older address list put Handlebar under 157. In S1 the two
    // windows over the trading sign precede the broad single opening at 159.
    const s = m.at('S1', -1375.24, -1086.76, 'Handlebar', ['Tin Sing International Trading', 'office', 'bureau']);
    flat(s);
    s.mass(3.476, 7.194, 2.952, '#8b4835');
    s.glass('#e4dfcf', { base: '#825138', cover: 'brick', sill: .659, pane: 1.962, door: [.151, 1.012] });
    s.upper('red', 'black', 'buff', 3.447, 7.193, [[.271, 1.142, 4.115, 6.217, 1, 46, 3], [.707, 1.143, 4.116, 6.218, 1, 46, 3]]);
    s.slab('charcoal', 7.206, .158, 5.944, 0, .039, .211, true);
    s.panel({ paper: '#ede8df', lines: [
      ['TIN SING INTERNATIONAL TRADING INC.', 'bold', '#ac2720', .927, .3, .5, .246],
      ['天  成  國  際  貿  易', 'han', '#ac2720', .47, .245, .509, .575],
      ['157  Augusta Ave.', 'sans', ink, .297, .103, .197, .863],
    ] }, 'white', 3.189, 1.018, 5.381, .027, .034, .142, 1);
    s.panel({ paper: '#c6c4b8', motif: 'curtain', resolution: [294, 136] }, 'white', 1.614, 1.771, 3.69, .673, .038, .036);
    for (let i = 0; i < 19; i++) s.slab('white', 1.622, 1.873, .024, .673 + (i - 9) * .192, .084, .032);
    for (const y of [.91, 2.217]) s.slab('white', y, .041, 3.712, .673, .104, .042);
  }
  {
    const s = m.fill('S1', 'w804618077', -1375.11, -1092.68, ['Handlebar', 'bar', 'pub']);
    flat(s);
    s.mass(3.747, 7.458, 5.94, '#75422f');
    s.glass('#202125', { base: '#2b2723', cover: 'boards', sill: .541, pane: 1.346, door: [.137, .948] });
    s.upper('umber', 'black', 'buff', 3.704, 7.456, [[.493, 4.648, 4.115, 6.382, 3, 30, 2]]);
    s.slab('black', 7.403, .176, 5.956, 0, .056, .233, true);
    s.cooler(.052, 4.132, .709);
    s.panel({ paper: '#222329', motif: 'bulbs', accent: '#6d6157', resolution: [472, 99] }, 'black', 3.297, 1.229, s.w + .16, 0, .053, .164);
    s.letters(label('none', 'HANDLEBAR', 'tall', ivory, .966, .802), 1.863, .266, 1.74, .724, .055, 0);
    s.letters(label('none', '159', 'sans', ivory), 2.453, .191, .312, -2.047, .049, 0);
    s.slab('white', 1.466, 2.532, .114, -2.643, .035, .097);
  }
  {
    // This pair reads as a single white façade, with the two entrances
    // together at the party wall. No tenant names visible in the walk.
    const a = m.fill('S1', 'w804618090', -1374.97, -1099.78, ['Augusta north bay', 'other', 'vacant'], [.17, 4.121]);
    const b = m.fill('S1', 'w804618090', -1374.97, -1099.78, ['Augusta south bay', 'other', 'vacant'], [4.121, 8.09]);
    flat(a);
    a.mass(3.484, 7.472, 2.069, '#e3dfd7', 'paint');
    for (const [i, s] of [a, b].entries()) {
      s.shop.real = false;
      s.glass('#e9e5d9', { base: '#dedad2', cover: 'brick', sill: .639, pane: 1.271, door: [i ? .159 : .841, .968] });
      s.slab('white', 3.179, .798, s.w + .158, 0, .023, .128);
    }
    a.upper('milk', 'white', 'white', 3.458, 7.469, [
      [.177, 1.834, 4.084, 6.217, 2, 36, 3], [.392, 1.071, 4.083, 6.216, 1, 38, 3],
      [.601, 1.039, 4.082, 6.217, 1, 38, 3], [.82, 1.842, 4.083, 6.218, 2, 36, 3]
    ]);
    a.slab('grey', 7.471, .133, 8.251, 2.009, .031, .231);
  }
  {
    const s = m.at('S2', -1375.0, -1203.8, "Fresco's Fish & Chips");
    flat(s);
    s.mass(3.811, 7.64, 6.181, '#95563d');
    s.upper('red', 'shade', 'buff', 3.743, 7.64, [
      [.258, 5.151, 4.182, 6.727, 2, 24, 6], [.742, 5.263, 4.182, 6.727, 3, 24, 6],
    ]);
    s.glass('#353235', { sill: .426, base: '#66402c', cover: 'boards', door: [.361, 1.102], pane: 1.57 });
    s.slab('charcoal', 7.654, .149, 12.423, 2.878, .061, .235);
    s.panel({ paper: navy, lines: [
      ["FRESCO’S", 'slab', ivory, .681, .359, .463, .273],
      ['FISH & CHIPS', 'heavy', '#f6ba36', .869, .377, .49, .72],
    ] }, 'navy', 3.34, 1.479, 5.887, -.011, .019, .152, 1);
    s.lamps(4.077, 3, .598);
    const g = m.at('S2', -1375.0, -1197.8, 'Grey Gardens');
    g.glass('#4e4841', { sill: .551, base: '#5e5141', cover: 'boards', door: [.852, 1.134], pane: 1.162 });
    g.slab('grey', 3.376, 1.438, g.w, 0, .036, .131);
    g.panel({ paper: '#827b6a', motif: 'ribbed', accent: '#827a64', resolution: [189, 56] }, 'charcoal', 3.38, 1.24, 1.631, -2.094, .171, .086, 1);
    g.slab('stone', 3.353, 1.161, 3.937, .833, .15, .051);
  }
  {
    const s = m.at('S2', -1374.8, -1215.7, 'Knockout Chicken');
    s.mass(3.958, 7.64, 7.44, '#a58259');
    s.glass('#242322', { base: '#373331', cover: 'boards', door: [.674, 1.207], pane: 1.53, sill: .411 });
    s.upper('buff', 'shade', 'bronze', 3.828, 7.64, [[.507, 6.43, 4.175, 6.746, 5, 24, 6]]);
    s.slab('charcoal', 7.653, .139, 7.483, 0, .05, .257);
    s.panel({ paper: '#1a1919', motif: 'border', accent: '#bf8f3a', lines: [
      ['KNOCKOUT', 'block', gold, .678, .481, .379, .381],
      ['CHICKEN & BEEF', 'bold', ivory, .427, .193, .382, .759],
      ['BURGERS', 'bold', ivory, .141, .139, .846, .236],
      ['SANDWICHES', 'bold', gold, .198, .134, .846, .412],
      ['WINGS • FRIES', 'bold', ivory, .191, .137, .846, .591],
      ['POUTINE', 'bold', gold, .132, .132, .846, .764],
    ] }, 'black', 3.645, 1.174, 7.222, .041, .019, .163, 1);
    s.blade({ paper: '#1b1b1b', round: true, lines: [['K O', 'wide', gold, .65, .238], ['KNOCKOUT', 'bold', ivory, .622, .102, .5, .731]] }, 'black', 3.973, .91, .91, 3.346, .255);
    pergola(s, 7.241, 2.856, 2.434, false);
  }
  {
    const s = m.at('S2', -1374.9, -1221.8, 'Rikki Tikki');
    s.mass(3.833, 9.319, 5.984, '#9f7b56');
    const eave = rowRoof(s.building)!.eave;
    s.glass('#d8d5cc', { door: [.277, 1.071], base: '#332e27', cover: 'boards', sill: .511, pane: 1.287 });
    s.upper('buff', 'black', 'bronze', 3.797, eave, [[.491, 5.098, 4.192, 6.54, 4, 27, 2]]);
    s.slab('bronze', eave - .064, .156, 6.005, 0, .072, .192);
    s.slab('black', 3.482, 1.153, 5.981);
    const logo: Art = { paper: '#5e315e', accent: '#a68564', round: true, lines: [
      ['RIKKI', 'serif', ivory, .64, .235, .5, .37], ['TIKKI', 'serif', ivory, .603, .235, .5, .628]
    ] };
    s.blade(logo, 'black', 4.329, 1.178, 1.178, -2.581, .336, .164);
    pergola(s, 5.891, 2.869, 2.376, true);
  }
}
