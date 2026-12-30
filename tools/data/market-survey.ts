/**
 * Last step of the Kensington bake. Run after tools/data/market.ts and
 * tools/signs/upstairs.ts. Uses the checked-in city and cached fonts (tools/signs/fonts.ts).
 * --check verifies the checked-in bake without writing. --list prints evidence.
 */
import { resolve } from 'node:path';
import type { RoadSignsFile } from '../../src/world/roadsigns-types.ts';
import type { BuildingsFile, StreetsFile } from '../../src/shared/city-types.ts';
import { marketStreet } from '../../src/shared/market-area.ts';
import { shopDoor } from '../../src/shared/shops.ts';
import type { PatiosFile } from '../../src/shared/patios-types.ts';
import type { HomesFile } from '../../src/world/homes-types.ts';
import type { ExtrasFile, MuralsFile } from '../../src/world/extras-types.ts';
import { Part, shopStamp, type SignsFile } from '../../src/world/signs.ts';
import { lower } from './kensington.ts';
import { Survey } from './market-front.ts';
import { nassau } from './market-nassau.ts';
import { filmDeck } from './market-film.ts';
import { junction } from './market-junction.ts';
import { eastAugusta } from './market-east.ts';
import { vintage } from './market-vintage.ts';
import { southAugusta } from './market-dundas.ts';
import { collective } from './market-collective.ts';
import { kensington } from './market-kensington.ts';
import { augusta, oxford, kitchenRoofs } from './market-augusta.ts';
import { assembleCorner, cornerSigns } from './market-block.ts';
import { baldwin } from './market-baldwin.ts';

const root = resolve(import.meta.dir, '../../public');
const cityPath = resolve(root, 'data/buildings.json'), signsPath = resolve(root, 'data/signs.json');
const extrasPath = resolve(root, 'data/extras.json'), atlasPath = resolve(root, 'textures/upstairs.webp');
const city: BuildingsFile = await Bun.file(cityPath).json(), signs: SignsFile = await Bun.file(signsPath).json();
const extras: ExtrasFile = await Bun.file(extrasPath).json();
if (!signs.rects || !signs.parts || !signs.ranks || signs.stamp !== shopStamp(city)) throw new Error('Rebuild the shop signage before applying the survey.');
const streetsPath = resolve(root, 'data/streets.json'), namesPath = resolve(root, 'data/roadsigns.json');
const streets: StreetsFile = await Bun.file(streetsPath).json(), names: RoadSignsFile = await Bun.file(namesPath).json();
cornerSigns(streets, names, extras);
const survey = new Survey(city, signs);
assembleCorner(survey, city);
baldwin(survey);
augusta(survey, city);
kensington(survey);
collective(survey);
southAugusta(survey);
vintage(survey);
eastAugusta(survey);
junction(survey);
nassau(survey);
oxford(survey, city);
kitchenRoofs(survey, city);
const fronts = [...survey.fronts.values()], custom = (index: number) => survey.fronts.has(index);
// Adjust electrical drops and remove fixtures whose support disappeared.
const roofs = [...new Set(fronts.filter(f => f.shop.front).map(f => f.building))];
lower(extras, roofs, city.buildings, console.log);
signs.parts = signs.parts.filter(p => !custom(p[1]!));
signs.signs = signs.signs.filter(s => !custom(s.shop));
signs.stamp = shopStamp(city);
while (signs.ranks.length < city.shops.length) signs.ranks.push(1);

for (const f of fronts) {
  const door = shopDoor(f.shop);
  if (door.u - door.w / 2 < f.shop.u0 || door.u + door.w / 2 > f.shop.u1)
    throw new Error('Door outside unit: ' + f.shop.name);
  signs.ranks[f.index] = 4;
  signs.parts.push(...f.pieces);
  if (process.argv.includes('--list')) {
    const { x, z } = f.position;
    console.log([f.index, f.shop.name, x.toFixed(2), z.toFixed(2), f.w.toFixed(2), f.refs, f.pieces.length].join('\t'));
  }
}

