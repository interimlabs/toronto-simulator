import { expect, test } from 'bun:test';
import { resolve } from 'node:path';
import { layRoads } from '../src/sim/prebuilt.ts';
import { F } from '../src/sim/lanes.ts';
import { PATIO_PROPS } from '../src/models/props/patio.ts';
import { filmDeck } from './data/market-film.ts';
import { Kit } from '../src/models/props/kit.ts';
import { mk_boxwood, mk_denim, mk_garden_car, mk_market_letters, mk_linen, mk_pavement, mk_spiral, mk_windowbox } from '../src/models/props/market.ts';
import type { PatiosFile } from '../src/shared/patios-types.ts';
import { between } from './data/market-block.ts';
import { CHEESE, eatery } from '../src/shared/eateries.ts';
import { CHEESE_EDGE, SOUTH_END, NORTH_END } from '../src/models/landmarks/market-corner.ts';
import { frame } from '../src/models/landmarks/eatery-house.ts';
import { cheesePlace } from '../src/models/landmarks/food-chinatown.ts';
import { Collider } from '../src/app/collide.ts';
import { K } from '../src/world/ground.ts';
import { Footholds, seen } from '../src/world/footholds.ts';
import { streetSection } from './data/market-sections.ts';
import { transects } from './data/market-heights.ts';
import { shopSteps } from '../src/app/shop-steps.ts';
import { CURB_H } from '../src/shared/geo-ref.ts';
import { buildFronts, headOf, SHOP_BYTES } from '../src/world/fronts.ts';
import { topOf, type Block } from '../src/world/relief.ts';
import { marketViews, setMarketView } from '../src/app/market-views.ts';
import type { BuildingsFile, StreetsFile } from '../src/shared/city-types.ts';
import type { RoadSignsFile } from '../src/world/roadsigns-types.ts';
import { rowRoof } from '../src/world/rowroofs.ts';
import { clearTables } from '../src/shared/own-ground.ts';
import { unpackYards } from '../src/world/yards.ts';
import { clearOxfordSpaces, marketClutter, marketStreet } from '../src/shared/market-area.ts';
import { LANDING, RISER, TREAD, frontOf, shopDoor, shopType, SHOP_TYPES } from '../src/shared/shops.ts';
import type { ExtrasFile } from '../src/world/extras-types.ts';
import type { HomesFile } from '../src/world/homes-types.ts';
import { buildSigns, Part, shopStamp, type SignsFile } from '../src/world/signs.ts';

const data = (name: string) => Bun.file(resolve(import.meta.dir, '../public/data', name + '.json')).json();
const city: BuildingsFile = await data('buildings'), signs: SignsFile = await data('signs');
const authored = new Set(city.shops.flatMap((s, i) => s.front ? [i] : []));
const parts = signs.parts!.filter(p => authored.has(p[1]!));

test('Kensington walking starts are opt-in, in daylight and overridable', () => {
  for (const [name, x, z, tx, tz, pitch, hour] of marketViews) {
    const q = new URLSearchParams({ market: name });
    setMarketView(q);
    expect(marketStreet(x, z)).toBeTrue();
    expect(q.get('mode')).toBe('walk');
    expect(q.get('place')).toBe('kensington');
    expect(q.get('weather')).toBe('fair');
    expect(q.get('clock')).toBe('0');
    expect(Number(q.get('hour'))).toBe(hour);
    expect(hour >= 9 && hour <= 17).toBeTrue();
    expect(Number(q.get('yaw'))).toBeCloseTo(Math.atan2(x - tx, z - tz));
    expect(Number(q.get('pitch'))).toBe(pitch);
  }
  for (const url of ['place=harbour', 'market=misspelled', 'market=corner&x=32&z=-17', 'market=corner&place=another']) {
    const q = new URLSearchParams(url);
    setMarketView(q);
    expect(q.toString()).toBe(url);
  }
  const override = new URLSearchParams('market=corner&ui=1&hour=13&weather=rain');
  setMarketView(override);
  expect(override.get('hour')).toBe('13');
  expect(override.get('ui')).toBe('1');
  expect(override.get('weather')).toBe('rain');
});

