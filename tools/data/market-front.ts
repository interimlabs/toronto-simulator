/** Helpers for authoring the three streets. All sizes in metres, along is the
 * offset from the centre to the viewer's right. Convert to the compact sign
 * data format only here. A locator must match both the address and the name. */
import type { BuildingsFile, ShopFront, ShopKind, ShopRec } from '../../src/shared/city-types.ts';
import { CURB_H } from '../../src/shared/geo-ref.ts';
import { frontOf, shopDoor, RISER, TREAD, LANDING, type ShopType } from '../../src/shared/shops.ts';
import { BODIES, FACES, Part, type Body, type Face, type SignsFile } from '../../src/world/signs.ts';
import { FINISHES, type Finish } from '../../src/world/market-elevations.ts';
import { cloth, MarketPage, type Art } from '../signs/market-art.ts';

const cm = (n: number) => Math.round(n * 100), mm = (n: number) => Math.round(n * 1000);
const body = (b: Body) => BODIES.indexOf(b), face = (f: Face) => FACES.indexOf(f);
const finish = (name: Finish) => FINISHES.indexOf(name);
type Identity = [name: string, kind: ShopKind, type: ShopType];
/** Centre as a fraction of this elevation, then metres. See storey() for detail bits. */
export type Sash = [centre: number, width: number, sill: number, head: number, panes?: number, rail?: number, detail?: number];
interface Canvas {
  stripe?: string; scallop?: boolean; round?: boolean; valance?: number; width?: number; along?: number;
  text?: Art; textWidth?: number; textHeight?: number; ramp?: boolean;
}
function massing(b: BuildingsFile['buildings'][number], ground: number, top: number, bay: number, color: string, coat?: 'paint' | 'render' | 'boards') {
  if (b.crest || b.foot || b.y0 !== 0 || top < ground || !/^#[0-9a-f]{6}$/i.test(color)) throw new Error('Invalid wall or complex mass: ' + b.osm);
  b.groundH = ground; b.y1 = top; b.bayW = bay;
  b.wall = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)) as [number, number, number];
  if (coat) b.coat = coat;
  else delete b.coat;
}

