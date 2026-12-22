// Draws the arena at the top of the README, and writes the five cards under it.
// Run with: node scripts/readme.mjs
// GitHub doesn't run scripts in a README, so everything moves with CSS animation inside a picture.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import * as draw from './readme/drawings.mjs';
import { TURN, busy, characters } from './readme/characters.mjs';

const { INK, MIDDLE, GOLD, SKY, ball, bar, box, circle, clip, crown, drop, ease, edge, group, line, mix, n, outline, oval, range, shape, shout, spring, text } = draw;
const LIVE = 'https://alex-arleia-assignment.vercel.app';
mkdirSync('readme', { recursive: true });
const font = name => readFileSync(`scripts/readme/${name}.woff2`).toString('base64');
const FONTS = `@font-face{font-family:'Hub Loud';src:url(data:font/woff2;base64,${font('titan-one')}) format('woff2')}@font-face{font-family:'Hub Plain';src:url(data:font/woff2;base64,${font('signika')}) format('woff2')}
.loud{font-family:'Hub Loud','Arial Black',sans-serif}.plain{font-family:'Hub Plain',Arial,sans-serif;font-weight:700}`;
const STILL = '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';

const CARDS = [
  { file: 'sherlock', name: 'Sherlock Holmes', job: 'Look up a player', says: 'Looks up any player by their tag.', cost: 1, frame: '#8fb7e6', back: '#7fb4f0', portrait: [0, 152, 1.08], page: 'player.html',
    list: ['Trophies, and their best', 'Wins, losses, 3 crowns', 'Cards donated', 'Their clan and arena'],
    more: 'Type in a player tag, with or without the #. If the tag looks wrong, it tells you before it searches.' },
  { file: 'white-rabbit', name: 'White Rabbit', job: 'Check recent games', says: 'Keeps time on your last 5 games.', cost: 2, frame: '#ff9a2e', back: '#ffc15e', portrait: [0, 118, 0.88], page: 'matches.html',
    list: ['Win rate', 'Wins and 3 crown wins', 'Last 5 games in a row', 'The score of each match'],
    more: 'It reads your battle log, works out how you have been going, and lines up your last five games from oldest to newest.' },
  { file: 'robin-hood', name: 'Robin Hood', job: 'Find a clan', says: 'Tracks down clans by name or country.', cost: 2, frame: '#c04df0', back: '#c08cf5', portrait: [4, 150, 1.08], page: 'clans.html',
    list: ['Search a name or a tag', 'Pick from 45 countries', 'Members and score', 'Trophies you need to join'],
    more: 'Tags start with a #, and names work best with more than one word. If nothing matches, it tries again with shorter spellings. Each clan links to its page on RoyaleAPI.' },
  { file: 'cheshire-cat', name: 'Cheshire Cat', job: 'Change how it looks', says: 'Dark, light, loud or quiet. You pick.', cost: 3, legendary: true, back: '#7fd0ff', portrait: [0, 86, 0.82], page: 'settings.html',
    list: ['Dark or light theme', 'Sounds on or off', 'Text up to twice as big', 'Remembered next time'],
    more: 'The settings are saved in your browser, so every page opens the way you left it.' },
  { file: 'monster', name: "Frankenstein's monster", job: 'Guard the API key', says: 'Guards the API key. Never blabs.', cost: 2, frame: '#ffcf33', back: '#ffd76a', portrait: [0, 142, 0.98],
    list: ['The key stays hidden', 'Only lookups we use', 'Turns away bad tags', 'Reuses answers for 1 min'],
    more: 'Every request goes through [`api/royale.js`](api/royale.js), which adds the key where nobody can see it. `npm test` checks that it still behaves (Node 20 or newer).' },
];

// ─── Animation ────────────────────────────────────────────────────────────────
// Turns "where is it at time t" into CSS keyframes, leaving out the ones a straight line would cover
const STEP = 0.04;
const KEYS = ['x', 'y', 'turn', 'wide', 'tall', 'see'];
const REST = [0, 0, 0, 1, 1, 1];
const CLOSE = [0.35, 0.35, 0.35, 0.006, 0.006, 0.03];
const css = ([x, y, turn, wide, tall, see]) => `transform:translate(${n(x)}px,${n(y)}px) rotate(${n(turn)}deg) scale(${n(wide)},${n(tall)});opacity:${n(see)}`;