test('the survey stays inside the three streets and leaves doors inside non-overlapping units', () => {
  expect(authored.size).toBeGreaterThanOrEqual(116);
  expect(shopStamp(city)).toBe(signs.stamp!);
  expect(signs.ranks!.length).toBe(city.shops.length);
  for (const i of authored) {
    const s = city.shops[i]!, b = city.buildings[s.b]!, r = b.outer;
    const f = frontOf(b, s), d = shopDoor(s);
    expect(marketStreet(f.x, f.z)).toBeTrue();
    expect(SHOP_TYPES[shopType(s)]).toBeDefined();
    const a = s.e * 2, j = (a + 2) % r.length;
    expect(s.u0 >= 0 && s.u1 <= Math.hypot(r[a]! - r[j]!, r[a + 1]! - r[j + 1]!) + .01).toBeTrue();
    expect(d.w > .7 && d.u - d.w / 2 >= s.u0 && d.u + d.w / 2 <= s.u1).toBeTrue();
    expect(Math.abs(Math.hypot(f.door.x - f.x, f.door.z - f.z) - Math.abs(d.u - (s.u0 + s.u1) / 2))).toBeLessThan(.001);
    expect(city.shops.some(n => n !== s && s.b === n.b && s.e === n.e && s.u0 < n.u1 - .001 && s.u1 > n.u0 + .001)).toBeFalse();
    expect(signs.ranks![i]).toBe(4);
  }
  for (const row of parts.filter(p => p[0] === Part.Awning)) expect(row[4]! - row[5]! - row[7]!).toBeGreaterThanOrEqual(212);
});

test('the collider, landing and packed door threshold agree on every step', () => {
  const blocks: Block[] = [];
  shopSteps(city, { block(shape, x, y, z, yaw) { blocks.push({ x, y, z, c: Math.cos(yaw), s: Math.sin(yaw), size: 1, shape }); } });
  const placed = city.shops.flatMap((s, i) => s.front ? [{ s, i, b: city.buildings[s.b]! }] : []);
  const packed = new DataView(buildFronts(placed, null, null).shops);
  expect(blocks.length).toBeGreaterThan(3);
  for (const [i, { s, b }] of placed.entries()) {
    const rise = packed.getUint8(i * SHOP_BYTES + 27) / 100;
    const head = packed.getUint8(i * SHOP_BYTES + 49) / 50;
    expect(Math.abs(head + rise - headOf(b.groundH))).toBeLessThan(.011);
    if (!s.front?.steps) { expect(rise).toBe(0); continue; }
    const f = frontOf(b, s), [n, width] = s.front.steps, reach = s.front.landing ?? LANDING;
    const block = blocks.find(v => Math.hypot(v.x - f.door.x, v.z - f.door.z) < .01)!;
    const height = (out: number, side = 0) => topOf(block, f.door.x + out * f.nx + side * f.tx,
      f.door.z + out * f.nz + side * f.tz, .02, 2);
    expect(head).toBeGreaterThan(2.25);
    for (let j = 0; j < n; j++) expect(height(reach + TREAD * (j - .5))).toBeCloseTo(CURB_H + (n - j) * RISER, 4);
    expect(height(.323)).toBeCloseTo(CURB_H + rise, 4);
    expect(height(.323, width / 2 + .18)).toBe(-Infinity);
    expect(height(reach + TREAD * n)).toBe(-Infinity);
    for (const [a, b, ramp] of s.front.sides ?? []) {
      const mx = f.door.x + f.tx * (a + b) / 2, mz = f.door.z + f.tz * (a + b) / 2;
      const part = blocks.find(v => Math.hypot(v.x - mx, v.z - mz) < .01)!;
      for (const t of [.1, .5, .9]) {
        const u = a + t * (b - a), y = topOf(part, f.door.x + f.tx * u + f.nx * reach / 2,
          f.door.z + f.tz * u + f.nz * reach / 2, .01, 2);
        const fraction = ramp ? (a > 0 ? 1 - t : t) : 1;
        expect(Math.abs(y - CURB_H - rise * fraction)).toBeLessThan(.015);
      }
      expect(topOf(part, mx + f.nx * (reach - .04), mz + f.nz * (reach - .04), .02, 2)).toBeGreaterThan(.98);
    }
  }
});

