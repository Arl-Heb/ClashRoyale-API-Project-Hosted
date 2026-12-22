// The pieces the README pictures are built from: shapes, towers, trees, the chest and the cards.
// All drawn for this project. None of it is Supercell's artwork.

export const n = v => +(+v).toFixed(2);
export const INK = '#150a26';

// ─── Colour ───────────────────────────────────────────────────────────────────
const parts = colour => [1, 3, 5].map(i => parseInt(colour.slice(i, i + 2), 16));
const blend = (a, b, u) => '#' + parts(a).map((v, i) => Math.round(v + (parts(b)[i] - v) * u).toString(16).padStart(2, '0')).join('');
export const lighter = (colour, u) => blend(colour, '#ffffff', u);
export const darker = (colour, u) => blend(colour, '#1a0b2e', u);

// Every gradient that gets used is kept here, so a picture can list the ones it needs
const gradients = new Map();
const keep = (id, what) => { gradients.set(id, what); return `url(#${id})`; };
export const defsFor = art => {
  const ids = new Set([...art.matchAll(/url\(#(\w+)\)/g)].map(m => m[1]));
  return [...ids].map(id => gradients.get(id) ?? '').join('');
};
export const clip = (id, inside) => keep(id, `<clipPath id="${id}">${inside}</clipPath>`);
const stops = list => list.map(([at, colour, see]) => `<stop offset="${at}" stop-color="${colour}"${see === undefined ? '' : ` stop-opacity="${see}"`}/>`).join('');
const down = (id, list) => keep(id, `<linearGradient id="${id}" x2="0" y2="1">${stops(list)}</linearGradient>`);
export const ball = c => keep(`b${c.slice(1)}`, `<radialGradient id="b${c.slice(1)}" cx=".36" cy=".26" r=".85">${stops([[0, lighter(c, 0.55)], [0.4, c], [1, darker(c, 0.5)]])}</radialGradient>`);
export const bar = c => down(`v${c.slice(1)}`, [[0, lighter(c, 0.38)], [0.45, c], [1, darker(c, 0.4)]]);
const barrel = c => keep(`h${c.slice(1)}`, `<linearGradient id="h${c.slice(1)}">${stops([[0, darker(c, 0.25)], [0.3, lighter(c, 0.3)], [0.6, c], [1, darker(c, 0.45)]])}</linearGradient>`);
export const SKY = () => down('sky', [[0, '#3f9ae8'], [1, '#a5e2ff']]);
export const GOLD = () => down('gold', [[0.2, '#fff6c0'], [0.55, '#ffd23f'], [0.56, '#f7a823'], [1, '#ffcf4a']]);
const RAINBOW = () => keep('rainbow', `<linearGradient id="rainbow" x2="1" y2="1">${stops([[0, '#ff8ad8'], [0.3, '#ffe27a'], [0.55, '#7dffc0'], [0.8, '#6ac8ff'], [1, '#c78bff']])}</linearGradient>`);

// ─── Shapes ───────────────────────────────────────────────────────────────────
const extra = more => (more ? ` ${more}` : '');
export const shape = (d, fill, more) => `<path d="${d}" fill="${fill}"${extra(more)}/>`;
export const line = (d, colour, width, more) => shape(d, 'none', `stroke="${colour}" stroke-width="${n(width)}" stroke-linecap="round" stroke-linejoin="round"${extra(more)}`);
export const circle = (x, y, r, fill, more) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${extra(more)}/>`;
export const oval = (x, y, rx, ry, fill, more) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${extra(more)}/>`;
export const box = (x, y, w, h, fill, more) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${extra(more)}/>`;
export const group = (transform, what) => `<g transform="${transform}">${what}</g>`;
export const edge = (colour, width = 2.5) => `stroke="${darker(colour, 0.68)}" stroke-width="${width}" stroke-linejoin="round"`;
export const round = (d, colour, width) => shape(d, ball(colour), edge(colour, width));
export const flat = (d, colour, width) => shape(d, bar(colour), edge(colour, width));
export const range = count => Array.from({ length: count }, (_, i) => i);

// ─── Letters ──────────────────────────────────────────────────────────────────
export const MIDDLE = 'text-anchor="middle"';
const escape = words => String(words).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const text = (x, y, words, size, fill, font = 'loud', more = '') => `<text x="${n(x)}" y="${n(y)}" font-size="${n(size)}" fill="${fill}" class="${font}"${extra(more)}>${escape(words)}</text>`;
// Fat outlined letters with a shadow under them, like the game's
export const shout = (x, y, words, size, fill = '#fff', more = MIDDLE) =>
  text(x, y + size * 0.07, words, size, INK, 'loud', `${more} stroke="${INK}" stroke-width="${n(size * 0.3)}" stroke-linejoin="round"`) + text(x, y, words, size, fill, 'loud', more);

// ─── Movement ─────────────────────────────────────────────────────────────────
const clamp = u => Math.max(0, Math.min(1, u));
export const mix = (a, b, u) => a + (b - a) * u;
export const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
export const spring = u => { u = clamp(u); return 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2; };

// ─── Arena ────────────────────────────────────────────────────────────────────
export const crown = (x, y, size, c = '#f7c033') => group(`translate(${x} ${y}) scale(${size})`,
  flat('M-26 16L-32 -14L-15 -1L0 -24L15 -1L32 -14L26 16z', c, 4) + flat('M-27 14h54v11h-54z', c, 4)
  + [[0, -24, 5], [-32, -14, 4.5], [32, -14, 4.5]].map(([a, b, r]) => circle(a, b, r, ball('#fff2b0'), edge(c, 3))).join('') + circle(0, 19, 4.5, ball('#e8372c')));

export const tower = (x, y, size, flag) => group(`translate(${x} ${y}) scale(${size})`,
  oval(0, 2, 50, 13, '#1c3a10', 'opacity=".4"') + shape('M-36 0V-70H36V0Q0 14 -36 0z', barrel('#b8b2a6'), edge('#b8b2a6')) + line('M-30 -44h16M-6 -52h18M14 -30h16M-26 -20h20M4 -12h18', '#7d766c', 3)
  + shape('M-44 -66H44V-92H32v9H18v-9H-18v9h-14v-9H-44z', barrel('#cfc9bb'), edge('#b8b2a6')) + shape('M-40 -68H40V-60H-40z', bar(flag), edge(flag, 2))
  + shape('M-14 0v-22a14 14 0 0 1 28 0V4H-14z', '#4a2a14') + line('M0 -88V-130', '#5e3517', 5) + flat('M2 -130h32l-8 10 8 10H2z', flag));

export const tree = (x, y, size) => group(`translate(${n(x)} ${n(y)}) scale(${n(size)})`, box(-5, -20, 10, 20, '#7a4a20')
  + [[-14, 34], [-34, 27], [-52, 19]].map(([b, w]) => round(`M${-w} ${b}Q0 ${b + 12} ${w} ${b}L0 ${b - 34}z`, '#3f9a34', 2)).join(''));

// ─── Chest, standing on 0,0 and about 300 wide ────────────────────────────────
const plank = (x, y, w, h, c) => box(x, y, w, h, bar(c), edge(c, 2)) + line(`M${x + 10} ${n(y + h * 0.4)}h${n(w * 0.3)}M${x + w * 0.5} ${n(y + h * 0.65)}h${n(w * 0.3)}`, darker(c, 0.35), 2, 'opacity=".7"');
const strap = d => shape(d, barrel('#f2b52c'), edge('#f2b52c', 3));
const rivets = rows => rows.map(y => [-112, 112].map(x => circle(x, y, 5.5, ball('#ffdf7a'), edge('#f2b52c', 1.8))).join('')).join('');
const BODY = 'M-150 -124H150L138 -2Q136 8 124 8H-124Q-136 8 -138 -2z';
const LID = 'M-154 0V-34Q-152 -108 -72 -112H72Q152 -108 154 -34V0z';
export const chestBody = () => shape(BODY, '#3a1c0c') + `<g clip-path="${clip('body', shape(BODY, '#000'))}">${['#a9632b', '#9a5624', '#a9632b', '#8a4a1e'].map((c, i) => plank(-154, -104 + i * 29, 308, 29, c)).join('')}${box(-150, -104, 300, 20, '#1a0b2e', 'opacity=".28"')}</g>`
  + strap('M-128 -112h32v120h-32zM96 -112h32v120h-32z') + rivets([-92, -52, -10]) + flat('M-156 -130H156V-102H-156z', '#f2b52c', 3) + box(-150, -127, 300, 6, '#fff3b8', 'opacity=".75"') + flat('M-146 -4H146l-4 14H-142z', '#f2b52c', 3);
export const chestLid = () => shape(LID, '#3a1c0c') + `<g clip-path="${clip('lid', shape(LID, '#000'))}">${['#c97a38', '#b86b2e', '#a9632b', '#9a5624'].map((c, i) => plank(-156, -114 + i * 28, 312, 28, c)).join('')}${box(-156, -114, 312, 18, '#fff', 'opacity=".22"')}</g>`
  + strap('M-128 0V-88Q-122 -106 -96 -110V0zM128 0V-88Q122 -106 96 -110V0z') + rivets([-84, -46]) + flat('M-158 -22H158V5H-158z', '#f2b52c', 3) + box(-152, -19, 304, 6, '#fff3b8', 'opacity=".75"');
export const chestLock = () => flat('M-26 -22h52v34q0 16 -26 22q-26 -6 -26 -22z', '#f7c033', 3) + crown(0, 2, 0.5, '#ffe07a');
export const treasure = () => shape('M-142 4V-78H142V4z', '#3a1430') + oval(0, 2, 132, 46, '#ffcf3a') + range(15).map(i => circle(-112 + i * 16, -6 - ((i * 7) % 4) * 7, 17, ball('#f7c033'), edge('#f7c033', 2))).join('')
  + [[-66, -24, '#ff5fa8'], [4, -32, '#4fc3ff'], [70, -22, '#37d67a']].map(([x, y, c]) => round(`M${x - 15} ${y - 10}h30l9 11 -24 24 -24 -24z`, c, 2.2) + shape(`M${x - 13} ${y - 8}h26l-6 8h-14z`, '#fff', 'opacity=".5"')).join('');

// ─── Cards ────────────────────────────────────────────────────────────────────
export const drop = (x, y, size, number) => group(`translate(${x} ${y}) scale(${size})`,
  shape('M0 -26Q22 -2 20 12A20 20 0 0 1 -20 12Q-22 -2 0 -26z', ball('#d93be0'), 'stroke="#3d0a52" stroke-width="4" stroke-linejoin="round"') + oval(-8, 2, 4, 8, '#fff', 'opacity=".65" transform="rotate(20 -8 2)"') + (number === undefined ? '' : shout(0, 18, number, 25)));

// Legendary cards have six sides. `p` makes the shape that much bigger
export const outline = (legendary, p = 0) => legendary
  ? `M${-52 - p} ${-60 - p * 0.6}L0 ${-86 - p}L${52 + p} ${-60 - p * 0.6}V${60 + p * 0.6}L0 ${86 + p}L${-52 - p} ${60 + p * 0.6}z`
  : `M${-52 - p} -60q0 ${-10 - p} ${10 + p} ${-10 - p}h84q${10 + p} 0 ${10 + p} ${10 + p}v120q0 ${10 + p} ${-10 - p} ${10 + p}h-84q${-10 - p} 0 ${-10 - p} ${-10 - p}z`;

export const card = ({ legendary, frame, back, cost, portrait: [x, y, size] }, who) => {
  const inside = clip(legendary ? 'legendary' : 'card', shape(outline(legendary, -3), '#000'));
  return shape(outline(legendary, 9), INK) + shape(outline(legendary, 6), legendary ? RAINBOW() : bar(frame), 'stroke="#fff" stroke-width="1.5" stroke-opacity=".6"')
    + `<g clip-path="${inside}">${box(-60, -92, 120, 184, bar(back))}${range(10).map(i => shape('M0 0L-16 -140H16z', '#fff', `opacity=".18" transform="rotate(${i * 36})"`)).join('')}${group(`translate(${x} ${y}) scale(${size})`, who)}${shape('M-60 -92H60V-56Q0 -46 -60 -36z', '#fff', 'opacity=".14"')}</g>` + drop(-46, -66, 0.86, cost);
};
