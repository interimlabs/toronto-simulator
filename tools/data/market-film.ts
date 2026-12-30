/** Augusta west of the one-way lane, just south of Nassau. K06 (July)
 * and K09 (June) show two yellow umbrellas, green slats and painted concrete
 * planters on the roadway side of the kerb. The seat count is estimated. */
import { CHAIR, DECK } from '../../src/models/props/patio.ts';
import { CURB_H } from '../../src/shared/geo-ref.ts';
import type { PatiosFile } from '../../src/shared/patios-types.ts';
import type { BuildingsFile } from '../../src/shared/city-types.ts';
import { rowRoof } from '../../src/world/rowroofs.ts';
import type { Survey } from './market-front.ts';
import { label, type Art } from '../signs/market-art.ts';

const mm = (x: number) => Math.round(x * 1000) / 1000;
// Fit a straight edge to the two kerb cuts. Local u heads south. v
// increases from the west kerb into the parking strip.
const tilt = .005714, tx = -Math.sin(tilt), tz = Math.cos(tilt);
const yaw = -Math.PI / 2 - tilt;
const at = (u: number, v: number): [number, number] =>
  [mm(-1387.61 + u * tx + v * tz), mm(-1353.417 + u * tz - v * tx)];

export function filmDeck(p: PatiosFile) {
  const h = 1.5 * DECK.long, w = DECK.wide, [x, z] = at(0, w / 2);
  if (p.places.some(q => q.name === 'Eative Film Cafe' && q.x === x && q.z === z)) return;
  const put = (group: PatiosFile['things'], id: string, u: number, v: number, angle = yaw, y = CURB_H) => {
    const [a, b] = at(u, v);
    (group[id] ??= []).push([a, y, b, mm(angle)]);
  };
  for (const u of [-DECK.long, 0, DECK.long]) put(p.things, 'deck', u, w / 2);
  for (let i = 0; i < 4; i++) put(p.things, 'film_panel', (i - 1.5) * 1.398, w - .074);
  let band = Math.max(...p.seats.map(q => q.band));
  for (const t of [-1, 1]) {
    // A planted end block stands on asphalt. The two little screens
    // and the bistro tables are on the deck at sidewalk height.
    put(p.things, 'film_block', t * (h + .31), w / 2, -tilt, 0);
    put(p.things, 'film_panel', t * (h - .073), w - .792, -tilt);
    const u = t * 1.313, v = w / 2 + .064;
    put(p.open, 'two', u, v);
    put(p.shut, 'two_shut', u, v);
    put(p.open, 'um_yellow', u, v, yaw + .092);
    put(p.shut, 'um_shut', u, v, yaw + .092);
    ++band;
    for (const s of [-1, 1]) {
      const [a, b] = at(u + s * CHAIR, v);
      p.seats.push({ x: a, z: b, yaw: Math.atan2(-s * tx, -s * tz), band, kind: 0 });
    }
  }
  p.servers.push([...at(-h + .42, .288), ...at(h - .42, .288)]);
  const d = h + .61;
  p.solid.push([...at(-d, 0), ...at(d, 0), ...at(d, w), ...at(-d, w)]);
  for (let i = -3; i <= 3; i++) p.decks.push([...at(i * 1.056, w / 2), 1.6]);
  p.places.push({ name: 'Eative Film Cafe', x, z, seats: 4, kind: 'curb', note: 'K06 and K09, summer 2026' });
}