test('every new sign has a separate, padded rectangle on the final page', () => {
  const q = signs.rects!, offset = signs.marketFirst! * 5, n = signs.pageSize;
  expect(offset).toBeGreaterThan(0);
  expect(q.length % 5).toBe(0);
  const seen = new Set<number>();
  for (const p of parts) {
    if ([Part.Box, Part.Cut, Part.Blade, Part.Corner].some(k => k === p[0])) seen.add(p[2]!);
    if (p[0] === Part.Awning) for (const k of [8, 9, 11]) if (p[k]! >= 0) seen.add(p[k]!);
  }
  expect(seen.size).toBe((q.length - offset) / 5);
  for (let j = offset; j < q.length; j += 5) {
    const x = q[j + 1]!, y = q[j + 2]!, w = q[j + 3]!, h = q[j + 4]!;
    expect(seen.has(j / 5)).toBeTrue();
    expect(q[j]).toBe(signs.pages.length - 1);
    expect(x >= 6 && y >= 1824 + 6 && w > 0 && h > 0 && x + w <= n - 6 && y + h <= n - 6).toBeTrue();
    for (let k = offset; k < j; k += 5) {
      const l = q[k + 1]!, t = q[k + 2]!;
      if (l < x + w + 12 && l + q[k + 3]! + 12 > x && t < y + h + 12 && t + q[k + 4]! + 12 > y)
        throw new Error('Missing gutter between ' + k / 5 + ' and ' + j / 5);
    }
  }
});

test('facade geometry is finite at all three distances with no invalid indices', () => {
  const counts: number[] = [];
  for (const detail of [2, 1, 0]) {
    const mesh = buildSigns(city, { ...signs, parts }, { detail });
    const n = mesh.pos.length / 3;
    expect(n).toBeGreaterThan(1000);
    for (const a of [mesh.pos, mesh.uv, mesh.nrm]) expect(a.every(Number.isFinite)).toBeTrue();
    expect(mesh.idx.length % 3).toBe(0);
    expect(mesh.idx.every(i => i >= 0 && i < n)).toBeTrue();
    counts.push(mesh.idx.length / 3);
  }
  expect(counts[0]!).toBeGreaterThan(counts[1]!);
  expect(counts[1]!).toBeGreaterThan(counts[2]!);
});

test('local street cleaning retains leaves and art, and stale residential porches are gone', async () => {
  const extras: ExtrasFile = await data('extras'), homes: HomesFile = await data('homes');
  expect(marketStreet(0, 0)).toBeFalse();
  expect(marketStreet(-1320, -1100)).toBeFalse();
  for (const name of ['lit_leaf', 'market_heron', 'market_name', 'rain', 'wear']) expect(marketClutter(name)).toBeFalse();
  for (const name of ['lit_bag', 'tag_pink', 'throw_blue']) expect(marketClutter(name)).toBeTrue();
  for (const key of ['bags_a', 'bags_b', 'bags_c', 'cardboard']) {
    expect(extras.things[key]!.length).toBeGreaterThan(0);
    expect(extras.things[key]!.some(([x, , z]) => marketStreet(x!, z!))).toBeFalse();
  }
  for (const k of ['veranda_brick_l', 'veranda_brick_r']) {
    expect(homes.models[k]!.some(([x, , z]) => Math.abs(x! + 1374.4) < .4 && Math.abs(z! + 1126) < 5.2)).toBeFalse();
  }
  expect(extras.things.mk_pavement!.length).toBe(1);
  expect(extras.things.mk_market_letters).toHaveLength(1);
  expect(extras.things.mk_labyrinth!.filter(([x, , z]) => Math.hypot(x! + 1383.89, z! + 1435.93) < .1)).toHaveLength(1);
});