function animator(length, still) {
  const rules = [];
  const moves = (where, what) => {
    const name = `m${rules.length}`;
    const pose = t => { const p = where(t); return KEYS.map((key, i) => +(p[key] ?? REST[i])); };
    const count = Math.round(length / STEP);
    const list = range(count + 1).map(i => pose(Math.min(i * STEP, length - 0.0001)));
    // Nobody sees where a hidden piece is, so it waits where it's needed next
    for (let i = count - 1; i >= 0; i--) if (list[i][5] === 0) list[i] = [...list[i + 1].slice(0, 5), 0];
    const kept = [0];
    while (kept.at(-1) < count) {
      const from = kept.at(-1);
      let to = from + 1;
      const straight = end => range(end - from - 1).every(k => list[from + 1 + k].every((v, i) => Math.abs(v - mix(list[from][i], list[end][i], (k + 1) / (end - from))) <= CLOSE[i]));
      while (to < count && straight(to + 1)) to += 1;
      kept.push(to);
    }
    if (kept.length === 2 && css(list[0]) === css(list[count])) { rules.push(''); return list[0][5] === 0 ? '' : `<g style="${css(list[0])}">${what}</g>`; }
    rules.push(`.${name}{${css(pose(still))};animation:${name} ${length}s linear infinite}@keyframes ${name}{${kept.map(i => `${n(i / count * 100)}%{${css(list[i])}}`).join('')}}`);
    return `<g class="${name}">${what}</g>`;
  };
  return { moves, styles: () => rules.filter(Boolean).join('\n') };
}
const frozen = characters({ wave: () => 0, turnOf: () => () => -1, party: () => 0 });
const placed = (where, what) => { const p = where(1); return p.see === 0 ? '' : group(`translate(${n(p.x ?? 0)} ${n(p.y ?? 0)}) rotate(${n(p.turn ?? 0)}) scale(${n(p.wide ?? 1)} ${n(p.tall ?? 1)})`, what); };
const portrait = i => frozen[i](placed);

function picture({ w, h, title, art, styles = '', corner = 16 }) {
  const all = `<g clip-path="${clip('corners', box(0, 0, w, h, '#000', `rx="${corner}"`))}">${art}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">
<title>${title}</title>
<style>${FONTS}
${styles}
${STILL}</style>
<defs>${draw.defsFor(all)}</defs>
${all}
</svg>
`.replace(/-?\d*\.\d{3,}/g, v => String(n(v)));
}

// ─── The arena ────────────────────────────────────────────────────────────────
function arena({ w, cx, ground, bottom, bridge, tile, columns }, moves, length) {
  const wall = ground - 104;
  const river = ground - 38;
  const rows = 8;
  const rowAt = k => ground + (bottom - ground) * (k / rows) ** 1.25;
  const tileAt = y => mix(tile, tile * 1.75, (y - ground) / (bottom - ground));
  const row = r => {
    const [top, low] = [rowAt(r), rowAt(r + 1)];
    const light = range(columns + 8).map(q => q - 4).filter(q => (q + r) % 2 === 0).map(q => q - columns / 2);
    return box(0, top, w, low - top + 0.5, '#7fc03f') + shape(light.map(i => `M${n(cx + i * tileAt(top))} ${n(top)}h${n(tileAt(top))}L${n(cx + (i + 1) * tileAt(low))} ${n(low + 0.5)}h${n(-tileAt(low))}z`).join(''), '#92cf4c');
  };
  const crossing = x => shape(`M${x - 32} ${river - 8}H${x + 32}L${x + 38} ${river + 48}H${x - 38}z`, bar('#b0713a'), edge('#8a5427')) + line(range(5).map(i => `M${x - 32 - i} ${river + 2 + i * 10}h${64 + i * 2}`).join(''), '#6b3d18', 2.5)
    + line(`M${x - 33} ${river - 8}L${x - 39} ${river + 48}M${x + 33} ${river - 8}L${x + 39} ${river + 48}`, '#dba05c', 6);
  return box(0, 0, w, ground, SKY()) + range(Math.ceil(w / 70) + 1).map(i => draw.tree(i * 70 + ((i * 37) % 30) - 10, wall + 6, 1.15 + ((i * 13) % 5) * 0.08)).join('')
    + box(0, wall, w, 34, bar('#a89f90')) + range(Math.ceil(w / 44) + 1).map(i => box(i * 44 - 8, wall - 12, 26, 16, bar('#c4bcab'), edge('#a89f90', 2))).join('') + box(0, wall + 32, w, 5, '#4a4438', 'opacity=".5"')
    + box(0, wall + 36, w, 30, '#79b83c') + box(0, river, w, 40, bar('#2f9fe0')) + line(`M0 ${river + 1}H${w}`, '#d9c48a', 5) + line(`M0 ${river + 39}H${w}`, '#e6d39c', 6)
    + moves(t => ({ x: t / length * 180 }), line(range(Math.ceil(w / 90) + 3).map(i => `M${(i - 2) * 90} ${river + 13 + (i % 2) * 13}h26`).join(''), '#bfeaff', 3.5))
    + range(rows).map(row).join('') + bridge.map(crossing).join('') + bridge.map((x, i) => draw.tower(x, river - 10, 0.72, i ? '#2f78e8' : '#e8372c')).join('');
}
const night = (w, h, ground, moon) => box(0, 0, w, h, '#1b1466', 'opacity=".62"') + range(Math.round(w / 24)).map(i => circle((i * 97.3) % w, 8 + ((i * 53) % (ground - 120)), 1.6 + (i % 3) * 0.8, '#fff6c8')).join('')
  + shape(`M${moon[0]} ${moon[1]}a26 26 0 1 0 20 34a22 22 0 0 1 -20 -34z`, '#fff6c8');