const gold = '#dfc685';
const film: Art = { paper: '#181715', motif: 'reel', accent: '#bcac75', lines: [['FILM CAFE', 'sans', gold, .632, .379, .636, .637]] };
// The upper house and the low shop sit on separate parts of the footprint.
// The height at the street is the fascia. The hip reaches the roof level
// carried by the City group 36954. Leave the rear tenancy as it stands.
export function filmFronts(m: Survey, city: BuildingsFile) {
  const cafe = m.at('01 06 09', -1389, -1356.7, 'Eative Film Cafe');
  const side = m.fill('01 09', 'w414728050', -1390.2, -1363.3, ['Eative Film Cafe', 'cafe', 'cafe']);
  const house = city.buildings.find(b => b.osm === 'w414728050' && b !== cafe.building && b.outer[4] === -1393.97);
  if (!house || side.building !== cafe.building) throw new Error('Check the Film Cafe addition.');
  const roof = rowRoof(house);
  if (!roof || roof.eave < 6.92) throw new Error('Check the gable behind Film Cafe.');
  cafe.mass(3.159, 3.207, 1.746, '#343125', 'boards');
  cafe.building.bare = true;
  cafe.glass('#3b2837', { base: '#305e37', cover: 'boards', sill: .795, door: [.548, 1.043], pane: 1.409 });
  side.glass('#77933c', { base: '#85a64b', sill: .812, pane: .865 });
  for (const s of [cafe, side]) {
    s.slab('charcoal', 2.935, .433, s.w + .315, 0, .005, .123);
    s.slab('forest', 2.794, .093, s.w + .318, 0, .116, .085);
    s.hip(3.079, 1.531, .564, 4.84, 'black', s === side, s === cafe);
  }
  // The bevel carries the black and brass reel sign around the corner.
  // A low rail runs above the serving window. Keep the full sign
  // on the bevel so it does not obscure the end windows of the house.
  cafe.slab('black', 3.219, .197, 3.908, 3.388, -.006, .183);
  cafe.slab('black', 1.013, .122, 3.665, 3.251, .066, .257);
  for (const x of [1.542, 2.446, 3.274, 4.101, 4.934])
    cafe.slab('black', 1.862, 1.743, .046, x, .073, .068);
  cafe.slab('black', 1.767, .057, 3.569, 3.231, .069, .076);
  side.panel(film, 'black', 3.761, 1.102, side.w + .178, 0, .023, .168, 1);
  for (const a of [-5.141, -2.532, -.236, 1.217, 5.136]) {
    cafe.slab('forest', 1.507, 2.771, .154, a, .054, .192);
    cafe.slab('black', 2.737, .128, .224, a, .063, .278);
  }
  cafe.slab('green', 1.559, 2.586, .191, 1.352, .078, .132);
  cafe.slab('green', 2.684, .187, 3.742, 3.231, .069, .175);
  cafe.panel({ paper: '#242321', motif: 'counter', resolution: [286, 61] },
    'black', .594, .748, 3.555, 3.244, .063, .139, 1);
  for (const [x, w] of [[1.871, .436], [2.258, .28], [4.634, .38]] as const)
    cafe.panel({ paper: '#fbebcf', motif: 'counter', resolution: [40, 68] },
      'black', 1.378, .563, w, x, .149, .033, 0);
  cafe.letters(label('none', 'Espresso', 'sans', '#e6e2d7'), 1.791, .232, .971, -4.436, .058, 0);
  cafe.panel({ paper: '#a64e32', lines: [
    ['Japanese', 'bold', '#efdf8d', .82, .322, .5, .28],
    ['Street Food', 'bold', '#eee7c6', .91, .309, .5, .694],
  ] }, 'black', 2.282, .377, 1.202, -1.2, .043, .038, 1);
  cafe.letters(label('none', 'Smoothie', 'sans', '#eee7cc'), 1.762, .204, 1.115, -1.203, .058, 0);
  cafe.upper('tile', 'white', 'grey', 4.565, roof.eave, [
    [.161, 1.079, 4.837, 6.527, 1, 68, 2], [.469, 1.02, 4.837, 6.527, 1, 68, 2],
    [.795, 1.07, 4.837, 6.527, 1, 68, 2],
  ], true, 2, house);
  {
    const s = m.fill('06 09', 'w414728044', -1389.2, -1347.5, ['Daniel Safety Workwear', 'fashion', 'streetwear']);
    s.mass(3.108, 3.156, 1.875, '#44382b', 'boards');
    s.hip(3.026, 1.584, .747, 4.52, 'black', false, false);
    s.slab('charcoal', 3.862, 1.484, s.w + .317, 0, -14.89, 10.375);
    s.glass('#292720', { base: '#32302a', pane: 1.218, sill: .31, door: [.534, 1.171] });
    const sign: Art = { paper: '#c1a457', motif: 'boots', accent: '#987237', lines: [
      ['DANIEL SAFETY WORKWEAR Ltd.', 'condensed', '#292523', .745, .263, .5, .215],
      ['226 Augusta Ave. Toronto', 'bold', '#473223', .466, .135, .5, .494],
      ['Tel  (416) 593-9659', 'serif', '#453126', .376, .138, .5, .711],
      ['Fax  (416) 593-9341', 'serif', '#453126', .376, .138, .5, .891],
    ] };
    s.panel(sign, 'bronze', 3.962, 1.396, 5.47, .117, .057, .158, 1);
    // The merchandise is displayed against two bays with the door between.
    for (const u of [-2.342, 2.37]) {
      s.slab('walnut', .638, .601, 2.331, u, .024, .269);
      s.slab('cedar', .969, .068, 2.412, u, .018, .302);
      for (let i = -2; i <= 2; ++i) {
        const a = u + i * .438, n = (i + (u < 0 ? 2 : 4)) % 3;
        s.slab(n ? 'alu' : 'navy', 1.145, .281, .404, a, .033, .199);
        s.slab(n === 1 ? 'red' : 'black', 1.299, .076, .407, a, .031, .21);
        s.slab('white', 1.147, .082, .15, a, .23, .015);
      }
    }
    s.slab('black', 2.928, .291, s.w + .317, 0, .013, .704);
    for (const u of [-2.462, 2.696]) s.slab('bronze', 3.336, .647, .085, u, -.064, .124);
  }
}