test('storefront dimensions sample the highest roof, account for holes and preserve front setbacks', () => {
  const front = { x: 0, z: 0, tx: 1, tz: 0, nx: 0, nz: -1, width: 10 };
  const box = [-5, 0, 5, 0, 5, 8, -5, 8], hole = [-3, 0, 3, 0, 3, 3, -3, 3];
  const at = transects(front, [{
    id: 1, detailed: true, key: 'sample', box: [-5, 0, 5, 8], cut: [], parts: 2,
    faces: [
      { rings: [box], a: 0, b: 0, c: 4, lo: 4, hi: 4, area: 80 },
      { rings: [box, hole], a: 0, b: .5, c: 8, lo: 8, hi: 12, area: 62 }
    ]
  }]);
  expect(at[0]!.n).toBe(5);
  expect(at[0]!.median).toBe(4);
  expect(at[0]!.spread).toBeCloseTo(4.275, 4);
  expect(at[2]!.median).toBeCloseTo(9.6, 4);
  expect(at[4]!.n).toBe(0);
  expect(at[4]!.median).toBeNaN();
});

test('the two El Trompo bays stay south of the red-brick shops near Oxford', () => {
  const units = city.shops.filter(s => s.front && ['Koi JP Sushi', 'Milk & Cookies', 'Tortillería El Trompo', 'El Trompo', 'Orbital Arts'].includes(s.name))
    .map(s => ({ s, z: frontOf(city.buildings[s.b]!, s).z })).sort((l, r) => l.z - r.z);
  expect(units.map(v => v.s.name)).toEqual(['Milk & Cookies', 'Koi JP Sushi', 'Tortillería El Trompo', 'El Trompo', 'Orbital Arts']);
  expect(units.map(v => city.buildings[v.s.b]!.y1)).toEqual([10.44, 10.44, 8.52, 8.52, 8.52]);
});

test('the patio moves with Handlebar and the two ends of the Garden Car stay clear', async () => {
  const patios: PatiosFile = await data('patios'), extras: ExtrasFile = await data('extras');
  const shop = city.shops.find(s => s.front && s.name === 'Handlebar')!, f = frontOf(city.buildings[shop.b]!, shop);
  const seat = (x: number, z: number) => Math.hypot(x - f.x, z - f.z) < 3.6;
  expect(patios.places.some(q => q.name === shop.name && seat(q.x, q.z) && q.seats === 4)).toBeTrue();
  expect(patios.seats.filter(q => seat(q.x, q.z))).toHaveLength(4);
  expect(extras.things.mk_garden_car).toHaveLength(1);
  const [gx, , gz] = extras.things.mk_garden_car![0]!;
  for (const z of [-2.31, 2.31]) {
    expect(patios.decks.some(([x, y, r]) => Math.hypot(gx! - x, gz! + z - y) < r)).toBeTrue();
  }
  expect(patios.solid.some(p => Math.abs(p[0]! - gx! + .934) < .01 && Math.abs(p[1]! - gz! + 2.406) < .01)).toBeTrue();
});

test('display rails, planting and painted landmarks have finite meshes at all distances', () => {
  for (const obj of [mk_garden_car, mk_market_letters, mk_spiral, mk_pavement, mk_boxwood, mk_windowbox, mk_linen, mk_denim, PATIO_PROPS.film_panel!, PATIO_PROPS.film_block!]) {
    for (const level of [0, 1, 2] as const) {
      const k = new Kit(level);
      obj.build(k);
      const { g } = k;
      expect(g.pos.every(Number.isFinite) && g.nrm.every(Number.isFinite) && g.uv.every(Number.isFinite)).toBeTrue();
      expect(g.idx.every(i => i >= 0 && i < g.vertexCount)).toBeTrue();
      if (level === 0 || obj === mk_garden_car) expect(g.triangleCount).toBeGreaterThan(10);
    }
  }
});