const nightfall = u => (u < 0 ? 0 : ease((u - 0.45) / 0.4) * (1 - ease((u - 1.75) / 0.4)));
const spotlight = size => oval(0, 0, 62 * size, 17 * size, '#fff6a8', 'opacity=".85" stroke="#fff" stroke-width="3"');
const hop = (i, u) => (u > 0.05 && u < 0.5 ? Math.sin((u - 0.05) / 0.45 * Math.PI) * 26 : i === 1 && u > 1.2 && u < 1.6 ? Math.sin((u - 1.2) / 0.4 * Math.PI) * 16 : 0);

// ─── The big picture ──────────────────────────────────────────────────────────
// Everyone takes a turn, then the chest opens
const FIRST = 1;
const OPEN = FIRST + TURN * CARDS.length + 0.15;
const SHUT = OPEN + 2.55;
const LENGTH = 16.8;
const turnOf = i => t => { const u = t - FIRST - i * TURN; return u >= 0 && u < TURN ? u : -1; };
const party = t => (t > OPEN + 0.1 && t < SHUT ? 1 : 0);
const wave = (t, times, late = 0) => Math.sin(2 * Math.PI * times * t / LENGTH + late);

function hero(o) {
  const { w, h, cx, bottom, chest: [chestX, chestY, chestSize] } = o;
  const { moves, styles } = animator(LENGTH, OPEN + 1.1);
  const people = characters({ wave, turnOf, party });

  // The chest naps, wakes up to watch, and opens at the end
  const awake = t => ease((t - 0.55) / 0.35) * (1 - ease((t - SHUT - 0.35) / 0.5));
  const open = t => spring((t - OPEN) / 0.3) * (1 - ease((t - SHUT) / 0.22));
  const looking = t => { const i = Math.floor((t - FIRST) / TURN); return i >= 0 && i < CARDS.length ? Math.sign(o.stand[i][0] - chestX) * 7 * busy(turnOf(i)(t)) : 0; };
  const squash = t => {
    let q = 1 + 0.012 * wave(t, 6);
    if (t >= OPEN && t < OPEN + 0.5) q = 1 + 0.15 * Math.cos((t - OPEN) * 16) * (1 - (t - OPEN) / 0.5);
    if (t > SHUT + 0.15 && t < SHUT + 0.5) q = 1 - 0.1 * Math.sin((t - SHUT - 0.15) / 0.35 * Math.PI);
    const excited = t > OPEN - 0.6 && t < OPEN ? (t - OPEN + 0.6) / 0.6 : 0;
    return { turn: 4 * excited * Math.sin(t * 38), wide: 2 - q, tall: q };
  };
  const EYES = [-46, 46];
  const face = moves(t => ({ x: looking(t), y: -54, see: awake(t) > 0.5 ? 1 : 0 }), EYES.map(x => circle(x, 0, 25, '#fff') + circle(x, 3, 12.5, '#1d1030') + circle(x - 4.5, -2, 4.2, '#fff')).join(''))
    + moves(t => ({ see: awake(t) > 0.5 ? 0 : 1 }), EYES.map(x => circle(x, -54, 25, bar('#a9632b')) + line(`M${x - 24} -48Q${x} -36 ${x + 24} -48`, '#3a1c0c', 5)).join(''))
    + EYES.map(x => circle(x, -54, 28, 'none', 'stroke="#5a3410" stroke-width="9"') + circle(x, -54, 28, 'none', 'stroke="#f2b52c" stroke-width="5"')).join('');
  const rays = moves(t => { const k = party(t) * ease((t - OPEN) / 0.3); return { turn: t * 20, wide: k || 0.01, tall: k || 0.01, see: k * 0.8 }; }, range(12).map(i => shape('M0 0L-34 -330H34z', i % 2 ? '#fff' : '#ffe98a', `opacity=".5" transform="rotate(${i * 30})"`)).join(''));
  const chest = oval(chestX, chestY + 5, 172 * chestSize, 19, '#1c3a10', 'opacity=".4"') + group(`translate(${chestX} ${chestY - 60})`, rays)
    + group(`translate(${chestX} ${chestY}) scale(${chestSize})`, moves(squash, moves(t => ({ y: -122, tall: Math.max(0.01, open(t)), see: open(t) > 0.02 ? 1 : 0 }), draw.treasure()) + draw.chestBody()
      + moves(t => ({ y: -126 - 74 * Math.max(0, open(t)) }), draw.chestLid() + face) + moves(t => ({ y: -114, see: open(t) > 0.05 ? 0 : 1 }), draw.chestLock())))
    + range(3).map(i => moves(t => { const u = ((t + i * 1.4 / 3) % 1.4) / 1.4; return { x: chestX + 118 * chestSize + u * 34, y: chestY - 215 * chestSize - u * 46, wide: 0.6 + u * 0.6, tall: 0.6 + u * 0.6, see: awake(t) < 0.5 ? Math.sin(u * Math.PI) : 0 }; }, shout(0, 0, 'z', 30))).join('');

  // Whoever stands furthest back is drawn first
  const crowd = range(CARDS.length).sort((a, b) => o.stand[a][1] - o.stand[b][1]).map(i => {
    const [x, y, size] = o.stand[i];
    const turn = turnOf(i);
    const height = t => (party(t) ? Math.abs(Math.sin((t - OPEN - 0.1) * Math.PI / 0.51)) * (16 + i * 3) : hop(i, turn(t)));
    return moves(t => ({ x, y: y + 2, see: busy(turn(t), 0) }), spotlight(size)) + moves(t => { const k = size * (1 - height(t) / 70); return { x, y: y + 1, wide: k, tall: k }; }, oval(0, 0, 40, 9, '#1c3a10', 'opacity=".4"'))
      + moves(t => {
        const u = turn(t);
        const bigger = size * (1 + 0.17 * busy(u, 0));
        const q = 1 + 0.018 * wave(t, 8, i) - (u >= 0.5 && u < 0.72 ? 0.1 * Math.sin((u - 0.5) / 0.22 * Math.PI) : 0);
        return { x, y: y - height(t), wide: bigger * (2 - q), tall: bigger * q };
      }, people[i](moves));
  }).join('');

  // Your hand, and the elixir that fills up as they're played
  const hand = o.hand;
  const diamonds = `<g clip-path="${clip('tray', box(0, bottom, w, h - bottom, '#000'))}">${shape(range(Math.ceil(w / 40) + 1).map(a => range(Math.ceil((h - bottom) / 40) + 1).map(b => `M${a * 40} ${bottom + b * 40 - 20}l20 20 -20 20 -20 -20z`).join('')).join(''), '#4b86f0', 'opacity=".28"')}</g>`;
  const cards = CARDS.map((c, i) => group(`translate(${cx + (i - 2) * hand.gap} ${hand.y}) scale(${hand.size})`, moves(t => { const k = busy(turnOf(i)(t), 0); return { y: -19 * k, wide: 1 + 0.1 * k, tall: 1 + 0.1 * k }; },
    moves(t => ({ see: busy(turnOf(i)(t), 0) }), shape(outline(c.legendary, 15), '#fff6a8')) + draw.card(c, portrait(i))))).join('');
  const { x: ex, y: ey, w: ew } = o.elixir;
  const paid = i => FIRST + i * TURN + 0.5;
  const total = k => CARDS.slice(0, k).reduce((sum, c) => sum + c.cost, 0);
  const level = t => CARDS.reduce((sum, c, i) => sum + c.cost * ease((t - paid(i)) / 0.35), 0) * (1 - ease((t - SHUT) / 0.5)) / 10;
  const elixir = box(ex - 4, ey - 4, ew + 8, 34, INK, 'rx="10"') + box(ex, ey, ew, 26, '#3a1450', 'rx="7"') + `<g clip-path="${clip('elixir', box(ex, ey, ew, 26, '#000', 'rx="7"'))}">${moves(t => ({ x: ex, y: ey, wide: level(t) || 0.001 }), box(0, 0, ew, 26, bar('#d93be0')))}${box(ex, ey + 3, ew, 6, '#fff', 'opacity=".35"')}</g>`
    + range(9).map(i => box(ex + ew * (i + 1) / 10 - 1.5, ey, 3, 26, INK, 'opacity=".55"')).join('') + drop(ex - 6, ey + 10, 1.05)
    + range(CARDS.length + 1).map(k => {
      const [from, to] = [k ? paid(k - 1) + 0.15 : -1, k < CARDS.length ? paid(k) + 0.15 : SHUT + 0.25];
      return moves(t => ({ see: (t >= from && t < to) || (k === 0 && t >= SHUT + 0.25) ? 1 : 0 }), shout(ex - 6, ey + 22, total(k), 25));
    }).join('');

  const crowns = [-1, 0, 1].map((d, i) => moves(t => { const from = OPEN + 0.15 + i * 0.2; const k = spring((t - from) / 0.3); return { x: cx + d * 104, y: o.crownY - (d ? 0 : 12), turn: d * 10, wide: k || 0.01, tall: k || 0.01, see: t > from && t < SHUT ? 1 : 0 }; }, crown(0, 0, d ? 1.25 : 1.6))).join('');
  const captions = CARDS.map((c, i) => {
    const appear = (y, wait) => t => { const u = turnOf(i)(t) - wait; const k = spring(u / 0.22) || 0.01; return { x: cx, y, wide: k, tall: k, see: u > 0 && u < TURN - 0.12 - wait ? 1 : 0 }; };
    const wide = o.saysW / 2;
    return moves(appear(o.nameY, 0.12), shout(0, 0, c.name, 36)) + moves(appear(o.nameY + 34, 0.22), box(-wide, -24, wide * 2, 48, INK, 'rx="24"') + box(-wide + 4, -20, wide * 2 - 8, 40, '#fff', 'rx="20"') + text(0, 8.5, c.says, 26, '#1d1030', 'plain', MIDDLE));
  }).join('');

  const art = arena(o, moves, LENGTH) + moves(t => ({ see: nightfall(turnOf(3)(t)) }), night(w, bottom, o.ground, o.moon)) + chest + crowd
    + box(0, bottom, w, h - bottom, bar('#2456c9')) + diamonds + box(0, bottom, w, 7, bar('#c9d3ea')) + box(0, bottom + 7, w, 5, INK, 'opacity=".35"') + cards + elixir + crowns + captions + shout(cx, o.titleY, 'CLASH HUB', o.title, GOLD());
  return picture({ w, h, art, styles: styles(), title: `Clash Hub: five storybook characters around a treasure chest in a game arena. ${CARDS.map(c => `${c.name}: ${c.says}`).join(' ')}` });
}

