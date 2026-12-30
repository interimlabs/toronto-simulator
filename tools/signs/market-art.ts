/**
 * New typography and surface patterns. No photos or third-party logos are packed.
 * Use the empty rows below the last legacy sign on the upstairs page. All
 * type uses the project’s OFL families. Cache LXGW once via tools/signs/fonts.ts.
 */
import { resolve } from 'node:path';
import sharp from 'sharp';
import { Font as Typeface } from '../landmarks/letters.ts';
import type { SignsFile } from '../../src/world/signs.ts';

const fonts = {
  han: ['LXGW WenKai TC', '../../data/raw/signs/fonts/LXGWWenKaiTC-Bold.ttf'],
  tall: ['Bebas Neue', 'BebasNeue-Regular.ttf'], condensed: ['Anton', 'Anton-Regular.ttf'],
  serif: ['DM Serif Display', 'DMSerifDisplay-Regular.ttf'], slab: ['Alfa Slab One', 'AlfaSlabOne-Regular.ttf'],
  wide: ['Dela Gothic One', 'DelaGothicOne-Regular.ttf'], round: ['Righteous', 'Righteous-Regular.ttf'],
  heavy: ['Titan One', 'TitanOne-Regular.ttf'], hand: ['Kaushan Script', 'KaushanScript-Regular.ttf'],
  script: ['Lobster', 'Lobster-Regular.ttf'], brush: ['Playball', 'Playball-Regular.ttf'],
  block: ['Bungee', 'Bungee-Regular.ttf'], thin: ['Poiret One', 'PoiretOne-Regular.ttf'],
  sans: ['Jost', 'Jost[wght].ttf'], antique: ['Rye', 'Rye-Regular.ttf'], marker: ['Knewave', 'Knewave-Regular.ttf'],
  bold: ['Oswald Bold', 'Oswald[wght].ttf'], soft: ['Oleo Script Bold', 'OleoScript-Bold.ttf'],
} as const;
type Font = keyof typeof fonts;
export type Letter = [label: string, font: Font, ink: string, width?: number, height?: number, x?: number, y?: number];
export type Layout = 'wood' | 'counter' | 'reel' | 'eye' | 'bun' | 'radial' | 'check' | 'stripes' | 'scallop' | 'heart' | 'peppers' | 'border' | 'arch' | 'bands' | 'film' | 'diamonds' | 'sun' | 'dot' | 'rule' | 'duo' | 'bulbs' | 'triangles' | 'stars' | 'ribbed' | 'curtain' | 'scissors' | 'fire' | 'taco' | 'splash' | 'leaf' | 'fried' | 'boots' | 'swirl' | 'arcade' | 'horse' | 'butterflies' | 'beads' | 'creeper' | 'peak' | 'facets' | 'garden' | 'shutter' | 'top' | 'lattice' | 'pennants';
export interface Art {
  paper: string;
  lines?: Letter[];
  vertical?: boolean;
  motif?: Layout;
  accent?: string;
  round?: boolean;
  // Swatches and simple patterns can repeat at a lower resolution.
  resolution?: [number, number];
}
export function label(paper: string, title: string, font: Font, ink: string, width = .86, height = .6): Art {
  return { paper, lines: [[title, font, ink, width, height]] };
}
export function cloth(paper: string, stripe?: string, scallop = false): Art {
  return { paper, accent: stripe, motif: scallop ? 'scallop' : 'stripes', resolution: [128, scallop ? 48 : 96] };
}