test('street sections use the road outline, account for holes and flag junctions', () => {
  const f = { x: 0, z: 0, tx: 1, tz: 0, nx: 0, nz: 1 };
  const road = [{ outer: [-10, -10, 10, -10, 10, 11, -10, 11], holes: [[-3, -1, 3, -1, 3, 4, 0, 4, -3, 4]] }];
  const edge = { name: 'Baldwin Street', pts: [-5, 7.5, 0, 7.5, 4, 7.5], width: 7 };
  expect(streetSection(f, [edge], road)).toEqual({ name: edge.name, nominal: 7, cut: 7, near: 4, note: 'regular' });
  expect(streetSection(f, [{ ...edge, width: 6.5 }], road).note).toBe('kerb transition');
  expect(streetSection(f, [edge], []).near).toBeUndefined();
  expect(streetSection({ ...f, nz: -1 }, [edge], road).name).toBe('');
});

test('the former forecourt stalls do not intersect the mural building', async () => {
  const y = unpackYards(await Bun.file(resolve(import.meta.dir, '../public/data/yards-1.bin')).arrayBuffer());
  const { stalls, lines } = y;
  clearOxfordSpaces(y);
  clearOxfordSpaces(y);
  expect(stalls.length - y.stalls.length).toBe(7);
  expect(lines.length - y.lines.length).toBe(14);
  expect(y.stalls.some(([x, z]) => x < -1391 && x > -1394 && z > -1456.5 && z < -1438.5)).toBeFalse();
});

test('the two short terraces keep both door approaches clear in summer and rain', async () => {
  const patios: PatiosFile = await data('patios');
  const f = (await data('streets')).furniture;
  const old = ([id, x, z]: [string, number, number]) =>
    id.startsWith('patio_') && x > -1376.29 && x < -1374.02 && z < -1434.7 && z > -1444.31;
  expect(f.filter(old).length).toBe(6);
  clearTables(f);
  expect(f.some(old)).toBeFalse();
  for (const name of ['Tortillería El Trompo', 'El Trompo']) {
    const shop = city.shops.find(q => q.name === name)!;
    const { door } = frontOf(city.buildings[shop.b]!, shop);
    const tables = patios.places.filter(p => p.name === name);
    expect(tables.length).toBe(1);
    const { x, z } = tables[0]!;
    expect(patios.open.four!.some(q => q[0] === x && q[2] === z)).toBeTrue();
    expect(patios.shut.four_shut!.some(q => q[0] === x && q[2] === z)).toBeTrue();
    const deck = patios.solid.find(p => p[0]! < x && p[4]! > x && p[1]! < z && p[3]! > z)!;
    expect(deck[3]! + .115).toBeLessThan(door.z - door.width / 2);
  }
});

