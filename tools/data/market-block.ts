/** K13, K18, K19. The almost edge-on pieces behind 76 Kensington are
 * roof subdivisions. Their east ends occupy the shop and the party wall.
 * Preserve their west returns. Keep the street edge and the Baldwin corner.
 * The front must be continuous from the south line of w414728007. */
import type { BuildingsFile } from '../../src/shared/city-types.ts';
import type { Survey } from './market-front.ts';

/** Transfer a point on a receding line to a distance along it. All three
 * positions are horizontal pixel coordinates on the same rectified view.
 * The vanishing point and endpoints come from the image, not game geometry. */
export function between(x: number, begin: number, end: number, vanishing: number) {
  return (x - begin) * (end - vanishing) / ((end - begin) * (x - vanishing));
}

export function assembleCorner(m: Survey, city: BuildingsFile) {
  const osm = 'w414727963', buildings = city.buildings;
  const i = buildings.findIndex(b => b.osm === osm && b.outer[0] === -1292.89);
  const base = buildings[i];
  if (!base || base.outer.length !== 12 || base.outer[11] !== -1277.39 ||
    ![-1266.3, -1259.11].includes(base.outer[9]!)) throw new Error('Check the Kensington corner footprint.');
  // The rear wall moves south with the frontage. Retain the L around the
  // back of the pizza shop. End the three intervening strips at that wall.
  base.outer.splice(6, 4, -1305.75, -1259.54, -1281.53, -1259.11);
  base.groundH = 3.98; base.y1 = 7.85;
  delete base.row;
  for (const [id, westX, x1, z1, x2, z2] of [
    ['w414728007', -1312.92, -1305.75, -1259.54, -1305.708, -1261.745],
    ['w414728007', -1309.01, -1305.708, -1261.745, -1305.678, -1263.384],
    ['w414728002', -1308.98, -1305.678, -1263.384, -1305.638, -1265.754],
  ] as const) {
    const n = buildings.findIndex(b => b.osm === id && b.outer[0] === westX);
    const b = buildings[n];
    if (!b || b.outer.length !== 8 || city.shops.some(s => s.b === n)) throw new Error('Check rear return at ' + westX);
    b.outer.splice(4, 4, x1, z1, x2, z2);
    m.pier(id, (x1 + x2) / 2, (z1 + z2) / 2, 3.232, 7.69, 3.628, '#b39876');
    b.bare = true;
  }
  // Normalise both the base game and an already split version to the same
  // set of intervals. Never move the indices that the interiors reference.
  for (const s of city.shops.filter(q => q.b === i)) {
    const gift = s.name === 'Kensary' || s.name === 'Love, Calista';
    if (s.e === 4 && s.name === 'Global Cheese') { s.u0 = .18; s.u1 = 7.90; }
    else if (s.e === 4 && s.name === 'Blissie') { s.u0 = 7.90; s.u1 = 11.94; }
    else if (s.e === 4 && gift) { s.u0 = 11.94; s.u1 = 18.10; }
    else if (s.e === 5 && gift) { s.u0 = .35; s.u1 = 6.88; }
    else if (s.e === 5 && s.name === 'Laya Skye Jewelry') { s.u0 = 6.88; s.u1 = 11.45; }
    else throw new Error('Unmapped tenant in 76–80 Kensington: ' + s.name);
  }
  m.at('13 18 19 37', -1281.466, -1263.15, 'Global Cheese');
  m.fill('10 13 19', osm, -1281.385, -1268.25, ['Blissie', 'fashion', 'gifts'], [7.90, 11.94]);
  m.at('10 13 19', -1281.292, -1274.13, 'Kensary', ['Love, Calista', 'fashion', 'gifts']);
  m.at('10 13', -1284.855, -1277.443, 'Kensary', ['Love, Calista', 'fashion', 'gifts']);
  m.fill('12 13 15', osm, -1287.065, -1277.475, ['Laya Skye Jewelry', 'jewelry', 'jewelry'], [6.88, 11.45]);
}