// ─── One card at a time ───────────────────────────────────────────────────────
function closeUp(i) {
  const c = CARDS[i];
  const [w, h, length, start] = [560, 400, 4.2, 0.7];
  const { moves, styles } = animator(length, start + 1.4);
  const turn = t => (t >= start && t < start + TURN ? t - start : -1);
  const slow = (t, times, late = 0) => Math.sin(2 * Math.PI * Math.max(1, Math.round(times / 4)) * t / length + late);
  const who = characters({ wave: slow, turnOf: k => t => (k === i ? turn(t) : -1), party: () => 0 })[i];
  const [x, size] = [[128, 1.3], [128, 1.3], [128, 1.3], [128, 1.4], [114, 1.2]][i];
  const art = arena({ w, cx: 280, ground: 214, bottom: h, bridge: [56, 504], tile: 64, columns: 9 }, moves, length) + (i === 3 ? moves(t => ({ see: nightfall(turn(t)) }), night(w, h, 214, [520, 20])) : '')
    + group(`translate(${x} 366)`, spotlight(size) + moves(t => { const k = size * (1 - hop(i, turn(t)) / 70); return { wide: k, tall: k }; }, oval(0, 0, 40, 9, '#1c3a10', 'opacity=".4"')) + moves(t => ({ y: -hop(i, turn(t)), wide: size, tall: size }), who(moves)))
    + group('translate(252 88)', box(-5, -5, 300, 268, INK, 'rx="20"') + box(0, 0, 290, 258, bar('#2456c9'), 'rx="16"') + box(10, 58, 270, 190, '#f4f6ff', 'rx="11"') + shout(145, 40, c.job, 24)
      + c.list.map((words, k) => {
        const from = start + 0.25 + k * 0.25;
        return group(`translate(34 ${84 + k * 45})`, circle(0, 0, 13, '#d5dcef') + moves(t => { const z = spring((t - from) / 0.22) || 0.01; return { wide: z, tall: z, see: t > from && t < length - 0.1 ? 1 : 0 }; }, circle(0, 0, 13, ball('#43c95c'), `stroke="${INK}" stroke-width="2.5"`) + line('M-5 0l4 4 7 -8', '#fff', 3.6)) + text(22, 7, words, 20, '#1d1030', 'plain'));
      }).join(''));
  return picture({ w, h, art, styles: styles(), title: `${c.name}. ${c.list.join('. ')}.` });
}