test('both street faces of 76–80 Kensington follow the K13 perspective construction', () => {
  const q = city.shops.find(v => v.name === 'Global Cheese')!;
  const front = city.shops.filter(v => v.b === q.b).sort((a, b) => a.e - b.e || a.u0 - b.u0);
  const b = city.buildings[q.b]!, r = b.outer;
  expect(b.osm).toBe('w414727963');
  expect(front.map(v => v.name)).toEqual(['Global Cheese', 'Blissie', 'Love, Calista', 'Love, Calista', 'Laya Skye Jewelry']);
  const width = Math.hypot(r[8]! - r[10]!, r[9]! - r[11]!);
  const depth = Math.hypot(r[10]! - r[0]!, r[11]! - r[1]!);
  expect(Math.abs(width - NORTH_END + SOUTH_END)).toBeLessThan(.004);
  expect(CHEESE_EDGE - SOUTH_END).toBeCloseTo(q.u1, 4);
  for (const [i, x] of [[0, 333], [1, 421], [3, 780]] as const) {
    const d = i === 3 ? depth * between(x, 611, 862, 1460) : width * between(x, 206, 611, -403);
    expect(Math.abs(front[i]!.u1 - d)).toBeLessThan(.035);
    expect(front[i]!.u1).toBe(front[i + 1]!.u0);
  }
  const corners = frame(CHEESE).out([SOUTH_END, 0, NORTH_END, 0, NORTH_END, -11.65]);
  for (const [i, v] of [...r.slice(8), r[0]!, r[1]!].entries()) expect(Math.abs(corners[i]! - v)).toBeLessThan(.021);
  // The rear roof strips may meet the long wall but cannot project to the street.
  const rear = city.buildings.filter(v => v.bare && ['w414728007', 'w414728002'].includes(v.osm ?? '')
    && [-1312.92, -1309.01, -1308.98].includes(v.outer[0]!)).sort((a, b) => b.outer[5]! - a.outer[5]!);
  expect(rear.length).toBe(3);
  for (const [i, part] of rear.entries()) {
    const near = i === 0 ? r.slice(6, 8) : rear[i - 1]!.outer.slice(6);
    expect(part.outer.slice(4, 6)).toEqual(near);
    for (const j of [4, 6]) {
      const x = r[6]! + (part.outer[j + 1]! - r[7]!) * (r[4]! - r[6]!) / (r[5]! - r[7]!);
      expect(Math.abs(x - part.outer[j]!)).toBeLessThan(.06);
    }
  }
});

test('the Global Cheese doorway, queue, crew and serving counter use the amended wall', () => {
  const place = eatery(CHEESE), f = frame(CHEESE);
  const q = city.shops.find(v => v.name === 'Global Cheese')!;
  const edge = frontOf(city.buildings[q.b]!, q);
  const [x, z] = place.door.at;
  const along = (x - edge.x) * edge.tx + (z - edge.z) * edge.tz;
  const out = (x - edge.x) * edge.nx + (z - edge.z) * edge.nz;
  expect(Math.abs(along)).toBeLessThan(.02);
  expect(out).toBeCloseTo(-.35, 2);
  expect(place.door.out[0]).toBeCloseTo(edge.nx, 4);
  expect(place.door.out[1]).toBeCloseTo(edge.nz, 4);
  const [left, right, depth] = CHEESE.room;
  for (const [a, b] of [...place.crew, [place.counter[0], place.counter[2]] as const]) {
    const [u, d] = f.into([a, b]);
    expect(u! > left && u! < right && d! > -depth && d! < 0).toBeTrue();
  }
  for (const path of [place.line, place.exit]) {
    const pts = path.map(([x, z]) => f.into([x, z]));
    const i = pts.findIndex(p => p[1]! >= 0);
    expect(i).toBeGreaterThan(0);
    const a = pts[i - 1]!, b = pts[i]!;
    const t = a[1]! / (a[1]! - b[1]!);
    const u = a[0]! + t * (b[0]! - a[0]!);
    expect(Math.abs(u - CHEESE.door.at[0])).toBeLessThan(.21);
  }
});