export class Front {
  readonly pieces: number[][] = [];
  readonly shop: ShopRec;
  readonly w: number;
  readonly centre: number;
  readonly building;
  readonly position;
  constructor(readonly page: MarketPage, private city: BuildingsFile, readonly index: number, readonly refs: string, identity?: Identity) {
    const s = this.shop = city.shops[index]!;
    this.building = city.buildings[s.b]!;
    this.position = frontOf(this.building, s);
    this.centre = (s.u0 + s.u1) / 2;
    this.w = s.u1 - s.u0;
    if (identity) {
      [s.name, s.kind, s.type] = identity;
      s.real = true;
    }
  }
  private u(along: number) { return cm(this.centre + along); }
  private add(kind: number, ...pieces: number[]) {
    if (!pieces.every(Number.isSafeInteger)) throw new Error('Invalid part for ' + this.shop.name);
    this.pieces.push([kind, this.index, ...pieces]);
  }
  glass(frame: string, spec: Omit<ShopFront, 'frame'> = {}) {
    this.shop.front = { frame, look: 'metal', base: frame, cover: 'panel', sill: .53, pane: 1.55, ...spec };
  }
  /** Only call when the entire ground level shares this material and height. */
  mass(ground: number, top: number, bay: number, color: string, coat?: 'paint' | 'render' | 'boards') {
    massing(this.building, ground, top, bay, color, coat);
  }
  /** Set the shop floor and add a level landing with solid risers. */
  steps(count: number, width: number, finish: Body, rails = 0, landing = LANDING) {
    const f = this.shop.front, door = shopDoor(this.shop), c = door.u - this.centre;
    if (!f || f.steps || !Number.isInteger(count) || count < 1 || count > 5 ||
      width < door.w || Math.abs(c) + width / 2 > this.w / 2 + .125)
      throw new Error('Steps exceed door bay at ' + this.shop.name);
    if (landing < LANDING || landing > 4) throw new Error('Check shop landing: ' + this.shop.name);
    f.steps = [count, width];
    if (landing !== LANDING) f.landing = landing;
    for (let i = 0; i < count; i++) {
      const y = CURB_H + (count - i) * RISER, end = landing + i * TREAD;
      this.slab(finish, y - RISER / 2 - .006, RISER + .012, width, c, -.025, end + .025);
      this.slab(finish, y - .017, .033, width + .033, c, end - .036, .074);
    }
    if (rails) this.add(Part.Handrail, this.u(c), cm(width), count, rails, cm(landing));
  }
  /** Extend the landing from the stair stringer towards one edge of the shop. */
  side(target: number, type: 'ramp' | 'deck') {
    const f = this.shop.front, door = shopDoor(this.shop), centre = door.u - this.centre;
    if (!f?.steps || Math.abs(target) > this.w / 2 + .222)
      throw new Error('Check platform position: ' + this.shop.name);
    const [n, width] = f.steps, ramp = type === 'ramp';
    const offset = target - centre, end = Math.sign(offset) * width / 2;
    if (Math.abs(offset - end) < .36 || Math.abs(offset) <= width / 2 ||
      (f.sides ?? []).some(([a]) => a * offset > 0)) throw new Error('Check platform length: ' + this.shop.name);
    const left = Math.min(offset, end), right = Math.max(offset, end);
    (f.sides ??= []).push([left, right, ramp]);
    const height = n * RISER;
    this.add(Part.Platform, cm(door.u + left), cm(door.u + right), cm(f.landing ?? LANDING),
      cm(ramp && offset < 0 ? 0 : height), cm(ramp && offset > 0 ? 0 : height), ramp ? 0 : 1);
  }
  /** Window air conditioner. Sheet metal shell, the shadow of the grille and four louvres. */
  cooler(along: number, sill: number, w = .667) {
    this.slab('alu', sill + .205, .41, w, along, .089, .328);
    this.slab('charcoal', sill + .199, .313, w - .124, along, .413, .018);
    for (let i = 0; i < 4; i++) this.slab('grey', sill + .073 + i * .076, .022, w - .12, along, .423, .029);
  }
  panel(art: Art, frame: Body, y: number, h: number, w = this.w, along = 0, z = .02, deep = .142, rim = 0) {
    const id = this.page.add(art, w, h);
    this.add(Part.Box, id, this.u(along), cm(y), cm(w), cm(h), mm(z), mm(deep), face('paint'), body(frame), rim);
  }
  diagonal(art: Art, frame: Body, y: number, h: number, w: number, along: number, turn: number, depth = .25) {
    this.add(Part.Corner, this.page.add(art, w, h), this.u(along), cm(y), cm(w), cm(h), mm(depth), 154, body(frame), turn);
  }
  letters(art: Art, y: number, h: number, w: number, along = 0, z = .18, deep = .032) {
    this.add(Part.Cut, this.page.add(art, w, h), this.u(along), cm(y), cm(w), cm(h), mm(z), mm(deep), deep ? 2 : 0, face('flat'), 0);
  }
  slab(paint: Body, y: number, h: number, w = this.w, along = 0, z = .015, deep = .15, mould = false) {
    this.add(Part.Slab, this.u(along), cm(y), cm(w), cm(h), mm(z), mm(deep), body(paint), mould ? 1 : 0);
  }
  blade(art: Art, frame: Body, y: number, w: number, h: number, along: number, gap = .18, depth = .112) {
    this.add(Part.Blade, this.page.add(art, w, h), this.u(along), cm(y), cm(w), cm(h), mm(depth), art.round ? 1 : 0, face('paint'), body(frame), 3, cm(gap));
  }
  awning(paper: string, top: number, drop: number, reach: number, c: Canvas = {}) {
    const val = c.valance ?? .245, w = c.width ?? this.w, tw = c.textWidth ?? w * .95, th = c.textHeight ?? val * .78;
    if (top - drop - val < 2.135) throw new Error('Low valance: ' + this.shop.name);
    this.add(Part.Awning, this.u(c.along ?? 0), cm(w), cm(top), cm(drop), cm(reach), cm(val),
      this.page.add(cloth(paper, c.stripe), 1, 1), c.scallop ? this.page.add(cloth(paper, c.stripe, true), 1, 1) : -1,
      c.round ? 1 : 0, c.text ? this.page.add(c.text, tw, th) : -1, cm(tw), cm(th), c.ramp ? 1 : 0, 0, 1);
  }
  lamps(y: number, n: number, reach = .53) {
    this.add(Part.Lamps, cm(y), cm(reach), 0, body('black'), ...Array.from({ length: n }, (_, i) => this.u(this.w * ((i + .5) / n - .5))));
  }
  /** Only one row of windows per storey. Trim at a unit boundary or carry
   * the field out to the masonry edge of the building (same footprint). */
  upper(wall: Finish, trim: Finish, caps: Finish, base: number, top: number, windows: Sash[], full: boolean | [number, number] = true, edge = this.shop.e, building = this.building) {
    const ring = building.outer, i = edge * 2, j = (i + 2) % ring.length;
    const length = Math.hypot(ring[i]! - ring[j]!, ring[i + 1]! - ring[j + 1]!);
    const [left, right] = Array.isArray(full) ? full.map(x => x * length) as [number, number] :
      full ? [0, length] : [this.shop.u0, this.shop.u1];
    if (left < 0 || left >= right || right > length || top <= base)
      throw new Error('Invalid storey extents: ' + this.shop.name);
    let prev = left;
    const row: number[] = [];
    for (const [mid, width, sill, head, n = 2, rail = 0, style = 2] of windows) {
      const u = left + mid * (right - left), a = u - width / 2, b = u + width / 2;
      if (a <= prev || b >= right || sill <= base || head >= top || sill >= head || n < 1 || rail < 0 || rail > 90)
        throw new Error('Conflicting window dimensions: ' + this.shop.name + ' at ' + u);
      row.push(cm(a), cm(b), cm(sill), cm(head), n, rail, style);
      prev = b;
    }
    const elevations = building.elevations ??= [];
    if (!elevations.includes(edge)) elevations.push(edge);
    if (edge !== this.shop.e || building !== this.building) {
      const index = this.city.buildings.indexOf(building);
      if (index < 0 || full !== true || edge < 0 || i >= ring.length || length < .1) throw new Error('Check return wall: ' + this.shop.name);
      this.add(Part.Return, cm(left), cm(right), cm(base), cm(top), finish(wall), finish(trim), finish(caps), ...row, index, edge);
      return;
    }
    this.add(Part.Storey, cm(left), cm(right), cm(base), cm(top), finish(wall), finish(trim), finish(caps), ...row);
  }
  /** Shingled eave over a low addition. Intersect the parallel offsets
   * of successive edges at each shared hip, including a clipped corner. */
  hip(eave: number, rise: number, reach: number, inset: number, trim: Finish, turnLeft: boolean, turnRight: boolean,
    span?: [number, number]) {
    const r = this.building.outer, m = r.length / 2, e = this.shop.e;
    const angle = (k: number) => {
      const a = ((k + m) % m) * 2, b = (a + 2) % r.length;
      return Math.atan2(r[b + 1]! - r[a + 1]!, r[b]! - r[a]!);
    };
    const i = 2 * e, j = (i + 2) % r.length;
    const len = Math.hypot(r[j]! - r[i]!, r[j + 1]! - r[i + 1]!);
    const [a, b] = span ?? [0, len];
    const left = turnLeft ? Math.tan((angle(e - 1) - angle(e)) / 2) : 0;
    const right = turnRight ? Math.tan((angle(e) - angle(e + 1)) / 2) : 0;
    const ends = [a - left * reach, b + right * reach, a + left * inset, b - right * inset];
    if (ends[2]! >= ends[3]! || reach <= 0 || inset < 0 || eave < 2.33 || rise <= 0)
      throw new Error('Check hip dimensions: ' + this.shop.name);
    this.add(Part.Hip, ...ends.map(cm), cm(eave), cm(rise), cm(reach), cm(-inset), finish(trim));
  }
  balcony(base: number, width: number, reach: number, along = 0) {
    this.add(Part.Balcony, this.u(along), cm(base), cm(width), cm(reach));
  }
  tiledRoof(eaves: number, width: number, rise: number, reach: number, red = false) {
    this.add(Part.TiledRoof, this.u(0), cm(eaves), cm(width), cm(rise), cm(reach), red ? 1 : 0);
  }
  porch(eaves: number, w: number, rise: number, reach: number, along = 0) {
    this.add(Part.Porch, this.u(along), cm(eaves), cm(w), cm(rise), cm(reach));
  }
  /** Feet of wall-mounted cloth are very close to the wall centre line. */
  contains(x: number, z: number, min: number, max: number, pad = .1): boolean {
    const f = this.position, dx = x - f.x, dz = z - f.z, out = dx * f.nx + dz * f.nz;
    return out >= min && out <= max && Math.abs(dx * f.tx + dz * f.tz) <= this.w * .5 + pad;
  }
}

