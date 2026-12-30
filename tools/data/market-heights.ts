/**
 * Independent dimensional check against the City's actual roof polygons.
 * Called by market-survey.ts --heights. Uses the cached sources of the
 * buildings bake, or a local subset of Model[] for a single tile.
 * Does not download source data or overwrite any geometry.
 */
import { resolve } from 'node:path';
import { DOWNTOWN } from '../../src/shared/sheets.ts';
import { rowRoof } from '../../src/world/rowroofs.ts';
import { Part } from '../../src/world/signs.ts';
import { models2026, type Face, type Model } from './buildings-source.ts';
import type { Front } from './market-front.ts';

export const depths = [.55, 1.5, 3.2, 5.6, 9.3] as const;
const cross = [.1, .3, .5, .7, .9];

function contains(r: number[], x: number, z: number) {
  let inRing = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const a = r[i]!, b = r[i + 1]!, c = r[j]!, d = r[j + 1]!;
    if ((b > z) !== (d > z) && x < a + (c - a) * (z - b) / (d - b)) inRing = !inRing;
  }
  return inRing;
}
function index(f: Face, key: string) {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  const r = f.rings[0]!;
  for (let i = 0; i < r.length; i += 2) {
    x0 = Math.min(x0, r[i]!); x1 = Math.max(x1, r[i]!);
    z0 = Math.min(z0, r[i + 1]!); z1 = Math.max(z1, r[i + 1]!);
  }
  return { x0, z0, x1, z1, f, key };
}
type Plane = ReturnType<typeof index>;
function highest(x: number, z: number, roofs: Plane[]) {
  let value = -Infinity, owner = '';
  for (const { f, x0, z0, x1, z1, key } of roofs) {
    if (x < x0 || x > x1 || z < z0 || z > z1 || !contains(f.rings[0]!, x, z)) continue;
    if (f.rings.length > 1 && f.rings.some((r, i) => i !== 0 && contains(r, x, z))) continue;
    const y = f.a * x + f.b * z + f.c;
    if (y > value) { value = y; owner = key; }
  }
  return { value, owner };
}
const fixed = (x: number) => Number.isFinite(x) ? x.toFixed(2) : '';
export function transects(p: Pick<Front['position'], 'x' | 'z' | 'width' | 'tx' | 'tz' | 'nx' | 'nz'>, models: Model[]) {
  const r = p.width * .5 + 10;
  const roofs = models.filter(({ box: [a, b, c, d] }) =>
    a < p.x + r && b < p.z + r && c > p.x - r && d > p.z - r)
    .flatMap(m => m.faces.map(f => index(f, m.key)));
  return depths.map(depth => {
    const keys = new Set<string>(), samples: number[] = [];
    for (const t of cross) {
      const u = (t - .5) * p.width;
      const { value, owner } = highest(p.x + u * p.tx - depth * p.nx, p.z + u * p.tz - depth * p.nz, roofs);
      if (owner) { samples.push(value); keys.add(owner); }
    }
    samples.sort((a, b) => a - b);
    const n = samples.length;
    const median = n ? (samples[(n - 1) >> 1]! + samples[n >> 1]!) / 2 : NaN;
    return { median, n, keys: [...keys], spread: n ? samples[n - 1]! - samples[0]! : NaN };
  });
}

export async function writeRegister(fronts: Front[], check: boolean) {
  if (!DOWNTOWN) throw new Error('Use the downtown sheet.');
  const arg = process.argv.indexOf('--models');
  const city: Model[] = arg < 0 ? models2026(0) : await Bun.file(process.argv[arg + 1]!).json();
  const local = city.filter(({ box: [a, b, c, d] }) => a < -1122 && b < -998 && c > -1414 && d > -1496);
  if (!local.length) throw new Error('Missing Kensington multipatch data.');
  const lines: (string | number)[][] = [[
    'unit', 'wall id', 'edge', 'references', 'x_m', 'z_m', 'front_width_m', 'ground_storey_m',
    'mass_parameter_m', 'row_eave_m', 'applied_hip_crest_m', 'front_sample_n', 'front_spread_m',
    ...depths.map(d => 'city_roof_at_' + d + 'm'), 'front_city_id', 'profile'
  ]];
  for (const f of fronts) {
    const cuts = transects(f.position, local), nearest = cuts[0]!, b = f.building;
    const hips = f.pieces.filter(p => p[0] === Part.Hip).map(p => (p[6]! + p[7]!) / 100);
    const ids = f.refs.split(' ').map(id => /^\d+$/.test(id) ? 'K' + id : id);
    const eave = rowRoof(b)?.eave, difference = Math.abs((eave ?? b.y1) - nearest.median);
    const profile = !f.shop.front ? 'custom landmark' : nearest.n < 4 ? 'partial coverage' :
      nearest.keys.length > 1 || nearest.spread > .4 ? 'mixed' :
      hips.length ? 'separate hip' : eave !== undefined ? 'pitched row' :
      difference > 1.5 ? 'review grouped or setback roof' :
      cuts.some(c => Math.abs(c.median - nearest.median) > .6) ? 'varies with depth' :
      difference <= .08 ? 'consistent flat' : 'photo estimate';
    lines.push([f.shop.name, b.osm ?? '', f.shop.e, ids.join(' '),
      fixed(f.position.x), fixed(f.position.z), fixed(f.w), fixed(b.groundH), fixed(b.y1), fixed(eave ?? NaN),
      fixed(Math.max(...hips)), nearest.n, fixed(nearest.spread), ...cuts.map(q => fixed(q.median)),
      nearest.keys.join(' '), profile]);
  }
  const csv = lines.map(line => line.map(v => /[",\r\n]/.test(String(v)) ?
    '"' + String(v).replaceAll('"', '""') + '"' : v).join(',')).join('\n') + '\n';
  const path = resolve(import.meta.dir, '../../docs/kensington-heights.csv');
  if (check) {
    if (await Bun.file(path).text() !== csv) throw new Error('Stale Kensington register');
  } else await Bun.write(path, csv);
}