// Remove only duplicate awnings and obstacles in the measured openings.
// Keep fresh produce, clothing, planters, permanent bins and commissioned art.
for (const [name, rows] of Object.entries(extras.things)) {
  const waste = /^(bags_[abc]|cardboard)$/.test(name), awning = /^mk_awning/.test(name);
  const display = /^(mk_(greens|tropic|flowers|rail|table|sacks|fish|cartons|dresses|jackets|hivis|tees)|fruit_stand|clothes_rack)$/.test(name);
  if (!waste && !awning && !display) continue;
  extras.things[name] = rows.filter(([x, , z]) => {
    if (!marketStreet(x!, z!)) return true;
    if (waste) return false;
    for (const f of fronts) {
      if (awning && f.contains(x!, z!, -.12, .29)) return false;
      if (display && f.contains(x!, z!, -.04, 1.6)) {
        if (['Tibetan Village', 'Lost Boys Vintage', 'Lola', 'Butterfly', 'CrazyLoko Vintage'].includes(f.shop.name)) return false;
        if (f.shop.name === 'Nomnom Fruit' || f.shop.name === 'Kensington Kitchen') return false; // former fruit stands
        const pos = f.position, door = shopDoor(f.shop);
        const u = f.centre + (x! - pos.x) * pos.tx + (z! - pos.z) * pos.tz;
        if (Math.abs(u - door.u) < (f.shop.front?.steps?.[1] ?? door.w) / 2 + (f.shop.front?.steps ? .846 : .47)) return false;
      }
    }
    return true;
  });
}

// Move the four-seat patio with Handlebar, including the closed version,
// sitting positions, string lights and the pedestrian exclusion. Fail on a
// different layout rather than translating an adjoining restaurant.
const patioPath = resolve(root, 'data/patios.json');
const patios: PatiosFile = await Bun.file(patioPath).json();
const bar = patios.places.find(q => q.name === 'Handlebar' && q.x === -1375 && q.z === -1087);
if (bar) {
  const here = (x: number, z: number) => x > -1378.6 && x < -1374.97 && z > -1090 && z < -1086.19;
  const east = (x: number) => +(x + .099).toFixed(2), north = (z: number) => +(z - 4.151).toFixed(2);
  const move = (q: number[], i: number, j: number) => {
    q[i] = east(q[i]!);
    q[j] = north(q[j]!);
  };
  const seats = patios.seats.filter(p => here(p.x, p.z));
  if (seats.length !== bar.seats || bar.kind !== 'sidewalk') throw new Error('Check Handlebar seating');
  for (const group of [patios.things, patios.open, patios.shut]) for (const list of Object.values(group))
    for (const p of list) if (here(p[0]!, p[2]!)) move(p, 0, 2);
  for (const p of seats) { p.x = east(p.x); p.z = north(p.z); }
  for (const p of patios.festoons) if (here(p[0]!, p[2]!)) { move(p, 0, 2); move(p, 3, 5); }
  for (const p of [...patios.solid, ...patios.servers]) if (here(p[0]!, p[1]!))
    for (let i = 0; i < p.length; i += 2) move(p, i, i + 1);
  bar.z = -1093;
}

// The streets file had four tables in a continuous strip across two
// doors. own-ground.ts suppresses those. Place the short terrace on
// each side of the passage, including the wet-weather state and seats.
for (const [name, x, z, w, reach, umbrella] of [
  ['Tortillería El Trompo', -1374.89, -1442.65, 2.754, 2.494, true],
  ['El Trompo', -1375.022, -1437.78, 2.931, 2.723, false],
] as const) {
  if (patios.places.some(p => p.name === name && p.x === x && p.z === z)) continue;
  const table = [x, .15, z, 1.571];
  (patios.open.four ??= []).push(table);
  (patios.shut.four_shut ??= []).push(table);
  if (umbrella) {
    (patios.open.um_cream ??= []).push([x, .15, z, .246]);
    (patios.shut.um_shut ??= []).push([x, .15, z, .246]);
  }
  const band = 1 + Math.max(...patios.seats.map(q => q.band));
  for (const t of [-1, 1]) patios.seats.push({ x, z: +(z + t * .6).toFixed(3), kind: 0, yaw: t > 0 ? 0 : Math.PI, band });
  patios.places.push({ name, x, z, seats: 2, kind: 'sidewalk' });
  const a = x - reach / 2, b = x + reach / 2, c = z - w / 2, d = z + w / 2;
  patios.solid.push([a, c, a, d, b, d, b, c].map(v => +v.toFixed(3)));
}