const SIZE = 4096, START = 1824, PAD = 6;
const fontDir = resolve(import.meta.dir, '../../public/fonts');
// The project's outline reader keeps type and spacing independent of the
// host's installed fonts, Pango backend and browser version.
const loaded = new Map<Font, Typeface>();
async function lettering([text, font, ink, width = .84, height = .59, x = .5, y = .5]: Letter, w: number, h: number): Promise<string> {
  if (!loaded.has(font)) {
    const file = resolve(fontDir, fonts[font][1]);
    if (!await Bun.file(file).exists()) throw new Error('Missing ' + file + '. Run bun tools/signs/fonts.ts before baking signs.');
    loaded.set(font, new Typeface(await Bun.file(file).arrayBuffer(), { wght: font === 'bold' ? 710 : 505 }));
  }
  const f = loaded.get(font)!;
  let pen = 0, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const paths: string[] = [], chars = Array.from(text.replaceAll('’', "'"));
  chars.forEach((c, i) => {
    // DM Serif stores the closing parenthesis as a reflected component.
    // Use the same contour explicitly with the simple-glyph reader.
    const reflected = c === ')' && font === 'serif', glyph = reflected ? '(' : c;
    const outline = f.loops(glyph), advance = f.outline(glyph).adv / f.cap;
    const data = outline.map(loop => 'M' + loop.map(([u, v]) => {
      const a = pen + (reflected ? advance - u : u), b = -v;
      x0 = Math.min(x0, a); x1 = Math.max(x1, a);
      y0 = Math.min(y0, b); y1 = Math.max(y1, b);
      return a.toFixed(4) + ',' + b.toFixed(4);
    }).join(' ') + 'Z').join('');
    if (data) paths.push(`<path d="${data}"/>`);
    pen += advance + (i + 1 < chars.length ? f.kern(c, chars[i + 1]!) : 0) / f.cap;
  });
  if (!(x1 > x0 && y1 > y0) || x - width / 2 < -.001 || y - height / 2 < -.001 || x + width / 2 > 1.001 || y + height / 2 > 1.001)
    throw new Error('Invalid lettering bounds: ' + text);
  const sx = w * width / (x1 - x0), sy = h * height / (y1 - y0);
  const left = w * (x - width / 2), top = h * (y - height / 2);
  return `<g transform="translate(${left} ${top}) scale(${sx} ${sy}) translate(${-x0} ${-y0})" fill="${ink}" fill-rule="evenodd">${paths.join('')}</g>`;
}
async function svg(a: Art, w: number, h: number): Promise<Buffer> {
  const colour = a.accent ?? '#efe6ca', body: string[] = [];
  const box = (x: number, y: number, width: number, height: number, c: string) =>
    body.push(`<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${c}"/>`);
  const circle = (x: number, y: number, r: number, c: string) =>
    body.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`);
  const path = (d: string, fill: string) => body.push(`<path d="${d}" fill="${fill}"/>`);
  if (a.motif === 'scallop') {
    for (let j = 0; j < 4; j++) {
      const x = j * w / 4, c = j % 2 && a.accent ? a.accent : a.paper;
      path(`M${x},0 h${w / 4} V${h * .73} q${-w / 8},${h * .51} ${-w / 4},0 Z`, c);
    }
  } else if (a.motif === 'arch') {
    const radius = w * .5;
    path(`M0,${h} Q0,0 ${radius},0 Q${w},0 ${w},${h} Z`, a.paper);
    path(`M${w * .038},${h} Q${w * .08},${h * .39} ${radius},${h * .39} Q${w * .92},${h * .39} ${w * .962},${h} Z`, colour);
  } else if (a.round) {
    circle(w / 2, h / 2, w * .497, a.paper);
    circle(w / 2, h / 2, w * .459, colour);
    circle(w / 2, h / 2, w * .433, a.paper);
  } else if (a.paper !== 'none') box(0, 0, w, h, a.paper);
  const r = (j: number) => { const v = Math.sin(47.02 + j * 37.229) * 1529.321; return v - Math.floor(v); };
  switch (a.motif) {
    case 'top':
      // A small spinning top between the two lines of lettering. Keep the
      // spire and the green and cream ribbons legible in an oblique view.
      body.push(`<g transform="translate(${w*.45} ${h*.243}) scale(${h*.0069}) rotate(12 0 35)">
        <path fill="#f2e2be" d="M-5 0h10v8h7l5 9Q34 20 23 37L2 70l-4 6-4-8-18-29Q-33 19-15 16l5-8h5Z"/>
        <path fill="#23563d" d="M-24 22Q-8 13 21 21L23 26Q-3 21-24 28ZM-20 37Q0 28 20 35L17 40Q0 35-16 43ZM-12 51Q-5 45 12 45L8 50Q1 50-8 56Z"/>
        <path fill="#fffaf2" d="M-18 28Q-12 25 0 24L-11 33-18 35ZM-5 9h11v5h-11Z"/></g>`);
      break;
    case 'horse':
      body.push(`<g transform="translate(${w*.166} ${h*.107}) scale(${w*.0069} ${h*.0069})">
        <path fill="${colour}" d="M7 22L21 7L20 0L31 6L39 25L82 25Q94 25 98 61L88 52L86 73H74L68 51H40L37 73H25L22 26L12 32Z"/>
        <path fill="${a.paper}" d="M45 28L64 28L60 39L50 39Z"/><circle cx="22" cy="16" r="2" fill="${a.paper}"/></g>`);
      break;
    case 'butterflies':
      for (const [x, y, m, a] of [[.221, .708, .65, -14], [.414, .664, 1.17, 8], [.631, .719, .8, -4], [.823, .669, .67, 17]] as const) {
        body.push(`<g transform="translate(${w*x},${h*y}) rotate(${a}) scale(${m*h*.009})">`);
        for (const side of [1, -1]) {
          body.push(`<path transform="scale(${side},1)" fill="${colour}" d="M0 0Q6 -14 17 -15Q18 -6 11 -1Q18 6 12 14Q2 14 0 2Z"/>`);
        }
        body.push('</g>');
      }
      break;
    case 'beads': {
      const colors = ['#bc5032', '#ce953a', '#28697b', '#eee6c7', '#1e3d38', '#e8c061', '#6c3f51'];
      for (let i = 0; i < 8; i++) {
        const x = w * (.067 + i * .124), k = r(i + 33);
        for (let j = 0; j < 9; j++) {
          const a = x + w * (j - 4) * .0085;
          const tail = h * (.61 + k * .21 + .154 * r(i + 41 * j));
          body.push(`<path d="M${a} 0L${a} ${tail}" fill="none" stroke="#44342a" stroke-width="1"/>`);
          for (let v = 3; v < tail; v += 7) circle(a, v, 2 + r(i+j+v)*1.34, colors[Math.floor(r(i*7+j+v) * colors.length)]!);
        }
      }
      break;
    }
    case 'creeper':
      for (let i = 0; i < 1250; i++) {
        const x = r(i + 419), a = r(i * 37) * Math.PI * 2;
        const y = r(i + 91) * (.16 + Math.pow(Math.sin(x * 16 + .4), 6) * .295 + Math.pow(Math.abs(x - .5) * 2, 7) * .614);
        const c = ['#284531', '#41602d', '#577934', '#6b8937', '#828e44'][Math.floor(r(223+i) * 5)]!;
        body.push(`<ellipse cx="${w*x}" cy="${h*y}" rx="${w*.011}" ry="${w*.0067}" transform="rotate(${a*57.3} ${w*x} ${h*y})" fill="${c}"/>`);
      }
      break;
    case 'swirl': {
      const x = w * .415, y = h * .554;
      for (let j = 0; j < 4; j++) {
        const points = Array.from({ length: 159 }, (_, i) => {
          const a = i * .072 + j * Math.PI / 2, d = .04 + i * .0053;
          return [x + Math.cos(a) * d * w, y + Math.sin(a) * d * h].join(',');
        });
        body.push(`<polyline points="${points.join(' ')}" fill="none" stroke="${j%2?colour:'#1c2025'}" stroke-width="${Math.min(w, h)*.071}"/>`);
      }
      break;
    }
    case 'arcade': {
      // A winding, illuminated dragon suggested in pixels on a deep blue blade.
      const cell = w / 37;
      for (let i = 0; i < 88; i++) {
        const x = (18 + Math.round(Math.sin(.175*i)*8 + Math.cos(.315*i)*3)) * cell, y = h * .208 + i * cell;
        const width = 1 + Math.floor(4.7 * (1 - i / 91));
        for (let j = -width; j <= width; ++j) {
          const c = j === -width ? '#ecca76' : j === width ? '#cc4624' : (i+j)%3 ? colour : '#ecb64a';
          box(x + j*cell, y, cell, cell, c);
        }
        if (i % 23 === 8) for (let j = 0; j < 7; ++j) box(x + (width+j)*cell, y - j*cell, cell*2, cell*2, '#4bafb6');
      }
      break;
    }
    case 'boots':
      body.push(`<g transform="translate(${w*.078},${h*.634}) scale(${h*.015})">
        <path d="M-10 -14 H-1 V-6 Q0 -2 12 0 L14 6 H-10Z" fill="#865637" stroke="#ddc49a" stroke-width="1.5"/>
        <path d="M-11 5 H14 V9 H-1 L-3 7 L-8 10 H-11Z" fill="#282527"/></g>
        <g transform="translate(${w*.919},${h*.532}) scale(${h*.018})">
        <path d="M-5 -1L-6 20M5 -1L7 20" stroke="#57456a" stroke-width="6"/>
        <path d="M-7 -14L-11 2L-5 0L-2 -6V6H9V-11L4 -14Z" fill="#bd6b80"/>
        <path d="M-5 9H10V1H-5Z" fill="#974e38"/></g>`);
      circle(.925*w, .227*h, .071*h, '#ae715e');
      circle(.925*w, .184*h, .06*h, '#cfaa50');
      box(.902*w, .182*h, .049*w, .028*h, '#ffd264');
      break;
    case 'fire':
      body.push(`<g transform="translate(${w*.5},${h*.226}) scale(${h*.014})">
        <path d="M0 11C-15 10 -12 -1 -10 -4Q-7 3 -5 1C-10 -5 1 -9 0 -15Q7 -7 4 -1Q7 -1 9 -6Q15 4 7 9L4 10C6 7 1 1 1 1Q-4 5 -2 10Z" fill="${colour}"/></g>`);
      break;
    case 'taco':
      body.push(`<g transform="translate(${w * .705},${h * .351}) scale(${h*.016})">
        <path d="M-12 10 Q-14 -9 -7 -8 Q-4 -16 0 -11 Q6 -14 7 -8 Q16 -7 14 10Z" fill="#272122"/>
        <path d="M-9 7 Q-10 -8 -1 -8 Q7 -9 5 7Z M5 -5 Q13 -7 11 7 H7Z" fill="#e2b352"/>
        <path d="M-8 -8 L-5 -13 L0 -10 L4 -12 L7 -8Z" fill="#48723a"/></g>`);
      break;
    case 'splash':
      for (let j = 0; j < 24; j++) circle((.16 + r(j) * .68) * w, (.18 + r(j + 9) * .64) * h, h * (.035 + .116*r(j+5)), j % 2 ? '#dd579a' : '#3597bf');
      break;
    case 'leaf':
      body.push(`<g transform="translate(${w*.5},${h*.5}) scale(${h*.024})"><path d="M0 -10L2 -6L5 -7L4 -1L7 -4L8 -2L11 -3L10 1L12 2L6 6L7 8L.6 7L.6 11L-.6 11L-.6 7L-7 8L-6 6L-12 2L-10 1L-11 -3L-8 -2L-7 -4L-4 -1L-5 -7L-2 -6Z" fill="${colour}"/></g>`);
      box(0, 0, .209*w, h, colour); box(.791*w, 0, .209*w, h, colour);
      break;
    case 'fried':
      for (let j = 0; j < 14; j++) body.push(`<g transform="translate(${j*w/14},${h*.94}) rotate(${25 + r(j)*13})"><rect y="${-h*(.13 + r(j)*.241)}" width="${w*.075}" height="${h*.43}" rx="7" fill="${j%2?'#a8653e':'#d19a6e'}"/><rect x="4" y="${-h*.167}" width="2" height="${h*.25}" fill="#efcb94"/></g>`);
      break;
    case 'scissors': {
      for (const s of [-1, 1]) {
        const x = w * .912, y = h * (.837 + .06 * s);
        circle(x, y, h * .042, colour);
        circle(x, y, h * .022, a.paper);
        path(`M${x},${y} L${w*.795},${h*(.837-.062*s)} L${w*.811},${h*(.837-.021*s)} Z`, colour);
      }
      break;
    }
    case 'bulbs': {
      const d = Math.min(w, h) * .041;
      box(0, 0, w, h, '#312b25');
      box(d * 2, d * 2, w - 4 * d, h - 4 * d, a.paper);
      body.push(`<rect x="${d * 2.65}" y="${d * 2.65}" width="${w - d * 5.3}" height="${h - d * 5.3}" stroke="${colour}" stroke-width="${d * .21}" fill="none"/>`);
      for (let i = d; i < w - d; i += 2.25 * d) for (const y of [d, h - d]) circle(i, y, d * .491, '#f9e9ba');
      for (let i = 3 * d; i < h - 2 * d; i += 2.25 * d) for (const x of [d, w - d]) circle(x, i, d * .491, '#efdec3');
      break;
    }
    case 'triangles':
      for (const j of [0, 1]) for (let i = 0; i < 17; i++) {
        const x = i * w / 17, y = h * (.055 + .89 * j);
        path(`M${x},${y} l${w/34},${.093*h*(j?-1:1)} l${w/34},${.093*h*(j?1:-1)} Z`, colour);
      }
      break;
    case 'stars':
      for (const x of [.106 * w, .894 * w]) {
        const points = Array.from({ length: 10 }, (_, j) => {
          const angle = 2 * Math.PI * j / 10 - Math.PI / 2, d = h * (j % 2 ? .133 : .321);
          return [x + d * Math.cos(angle), h * .5 + d * Math.sin(angle)].join(',');
        });
        path('M' + points.join(' ') + 'Z', colour);
      }
      break;
    case 'ribbed':
    case 'curtain': {
      const curtain = a.motif === 'curtain', count = Math.round(w / (curtain ? 13 : 28));
      for (let i = 0; i < count; i++) {
        const x = i / count * w;
        if (curtain) {
          path(`M${x},0 l${2 + r(i)*4},0 L${x + 11},${h} H${x + r(i)*4}Z`, '#6372802c');
          path(`M${x},0 h3 L${x + 4},${h} H${x}Z`, '#ffffff4e');
        } else {
          box(x, 0, 2, h, '#332e2b46');
          box(x + 2, 0, 2, h, '#fff5de5c');
        }
      }
      break;
    }
    case 'counter': {
      // K09. Price lists and cup drawings, without guessing small print.
      const pale = h > w, ink = pale ? '#362824' : '#eee4c7';
      const groups = pale ? 1 : 4, cell = w / groups;
      for (let i = 0; i < groups; ++i) {
        const x = i * cell + cell * .086;
        if (i) box(i * cell, 0, w * .008, h, '#0d1514');
        box(x, h * .106, cell * .592, h * .056, pale ? '#963326' : '#e4b56d');
        for (let j = 0; j < 7; j++)
          box(x, h * (.237 + .084 * j), cell * (.163 + .17 * r(4 * i + j)), h * .022, ink);
        for (let j = 0; j < 2; j++) {
          const u = x + cell * (.427 + .182 * j), y = h * (.42 - .071 * j);
          const c = ['#e3bd75', '#9bcdb6', '#c46757', '#d4b6ce'][(i + j) % 4]!;
          path(`M${u},${y}h${cell * .162}l${-.026 * cell},${h * .317}h${-.104 * cell}Z`, c);
          box(u - .012 * cell, y - .051 * h, cell * .185, .051 * h, ink);
          box(u + .087 * cell, y - .139 * h, cell * .022, .1 * h, c);
        }
      }
      break;
    }
    case 'reel': {
      const x = .17 * w, y = .49 * h, radius = Math.min(.122 * w, .407 * h);
      circle(x, y, radius, colour);
      circle(x, y, radius * .15, a.paper);
      for (let j = 0; j < 5; ++j) {
        const angle = j * Math.PI * 2 / 5;
        circle(x + Math.cos(angle) * radius * .611, y + Math.sin(angle) * radius * .611, radius * .245, a.paper);
      }
      const strip = Array.from({ length: 64 }, (_, j) => [w * (.19 + .81 * j / 63), h * (.22 + .082 * Math.sin(j * .213))] as const);
      body.push(`<polyline points="${strip.map(([x,y]) => x + ',' + y).join(' ')}" fill="none" stroke="${colour}" stroke-width="${h * .162}"/>`);
      for (const [x,y] of strip.filter((_, i) => i % 2 === 0)) box(x, y - .055 * h, .018 * w, .11 * h, a.paper);
      break;
    }
    case 'eye': {
      for (let i = 0; i < 84; i++) circle(r(i) * w, r(i + 33) * h, h * .01 + r(i + 5) * h * .246, i % 2 ? '#344c68a1' : '#85a0b24b');
      const x = w * .5, y = h * .52;
      path(`M${x - h},${y} Q${x},${-.3*h} ${x + h},${y} Q${x},${1.24*h} ${x - h},${y} Z`, '#151722');
      path(`M${x - h * .78},${y} Q${x},${.016*h} ${x + h * .78},${y} Q${x},${1.01*h} ${x - h * .78},${y} Z`, '#eeeeeb');
      circle(x, y, .313 * h, '#272b35'); circle(x - h * .1, y - h * .1, .08 * h, '#f2f3ef');
      break;
    }
    case 'bun': {
      const x = .5 * w, y = .48 * h, r = h * .223;
      path(`M${x-r},${y} a${r},${r} 0 1 1 ${r*2},0 Z`, colour);
      for (const j of [0,1,2]) box(x - r * (1 - j * .067), y + h * (.04 + j * .079), (2 - j * .134)*r, h * .047, colour);
      break;
    }
    case 'stripes':
      if (a.accent) for (let i = 1; i < 4; i += 2) box(i * w / 4, 0, w / 4, h, colour);
      break;
    case 'wood': {
      // Sun-bleached, staggered, horizontal planks with irregular grain and nails.
      const dy = h / 7;
      for (let j = 0; j < 7; j++) {
        const y = j * dy;
        let x = -r(j) * w * .32;
        while (x < w) {
          const d = w * (.18 + r(x + j) * .2);
          box(x, y, d - 1.25, dy - 1.5, ['#806651', '#96785e', '#795f4e', '#907b66', '#71594d', '#aa917a'][Math.floor(r(j - x) * 6)]!);
          for (let i = 0; i < 38; i++) {
            const xa = x + r(i + x) * d, ya = y + r(i - x) * dy;
            box(xa, ya, Math.min(d * (.06 + r(i + 31) * .43), x + d - xa), .39 + .98 * r(i), i % 2 ? '#fce2be42' : '#2512094d');
          }
          for (const ya of [.2, .75]) circle(x + 4, y + dy * ya, 1.35, '#413932');
          x += d;
        }
      }
      break;
    }
    // S7–S8 and K40. Original floral illustration for the old brick gable.
    // An unpainted arch shows the doorway underneath the painted brick.
    case 'garden': {
      body.push(`<g transform="scale(${w / 1200} ${h / 1000})">
        <defs><clipPath id="end"><path d="M0 1000 V342 L600 6 L1200 342 V1000 H425 V801 A123 123 0 0 0 179 801 V1000 Z"/></clipPath></defs>
        <g clip-path="url(#end)"><rect width="1200" height="1000" fill="#722f30"/>
        <path d="M0 528 Q179 303 432 257 C603 210 648 125 758 134 C1083 166 887 721 1244 943 L806 995 510 889 C355 807 657 476 375 465 Q172 422 0 814Z" fill="#242123"/>
        <path d="M491 625 C426 524 552 392 594 333 Q610 303 604 253 Q712 325 818 268 C789 414 915 450 1108 446 C897 522 890 601 1004 731 Q810 564 655 602Z" fill="#433d36"/>
        <path d="M905 692 Q791 520 834 371 L693 443 Q751 550 653 611 Q739 719 905 692" fill="#c9b499" stroke="#30251e" stroke-width="6"/>
        <path d="M595 290 Q569 372 604 425 L595 495 L628 502 Q705 574 740 520 L830 416 C931 352 885 216 755 214 Q627 206 595 290Z" fill="#ded0b8" stroke="#30251e" stroke-width="5"/>
        <path d="M585 349 Q654 270 693 328 C723 377 780 395 801 389 C737 327 797 280 916 369 C834 117 596 177 585 349Z" fill="#1e2223"/>
        <path d="M716 389 Q749 424 759 415 Q741 444 716 389 M593 373 Q622 365 643 385 Q612 377 599 390 M602 406 Q622 407 633 398 Q619 419 601 414" fill="#382821"/>
        <path d="M628 461 Q641 451 669 468 Q644 481 628 461" fill="#994d43"/>
        <path d="M459 1008 C608 873 495 571 652 553 Q795 722 850 542 C1092 604 897 891 1238 1024" fill="#739582" stroke="#28332a" stroke-width="9"/>
        <path d="M486 997 Q577 708 647 625 Q589 813 733 1016 M761 1015 Q936 791 850 602 Q1034 782 1098 996" fill="#394f47"/>
        <path d="M-10 963 C106 818 99 556 450 653 C152 625 43 288 26 109 M750 1038 Q614 785 903 720 C1086 676 1066 485 1224 399 M-10 490 C191 512 219 217 432 188 C741 114 866 189 897 298" stroke="#e2c89e" stroke-width="11" fill="none"/>`);
      for (const [x, y, scale] of [[142, 546, .94], [226, 330, .66], [445, 618, .52], [910, 697, .82],
        [1098, 505, .745], [392, 207, .661], [850, 277, .54], [519, 814, .63], [596, 103, .52]] as const) {
        body.push(`<g transform="translate(${x} ${y}) scale(${scale})" stroke="#312421" stroke-width="4">`);
        for (let i = 0; i < 11; i++) {
          const fill = ['#adab7d', '#e4d4af', '#d2af83', '#ead7aa', '#778367'][i % 5]!;
          body.push(`<g transform="rotate(${(i*137.51).toFixed(1)}) scale(${1.22 - .063*i})">
            <path d="M0 8 C-7 -41 -77 -46 -19 -158 Q53 -115 8 -62 L0 8Z" fill="${fill}"/>
            <path d="M0 4 Q-27 -77 -19 -140" fill="none"/></g>`);
        }
        circle(0, 0, 34, '#9b533c');
        for (let i = 0; i < 12; i++) circle(Math.cos(i*.524) * 25, Math.sin(i*.524) * 25, 6, '#e8d3ac');
        body.push('</g>');
      }
      // Mortar showing through the paint, in the same plane as the linework.
      body.push('<g stroke="#efe8dc" opacity=".145" stroke-width="1.3">');
      for (let i = 0; i < 102; i++) {
        let d = `M0 ${i*10}h1200`;
        for (let x = (i % 2) * 15; x < 1200; x += 30) d += `M${x} ${i*10}v10`;
        body.push(`<path d="${d}"/>`);
      }
      body.push('</g></g></g>');
      break;
    }
    case 'shutter':
      // A new hat, flowers and a grinning skull on the white roller shutter.
      body.push(`<g transform="scale(${w / 500} ${h / 300})">
        <path d="M61 320 Q108 188 188 182 H316 Q417 187 464 325Z" fill="#1b2329"/>
        <path d="M158 91 Q146 152 199 170 L198 193 Q244 228 287 186 L292 173 C357 137 335 53 271 52 L202 62Z" fill="#e2dad0" stroke="#26202a" stroke-width="11"/>
        <path d="M188 112 Q221 98 233 128 C212 167 171 143 188 112 M268 115 Q298 89 309 125 C302 152 259 148 268 115 M244 154 L254 154 L249 134Z" fill="#212024"/>
        <path d="M44 49 L188 80 L220 8 Q268 33 295 8 L324 80 L458 41 Q425 113 263 106 Q79 122 44 49Z" fill="#17222c" stroke="#101b2c" stroke-width="5"/>
        <path d="M120 74 Q266 114 407 65 M200 178 Q251 204 287 173 M125 278 Q155 213 195 248 L219 300 M325 283 Q335 221 381 271" fill="none" stroke="#a4a5a3" stroke-width="5"/>
        <path d="M186 206 L248 225 L312 199 V263 L249 237 L190 277Z" fill="#aa2b30"/>`);
      for (let j = 0; j < 15; j++)
        body.push(`<path d="M0 ${j*20}H500" stroke="#646063" opacity=".48" stroke-width="1.2"/>`);
      body.push('</g>');
      break;
    case 'pennants':
      for (let i = 0; i < 9; i++) {
        const x = w * (i + .5) / 9, y = h * (.07 + .361 * Math.sin(Math.PI * (i + .5) / 9));
        const c = ['#e6ae31', '#bb3034', '#4b99ae', '#f5e2ce', '#567451'][i % 5]!;
        path(`M${x - .05*w} ${y}L${x} ${y+h*.551}L${x+w*.052} ${y}Z`, c);
      }
      break;
    case 'lattice':
      for (let i = -2; i < 13; ++i)
        for (const direction of [-1, 1])
          body.push(`<path d="M${i*w/11} 0l${direction*h} ${h}" stroke="#c49469" stroke-width="${w*.021}"/>`);
      box(0, 0, w, .102*h, '#ceab7e'); box(0, .914*h, w, .086*h, '#915832');
      break;
    case 'peak':
      path(`M0 ${h} L${w*.5} ${h*.014} L${w} ${h}Z`, '#aa7650');
      path(`M${w*.048} ${h} L${w*.5} ${h*.108} L${w*.952} ${h}Z`, '#9cad76');
      for (let j = 2; j < 7; ++j) {
        const dx = w * (.508 - j * .066);
        box(dx, h*j/7, w - 2 * dx, .011*h, '#78865e');
      }
      break;
    case 'facets':
      path(`M0 ${h*.22} L${w*.732} 0 L${w*.54} ${h*.65}Z`, '#e3e0ce');
      path(`M0 ${h} L${w*.48} ${h*.505} L${w*.436} ${h}Z`, '#d0db75');
      path(`M${w*.444} ${h} L${w*.487} ${h*.525} L${w} ${h*.388} L${w} ${h}Z`, '#c8927c');
      path(`M${w*.707} ${h*.143} L${w} ${h*.076} L${w*.803} ${h*.408}Z`, '#f5cf44');
      break;
    case 'heart': {
      const x = w / 2, y = h * .7, k = h * .28;
      path(`M${x},${y} c${-2 * k},${-1.65 * k} ${-.58 * k},${-2.31 * k} 0,${-1.56 * k} c${.58 * k},${-.75 * k} ${2 * k},${-.09 * k} 0,${1.56 * k} Z`, colour);
      break;
    }
    case 'peppers':
      for (let i = 0; i < 74; i++) {
        const x = r(4 * i) * w, y = r(4 * i + 1) * h;
        body.push(`<g transform="translate(${x} ${y}) rotate(${r(i + 55) * 360}) scale(${h * (.007 + .009 * r(i - 6))})">
          <path d="M-3 0 Q0 -4 3 0 Q4 9 -6 16 Q-1 11 -3 0Z" fill="${i % 4 ? '#ac342b' : '#de5835'}"/>
          <path d="M0 0Q-1 -4 -3 -5" stroke="#799560" stroke-width="1.6" fill="none"/></g>`);
      }
      break;
    case 'check': {
      const d = Math.min(w, h) * .5;
      for (let i = 0; i < w / d; ++i) for (let j = (i % 2); j < h / d; j += 2) box(d * i, d * j, d, d, colour);
      break;
    }
    case 'border': {
      const d = Math.min(w, h) * .045;
      body.push(`<rect x="${d}" y="${d}" width="${w - 2 * d}" height="${h - 2 * d}" stroke="${colour}" stroke-width="${.48 * d}" fill="none"/>`);
      break;
    }
    case 'bands':
      for (const y of [0, h * .89]) box(0, y, w, .11 * h, colour);
      break;
    case 'film':
      for (let i = 0; i < w; i += h * .28) for (const y of [.028, .874]) box(i + .04 * h, y * h, h * .13, h * .098, colour);
      break;
    case 'radial':
    case 'sun': {
      const n = 48;
      for (let i = 0; i < n; i += 2) {
        const px = (j: number) => `${w * (.5 + 1.5 * Math.cos(j * Math.PI * 2 / n))},${h * (.5 + 1.5 * Math.sin(j * Math.PI * 2 / n))}`;
        path(`M${w / 2},${h * .7} L${px(i)} L${px(i + 1)} Z`, colour);
      }
      if (a.motif === 'sun') for (const x of [0, w * .912]) box(x, 0, w * .088, h, '#c12920');
      break;
    }
    case 'dot':
      circle(w / 2, h * .23, Math.min(w, h) * .115, colour);
      break;
    case 'rule':
      box(w * .07, h * .66, w * .86, h * .023, colour);
      break;
    case 'duo':
      box(w * .62, 0, w * .38, h, colour);
      break;
    case 'diamonds':
      for (let i = 0; i < 7; ++i) {
        const x = w * (i + .5) / 7;
        path(`M${x},0 l${h * .26},${h / 2} l${-h * .26},${h / 2} l${-h * .26},${-h / 2} Z`, colour);
      }
      break;
  }
  for (const line of a.lines ?? []) {
    if (a.vertical) body.push(`<g transform="translate(${w} 0) rotate(90)">${await lettering(line, h, w)}</g>`);
    else body.push(await lettering(line, w, h));
  }
  return Buffer.from(`<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${body.join('')}</svg>`);
}

async function paint(art: Art, w: number, h: number): Promise<Buffer> {
  const raw = await sharp(await svg(art, w, h)).ensureAlpha().raw().toBuffer();
  // Subtle shifts in the coat. Leave alpha and transparent texels intact.
  if (art.motif !== 'wood') return raw;
  let s = 17;
  for (let i = 0; i < raw.length; i += 4) if (raw[i + 3]) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const noise = Math.round(((s / 4294967296) - .5) * 19);
    for (let j = 0; j < 3; ++j) raw[i + j] = Math.min(255, Math.max(0, raw[i + j]! + noise));
  }
  return raw;
}

interface Job { id: number; art: Art; w: number; h: number; x: number; y: number }
export class MarketPage {
  readonly jobs: Job[] = [];
  private readonly lookup = new Map<string, number>();
  private readonly first: number;
  private readonly page: number;
  constructor(private signs: SignsFile) {
    const data = signs.rects!, page = this.page = signs.pages.indexOf('/textures/upstairs.webp');
    if (page < 0 || signs.pageSize !== SIZE || page !== signs.pages.length - 1) throw new Error('Rebuild upstairs signs first.');
    const head = data.findIndex((v, i) => i % 5 === 0 && v === page && data[i + 2]! >= START);
    if (head >= 0) {
      if (signs.marketFirst !== head / 5) throw new Error('Another layout occupies the market rows.');
      for (let i = head; i < data.length; i += 5)
        if (data[i] !== page || data[i + 2]! < START) throw new Error('An unrelated sign is in the market block.');
      data.length = head;
    }
    for (let i = 0; i < data.length; i += 5)
      if (data[i] === page && data[i + 2]! + data[i + 4]! > START - PAD) throw new Error('Upstairs and market lettering overlap.');
    signs.marketFirst = this.first = data.length / 5;
  }
  add(art: Art, width: number, height: number): number {
    // Spend detail on legibility. Broad bands, patterns and pleats have
    // much lower spatial frequencies than lettering and timber grain.
    const scale = art.lines?.length || art.motif === 'wood' ? 96 : 52;
    const [w, h] = art.resolution ?? [Math.max(24, Math.round(width * scale)), Math.max(20, Math.round(height * scale))];
    const key = JSON.stringify([art, w, h]);
    const id = this.lookup.get(key);
    if (id !== undefined) return id;
    const at = this.first + this.jobs.length;
    this.jobs.push({ id: at, art, w, h, x: 0, y: 0 });
    this.lookup.set(key, at);
    return at;
  }
  async bake(path: string): Promise<Buffer> {
    const raw = { width: SIZE, height: SIZE, channels: 4 as const };
    const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    if (info.width !== SIZE || info.height !== SIZE) throw new Error('Unexpected atlas size.');
    data.fill(0, START * SIZE * 4);
    // Skyline in pixels. A tall narrow blade can now sit beside several
    // shorter rows. Keep the six-texel gutter all the way around each job.
    const skyline = new Uint16Array(SIZE).fill(START);
    for (const j of [...this.jobs].sort((a, b) => b.h - a.h || b.w - a.w || a.id - b.id)) {
      const width = j.w + PAD * 2, height = j.h + PAD * 2;
      let bx = -1, by = SIZE + 1;
      for (let x = 0; x <= SIZE - width; ++x) {
        if (x && skyline[x - 1] === skyline[x]) continue;
        let high = skyline[x]!;
        for (let i = x + 1; i < x + width && high < by; ++i) high = Math.max(high, skyline[i]!);
        if (high < by) { bx = x; by = high; }
      }
      if (bx < 0 || by + height > SIZE) throw new Error('Market artwork exceeds reserved space at drawing ' + j.id);
      skyline.fill(by + height, bx, bx + width);
      const x = j.x = bx + PAD, y = j.y = by + PAD;
      const pixels = await paint(j.art, j.w, j.h);
      // Extend edge texels through the gutter, including alpha, for the mip chain.
      for (let v = -PAD; v < j.h + PAD; ++v) {
        const a = Math.max(0, Math.min(j.h - 1, v)) * j.w * 4, start = ((y + v) * SIZE + x) * 4;
        pixels.copy(data, start, a, a + j.w * 4);
        for (let u = 1; u <= PAD; u++) {
          pixels.copy(data, start - u * 4, a, a + 4);
          pixels.copy(data, start + (j.w - 1 + u) * 4, a + j.w * 4 - 4, a + j.w * 4);
        }
      }
    }
    for (const j of this.jobs) this.signs.rects!.push(this.page, j.x, j.y, j.w, j.h);
    console.log(`${this.jobs.length} original drawings, last row ${Math.max(...skyline)} / ${SIZE}`);
    return sharp(data, { raw }).webp({ lossless: true, effort: 4 }).toBuffer();
  }
}
