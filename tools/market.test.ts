import { expect, test } from 'bun:test';
import { resolve } from 'node:path';
import { Kit } from '../src/models/props/kit.ts';
import { mk_boxwood, mk_denim, mk_garden_car, mk_market_letters, mk_linen, mk_pavement, mk_spiral, mk_windowbox } from '../src/models/props/market.ts';
import type { PatiosFile } from '../src/shared/patios-types.ts';
import { streetSection } from './data/market-sections.ts';
import { transects } from './data/market-heights.ts';
import { shopSteps } from '../src/app/shop-steps.ts';
import { CURB_H } from '../src/shared/geo-ref.ts';
import { buildFronts, headOf, SHOP_BYTES } from '../src/world/fronts.ts';
import { topOf, type Block } from '../src/world/relief.ts';
import { marketViews, setMarketView } from '../src/app/market-views.ts';
import type { BuildingsFile } from '../src/shared/city-types.ts';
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
  for (const obj of [mk_garden_car, mk_market_letters, mk_spiral, mk_pavement, mk_boxwood, mk_windowbox, mk_linen, mk_denim]) {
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