// Former residential frontages had fixed stoops in the separate
// homes layer. Remove their fittings and walking exclusions together.
// Do not discard street trees or change the neighbours' doorways.
const homesPath = resolve(root, 'data/homes.json');
const homes: HomesFile = await Bun.file(homesPath).json();
const replaced = fronts.filter(f => f.shop.name === 'Global Cheese' || f.shop.name === 'Fu-Kien Society of Ontario' ||
  f.shop.name === 'Dolce Gelato' || f.shop.name === 'Augusta Coffee Bar' || f.shop.name === 'Okay Maguey' ||
  f.shop.name === 'Segovia Foods' || f.shop.name === 'Dentist' || f.shop.name === 'Daniel Safety Workwear' ||
  (f.shop.name === 'Kensington Fruit Market' && f.shop.e === 3));
const oldSteps = (x: number, z: number) => replaced.some(f => f.contains(x, z, -.12, 2.019, .21));
for (const key of ['door_hood', 'stoop_iron', 'veranda_brick_l', 'veranda_brick_r', 'veranda_r'])
  if (homes.models[key]) homes.models[key] = homes.models[key]!.filter(([x, , z]) => !oldSteps(x!, z!));
homes.parts = homes.parts.filter(([, x, , z]) => !oldSteps(x!, z!));
homes.props.muskoka_chair = homes.props.muskoka_chair!.filter(([x, , z]) => !oldSteps(x!, z!));
const hall = fronts.find(f => f.shop.name === 'Fu-Kien Society of Ontario')!;
const atHall = (x: number, z: number) => hall.contains(x, z, -.4, 3.63, .22);
homes.yards = homes.yards.filter(q => {
  const x = (q[0]! + q[4]!) / 2, z = (q[1]! + q[5]!) / 2;
  return !atHall(x, z) && !replaced.some(f => ['Dentist', 'Okay Maguey', 'Augusta Coffee Bar', 'Segovia Foods'].includes(f.shop.name) && f.contains(x, z, -.2, 3.37));
});
// The planting remains on the north side of the central path in K34.
homes.beds = homes.beds.filter(q => !atHall(q[2]!, q[3]!));
homes.beds.push([3, 0, -1377.51, -1130.93, -1377.53, -1126.98, -1376.15, -1126.95, -1376.09, -1130.88]);
for (const id of ['cart_black', 'cart_green', 'cart_blue'])
  extras.things[id] = extras.things[id]!.filter(([x, , z]) => !atHall(x!, z!));