export class Survey {
  readonly fronts = new Map<number, Front>();
  readonly page: MarketPage;
  constructor(private city: BuildingsFile, signs: SignsFile) { this.page = new MarketPage(signs); }
  private wall(osm: string, x: number, z: number) {
    const targets: { b: number; e: number; length: number }[] = [];
    this.city.buildings.forEach((building, b) => {
      if (building.osm !== osm || building.y0 !== 0) return;
      const ring = building.outer;
      for (const e of building.frontage) {
        const a = e * 2, j = (a + 2) % ring.length;
        const dx = ring[j]! - ring[a]!, dz = ring[j + 1]! - ring[a + 1]!;
        if (Math.hypot(ring[a]! + dx / 2 - x, ring[a + 1]! + dz / 2 - z) < .35) targets.push({ b, e, length: Math.hypot(dx, dz) });
      }
    });
    if (targets.length !== 1) throw new Error('Missing or ambiguous wall for ' + osm + ' near ' + x + ', ' + z);
    return targets[0]!;
  }
  /** A narrow, mapped return or stairwell between stores, with no shop or doorway added. */
  pier(osm: string, x: number, z: number, ground: number, top: number, bay: number, color: string, coat?: 'paint' | 'render' | 'boards') {
    const { b, e } = this.wall(osm, x, z);
    if (this.city.shops.some(s => s.b === b && s.e === e)) throw new Error('Pier covers a shop on ' + osm);
    const building = this.city.buildings[b]!;
    massing(building, ground, top, bay, color, coat);
    building.trim = [64, 56, 52];
    return building;
  }
  /** Add an omitted storefront on a mapped wall, or subdivide a shared one.
   * Keep indices stable: only append, and reject any unrelated overlaps. */
  fill(refs: string, osm: string, x: number, z: number, identity: Identity,
    span?: [from: number, to: number, shareWith?: string]): Front {
    const { b, e, length } = this.wall(osm, x, z), [u0, u1, neighbour] = span ?? [.16, cm(length - .16) / 100];
    if (u0 < 0 || u1 > length || u1 - u0 < 1.55) throw new Error('Check limits for ' + identity[0]);
    const shops = this.city.shops;
    let index = -1;
    shops.forEach((s, i) => {
      if (s.b !== b || s.e !== e) return;
      if (s.name === identity[0] && s.u0 === u0 && s.u1 === u1) { index = i; return; }
      if (s.u0 >= u1 || s.u1 <= u0) return;
      if (s.name !== neighbour || this.fronts.has(i)) throw new Error(identity[0] + ' overlaps ' + s.name);
      if (Math.abs(s.u0 - u0) < .01 && s.u1 - u1 > 1.55) s.u0 = u1;
      else if (Math.abs(s.u1 - u1) < .01 && u0 - s.u0 > 1.55) s.u1 = u0;
      else throw new Error('Subdivision leaves an unusable unit for ' + neighbour);
    });
    if (index < 0) {
      const [name, kind, type] = identity;
      index = shops.push({ name, kind, type, b, e, u0, u1, real: true }) - 1;
    }
    if (this.fronts.has(index)) throw new Error('Duplicate storefront ' + identity[0]);
    const f = new Front(this.page, this.city, index, refs);
    this.fronts.set(index, f);
    return f;
  }
  at(refs: string, x: number, z: number, name: string, identity?: Identity): Front {
    const hits: number[] = [];
    this.city.shops.forEach((s, i) => {
      if (s.name !== name && s.name !== identity?.[0]) return;
      const f = frontOf(this.city.buildings[s.b]!, s);
      if (Math.hypot(x - f.x, z - f.z) < .32) hits.push(i);
    });
    if (hits.length !== 1 || this.fronts.has(hits[0]!)) throw new Error(`Check the frontage of ${name} near ${x}, ${z}`);
    const f = new Front(this.page, this.city, hits[0]!, refs, identity);
    this.fronts.set(f.index, f);
    return f;
  }
}
