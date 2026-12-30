import type { Yards } from './city-types.ts';

/** Downtown coordinates, metres. Narrow ribbons along the three study streets.
 * Traffic and the street graph are unchanged. */
export function marketStreet(x: number, z: number): boolean {
  return (z >= -1480 && z <= -1023 && Math.abs(x + 1384) <= 22) || // Augusta
    (z >= -1293 && z <= -1018 && Math.abs(x + 1276) <= 19) ||     // Kensington
    (x >= -1397 && x <= -1139 && Math.abs(z + 1284) <= 18);        // Baldwin
}

/** Filter at placement, after the city's seeded choices. Retain leaves,
 * touched-up paint, rain streaks, fading and the normal age of the pavement. */
export const marketClutter = (id: string): boolean =>
  id !== 'lit_leaf' && /^(lit|tag|throw|sign|rest)_/.test(id);

/** The broad paved apron near Oxford generated a row of seven perpendicular
 * spaces when its buildings were only backdrop. Their back ends pass through
 * the new front wall. Only the old apron and its corresponding stripes go. */
export function clearOxfordSpaces(y: Pick<Yards, 'stalls' | 'lines'>): void {
  y.stalls = y.stalls.filter(([x, z]) =>
    !(Math.abs(x + 1392.3) < .03 && z >= -1455.61 && z <= -1439.69));
  y.lines = y.lines.filter(([x, z, end, far]) =>
    !(Math.abs(x + 1395.1) < .03 && Math.abs(end + 1389.5) < .03 &&
      z >= -1456.96 && z <= -1438.36 && Math.abs(z - far) < .03));
}