// The old service alley is inside the new survey's store room.
extras.things.cart_black = extras.things.cart_black!.filter(([x, , z]) => Math.hypot(x! + 1282.13, z! + 1265.94) > .1);
// One procedural fruit mural was placed across the display window of 226
// Augusta while its wall was marked vacant. Do not change the mural atlas or
// any of the side-wall paintings. Also clear the blank primer over the
// formerly unmapped front at 171 Augusta.
const muralsPath = resolve(root, 'data/murals.json');
const murals: MuralsFile = await Bun.file(muralsPath).json();
const pictures: { pictures: { id: string }[] } = await Bun.file(resolve(root, 'data/market-art.json')).json();
// Three previously blank walls now have display windows. Clear the
// generated filler on these faces only. Keep their art in the atlas.
const replacedWindow = (wall: number) => {
  const [x, z] = murals.walls[wall]!;
  return Math.hypot(x + 1374.67, z + 1290.19) < .08 || Math.hypot(x + 1374.44, z + 1279.29) < .08 ||
    Math.hypot(x + 1360.71, z + 1279.05) < .08;
};
murals.old = murals.old.filter(q => !replacedWindow(q[1]!));
murals.prints = murals.prints.filter(([pic, wall]) => {
  const [x, z] = murals.walls[wall!]!;
  if (replacedWindow(wall!)) return false;
  // S1 shows two white bays here. The procedural jungle was drawn
  // on top of their glass while this wall was treated as an empty lot.
  if (Math.hypot(x + 1374.89, z + 1103.9) < .1 &&
    (pic === -1 || pictures.pictures[pic!]?.id === 'market_jungle')) return false;
  if (pic === -1 && Math.hypot(x + 1374.33, z + 1131.31) < .1) return false;
  return Math.hypot(x + 1389.24, z + 1343.62) > .12 || pictures.pictures[pic!]?.id !== 'market_fruit';
});
// Superseded by Augusta Coffee's raised deck and continuous iron rail.
for (const kind of ['patio_rail', 'patio_box', 'patio_heater'])
  extras.things[kind] = extras.things[kind]!.filter(([x, , z]) =>
    !(x! < -1374.5 && x! > -1377.8 && z! < -1267.47 && z! > -1279.3));
// Keep the handwritten props deterministic when a door changes.
for (const name of ['mk_denim', 'mk_linen', 'mk_windowbox', 'mk_boxwood']) extras.things[name] = [];
// Summer installation on the west kerb, across from the northernmost
// restaurant patio. Reuse the existing kerb-occupancy data. Two points
// keep the ends clear under all of the simulator's vehicle length choices.
const gx = -1386.103, gz = -1445.64;
extras.things.mk_garden_car = [[gx, 0, gz, -.006]];
for (const z of [gz - 1.43, gz + 1.43]) if (!patios.decks.some(p => p[0] === gx && p[1] === z))
  patios.decks.push([gx, z, 1.168]);
if (!patios.solid.some(p => p[0] === gx - .934 && p[1] === gz - 2.406))
  patios.solid.push([gx - .934, gz - 2.406, gx - .934, gz + 2.406, gx + .934, gz + 2.406, gx + .934, gz - 2.406]);
filmDeck(patios);
extras.things.mk_market_letters = [[-1382.7, 0, -1445.43, -.007]];
const chalk = extras.things.mk_labyrinth ??= [];
if (!chalk.some(([x, , z]) => Math.hypot(x! + 1383.89, z! + 1435.93) < .08))
  chalk.push([-1383.89, 0, -1435.93, .119]);
