/** The tall directory at 210 Augusta and the lower row immediately north.
 * K35 shows the whole elevation. K04 resolves the cantilevered end.
 * The directory spans the shop boundaries. It isn't ten separate entrances. */
import type { Front, Survey } from './market-front.ts';
import { label, type Art } from '../signs/market-art.ts';

const milk = '#efeae1', ink = '#272325', gold = '#deb154', red = '#9a2c29';
const tenants: Art[] = [
  { paper: '#e9e5da', lines: [['EMPANADAS', 'bold', ink, .814, .172, .5, .209], ['Tacos Tamales', 'sans', red, .593, .133, .5, .5], ['CHICKEN CHIPOTLE', 'tall', red, .866, .156, .5, .812]] },
  { paper: '#e6b862', lines: [['TACO', 'heavy', '#aa5732', .611, .216, .5, .417], ['HOUSE', 'heavy', '#975634', .678, .198, .5, .658]] },
  { paper: '#363058', motif: 'border', accent: '#c76251', lines: [['LA BIKINA', 'serif', gold, .738, .217, .5, .543], ['MEXICAN STREET FOOD', 'bold', '#ec7a6c', .763, .093, .5, .787]] },
  { paper: '#271f1c', lines: [['MOMO', 'thin', gold, .691, .335, .5, .465], ['LAS EMPANADAS', 'sans', milk, .526, .063, .5, .733]] },
  { paper: '#262125', lines: [['647', 'block', '#b63e39', .733, .357, .5, .297], ['BIRRIA', 'wide', milk, .684, .164, .5, .653], ['HOUSE', 'sans', milk, .376, .095, .5, .857]] },
  { paper: '#eae9e1', motif: 'dot', accent: '#ca9e94', lines: [['Mochi Mochi', 'serif', ink, .754, .189, .5, .565], ['B a k e r y', 'sans', ink, .413, .081, .5, .794]] },
  { paper: '#55468b', motif: 'splash', lines: [['Splash', 'heavy', milk, .593, .246, .538, .416], ['Celestial', 'heavy', milk, .732, .227, .507, .664]] },
  { paper: '#e3cfae', accent: '#bc3062', motif: 'dot', lines: [['Berry Mexican', 'brush', '#784041', .827, .237, .5, .548], ['Bakery', 'brush', '#673943', .284, .111, .5, .777]] },
  { paper: '#382237', lines: [['CRYSTAL', 'serif', '#d0b9b0', .779, .226, .5, .372], ['VISIONS', 'serif', '#d0b9b0', .69, .213, .544, .611]] }
];
const rooftop: Art[] = [
  { paper: '#a33870', motif: 'border', accent: '#eb91b8', lines: [['VINTAGE STOP', 'thin', '#ffcbba', .902, .413, .5, .393], ['Fashion Clothing & Accessories', 'serif', '#dec6d8', .787, .111, .5, .796]] },
  { paper: '#673733', lines: [['SOUTHERN AFRICAN TREATS', 'bold', milk, .785, .179, .51, .262], ['SNACKS & BILTONG', 'bold', milk, .674, .135, .51, .463], ['WONDER PURSUIT', 'slab', gold, .752, .132, .503, .782]] },
  { paper: '#391e26', lines: [['CHICKEN CHIPOTLE', 'condensed', '#de7563', .527, .12, .5, .186], ['IN-HOUSE PREPARED SMOKED MEATS', 'tall', milk, .913, .329, .5, .466], ['TACOS - SANDWICHES - BOWLS', 'bold', milk, .708, .105, .5, .787]] }
];

function blackFront(s: Front, door: number) {
  s.glass('#212126', { base: '#2a2726', sill: .28, pane: 1.221, door: [door, 1.118] });
  s.slab('black', 3.479, 1.483, s.w + .05, 0, .027, .15);
}