function button(i) {
  const c = CARDS[i];
  const [x, y, size] = c.portrait;
  const face = clip('face', box(14, 10, 64, 56, '#000', 'rx="9"'));
  const art = box(2, 4, 376, 78, INK, 'rx="17"') + box(6, 6, 368, 68, bar(c.frame ?? '#4fc3d9'), 'rx="13"') + box(10, 9, 360, 24, '#fff', 'rx="10" opacity=".22"') + box(12, 8, 68, 60, INK, 'rx="11"')
    + `<g clip-path="${face}">${box(14, 10, 64, 56, bar(c.back))}${group(`translate(${n(46 + x * 0.6)} ${n(48 + y * 0.56)}) scale(${n(size * 0.56)})`, portrait(i))}</g>`
    + shout(92, 37, c.job, 21, '#fff', '') + text(92, 60, c.name, 17, INK, 'plain') + line('M346 37l8 8 8 -8', INK, 9) + line('M346 37l8 8 8 -8', '#fff', 4.5);
  return picture({ w: 380, h: 84, art, title: `${c.job}: ${c.name}`, corner: 0 });
}

const sizes = {
  arena: { w: 1000, h: 722, cx: 500, ground: 306, bottom: 526, bridge: [90, 910], tile: 74, columns: 14, chest: [500, 402, 0.6], stand: [[290, 426, 0.88], [118, 504, 0.98], [882, 504, 0.98], [500, 514, 0.9], [710, 426, 0.88]],
    hand: { gap: 170, y: 604, size: 0.84 }, elixir: { x: 170, y: 684, w: 680 }, titleY: 66, title: 62, nameY: 120, saysW: 486, crownY: 150, moon: [930, 40] },
  'm-arena': { w: 640, h: 780, cx: 320, ground: 306, bottom: 584, bridge: [95, 545], tile: 64, columns: 10, chest: [320, 424, 0.55], stand: [[166, 440, 0.84], [84, 566, 0.94], [556, 566, 0.94], [320, 570, 0.98], [482, 440, 0.84]],
    hand: { gap: 120, y: 663, size: 0.84 }, elixir: { x: 62, y: 738, w: 530 }, titleY: 66, title: 60, nameY: 120, saysW: 486, crownY: 150, moon: [590, 40] },
};
for (const [name, size] of Object.entries(sizes)) writeFileSync(`readme/${name}.svg`, hero(size));
CARDS.forEach((c, i) => {
  writeFileSync(`readme/${c.file}.svg`, closeUp(i));
  writeFileSync(`readme/${c.file}-button.svg`, button(i));
});

// ─── The cards in the README ──────────────────────────────────────────────────
const folds = CARDS.map(c => `<details>
<summary><picture><img src="./readme/${c.file}-button.svg" height="66" align="middle" alt="${c.job}"></picture></summary>
<br>

<picture><img src="./readme/${c.file}.svg" width="560" alt="${c.name} next to a list. ${c.list.join('. ')}."></picture>

${c.more}${c.page ? ` [Try it](${LIVE}/${c.page}).` : ''}

</details>
`).join('\n');
const readme = readFileSync('README.md', 'utf8');
const [START, END] = ['<!-- cards: written by scripts/readme.mjs -->', '<!-- end of cards -->'];
if (!readme.includes(START) || !readme.includes(END)) throw new Error('README.md is missing the cards markers');
writeFileSync('README.md', `${readme.split(START)[0]}${START}\n${folds}${END}${readme.split(END)[1]}`);