extras.things.mk_spiral = [[-1276.3, 0, -1119, -.021]];
extras.things.mk_pavement = [[-1275.9, 0, -1283.35, -.015]];
// Clothing and fruit on the pavement. Anchor them to the corresponding
// opening, and keep the path to each door clear, even after a unit is split.
function display(f: typeof fronts[number], id: string, along: number, depth: number, half = .847) {
  const door = shopDoor(f.shop);
  if (Math.abs(along) + half > f.w * .5 + .035 || Math.abs(f.centre + along - door.u) < (f.shop.front?.steps?.[1] ?? door.w) / 2 + half + .055)
    throw new Error('Check display clearance: ' + f.shop.name + ' / ' + id);
  const { x, z, tx, tz, nx, nz } = f.position;
  const px = x + tx * along + nx * depth, pz = z + tz * along + nz * depth;
  const props = extras.things[id] ??= [];
  if (!props.some(([a, , b]) => Math.hypot(a! - px, b! - pz) < .1))
    props.push([+px.toFixed(2), .15, +pz.toFixed(2), +Math.atan2(-nx, -nz).toFixed(3)]);
}
for (const f of fronts) {
  const name = f.shop.name;
  if (name === "Nina's Brunch Restaurant") display(f, 'mk_windowbox', .916, 1.478);
  if (name === 'Bungalow') for (const u of [-1.823, 1.607]) display(f, 'mk_boxwood', u, .935, .351);
  if (name === 'Handlebar') display(f, 'mk_windowbox', -.404, 3.449);
  if (name === 'Daniel Safety Workwear') for (const u of [-2.35, 2.27]) display(f, 'mk_hivis', u, .041);
  if (name === 'Kensington Fruit Market' && f.shop.e === 3) {
    display(f, 'mk_greens', -2.106, .481);
    display(f, 'mk_tropic', 2.134, .471);
  }
  if (name === 'Kensington Fruit Market' && f.shop.e === 4) {
    display(f, 'mk_tropic', -3.918, .482);
    display(f, 'mk_greens', -1.841, .469);
    display(f, 'mk_cartons', 3.764, .508);
  }
  if (name === 'Exile' || name === 'Kensington Market') {
    display(f, 'mk_dresses', -1.17, .04);
    display(f, 'mk_rail', -1.163, .569);
  }
  if (name === 'Vintage clothing') {
    display(f, 'mk_dresses', .916, .05);
    display(f, 'mk_rail', .943, 1.119);
  }
  if (name === 'Lost Boys Vintage') display(f, 'mk_denim', -.742, .736);
  if (name === 'Fika Cafe') {
    display(f, 'mk_windowbox', 2.972, 1.772);
    display(f, 'mk_windowbox', -2.945, 1.792);
  }
  if (name === 'Hi Vintage') display(f, 'mk_windowbox', .121, 1.52);
  if (name === 'Courage My Love') display(f, 'mk_windowbox', 1.334, 1.296);
  if (name === 'Lola') display(f, 'mk_linen', -.904, .825);
  if (name === 'CrazyLoko Vintage') display(f, 'mk_denim', .825, 1.196);
  if (name === 'Vintage Depot') display(f, 'mk_rail', -.924, .565);
}
if (process.argv.includes('--sections')) {
  const { writeSections } = await import('./market-sections.ts');
  await writeSections(fronts, process.argv.includes('--check'));
}
if (process.argv.includes('--heights')) {
  const { writeRegister } = await import('./market-heights.ts');
  await writeRegister(fronts, process.argv.includes('--check'));
}
const atlas = await survey.page.bake(atlasPath);
for (const f of fronts) for (const p of f.pieces) {
  const style = (p[0] === Part.Box || p[0] === Part.Corner) ? 'fascia' : p[0] === Part.Cut ? 'letters' : p[0] === Part.Blade ? 'blade' : null;
  if (!style) continue;
  const offset = p[2]! * 5, rects = signs.rects;
  signs.signs.push({ shop: f.index, page: rects[offset]!, x: rects[offset + 1]!, y: rects[offset + 2]!, w: rects[offset + 3]!, h: rects[offset + 4]!, style, lit: false });
}
const output: [string, Buffer][] = [
  [cityPath, Buffer.from(JSON.stringify(city))],
  [streetsPath, Buffer.from(JSON.stringify(streets))],
  [namesPath, Buffer.from(JSON.stringify(names))],
  [signsPath, Buffer.from(JSON.stringify(signs))],
  [patioPath, Buffer.from(JSON.stringify(patios))],
  [extrasPath, Buffer.from(JSON.stringify(extras))],
  [muralsPath, Buffer.from(JSON.stringify(murals))],
  [homesPath, Buffer.from(JSON.stringify(homes))],
  [atlasPath, atlas]
];
for (const [path, data] of output) {
  const previous = Buffer.from(await Bun.file(path).arrayBuffer());
  if (previous.equals(data)) continue;
  if (process.argv.includes('--check')) throw new Error('Stale bake: ' + path);
  await Bun.write(path, data);
}
console.log(`${fronts.length} fronts on ${new Set(fronts.map(f => f.shop.b)).size} mapped buildings, ${fronts.reduce((n, f) => n + f.pieces.length, 0)} placed pieces.`);
