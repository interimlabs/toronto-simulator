/**
 * Existing-model cross sections for the three streets. Sample the actual road
 * polygon as well as the centreline record. The two differ at junctions.
 * These are simulated distances, never a claim about unobstructed walking
 * space, property boundaries or the real kerb lines.
 */
import { resolve } from 'node:path';
import type { Poly, RoadEdge, StreetsFile } from '../../src/shared/city-types.ts';
import type { Front as Position } from '../../src/shared/shops.ts';
import type { Front } from './market-front.ts';

type Axis = Pick<Position, 'x' | 'z' | 'tx' | 'tz' | 'nx' | 'nz'>;
type Edge = Pick<RoadEdge, 'pts' | 'name' | 'width'>;
const streets = new Set(['Kensington Avenue', 'Augusta Avenue', 'Baldwin Street']);

/** Cut a path with a ray from the wall along the outward normal. The
 * half-open rule counts a shared vertex only once. Signed distances. */
function crossings(f: Axis, r: number[], closed: boolean, hit: (d: number, cos: number) => void) {
  let j = closed ? r.length - 2 : 0;
  for (let i = closed ? 0 : 2; i < r.length; j = i, i += 2) {
    const ax = r[j]! - f.x, az = r[j + 1]! - f.z, bx = r[i]! - f.x, bz = r[i + 1]! - f.z;
    const a = f.tx * ax + f.tz * az, b = f.tx * bx + f.tz * bz;
    if ((a > 0) === (b > 0)) continue;
    const c = (f.nx * ax + f.nz * az) * b - (f.nx * bx + f.nz * bz) * a;
    hit(c / (b - a), Math.abs(b - a) / Math.hypot(bx - ax, bz - az));
  }
}

export function streetSection(f: Axis, edges: Edge[], road: Poly[]) {
  let dist = Infinity, cosine = 0, name = '', nominal = 0;
  for (const e of edges) {
    if (!streets.has(e.name)) continue;
    crossings(f, e.pts, false, (d, c) => {
      if (d > 0 && d < dist && d < 22 && c > .766) {
        dist = d; cosine = c; name = e.name; nominal = e.width;
      }
    });
  }
  if (!name) return { name, note: 'side or diagonal' };
  // The containing road may be a single polygon with many block holes.
  let near = -Infinity, far = Infinity;
  const take = (d: number) => {
    if (d <= dist) near = Math.max(near, d);
    else far = Math.min(far, d);
  };
  for (const p of road) {
    crossings(f, p.outer, true, take);
    for (const h of p.holes ?? []) crossings(f, h, true, take);
  }
  if (near < 0 || far - dist > 16 || near >= far)
    return { name, nominal, note: 'junction or no opposite kerb' };
  const cut = far - near;
  const note = cosine < .978 ? 'oblique' : Math.abs(cut * cosine - nominal) > .25 ? 'kerb transition' : 'regular';
  return { name, nominal, near, cut, note };
}

export async function writeSections(fronts: Front[], check: boolean) {
  const root = resolve(import.meta.dir, '../..');
  const s: StreetsFile = await Bun.file(resolve(root, 'public/data/streets.json')).json();
  const lines = [['shop_id', 'unit', 'wall id', 'edge', 'street', 'x_m', 'z_m', 'normal_x', 'normal_z',
    'model_front_m', 'model_wall_to_kerb_m', 'model_road_cut_m', 'model_nominal_road_m', 'section']];
  const metres = (v?: number) => v === undefined ? '' : v.toFixed(2);
  for (const f of fronts) {
    const { position: p } = f;
    const t = streetSection(p, s.edges, s.road);
    lines.push([String(f.index), f.shop.name, f.building.osm ?? '', String(f.shop.e), t.name, metres(p.x), metres(p.z),
      p.nx.toFixed(5), p.nz.toFixed(5), metres(f.w), metres(t.near), metres(t.cut), metres(t.nominal), t.note]);
  }
  const csv = lines.map(line => line.map(v => /[",\r\n]/.test(v) ? '"' + v.replaceAll('"', '""') + '"' : v).join(',')).join('\n') + '\n';
  const path = resolve(root, 'docs/kensington-streets.csv');
  if (check) {
    if (await Bun.file(path).text() !== csv) throw new Error('Stale Kensington street sections');
  } else await Bun.write(path, csv);
}
