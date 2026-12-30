/** The map as the city uses it: the files as they were baked, and what is added to them on arrival. The page and the worker that builds the ground (workers/site.ts) must see the same. */
import type { BuildingsFile, StreetsFile, Yards } from '../shared/city-types.ts';
import { clearTables } from '../shared/own-ground.ts';
import type { ParkingFile } from '../shared/parking-types.ts';
import { standLevel } from '../shared/level.ts';
import { mendTracks } from '../sim/services.ts';
import { moreTrees } from './lawntrees.ts';
import { clearOxfordSpaces } from '../shared/market-area.ts';
import { addYards } from './yards.ts';

export function readyStreets(streets: StreetsFile, buildings: BuildingsFile, yards: readonly (Yards | undefined)[]): StreetsFile {
  standLevel(buildings.buildings);
  clearTables(streets.furniture);
  streets.tram.push(...mendTracks(streets));
  const oxford = buildings.buildings.some(b => b.osm === 'city:50H_SOUTH_1:4230660:garden');
  for (const y of yards) {
    if (oxford && y) clearOxfordSpaces(y);
    addYards(streets, y);
  }
  moreTrees(streets, buildings);
  return streets;
}
/** Stalls and paint of the car parks join those of the streets. */
export function addParking(streets: StreetsFile, file: ParkingFile): void { (streets.stalls ??= []).push(...file.stalls); for (const m of file.marks) streets.markings.push(m); }
