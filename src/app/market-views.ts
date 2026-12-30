/** Opt-in walking starts. Hold the clock in daylight for comparing the
 * two sides of a street. People and traffic still run as usual. */
export const marketViews = [
  // name, eye X/Z, target X/Z, pitch (rad), local hour
  ['corner', -1270, -1286, -1282, -1275, .136, 10.7],
  ['baldwin', -1278.4, -1277.4, -1278, -1290, .165, 14],
  ['augusta', -1390.3, -1419, -1374, -1419, .116, 15.5],
  ['nassau', -1391, -1373, -1378, -1359, .145, 15],
  ['kensington', -1270.96, -1237.88, -1281.77, -1245.35, .194, 10.4],
  ['st-andrew', -1280.5, -1204.5, -1270, -1215, .125, 15.5],
  ['vintage', -1282.81, -1197.93, -1271.96, -1191.03, .126, 14.5],
  ['society', -1390.33, -1128.93, -1374.37, -1126.19, .138, 15.5],
  ['churros', -1387.67, -1280.76, -1374.8, -1292.3, .157, 14.32],
  ['garden', -1379.95, -1449.83, -1386.1, -1445.63, -.012, 11.3],
  ['patios', -1387.9, -1265.15, -1375.36, -1276.12, .1, 15.12],
  ['courage', -1272.12, -1105.45, -1287.94, -1106.87, .146, 10.55],
  ['directory', -1376.41, -1302.1, -1389.75, -1302.5, .142, 10.25],
  ['el-trompo', -1387.63, -1443.04, -1373.7, -1441.07, .16, 15.61],
] as const;

/** Explicit place and coordinate links take precedence. Individual
 * environment and camera overrides still win. */
export function setMarketView(q: URLSearchParams) {
  const name = q.get('market');
  if (!name || q.has('x') || q.has('z') || q.has('place')) return;
  const found = marketViews.find(v => v[0] === name);
  if (!found) return;
  const [, x, z, targetX, targetZ, pitch, hour] = found;
  const yaw = Math.atan2(x - targetX, z - targetZ);
  const defaults = { x, z, yaw, pitch, hour, place: 'kensington', mode: 'walk', season: 'summer', weather: 'fair', clock: 0, ui: 0 };
  for (const [k, v] of Object.entries(defaults)) if (!q.has(k)) q.set(k, String(v));
}
