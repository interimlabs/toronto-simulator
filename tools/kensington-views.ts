/**
 * Repeatable street and elevated views. Run the dev server separately,
 * then bun tools/kensington-views.ts --out /path/to/views [--port 3000] [corner …].
 * One page, one GPU device, no modifications to simulation state beyond the normal
 * camera + time controls. People and vehicles can move between captures.
 */
import { marketViews } from '../src/app/market-views.ts';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { launch, relay, flags } from './lib/browser.ts';

// id, camera x/z, aim x/z, elevation angle (rad), local time, optional eye height (m).
const views: [string, number, number, number, number, number, number, number?][] = [
  ['corner', -1271, -1285, -1282, -1275, .135, 10.7],
  // Oblique references, identified in docs/kensington.md. Use --across 60.74 --h 960.
  ['k01', -1384.22, -1366.71, -1387.36, -1348.2, .091, 11.65, 1.76],
  ['k02', -1388.59, -1374.66, -1380.955, -1358.147, .111, 14.4, 1.67],
  ['nassau-porch', -1383.26, -1373.65, -1376.86, -1363.17, .092, 14.4, 1.87],
  ['nassau-houses', -1388.21, -1354.22, -1375.25, -1352.8, .181, 15.47, 1.81],
  ['k06', -1380.813, -1362.887, -1388.424, -1344.68, .063, 10.56, 1.569],
  ['film-terrace', -1379.56, -1353.459, -1389.06, -1355.666, .151, 10.82, 1.79],
  ['film-doors', -1380.125, -1367.386, -1389.032, -1360.75, .148, 10.69, 1.714],
  ['film-along', -1388.031, -1363.211, -1388.975, -1353.288, .035, 10.85, 1.698],
  ['k09', -1387.55, -1376.52, -1381.59, -1354.98, .084, 14.63, 1.742],
  ['k03', -1390.1, -1411.1, -1373.65, -1424.6, .12, 14.9, 1.71],
  ['k04', -1379.56, -1302.36, -1383.7, -1315.35, .07, 12.33, 1.78],
  ['k05', -1379.69, -1442.4, -1388.28, -1420.31, .036, 10.95, 1.81],
  ['k07', -1389.76, -1428.42, -1378.33, -1409.21, .06, 14.34, 1.83],
  ['k10', -1267.52, -1282.12, -1286.9, -1280.43, .113, 11.14, 1.8],
  ['k11', -1287.1, -1278.84, -1274.61, -1288.87, .155, 14.67, 1.69],
  ['k11-west', -1288.51, -1279.52, -1274.26, -1288.73, .185, 14.35, 1.798],
  ['k12', -1317.02, -1287.97, -1295.47, -1282.45, .094, 11.77, 1.91],
  ['k13', -1267.164, -1288.5, -1277.892, -1278.016, .141, 10.87, 1.755],
  ['k14', -1297.22, -1281.56, -1314, -1283.85, .088, 13.3, 1.79],
  ['k15', -1318.7, -1287.89, -1298.78, -1281.42, .102, 11.7, 1.74],
  ['k17', -1308.52, -1287.43, -1323.45, -1282.47, .089, 13.6, 1.75],
  ['k18', -1272.33, -1231.17, -1277.95, -1249.35, .135, 10.38, 1.86],
  ['k19', -1272.21, -1231.02, -1279.59, -1246.06, .104, 10.26, 1.8],
  ['k21', -1281.25, -1189.96, -1274.63, -1210.19, .096, 14.58, 1.84],
  ['k22', -1273.98, -1206.63, -1278.4, -1223.14, .128, 10.13, 1.87],
  ['k24', -1391.35, -1429.42, -1373.94, -1438.95, .154, 14.72, 1.82],
  ['k25', -1381.82, -1030.56, -1387.55, -1049.58, .096, 10.78, 1.79],
  ['k33', -1273.98, -1053.64, -1268.16, -1052.72, .062, 15.35, 1.79],
  ['k35', -1377.65, -1281.4, -1384.51, -1297.56, .095, 12.67, 1.75],
  ['k37', -1279.474, -1270.98, -1277.99, -1254.54, .052, 11.14, 1.76],
  ['k38', -1280.44, -1209.48, -1270.43, -1193.84, .084, 14.78, 1.81],
  ['k39', -1389.47, -1449.77, -1386.29, -1446.23, -.157, 14.89, 1.69],
  ['k40', -1380.75, -1449.1, -1386.55, -1446.4, -.118, 11.45, 1.71],
  ['cheese-front', -1271.013, -1261.17, -1281.43, -1263.51, .154, 10.88, 1.75],
  ['cheese-door', -1277.56, -1264.35, -1281.48, -1263.31, .148, 10.87, 1.745],
  ['cheese-room', -1282.95, -1263.49, -1289.86, -1263.15, -.137, 11.6, 1.786],
  ['cheese', -1272.7, -1278, -1281, -1270, .15, 10.7],
  ['butcher', -1275.9, -1279.4, -1278, -1290, .165, 14],
  ['bakery', -1275.8, -1280.3, -1266, -1290, .125, 14],
  ['moses', -1256.2, -1278.7, -1251, -1289, .18, 14],
  ['patty', -1318, -1287.8, -1307, -1278, .16, 11],
  ['baldwin', -1337, -1284, -1287, -1282, .075, 14],
  ['baldwin-west', -1275, -1283, -1320, -1284, .08, 12],
  ['kensington', -1272.1, -1258.6, -1282, -1244, .14, 10.8],
  ['arcade', -1274.22, -1218.4, -1281.5, -1228.7, .177, 10.8],
  ['mall', -1271, -1218, -1281, -1234, .155, 10.8],
  ['st-andrew', -1280, -1205, -1270, -1215, .125, 15.5],
  ['vintage', -1269.2, -1121.9, -1277, -1162, .075, 12],
  ['dundas', -1282, -1047, -1268, -1054, .18, 15.5],
  ['augusta-north', -1390.6, -1436.3, -1374, -1418, .14, 15.5],
  ['bungalow', -1390.3, -1419, -1374, -1419, .1, 15.5],
  ['butter', -1377.8, -1412, -1394, -1420, .16, 10.8],
  ['nassau', -1390, -1371.5, -1378, -1359, .145, 15],
  ['film', -1379.7, -1369.8, -1389, -1355, .15, 11.1],
  ['workwear', -1377, -1336, -1389, -1339, .13, 11.1],
  ['augusta', -1385, -1317, -1385, -1361, .085, 11.1],
  ['workwear-226', -1379.87, -1351.52, -1389.2, -1347.5, .117, 10.8],
  ['nassau-north', -1388.9, -1362.9, -1380.7, -1384.7, .073, 15],
  ['porch', -1388.3, -1398.4, -1373.5, -1420.6, .091, 15.5],
  ['college', -1388.1, -1440, -1373.5, -1436.8, .145, 15.5],
  ['lofts', -1279.39, -1256.73, -1267.88, -1250.56, .113, 15.8],
  ['bazaar', -1270.46, -1237.88, -1281.77, -1245.35, .194, 10.4],
  ['depot', -1270.13, -1244.74, -1281.67, -1252.52, .156, 10.65],
  ['market-58', -1271.88, -1224.49, -1282.1, -1228.8, .201, 10.7],
  ['fruit', -1278.4, -1199.86, -1269.51, -1207.12, .128, 14.1],
  ['vintage-55', -1282.81, -1197.93, -1271.96, -1191.03, .126, 14.5],
  ['dreamland', -1275.4, -1053.16, -1268.16, -1053.28, .053, 15.5],
  ['lao', -1381.92, -1239.91, -1374.45, -1239.37, .09, 15.5],
  ['fu-kien', -1388.83, -1128.43, -1374.37, -1126.19, .138, 15.5],
  ['collective', -1376.98, -1283.12, -1389.86, -1302.45, .108, 10.7],
  ['directory', -1376.41, -1302.1, -1389.75, -1302.5, .142, 10.25],
  ['diablos', -1379.26, -1302.55, -1389.45, -1316.5, .103, 10.5],
  ['south-augusta', -1381.3, -1028.69, -1395.9, -1055.31, .125, 10.4],
  ['grace', -1377.54, -1056.24, -1395.83, -1056.27, .084, 10.4],
  ['salon', -1273.85, -1057.37, -1268.16, -1053.28, .042, 14.9],
  ['coin', -1378.68, -1074.63, -1395.8, -1083.55, .129, 10.6],
  ['midnight', -1379.38, -1095.72, -1395.2, -1106.58, .14, 10.7],
  ['orbital', -1387.59, -1432.4, -1373.7, -1435.6, .146, 15.7],
  ['corner-west', -1269.5, -1286.8, -1281.8, -1275.88, .139, 10.97],
  ['north-ave', -1272.21, -1231.12, -1276.6, -1272.79, .117, 10.75],
  ['eaves', -1272.59, -1239.38, -1276.711, -1271.69, .136, 10.9],
  ['mural', -1270.45, -1283.35, -1279.32, -1283.68, -.16, 11.7, 3.3],
  ['signs', -1378.7, -1306.31, -1389.74, -1312.36, .111, 10.81],
  ['market-west', -1292.7, -1282.8, -1344.64, -1282.75, .062, 14.11],
  ['gable', -1280.1, -1058.18, -1268.12, -1055.55, .171, 15.33],
  ['hi', -1272.52, -1087.38, -1288.18, -1081.11, .117, 10.63],
  ['catwalk', -1275.78, -1090.64, -1287.8, -1097.66, .157, 10.64],
  ['courage', -1272.12, -1105.45, -1287.94, -1106.87, .146, 10.55],
  ['terrace', -1274.62, -1131.55, -1288.1, -1140, .157, 10.63],
  ['pearl', -1275.75, -1133.11, -1287.93, -1135.52, .179, 10.67],
  ['fika', -1275.35, -1150.64, -1288.94, -1144.43, .174, 10.52],
  ['lost-boys', -1274.04, -1168.73, -1287.35, -1174.2, .164, 10.39],
  ['butterfly', -1275.61, -1175.71, -1287.35, -1179.99, .143, 10.5],
  ['cafe', -1284.03, -1178.32, -1272.66, -1182.47, .148, 14.9],
  ['standrew-west', -1275.06, -1196.15, -1286.5, -1199.71, .174, 10.4],
  ['avenue', -1276.09, -1082.07, -1283.3, -1124.4, .049, 11.39],
  ['handlebar-159', -1387.34, -1095.35, -1375.11, -1092.38, .13, 15.54],
  ['laundry', -1381.59, -1064.9, -1395.46, -1079.38, .147, 10.7],
  ['segovia-218', -1380.84, -1337.53, -1389.48, -1331.14, .083, 10.56],
  ['handlebar', -1388.47, -1084.01, -1375.24, -1085.52, .138, 15.44],
  ['arcade-east', -1386.32, -1091.09, -1374.7, -1105.4, .125, 15.27],
  ['frescos', -1386.04, -1198.16, -1374.99, -1202, .148, 15.47],
  ['pergola', -1387.72, -1215.9, -1374.8, -1218.68, .138, 15.29],
  ['kings', -1382.14, -1257.7, -1395.04, -1261.37, .14, 10.75],
  ['greelz', -1382.46, -1274.98, -1394.86, -1270.3, .151, 10.75],
  ['gus', -1389.65, -1266.23, -1376.11, -1269.67, .136, 15.21],
  ['coffee', -1385.15, -1281.04, -1375, -1276.4, .149, 15.41],
  ['churros', -1385.17, -1283.76, -1374.8, -1292.3, .157, 14.32],
  ['baldwin-east', -1382.14, -1284.31, -1352.4, -1286.77, .076, 13.23],
  ['maguey', -1369.4, -1280.14, -1369.2, -1290.4, .195, 13.43],
  ['segovia', -1379.26, -1327.83, -1389.51, -1330.51, .1, 10.42],
  ['dolce', -1380.19, -1368.33, -1391.12, -1378.18, .149, 10.89],
  ['pebbles', -1380.28, -1399.74, -1393.8, -1397.67, .135, 10.72],
  ['nina', -1384.37, -1385.92, -1393.69, -1396.89, .156, 10.67],
  ['garden', -1382.1, -1436.14, -1388.1, -1445.5, -.019, 11.65],
  ['rings', -1384.44, -1425.78, -1384.24, -1447.11, .024, 11.45, 2.27],
  ['spiral', -1276.24, -1109.06, -1277.6, -1125.96, -.055, 10.79, 2.7],
  ['garden-car', -1379.95, -1449.83, -1386.1, -1445.63, -.012, 11.3, 1.711],
  ['garden-side', -1389.53, -1452.1, -1385.9, -1444.2, .029, 15.36, 1.725],
  ['oxford', -1381.02, -1434.14, -1384.98, -1446.11, .016, 12.3, 2.584],
  ['little-pebbles', -1383.18, -1401.04, -1393.9, -1399.73, .18, 10.65],
  ['gelato', -1379.36, -1378.65, -1389.46, -1379.1, .148, 10.68],
  ['ramp', -1386.69, -1268.31, -1394.91, -1259.48, .109, 10.64],
  ['canopy', -1385.9, -1265.15, -1375.36, -1276.12, .1, 15.12],
  ['crossing', -1384.26, -1277.87, -1374.81, -1294.14, .124, 14.3],
  ['baldwin-corner', -1379.11, -1280.65, -1374.82, -1291.82, .167, 14.16],
  ['tibetan', -1273.49, -1074.06, -1288.18, -1083.08, .13, 10.5],
  ['lola', -1271.44, -1181.28, -1287.32, -1178.48, .118, 10.41, 2.285],
  ['butterfly-42', -1278.87, -1179.56, -1287.18, -1179.42, .241, 10.33, 2.161],
  ['augusta-150', -1383.45, -1089.19, -1395.6, -1082.86, .176, 10.91],
  ['augusta-159', -1384.31, -1087.15, -1375.13, -1093.03, .155, 15.55],
  ['tortilleria', -1387.63, -1443.04, -1373.7, -1441.07, .16, 15.61],
  ['koi', -1386.11, -1447.81, -1373.61, -1449.61, .187, 15.53],
  ['north-block', -1383.31, -1433.27, -1373.61, -1449.11, .17, 15.63],
  ['oxford-west', -1380.21, -1436.11, -1393.22, -1449.61, .153, 10.71],
  ['garden-wall', -1379.77, -1449.31, -1393.25, -1449.84, .177, 10.18],
  ['garden-flowers', -1380.19, -1441.61, -1387.16, -1446.13, .012, 11.14, 1.53],
  ['oxford-shutter', -1387.71, -1451.16, -1376.12, -1457.7, .132, 15.39],
  ['garden-overhead', -1380.17, -1450.71, -1385.21, -1444.81, -.532, 11.61, 6.68],
  ['warehouse', -1379.42, -1430.42, -1394.9, -1432.01, .212, 10.51],
  ['orbital-door', -1385.18, -1426.03, -1373.74, -1431.01, .137, 15.5],
  ['nomnom', -1360.72, -1281.14, -1363.9, -1291.76, .163, 13.52],
  ['tacos', -1282.6, -1277.31, -1293.11, -1289.3, .111, 14.53],
  ['toms', -1303.96, -1279.87, -1318.68, -1289.9, .107, 14.16],
  ['baldwin-coffee', -1353.32, -1287.89, -1360.47, -1278.76, .119, 11.13],
  ['baldwin-west-end', -1342.69, -1281.57, -1358.94, -1290.21, .098, 14.2],
  ['churros-walk', -1387.67, -1280.76, -1374.8, -1292.3, .157, 14.32],
  ['cafe-walk', -1387.9, -1265.15, -1375.36, -1276.12, .1, 15.12],
  ['little-door', -1388.38, -1409.8, -1393.7, -1398.74, .155, 10.25],
  ['lola-40', -1278.45, -1174.73, -1287.18, -1178.42, .216, 10.32],
  ['tailor', -1319.63, -1279.44, -1319.24, -1289.9, .191, 14.01],
  ['burger', -1345.68, -1288.14, -1350.91, -1278.73, .094, 10.82],
  ['ink', -1354.51, -1280.33, -1357.81, -1291.44, .172, 14.14],
  ['garden-letters', -1378.67, -1444.34, -1386.89, -1445.93, -.287, 10.74, 4.64],
  ['south-view', -1383.16, -1456.45, -1383.89, -1431.03, .041, 13.92],
  ['baldwin-pizza', -1293.43, -1288.81, -1298.6, -1277.62, .117, 10.61],
  ['garden-patio', -1383.81, -1437.36, -1374.14, -1441.31, .097, 14.72, 1.695],
  ['butcher-tiles', -1269.32, -1279.53, -1278.41, -1289.43, .146, 14.71],
  ['spice', -1378, -1256, -1390, -1241, .1, 11],
];
const { pos, f } = flags();
const requested = views.filter(([id]) => !pos.length || pos.includes(id));
if (!f.out || !requested.length || pos.some(id => !views.some(v => v[0] === id))) throw new Error('Supply --out directory and optionally valid view names.');
await mkdir(f.out, { recursive: true });
const { page, close } = await launch({ width: Number(f.w ?? 1440), height: Number(f.h ?? 900) });
const errors = relay(page, f.verbose === 'true');
try {
  const [, x, z] = requested[0]!;
  const initial = f.walk ? 'market=' + encodeURIComponent(f.walk) : `ui=0&x=${x}&z=${z}&hour=12&season=summer&clock=0&weather=fair`;
  if (f.walk && !marketViews.some(v => v[0] === f.walk)) throw new Error('Unknown market start');
  await page.goto(`http://127.0.0.1:${f.port ?? 3000}/?${initial}&quality=ultra&scale=1${f.lean ? '&device=tablet' : ''}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => (window as any).__sim?.state.ready, { timeout: 240_000 });
  // Keep one horizontal angle across aspect ratios for reference matches.
  // Use the same camera setting on both branches. Omit for normal gameplay.
  if (f.across) {
    const across = Number(f.across);
    if (!Number.isFinite(across) || across < 30 || across > 110) throw new Error('Use 30–110 degrees across.');
    await page.evaluate(deg => {
      const cam = (window as any).__sim.world.renderer.camera.camera;
      cam.fov = Math.atan(Math.tan(deg * Math.PI / 360) * innerHeight / innerWidth) * 360 / Math.PI;
    }, across);
  }
  if (f.walk) {
    await page.waitForFunction(() => (window as any).__sim.frames >= 30);
    const { current, starts } = await page.evaluate(views => {
      const sim = (window as any).__sim, { x, z, mode, clockRate, weather } = sim.state;
      return { current: { x, z, mode, clockRate, weather }, starts: views.map(([name, a, b, tx, tz]) => {
        const options: [number, number][] = [];
        if (!sim.stands(a, b)) {
          for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) {
            const x = a + i / 2, z = b + j / 2;
            if (sim.stands(x, z) && sim.ahead(x, z, Math.atan2(x - tx, z - tz)) > 5) options.push([x, z]);
          }
          const dist = ([x, z]: number[]) => Math.hypot(x! - a, z! - b);
          options.sort((u, v) => dist(u) - dist(v));
        }
        return { name, walkable: sim.stands(a, b), alternatives: options.slice(0, 2) };
      }) };
    }, marketViews);
    console.log('Walking start', JSON.stringify(current), JSON.stringify(starts));
    await page.waitForFunction(() => !!(window as any).__sim.world.collider.holds, { timeout: 60_000 });
    const approach = await page.evaluate(() => {
      const c = (window as any).__sim.world.collider, step = .42;
      // The spawn check treats any building interior as obstructed. Exercise
      // the walker's movement and foot support instead, including the return.
      const x0 = -1281.4657, z0 = -1263.1596, nx = .99987, nz = .01586;
      let x = x0 + nx * 1.2, z = z0 + nz * 1.2, y = c.ground(x, z);
      const log: number[][] = [];
      for (const sign of [-1, 1]) {
        for (let i = 0; i < 42; ++i) {
          [x, z] = c.move(x, z, sign * .1 * nx, sign * .1 * nz, .32, y + step, y);
          y = c.floor(x, z, y, step);
          if (i % 6 === 5) log.push([Math.round((x - x0) * 100), Math.round((z - z0) * 100), Math.round(y * 100)]);
        }
      }
      return log;
    });
    console.log('Shop entrance, distances and elevation in cm', JSON.stringify(approach));
    if (approach[6]![0]! > -285 || approach[13]![0]! < 110 ||
        approach.some(p => !p.every(Number.isFinite) || Math.abs(p[1]!) > 26)) {
      throw new Error('Blocked on the way to or from the cheese counter');
    }
    await page.screenshot({ path: join(f.out, 'walk-' + f.walk + '.jpg') as `${string}.jpg`, type: 'jpeg', quality: 94, captureBeyondViewport: false });
    const [, ax, az] = marketViews.find(v => v[0] === f.walk)!;
    if (current.mode !== 'walk' || current.clockRate !== 0 || current.weather !== 'fair' || Math.hypot(current.x - ax, current.z - az) > 1 ||
      starts.some(v => !v.walkable)) process.exitCode = 1;
  }
  for (const [id, x, z, tx, tz, pitch, hour, y = 2.05] of requested) {
    const pose = { x, y, z, yaw: Math.atan2(x - tx, z - tz), pitch };
    const start = await page.evaluate((pose, hour) => {
      const sim = (window as any).__sim;
      sim.setHour(hour);
      sim.travel(pose);
      return sim.frames as number;
    }, pose, hour);
    await page.waitForFunction(n => (window as any).__sim.frames >= n, { timeout: 90000 }, start + Number(f.frames ?? 60));
    const file = join(f.out, id + '.jpg');
    await page.screenshot({ path: file as `${string}.jpg`, type: 'jpeg', quality: 94, captureBeyondViewport: false });
    console.log(id, JSON.stringify(pose), hour);
  }
} finally { await close(); }
if (errors.length) process.exitCode = 1;
