/** Street-side steps. The collider already indexes reliefs by grid cell.
 * Build these once at load, on the same tread module as the baked geometry. */
import type { BuildingsFile } from '../shared/city-types.ts';
import { CURB_H } from '../shared/geo-ref.ts';
import { frontOf, LANDING, RISER, TREAD } from '../shared/shops.ts';
import { CELL } from '../world/relief.ts';
import type { Collider } from './collide.ts';

export function shopSteps(city: BuildingsFile, collider: Pick<Collider, 'block'>): void {
  for (const s of city.shops) {
    if (!s.front?.steps) continue;
    const [count, width] = s.front.steps, f = frontOf(city.buildings[s.b]!, s);
    const nx = Math.round(width / CELL), tread = Math.round(TREAD / CELL), landing = Math.round((s.front.landing ?? LANDING) / CELL);
    const nz = landing + (count - 1) * tread, h = new Float32Array(nx * nz);
    for (let row = 0; row < nz; row++) {
      const i = Math.max(0, Math.floor((row - landing) / tread) + 1);
      h.fill((count - i) * RISER, row * nx, (row + 1) * nx);
    }
    collider.block({ x: -nx * CELL / 2, z: 0, nx, nz, h, reach: Math.hypot(nx / 2, nz) * CELL },
      f.door.x, CURB_H, f.door.z, Math.atan2(f.nx, f.nz));
    for (const [a, b, ramp] of s.front.sides ?? []) {
      const w = Math.round((b - a) / CELL), mid = (a + b) / 2;
      const floor = new Float32Array(w * landing);
      for (let j = 0; j < landing; ++j) for (let i = 0; i < w; ++i) {
        const t = (i + .5) / w, level = ramp ? (a > 0 ? 1 - t : t) : 1;
        // The front guard is solid. Keep the open end of the ramp accessible.
        floor[j * w + i] = count * RISER * level + (j === landing - 1 ? .916 : 0);
      }
      collider.block({ x: -w * CELL / 2, z: 0, nx: w, nz: landing, h: floor, reach: Math.hypot(w / 2, landing) * CELL },
        f.door.x + f.tx * mid, CURB_H, f.door.z + f.tz * mid, Math.atan2(f.nx, f.nz));
    }
  }
}