test('the packed floor carries a walker from the sidewalk to the cheese counter and back, solid at both display windows', async () => {
  const mesh = cheesePlace.build(), mark = seen(cheesePlace, mesh);
  const raw = await Bun.file(resolve(import.meta.dir, '../public/data/footholds.bin')).arrayBuffer();
  const ground = new Collider(() => K.Walk);
  ground.holds = new Footholds(Bun.gunzipSync(raw).slice().buffer as ArrayBuffer, [mark]);
  for (const ring of mesh.solid) ground.ring(ring, true);
  const f = frame(CHEESE), [nx, nz] = eatery(CHEESE).door.out;
  function approach(u: number) {
    const p = f.out([u, 1.2]);
    let x = p[0]!, z = p[1]!, y = ground.ground(x, z);
    const leg = (sign: number) => {
      for (let j = 0; j < 42; ++j) {
        [x, z] = ground.move(x, z, .1 * sign * nx, .1 * sign * nz, .32, y + .42, y);
        y = ground.floor(x, z, y, .42);
        expect(Number.isFinite(x + z + y)).toBeTrue();
      }
      return { depth: f.into([x, z])[1]!, y };
    };
    return [leg(-1), leg(1)] as const;
  }
  for (const offset of [-.12, 0, .12]) {
    const [inside, outside] = approach(CHEESE.door.at[0] + offset);
    expect(inside.depth).toBeLessThan(-2.85);
    expect(inside.y).toBeCloseTo(CHEESE.floor, 2);
    expect(outside.depth).toBeGreaterThan(1.1);
    expect(outside.y).toBeCloseTo(CURB_H, 2);
  }
  for (const x of [.3, 4.33]) expect(approach(x)[0].depth).toBeGreaterThan(-.1);
});

test('the two street names share the wooden pole and the parking sign follows its post', async () => {
  const streets: StreetsFile = await data('streets'), file: RoadSignsFile = await data('roadsigns');
  const extras: ExtrasFile = await data('extras');
  const x = -1284.95, z = -1280.39;
  const lamp = streets.lamps.findIndex(v => v[0] === x && v[1] === z);
  expect(extras.wooden.some(([i]) => i === lamp)).toBeTrue();
  // Other hardware can already list a lamp multiple times in the base map.
  expect(file.lamps).toContain(lamp);
  const pair = file.names.filter(n => n[1] === x && n[3] === z);
  expect(pair.map(n => file.art[n[8]]!.split('|')[1]).sort()).toEqual(['Baldwin', 'Kensington']);
  expect(Math.abs(Math.cos(pair[0]![4] - pair[1]![4]))).toBeLessThan(.03);
  expect((extras.things.banner_arms ?? []).some(v => v[0] === x && v[2] === z)).toBeFalse();
  expect(streets.furniture.some(([, a, b]) => (a === -1280.022 && b === -1278.639) ||
    (a === -1278.724 && b === -1275.356))).toBeFalse();
  const post = streets.furniture.filter(([type, a, b]) => type === 'traffic_post' && a === -1278.935 && b === -1264.18);
  expect(post).toHaveLength(1);
  expect(file.plates!.filter(([a, , b]) => a === post[0]![1] && b === post[0]![2])).toHaveLength(1);
});

test('the corner at Nassau has a pitched house over a lower store and a taller flat neighbour', () => {
  const base = city.buildings.find(b => b.osm === 'w373502057')!;
  const volumes = city.buildings.filter(b => b.osm?.startsWith('city:50H_SOUTH_1:36950:'));
  expect(volumes).toHaveLength(3);
  expect(volumes.every(b => b.y0 === base.y1 && b.y1 > b.y0 && b.frontage?.length === 0)).toBeTrue();
  const house = volumes.find(b => b.row)!;
  expect(house.row).toEqual({ e: 3, n: 1, gables: 0 });
  const roof = rowRoof(house)!;
  const peak = Math.max(...roof.tris.filter((_, i) => i % 3 === 1));
  expect(roof.eave).toBeCloseTo(6.525, 2);
  expect(peak).toBeGreaterThan(house.y1);
  expect(peak).toBeLessThan(volumes.find(b => b.osm!.endsWith(':augusta'))!.y1);
  const attached = parts.filter(p => p[0] === Part.Return && p[p.length - 2] === city.buildings.indexOf(house));
  expect(attached.map(p => p[p.length - 1]).sort()).toEqual([0, 3]);
  for (const p of attached) {
    expect(p[4]! / 100).toBe(base.y1);
    expect(Math.abs(p[5]! / 100 - roof.eave)).toBeLessThan(.016);
  }
});