export function collective(m: Survey) {
  const social = m.at('35', -1389.89, -1290.6, 'Kensington Socials');
  social.mass(3.986, 4.09, 5.797, '#242222', 'boards');
  social.glass('#222222', { look: 'garage', sill: .205, pane: 2.174, door: [.632, 1.817] });
  social.slab('black', 3.484, 1.169, social.w + .324);
  social.letters({ paper: 'none', lines: [
    ['SOCIALS', 'block', '#efa257', .572, .737, .334, .494], ['BAR & GRILL', 'bold', milk, .291, .366, .808, .651]
  ] }, 3.377, .638, 4.351, .006, .176, .027);
  social.awning('#32302e', 3.943, .297, 1.162, { valance: .127 });

  const mochi = m.at('35 S5', -1389.8, -1296, 'Marry Me Mochi');
  const berry = m.at('04 35 S5', -1389.8, -1301.1, 'Berry Mexican');
  const chicken = m.at('35 S5', -1389.8, -1305.7, 'Chicken Chipotle');
  const momo = m.at('04 35 S5', -1389.8, -1310.5, 'Momo Kensington Market');
  berry.mass(4.232, 5.80, 4.812, '#282426', 'boards');
  delete berry.building.row;
  berry.building.roof = 0;
  for (const [i, s] of [mochi, berry, chicken, momo].entries()) {
    blackFront(s, i === 0 ? .712 : .436);
    s.slab('charcoal', 4.925, 1.414, s.w + (i === 0 ? .417 : .213), 0, .033, .159);
    s.slab('black', 5.799, .122, s.w + .318, 0, .046, .341, true);
  }
  mochi.panel({ paper: '#f0e9df', motif: 'border', accent: '#b7a078', lines: [
    ['marry Me', 'brush', '#9d8162', .528, .262, .5, .238],
    ['M O C H I', 'sans', '#af8561', .633, .36, .5, .576],
    ['LOVE AT FIRST BITE', 'bold', '#574439', .497, .096, .5, .868],
  ] }, 'black', 3.637, 1.188, 3.653, -.114, .194, .171);
  mochi.awning('#55595a', 3.107, .42, 1.174, { round: true, width: 3.563, valance: .088 });
  mochi.blade({ paper: '#e2d7c3', round: true, accent: '#b88d67', lines: [['MARRY ME', 'serif', ink, .564, .135, .5, .352], ['MOCHI', 'round', red, .64, .193, .5, .59]] }, 'bronze', 3.061, .708, .708, -2.031);
  berry.panel({ paper: '#ece6dd', motif: 'leaf', accent: '#a32625', lines: [
    ['KENSINGTON MARKET COLLECTIVE', 'tall', ink, .89, .115, .501, .122],
    ['210', 'bold', milk, .114, .164],
  ] }, 'black', 3.574, 1.266, 3.548, -.258, .19, .177);
  chicken.panel({ paper: '#c9c8c2', motif: 'border', accent: '#e2e1dd', lines: [
    ['BLAQUE', 'serif', '#433b42', .658, .272, .5, .383], ['WELLNESS', 'serif', '#48414d', .401, .148, .5, .682],
  ] }, 'black', 3.514, 1.092, 2.261, .631, .194, .164);

  // Centre the nine boxes as a group, with the three second-tier boards
  // raised on short steel feet above the southern end.
  const width = mochi.w + berry.w + chicken.w + momo.w + .424, step = width / tenants.length;
  tenants.forEach((art, i) => {
    const x = -mochi.w * .5 - .14 + (i + .5) * step;
    if (art.round) mochi.slab('white', 4.917, 1.428, step, x, .196, .123);
    mochi.panel(art, 'black', 4.918, 1.405, art.round ? 1.402 : step - .007, x, art.round ? .324 : .199, .144, 1);
  });
  rooftop.forEach((art, i) => {
    const x = -mochi.w * .5 - .14 + (i + .5) * 3.343;
    for (const dir of [-1, 1]) mochi.slab('bronze', 5.888, .831, .088, x + dir * 1.367, -.149, .207);
    mochi.panel(art, 'charcoal', 6.349, 1.257, 3.271, x, .036, .173, 1);
  });

  const s = m.at('04 35 S5', -1389.3, -1316.4, "Ko'ox Hana");
  s.mass(3.77, 4.34, 2.994, '#352323', 'boards');
  blackFront(s, .361);
  s.slab('black', 3.126, .249, 6.293, 0, .017, .962);
  s.panel({ paper: '#352326', motif: 'fried', lines: [['Churros', 'serif', milk, .708, .288, .442, .291]] }, 'black', 3.973, 1.424, 1.672, -2.194, .674, .133);
  s.panel({ paper: '#a33552', motif: 'taco', lines: [
    ['Taco', 'heavy', ink, .465, .329, .321, .304], ['Love', 'heavy', ink, .463, .241, .526, .591],
    ['Tacos     Burritos     Ceviche     Tortas', 'bold', milk, .838, .081, .506, .796],
    ['Catering & Take Out Available!', 'bold', milk, .794, .089, .5, .908],
  ] }, 'red', 4.026, 1.654, 2.561, -.086, .692, .137);
  s.panel({ paper: '#f5eae2', motif: 'border', accent: '#c6aa8a', lines: [["KO’OX HANA", 'serif', '#932f30', .86, .217, .5, .57]] }, 'black', 3.917, 1.317, 1.823, 2.102, .671, .143);
  for (const u of [-1.139, .531, 1.518, 2.817]) s.slab('bronze', 4.266, 2.373, .078, u, .473, .211);
  s.panel({ paper: '#a62829', motif: 'fire', accent: gold, lines: [
    ['DIABLOS', 'condensed', milk, .679, .248, .5, .569], ['TACOS', 'bold', milk, .454, .155, .5, .818],
  ] }, 'red', 5.556, 1.356, 1.868, -.307, .604, .139, 1);
  s.panel(label('#6d2e26', 'BIRRIA CATRINA', 'serif', '#efdbbd', .847, .45), 'bronze', 5.261, 1.161, 2.422, 1.851, .619, .138, 1);
}
