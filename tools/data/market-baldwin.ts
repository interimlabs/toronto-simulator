/** Baldwin Street. K numbers refer to the dated photographs in docs/kensington.md. */
import type { Survey } from './market-front.ts';
import { label, type Art } from '../signs/market-art.ts';

const milk = '#f4efe3', ink = '#212125', yellow = '#efc543', cream = '#e4d5b0';
const board: Art = { paper: '#4a3831', motif: 'wood' };

export function baldwin(m: Survey) {
  // The corner is an existing walk-in landmark. Its geometry, including the
  // two side entrances, is in market-corner.ts. Keep the city index in step.
  m.at('13 37', -1281.4, -1269.3, 'Global Cheese');
  m.fill('10 13', 'w414727963', -1281.3, -1271.8, ['Blissie', 'fashion', 'gifts'], [5.73, 7.48, 'Kensary']);
  m.at('10 13', -1281.3, -1275.5, 'Kensary', ['Love, Calista', 'fashion', 'gifts']);
  m.at('10 13', -1284.1, -1277.4, 'Kensary', ['Love, Calista', 'fashion', 'gifts']);
  m.fill('12 13 15', 'w414727963', -1287.1, -1277.5, ['Laya Skye Jewelry', 'jewelry', 'jewelry'], [5.45, 11.45]);

  // North side of Baldwin, looking towards the shopfronts. Left to right.
  {
    const s = m.at('10 11 15', -1296.1, -1289.7, 'Cheese Magic');
    s.glass('#e6b328', { look: 'wood', sill: .56, pane: 1.32 });
    s.panel(label('#f0c93a', 'Cheese Magic', 'script', '#a42a20', .78, .56), 'yellow', 3.78, .96, s.w, 0, .04, .18, 1);
    s.slab('black', 4.36, .13, s.w, 0, .02, .275, true);
    s.lamps(4.43, 2);
  }
  {
    const s = m.at('10 11', -1291.1, -1289.7, 'Coal And Curry');
    s.glass('#272626', { sill: .33, pane: 1.43 });
    s.panel(label('#302f2d', 'Coal and Curry', 'hand', milk, .65, .44), 'black', 3.68, 1.07);
    s.slab('black', 4.28, .17, s.w, 0, .02, .25, true);
  }
  {
    const s = m.at('10 11', -1286.4, -1289.7, 'Tacos 101');
    s.glass('#dda920', { base: '#322b28', sill: .36, door: [.68, 1.05] });
    const logo: Art = { ...label('#f8d315', 'TACOS 101', 'block', '#171415', .74, .49), motif: 'sun', accent: '#ffea8f' };
    s.panel(logo, 'black', 3.65, .87, s.w, 0, .04, .17, 1);
    s.awning('#1c1717', 3.23, .34, .86, { valance: .22, text: label('none', 'T A Q U E R I A', 'serif', milk), textWidth: 2.28 });
    s.blade({ paper: '#201a17', accent: yellow, round: true, lines: [['TACOS', 'slab', milk, .72, .2, .5, .395], ['101', 'block', '#e84334', .4, .22, .5, .65]] }, 'alu', 3.83, .94, .94, s.w / 2 - .08);
  }
  {
    const s = m.at('10 11 19 20 V5', -1279.3, -1289.6, "Sanagan's Meat Locker");
    s.mass(4.36, 7.86, 1.84, '#cdc6b8', 'render');
    s.glass('#554941', { pane: 1.72, sill: .84, base: '#b6aa92', cover: 'boards', door: [.66, 1.13] });
    s.upper('tile', 'bronze', 'bronze', 4.25, 7.86, [[.5, 8.01, 4.78, 6.94, 5, 33, 70]]);
    s.slab('white', 7.87, .09, s.w + .38, 0, -.03, .24);
    s.panel(board, 'walnut', 3.66, 1.44, s.w + .36, 0, .018, .206);
    s.letters({ paper: 'none', lines: [
      ["Sanagan’s", 'script', '#ec594e', .518, .92, .26, .5],
      ['MEAT LOCKER', 'tall', '#fff6df', .458, .57, .77, .514],
    ] }, 3.58, .875, 6.66, 0, .235, .05);
    const valance = label('none', "BEEF     LAMB     CHICKEN     PORK     SAUSAGES     SANAGAN'S MEAT LOCKER     GAME     CHARCUTERIE     PREPARED FOODS", 'bold', milk, .98, .78);
    s.awning('#633238', 2.988, .099, .585, { width: s.w + .24, valance: .225, text: valance, textHeight: .177, textWidth: s.w - .08 });
    for (const x of [-1, 1]) s.slab('stone', 1.535, 2.91, .228, x * (s.w / 2 - .058), .011, .146);
  }
  {
    const s = m.at('11 19', -1272.1, -1289.5, 'Aion Amor');
    s.mass(4.12, 7.26, 4.8, '#ac6748');
    s.glass('#201e1b', { base: '#966443', sill: .45, door: [.41, 1.02] });
    s.upper('red', 'bronze', 'bronze', 4.07, 7.26, [[.51, 1.66, 4.59, 6.54, 2, 37, 19]]);
    s.panel({ paper: '#fcfbf8', motif: 'heart', accent: '#bd2134', lines: [
      ['AION', 'serif', ink, .314, .424, .221, .51], ['AMOR', 'serif', ink, .33, .424, .776, .51]
    ] }, 'white', 3.625, 1.06, s.w + .24);
    s.awning('#97bed6', 3.135, .555, 1.38, { scallop: true, valance: .23, width: s.w + .16 });
  }
  {
    const s = m.at('11 14', -1265.9, -1289.5, 'Blackbird Baking Co');
    s.mass(3.87, 7.52, 3.63, '#323238', 'paint');
    s.glass('#27272a', { sill: .31, base: '#343236', pane: 1.34 });
    s.upper('charcoal', 'black', 'black', 3.66, 7.52, [[.236, 1.16, 4.36, 6.66, 1, 51, 3], [.76, 1.16, 4.36, 6.66, 1, 51, 3]]);
    s.slab('black', 3.538, .873, s.w + .28, 0, .028, .158);
    s.awning('#232122', 3.27, .483, 1.16, { valance: .287, text: label('none', 'B L A C K B I R D', 'serif', milk, .962, .78), textWidth: 2.69 });
  }
  {
    const s = m.at('11 14', -1258.6, -1289.4, 'Heartbreak Chef');
    s.glass('#262126', { base: '#922f32', sill: .52 });
    s.panel(label('#29282d', 'THE HEARTBREAK CHEF', 'tall', milk, .69, .48), 'black', 3.67, 1);
    s.awning('#a73335', 3.34, .59, 1.16, { width: s.w - .17, valance: .19 });
  }
  {
    const s = m.at('11 16', -1250.9, -1288.7, 'House of Moses');
    s.mass(3.94, 8.29, 3.83, '#ebc325', 'paint');
    s.glass('#5c4225', { base: '#d3a322', sill: .65, pane: 1.66, door: [.17, 1.08] });
    s.upper('yellow', 'white', 'amber', 3.61, 8.31, [[.267, 1.89, 4.84, 6.22, 2, 0, 27], [.727, 1.89, 4.84, 6.22, 2, 0, 27]]);
    const w = s.w + .26;
    // Successive setbacks, narrow piers and two courses of projecting dentils.
    for (const [i, size] of [w, w * .795, w * .507, w * .337].entries())
      s.slab('yellow', 8.27 + .152 * i, .186, size, 0, -.16, .356 + i * .011);
    for (const t of [-1, 1]) s.slab('yellow', 5.885, 4.64, .324, t * (w / 2 - .196), .061, .208);
    for (const y of [3.805, 7.655]) {
      s.slab('yellow', y, .269, w - .15, 0, .126, .294, true);
      s.slab('yellow', y + .151, .064, w - .13, 0, .117, .325);
      for (let i = 0; i < 12; ++i) s.slab('yellow', y - .196, .148, .18, (i - 5.5) * (w - .69) / 12, .146, .167);
    }
    s.slab('yellow', 3.32, .91, w - .04, 0, .024, .163);
    s.letters({ paper: '#3b3127', motif: 'arch', accent: '#f4c223', lines: [
      ['HOUSE OF MOSES', 'serif', yellow, .602, .179, .5, .26], ['Est. 1992', 'serif', '#49281a', .27, .197, .5, .743]
    ] }, 3.154, 1.127, 3.91, .712, .198, .034);
  }

  // South side. The long rendered building is two vendors under one fascia.
  {
    const s = m.fill('12 14 15', 'w414727984', -1299.4, -1277.7, ["Frank Ranalli's Pizza & Sandwich", 'fastfood', 'pizza'], [.18, 8.16, 'Woof Dawg Hotdog']);
    s.mass(3.45, 7.44, 4.31, '#a29489', 'render');
    s.upper('grey', 'white', 'plaster', 3.085, 7.44, [[.196, 2.13, 4.51, 6.14, 1, 52, 2], [.512, 2.13, 4.51, 6.14, 1, 52, 2], [.809, 1.22, 4.42, 6.38, 1, 49, 2]]);
    s.glass('#f1e9de', { base: '#137243', cover: 'subway', sill: .747, pane: 2.1, door: [.814, 1.07] });
    const checks: Art = { paper: '#e8e6d4', motif: 'check', accent: '#166a3b', resolution: [48, 294] };
    for (const t of [-1, 1]) s.panel(checks, 'green', 1.637, 2.867, .395, t * (s.w / 2 - .17), .03, .157);
    s.panel({ ...checks, resolution: [681, 40] }, 'green', 2.936, .395, s.w, 0, .049, .157);
    s.awning('#aa2d2e', 3.47, .184, .48, { valance: .334, text: label('none', "FRANK RANALLI'S PIZZA & SANDWICH", 'tall', milk, .96, .8), textWidth: 3.88 });
  }
  {
    const s = m.at('12 14', -1303.4, -1277.7, 'Woof Dawg Hotdog');
    s.glass('#d09334', { base: '#9a3927', sill: .77, door: [.333, 1.06] });
    s.awning('#aa2d2e', 3.47, .184, .48, { text: label('none', 'WOOF DAWG HOTDOG', 'tall', milk, .94, .8), valance: .334, textWidth: 2.6 });
    s.slab('charcoal', 7.452, .117, 13.14, -3.993, 0, .234);
  }
  {
    const s = m.at('14 28', -1311, -1277.9, 'Golden Patty');
    s.mass(3.92, 7.29, 2.13, '#95513d');
    s.glass('#221e1c', { base: '#3b2a25', door: [.787, .947], pane: 1.18, sill: .773 });
    s.upper('red', 'white', 'buff', 3.85, 7.29, [[.264, 1.62, 4.59, 6.34, 3, 0, 2], [.746, 1.61, 4.59, 6.34, 3, 0, 2]]);
    s.panel({ ...label('#f6d849', 'GOLDEN PATTY', 'slab', '#942f24', .87, .455), motif: 'border', accent: '#bc7c39' }, 'bronze', 3.519, .925, s.w + .048, 0, .03, .151, 1);
    s.awning('#2c2b2c', 3.04, .274, .676, { valance: .25, stripe: '#45413f', text: label('none', 'CARIBBEAN     RESTAURANT', 'tall', cream, .945, .76), textWidth: 2.64 });
  }
  {
    const s = m.at('17', -1330.5, -1278.6, "Jimmy's Coffee");
    s.mass(3.723, 7.77, 3.44, '#83624a');
    s.glass('#352922', { look: 'wood', base: '#453323', cover: 'boards', sill: .58 });
    s.upper('umber', 'bronze', 'buff', 3.621, 7.77, [[.5, 2.2, 4.08, 6.44, 3, 0, 3]]);
    s.panel(board, 'walnut', 3.605, .799, s.w, 0, .021, .13);
    s.panel({ paper: '#45352d', lines: [["JIMMY'S", 'serif', yellow, .65, .32, .5, .344], ['COFFEE', 'serif', yellow, .53, .192, .5, .759]] }, 'bronze', 3.39, .737, 2.157, .193, .16, .116, 1);
    s.blade({ paper: '#201d18', lines: [["JIMMY'S", 'tall', yellow, .85, .22, .5, .367], ['COFFEE', 'tall', yellow, .81, .121, .5, .644]] }, 'bronze', 3.977, .62, 1.28, -1.47);
    s.lamps(4.06, 1);
  }
  {
    const s = m.at('17', -1334.5, -1278.3, 'Vida');
    s.mass(3.896, 7.512, 3.47, '#7b5942');
    s.glass('#322c27', { sill: .436, pane: 1.01 });
    s.upper('umber', 'white', 'buff', 3.78, 7.52, [[.5, 2.15, 4.12, 6.32, 3, 0, 3]]);
    s.panel({ paper: '#4d443e', lines: [['Vida', 'brush', milk, .243, .71, .177], ['NATURAL AND ORGANIC PRODUCTS', 'sans', milk, .622, .233, .648]] }, 'charcoal', 3.54, .695);
    s.awning('#262425', 3.274, .697, 1.125, { valance: .226, stripe: '#f1ebe1' });
  }
  {
    const s = m.at('17', -1338.5, -1278.5, 'Flaming Vintage');
    s.glass('#30241f', { look: 'wood', pane: 1.19 });
    s.panel(label('#c8955b', 'FLAMING VINTAGE', 'condensed', ink, .893, .59), 'walnut', 3.55, .75);
  }
  {
    const s = m.at('12 14 V6', -1318.2, -1289.8, "Tom's Place");
    // A long *single* brick apron across the entire row, under three gables.
    // K14 from the east reveals short upper lights almost hidden by the apron.
    // V6 from the west shows the recessed shutters beside the main canopy.
    const span = 30.15, start = -s.centre;
    s.glass('#354135', { base: '#8c4833', cover: 'brick', sill: .55, pane: 1.89 });
    s.upper('red', 'bronze', 'charcoal', 3.816, 7.264,
      [.071, .161, .245, .327, .399, .48, .549, .62, .696, .771, .852, .945]
        .map((x, i) => [x, i % 3 ? .903 : .816, 5.461, i % 4 ? 6.496 : 6.551, 1, 0, 1]));
    s.slab('bronze', 7.146, .132, span, start + span / 2, .036, .311, true);
    s.slab('corten', 5.414, .082, span, start + span / 2, .128, .169);
    // Darkened metal roll-up doors, offset from the glazed tailoring displays.
    for (let i = 0; i < 3; i++) {
      const at = start + 1.944 + 3.502 * i;
      s.slab('grey', 1.806, 3.31, 3.414, at, .041, .054);
      for (let k = 0; k < 21; k++) s.slab('charcoal', .239 + .147 * k, .017, 3.39, at, .088, .018);
      s.slab('bronze', 1.819, 3.367, .107, at - 1.704, .065, .154);
    }
    s.awning('#225843', 3.632, .795, 1.147, { width: 10.518, along: start + 5.45, valance: .251 });
    const sign = '#155045';
    s.panel({ ...label(sign, "Tom's Place", 'serif', '#e5c276', .848, .722), motif: 'border', accent: cream }, 'green', 4.464, 1.267, 8.35, 0, .169, .152, 1);
    for (const along of [-2.12, 2.12]) s.awning('#205949', 3.882, .964, 1.711,
      { width: 4.17, along, valance: .253, text: label('none', "TOM'S PLACE", 'serif', cream), textWidth: 1.967 });
    // Glazed display to the east of the indexed unit, below the cream canvas.
    s.upper('red', 'bronze', 'bronze', .162, 3.816,
      [[.496, 4.379, .583, 2.896, 4, 0, 2]], [24.938 / span, 1]);
    s.awning('#e4e0d6', 3.152, .284, .613, { width: 7.463, along: 8.003, valance: .243 });
    for (const x of [start + .123, start + 10.804, -4.317, 4.326, 11.947])
      s.slab('corten', 2.799, 5.269, .235, x, .061, .217);
    s.blade({ paper: '#153e32', motif: 'border', accent: cream,
      resolution: [136, 266], lines: [
        ['Tom’s', 'serif', yellow, .74, .124, .5, .153], ['Place', 'serif', yellow, .74, .121, .5, .295],
        ['Designer', 'serif', milk, .779, .083, .5, .478], ['Fashions', 'serif', milk, .728, .083, .5, .582],
        ['Discount', 'serif', milk, .751, .081, .5, .723], ['Prices', 'serif', milk, .611, .079, .5, .819],
      ] }, 'bronze', 4.31, 1.12, 2.233, 11.48);
  }
  {
    // This is the other end of Nomnom's continuous brick upper storey.
    const s = m.at('V6', -1356.22, -1291.59, 'Inky Dinky');
    s.glass('#262725', { base: '#303632', pane: 1.615, sill: .637 });
    s.slab('forest', 3.561, .792, s.w, 0, .053, .181);
    s.awning('#e5dfce', 3.922, .783, 1.181, { width: s.w - .097, valance: .259, ramp: true,
      text: { paper: 'none', lines: [['INKY DINKY', 'antique', '#2d423b', .772, .389, .5, .337],
        ['TATTOO & PIERCING', 'serif', '#283b34', .669, .193, .5, .771]] }, textWidth: 3.493, textHeight: 1.047 });
    for (const t of [-1, 1]) s.slab('forest', 1.951, 3.578, .148, t * (s.w / 2 - .076), .04, .173);
  }
  {
    const s = m.at('V6', -1349.92, -1278.73, 'Ugly Delicious');
    s.glass('#151315', { base: '#282526', pane: .713, sill: .918, cover: 'boards', door: [.791, .993] });
    s.slab('charcoal', 4.198, 2.562, 4.123, 0, .016, .097);
    s.panel({ paper: '#1f1d1d', lines: [
      ['WAGYU SMASH BURGERS', 'bold', milk, .646, .102, .369, .143],
      ['Ugly', 'heavy', milk, .334, .286, .215, .463],
      ['delicious', 'heavy', milk, .643, .213, .38, .767],
    ] }, 'black', 3.731, 1.481, 3.911, 0, .123, .189, 1);
    s.letters({ paper: 'none', motif: 'bun', accent: '#f4b43f' }, 3.743, 1.422, .997, 1.243, .327);
    for (const t of [-1, 1]) s.slab('red', 1.694, 3.071, .14, t * 1.946, .082, .163);
    s.slab('red', 2.934, .137, 4.083, 0, .163, .303);
    s.slab('black', 1.037, .086, 2.577, -.641, .036, .356);
    for (let j = 0; j < 4; j++) s.slab('black', 2.014, 1.86, .067, -1.857 + j * .793, .049, .137);
  }
}