test('the Film Cafe curb patio has working service, planted ends and a rain configuration', async () => {
  const p: PatiosFile = await data('patios');
  const match = p.places.filter(q => q.name === 'Eative Film Cafe');
  expect(match).toHaveLength(1);
  const cafe = match[0]!;
  const here = (x: number, z: number) => Math.hypot(cafe.x - x, cafe.z - z) < 4.01;
  const placed = (s: number[][] | undefined) => s!.filter(r => here(r[0]!, r[2]!));
  expect(placed(p.things.film_panel)).toHaveLength(6);
  expect(placed(p.things.film_block)).toHaveLength(2);
  expect(placed(p.things.deck)).toHaveLength(3);
  expect(placed(p.open.um_yellow)).toHaveLength(2);
  expect(placed(p.shut.um_shut)).toHaveLength(2);
  expect(placed(p.open.two)).toEqual(placed(p.shut.two_shut));
  const seated = p.seats.filter(q => here(q.x, q.z));
  expect(seated).toHaveLength(cafe.seats);
  for (const [x, , z] of placed(p.open.two)) {
    const pair = seated.filter(q => Math.hypot(q.x - x!, q.z - z!) < .64);
    expect(pair).toHaveLength(2);
    expect(pair[0]!.band).toEqual(pair[1]!.band);
  }
  const before = JSON.stringify(p);
  filmDeck(p);
  expect(JSON.stringify(p) === before).toBeTrue();
});

test('the cafe deck and end planters stay on the parking side of the kerb and outside through lanes', async () => {
  const p: PatiosFile = await data('patios'), streets: StreetsFile = await data('streets');
  const shop = city.shops.find(q => q.name === 'Eative Film Cafe' && q.e === 3)!;
  const f = frontOf(city.buildings[shop.b]!, shop);
  const { x, z } = p.places.find(q => q.name === shop.name)!;
  const mask = p.solid.find(r => Math.abs(r[0]! - x) < 1.12 && Math.abs(r[1]! - z) < 3.5)!;
  const [ax, az, bx, bz, cx, cz, dx, dz] = mask as [number, number, number, number, number, number, number, number];
  for (const [u, v] of [[ax, az], [bx, bz]] as const) {
    const s = streetSection({ x: f.x, z: v, nx: 1, nz: 0, tx: 0, tz: -1 }, streets.edges, streets.road);
    expect(s.name).toBe('Augusta Avenue');
    expect(Math.abs(f.x + s.near! - u)).toBeLessThan(.012);
    expect(u - f.door.x).toBeGreaterThan(1.35);
  }
  for (const [a, b] of [[ax, az], [bx, bz], [cx, cz], [dx, dz]] as const)
    expect(p.decks.some(([u, v, r]) => Math.hypot(a - u, b - v) < r)).toBeTrue();
  // Use the same clearances as the street furniture generator. Test the
  // whole rectangle, including the planters, against the actual lane paths.
  const net = layRoads(streets).net;
  let nearest = Infinity;
  for (let e = 0; e < net.nLanes; ++e) if (!(net.flag[e]! & F.Elevated)) {
    for (let i = net.p0[e]!; i < net.p0[e]! + net.pn[e]!; ++i) {
      const px = net.X[i]!, pz = net.Z[i]!;
      if (Math.abs(px - x) > 9 || Math.abs(pz - z) > 12) continue;
      const gap = Math.hypot(Math.max(bx - px, 0, px - dx), Math.max(az - pz, 0, pz - cz));
      nearest = Math.min(nearest, gap - (net.flag[e]! & F.Bike ? .9 : 1.2));
    }
  }
  expect(Number.isFinite(nearest) && nearest > 0).toBeTrue();
  for (const c of net.crossings) for (const k of [c.k0, c.k1]) {
    const px = c.ax + c.dx * k, pz = c.az + c.dz * k;
    if (Math.hypot(px - x, pz - z) < 16)
      expect(Math.hypot(Math.max(bx - px, 0, px - dx), Math.max(az - pz, 0, pz - cz))).toBeGreaterThan(8);
  }
});
