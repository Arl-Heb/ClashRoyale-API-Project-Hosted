// The five characters. All of them come from books old enough to belong to everyone, and are
// drawn from how the books describe them. Each one stands on 0,0 and is about 190 tall.
import { INK, MIDDLE, ball, bar, box, circle, crown, darker, ease, edge, flat, group, lighter, line, mix, oval, round, shape, spring, text } from './drawings.mjs';

const LASH = '#24122f';
const SKIN = '#f3bd93';
const TWEED = '#a87a48';

// `turnOf(i)(t)` is how many seconds character i has been showing off for, or -1 when it isn't their turn.
// `wave` swings between -1 and 1 a whole number of times in the loop. `party` is 1 while everyone celebrates.
// `moves(where, what)` animates a piece: `where` gets the time and returns x, y, turn, wide, tall and see.
export const TURN = 2.4;
export const busy = (u, wait = 0.15, early = 0.3) => (u < 0 ? 0 : ease((u - wait) / 0.25) * (1 - ease((u - TURN + early) / 0.25)));

export const characters = ({ wave, turnOf, party }) => {
  const limb = (d, c, w) => line(d, darker(c, 0.68), w + 5) + line(d, c, w) + line(d, lighter(c, 0.3), w * 0.28, 'transform="translate(-2 -1)" opacity=".7"');
  const boot = (x, c, d = 1, w = 17) => round(`M${x - 7 * d} -12h${14 * d}q${w * 0.3 * d} 3 ${(w - 6) * d} 8q2 6 -3 6h${-(w + 5) * d}z`, c, 2.2);
  // eyes with a heavy top lid: open, blink, glance, laugh
  const eyes = (moves, i, at, r, skin, lid = 0, iris = '#1d1030') => {
    const blink = t => {
      const z = (t + i * 0.9) % 4.2;
      return z > 4.03 && z < 4.17;
    };
    return (
      moves(
        t => ({ see: party(t) || blink(t) ? 0 : 1 }),
        at
          .map(
            ([x, y]) =>
              oval(x, y, r * 0.88, r, '#fff', `stroke="${darker(skin, 0.35)}" stroke-width="1.1"`) +
              moves(
                t => ({ x: r * 0.22 * wave(t, 3, i) }),
                circle(x, y + r * 0.12, r * 0.5, iris) + circle(x, y + r * 0.12, r * 0.28, '#12081c') + circle(x - r * 0.16, y - r * 0.1, r * 0.16, '#fff'),
              ) +
              shape(`M${x - r} ${y - r * (0.45 - lid)}Q${x} ${y - r * (1.15 - lid * 1.6)} ${x + r} ${y - r * (0.45 - lid)}L${x + r} ${y - r * 1.15}H${x - r}z`, skin) +
              line(`M${x - r * 0.95} ${y - r * (0.42 - lid)}Q${x} ${y - r * (1.2 - lid * 1.6)} ${x + r * 0.95} ${y - r * (0.42 - lid)}`, LASH, 2.4),
          )
          .join(''),
      ) + moves(t => ({ see: party(t) || blink(t) ? 1 : 0 }), at.map(([x, y]) => line(`M${x - r} ${y + 2}Q${x} ${y - r * 0.9} ${x + r} ${y + 2}`, LASH, 3)).join(''))
    );
  };
  const brow = (d, c, w = 5) => line(d, darker(c, 0.6), w + 2.5) + line(d, c, w);
  const nod = (moves, i, y, s) => moves(t => ({ y, turn: 2.6 * wave(t, 5, i * 1.3) }), group(`translate(0 ${-y})`, s));
  const popup = (moves, i, x, y, from, til, s) =>
    moves(t => {
      const u = turnOf(i)(t) - from,
        z = spring(u / 0.22);
      return { x, y: y + 2.5 * Math.sin(t * 5), wide: z || 0.01, tall: z || 0.01, see: u > 0 && turnOf(i)(t) < til ? 1 : 0 };
    }, s);
  const plaid = (x0, x1, y0, y1, c) => {
    let s = '';
    for (let x = x0; x <= x1; x += 13) s += `M${x} ${y0}V${y1}`;
    for (let y = y0; y <= y1; y += 13) s += `M${x0} ${y}H${x1}`;
    return line(s, c, 2, 'opacity=".32"');
  };
  return [
    // Sherlock Holmes
    moves =>
      limb('M-11 -8V-46', '#4b4152', 12) +
      limb('M11 -8V-46', '#4b4152', 12) +
      boot(-11, '#3a2418', -1) +
      boot(11, '#3a2418') +
      round('M-21 -104Q-34 -70 -35 -34Q0 -26 35 -34Q34 -70 21 -104z', TWEED, 3) +
      plaid(-26, 26, -94, -38, '#5c3b1a') +
      line('M0 -98V-32', '#5c3b1a', 2.6) +
      [-62, -48].map(y => circle(6, y, 2.6, '#3a2418')).join('') +
      limb('M-24 -92Q-40 -76 -34 -56', TWEED, 12) +
      circle(-33, -51, 6.5, ball(SKIN), edge(SKIN, 2)) +
      limb('M24 -92L36 -74', TWEED, 12) +
      round('M-19 -108Q-42 -96 -42 -68Q0 -54 42 -68Q42 -96 19 -108z', '#8f6335', 3) +
      line('M-28 -98Q-31 -84 -30 -67M-14 -104Q-16 -84 -15 -62M28 -98Q31 -84 30 -67M14 -104Q16 -84 15 -62M-40 -82Q0 -68 40 -82', '#4a2d12', 2, 'opacity=".4"') +
      round('M-15 -112h30l-5 14q-10 5 -20 0z', '#e9e2d2', 2.2) +
      nod(
        moves,
        0,
        -108,
        round('M-23 -150Q-26 -118 -11 -106Q0 -99 11 -106Q26 -118 23 -150z', SKIN, 3) +
          shape('M-24 -150v20q6 -4 5 -18zM24 -150v20q-6 -4 -5 -18z', '#33221c') +
          eyes(
            moves,
            0,
            [
              [-10.5, -132],
              [10.5, -132],
            ],
            6.4,
            SKIN,
            0.06,
            '#56708c',
          ) +
          brow('M-18 -143l12 3', '#33221c', 4) +
          brow('M18 -145l-12 4', '#33221c', 4) +
          shape('M-1 -136Q9 -124 6 -119Q0 -115 -4 -119Q-3 -128 -1 -136z', ball('#eba67c'), edge('#eba67c', 1.8)) +
          line('M-7 -110Q2 -107 9 -112', '#5a1f2a', 2.6) +
          round('M-27 -148Q-28 -180 0 -182Q28 -180 27 -148z', TWEED, 3) +
          plaid(-18, 18, -176, -152, '#5c3b1a') +
          round('M-27 -154Q-44 -150 -46 -140Q-32 -141 -22 -148zM27 -154Q44 -150 46 -140Q32 -141 22 -148z', '#8f6335', 2.4) +
          flat('M-30 -152Q0 -164 30 -152v7Q0 -156 -30 -145z', '#8f6335', 2.2) +
          round('M0 -181q-13 -9 -13 0q0 6 13 0q13 6 13 0q0 -9 -13 0z', '#8f6335', 2),
      ) +
      moves(
        t => ({ x: 36, y: -74, turn: mix(26, -26, busy(turnOf(0)(t))) + busy(turnOf(0)(t)) * 4 * Math.sin(t * 5) }),
        limb('M0 0V-24', TWEED, 11) +
          line('M0 -30V-42', '#5e3517', 7) +
          circle(0, -29, 6.5, ball(SKIN), edge(SKIN, 2)) +
          circle(0, -57, 16, '#dff6ff', 'opacity=".92"') +
          moves(
            t => ({ see: busy(turnOf(0)(t)), x: 0, y: -57, turn: 26 }),
            oval(0, 0, 12, 13, '#fff', `stroke="${LASH}" stroke-width="2"`) + circle(0, 1, 7.5, '#56708c') + circle(0, 1, 4, '#12081c') + circle(-3, -3, 2.6, '#fff'),
          ) +
          circle(0, -57, 16, 'none', 'stroke="#7a4a08" stroke-width="8"') +
          circle(0, -57, 16, 'none', `stroke="#f2b52c" stroke-width="4.6"`) +
          line('M-9 -62q3 -6 8 -7', '#fff', 2.6),
      ),
    // White Rabbit
    moves => {
      const W = '#f7f5fb',
        J = '#3f74c9';
      return (
        limb('M-11 -8V-36', W, 13) +
        limb('M11 -8V-36', W, 13) +
        round('M-6 0q2 -11 -10 -12q-17 1 -19 12zM6 0q-2 -11 10 -12q17 1 19 12z', W, 2.2) +
        moves(
          t => ({ x: -34, y: -60, turn: -14 }),
          line('M0 -18V40', '#5e3517', 5) +
            round('M-5 -6L-7 26L0 46L7 26L5 -6z', '#4a9a5a', 2.4) +
            line('M0 -4V40M-3 -4L-4 26', '#2a5c36', 1.6) +
            line('M0 -18q0 -10 8 -9', '#5e3517', 5),
        ) +
        round('M-22 -96Q-34 -62 -31 -28Q0 -20 31 -28Q34 -62 22 -96z', J, 3) +
        plaid(-24, 24, -88, -32, '#fff') +
        flat('M-12 -98h24l5 60q-17 8 -34 0z', '#e8503c', 2.6) +
        [-78, -64, -50].map(y => circle(0, y, 2.8, ball('#f7c033'), edge('#f7c033', 1.4))).join('') +
        round('M-17 -100L0 -92L17 -100L12 -84L0 -92L-12 -84z', '#fff', 2) +
        limb('M-24 -86Q-40 -74 -35 -58', J, 12) +
        circle(-34, -53, 7, ball(W), edge(W, 2)) +
        limb('M24 -86L36 -66', J, 12) +
        nod(
          moves,
          1,
          -98,
          moves(t => ({ x: -9, y: -146, turn: -8 + 3 * wave(t, 8) }), round('M-9 6Q-17 -46 -3 -58Q12 -48 9 6z', W, 3) + shape('M-4 2Q-9 -36 -2 -47Q6 -38 4 2z', '#f5a5b5')) +
            moves(t => ({ x: 11, y: -146, turn: 12 + 4 * wave(t, 8, 1) }), round('M-9 6Q-12 -48 3 -58Q17 -46 9 6z', W, 3) + shape('M-4 2Q-6 -38 2 -47Q9 -36 4 2z', '#f5a5b5')) +
            round('M-27 -128Q-27 -154 0 -154T27 -128Q30 -98 0 -97T-27 -128z', W, 3) +
            shape('M-19 -111Q-18 -121 0 -120Q18 -121 19 -111Q16 -100 0 -99Q-16 -100 -19 -111z', '#fff', 'stroke="#b9b0cf" stroke-width="1.8"') +
            eyes(
              moves,
              1,
              [
                [-12, -131],
                [12, -131],
              ],
              7.6,
              '#dcd6ea',
              -0.14,
              '#c23a52',
            ) +
            brow('M-21 -144l12 -3', '#b9b0cf', 4) +
            brow('M21 -144l-12 -3', '#b9b0cf', 4) +
            shape('M-6 -119h12l-6 7z', '#f08aa0', 'stroke="#5a1f2a" stroke-width="1.6" stroke-linejoin="round"') +
            line('M0 -113v4M-7 -106Q0 -111 7 -106', '#5a1f2a', 2.4) +
            shape('M-4 -107h8v7h-8z', '#fff', `stroke="${LASH}" stroke-width="1.6"`) +
            line('M0 -107v7', LASH, 1.4) +
            line('M-19 -113l-17 -4M-19 -109l-17 3M19 -113l17 -4M19 -109l17 3', '#8d84a6', 1.6),
        ) +
        moves(
          t => ({ x: 36, y: -66, turn: mix(38, -24, busy(turnOf(1)(t))) + busy(turnOf(1)(t)) * 5 * Math.sin(t * 12) }),
          limb('M0 0V-22', J, 11) +
            circle(0, -52, 16, ball('#f2b52c'), edge('#f2b52c', 2.6)) +
            circle(0, -52, 11.5, '#fffdf2') +
            line('M0 -52V-60M0 -52L6 -49', LASH, 2.4) +
            box(-3.5, -73, 7, 6, bar('#f2b52c'), edge('#f2b52c', 1.6)) +
            circle(0, -29, 7, ball(W), edge(W, 2)),
        ) +
        line('M8 -62Q26 -44 36 -62', '#f2b52c', 2.4) +
        [1, 1, 0, 1, 1]
          .map((w, k) =>
            popup(
              moves,
              1,
              (k - 2) * 25,
              -222 - (k === 2 ? 8 : k % 2 ? 5 : 0),
              0.35 + k * 0.16,
              TURN - 0.2,
              circle(0, 0, 13, ball(w ? '#43c95c' : '#ff5a4e'), 'stroke="#150a26" stroke-width="3"') + line(w ? 'M-5 0l4 4 7 -8' : 'M-4 -4l8 8M4 -4l-8 8', '#fff', 3.6),
            ),
          )
          .join('')
      );
    },
    // Robin Hood
    moves => {
      const K = '#3f9a45';
      return (
        limb('M-11 -10V-46', '#7a5a35', 12) +
        limb('M11 -10V-46', '#7a5a35', 12) +
        round('M-18 -24h15v20q1 4 -3 4h-19q-3 -5 7 -9zM18 -24h-15v20q-1 4 3 4h19q3 -5 -7 -9z', '#5b3518', 2.2) +
        group(
          'translate(22 -96) rotate(24)',
          [-6, 0, 6].map(x => line(`M${x} 0V-34`, '#c99a5a', 3) + shape(`M${x - 4} -38l4 -5 4 5v9l-4 -4 -4 4z`, '#e8503c', 'stroke="#5a1410" stroke-width="1.3"')).join('') +
            flat('M-10 -14h20l-3 50h-14z', '#8a5427', 2.4),
        ) +
        round('M-23 -104Q-30 -70 -33 -40l9 7 8 -8 8 9 8 -9 8 9 8 -9 8 8 9 -7Q30 -70 23 -104z', K, 3) +
        line('M-20 -98L20 -58', '#6b3d18', 7) +
        flat('M-29 -64Q0 -56 29 -64v9Q0 -47 -29 -55z', '#6b3d18', 2.2) +
        box(-6, -63, 12, 11, bar('#f2b52c'), edge('#f2b52c', 2) + ' rx="2"') +
        limb('M23 -92Q40 -80 28 -62', K, 12) +
        circle(25, -58, 6.5, ball(SKIN), edge(SKIN, 2)) +
        round('M-21 -106Q0 -90 21 -106L25 -94Q0 -78 -25 -94z', '#2f7a38', 2.4) +
        nod(
          moves,
          2,
          -106,
          round('M-23 -146Q-25 -114 0 -104Q25 -114 23 -146z', SKIN, 3) +
            shape('M-24 -148v24q7 -6 6 -22zM24 -148v24q-7 -6 -6 -22z', '#8a4a1c') +
            shape('M-19 -122Q-16 -118 0 -119T19 -122Q18 -106 0 -97Q-18 -106 -19 -122z', ball('#a85a24'), edge('#a85a24', 2)) +
            shape('M-9 -114Q1 -110 10 -115Q5 -106 -1 -107Q-7 -108 -9 -114z', '#fff', 'stroke="#5a1f2a" stroke-width="1.8"') +
            eyes(
              moves,
              2,
              [
                [-10.5, -132],
                [10.5, -132],
              ],
              6.4,
              SKIN,
              -0.08,
              '#3f7a4a',
            ) +
            brow('M-18 -143l11 1', '#8a4a1c', 4) +
            brow('M18 -147l-11 4', '#8a4a1c', 4) +
            round('M-4 -124q0 -7 4 -8q5 1 5 8q-5 4 -9 0z', '#eba67c', 1.6) +
            moves(t => ({ x: 16, y: -158, turn: 6 * wave(t, 7) }), round('M0 0Q12 -34 38 -40Q36 -12 8 4z', '#e8503c', 2.4) + line('M3 0Q18 -20 33 -35', '#8a1f18', 2)) +
            round('M-31 -146Q-22 -180 6 -178Q26 -172 27 -150Q4 -160 -31 -146z', K, 3) +
            flat('M-50 -139Q-28 -158 28 -153Q33 -147 28 -143Q-16 -146 -50 -139z', '#2f7a38', 2.4),
        ) +
        moves(
          t => ({ x: -22, y: -92, turn: mix(20, 148, busy(turnOf(2)(t), 0.05)) }),
          limb('M0 0V28', K, 12) +
            line('M-22 2Q14 34 -22 66'.replace(/-22/g, '-14'), '#4a2a10', 7.5) +
            line('M-14 2Q14 34 -14 66', '#b9773a', 4) +
            line('M-14 2V66', '#fff6e0', 1.5) +
            circle(0, 34, 6.8, ball(SKIN), edge(SKIN, 2)),
        ) +
        popup(
          moves,
          2,
          20,
          -240,
          0.3,
          TURN - 0.2,
          flat('M-24 -24Q0 -17 24 -24V2Q22 22 0 30Q-22 22 -24 2z', '#4a86ec', 3.5) + shape('M0 -20Q13 -19 24 -24V2Q22 22 0 30z', '#e8503c', 'opacity=".9"') + crown(0, 2, 0.55),
        ) +
        moves(
          t => {
            const u = turnOf(2)(t),
              q = Math.min(1, Math.max(0, (u - 0.85) / 0.16));
            return {
              x: mix(-40, 18, q),
              y: mix(-130, -230, q),
              turn: 32 + (q === 1 ? 9 * Math.sin((u - 1) * 42) * Math.max(0, 1 - (u - 1) / 0.5) : 0),
              see: u > 0.6 && u < TURN - 0.2 ? 1 : 0,
            };
          },
          line('M0 0V44', '#c99a5a', 3.6) +
            shape('M0 -10l6 12h-12z', '#dfe6f5', `stroke="${LASH}" stroke-width="1.8"`) +
            shape('M-6 36l6 5 6 -5v11l-6 5 -6 -5z', '#e8503c', 'stroke="#5a1410" stroke-width="1.6"'),
        )
      );
    },
    // Cheshire Cat: everything fades but the grin
    moves => {
      const C = '#d08a45',
        S = '#7d4418',
        gone = t => {
          const u = turnOf(3)(t);
          return u < 0 ? 1 : 1 - ease((u - 0.5) / 0.45) * (1 - ease((u - 1.65) / 0.45));
        };
      return (
        moves(
          t => ({ see: gone(t) }),
          moves(
            t => ({ x: 30, y: -14, turn: 10 * wave(t, 6) }),
            line('M0 0Q44 2 40 -34Q36 -56 54 -58', darker(C, 0.68), 19) +
              line('M0 0Q44 2 40 -34Q36 -56 54 -58', C, 14) +
              line('M26 -2l3 -9M40 -20l-9 -3M37 -42l-8 2M46 -58l-4 -7', S, 5),
          ) +
            round('M-38 0Q-46 -56 0 -60Q46 -56 38 0z', C, 3) +
            shape('M-15 0Q-20 -42 0 -44Q20 -42 15 0z', '#f8e2be') +
            line('M-37 -30l13 3M-38 -16l12 1M37 -30l-13 3M38 -16l-12 1', S, 5.5) +
            round('M-28 2q-3 -17 11 -17t11 17zM6 2q-3 -17 11 -17t11 17z', '#f8e2be', 2.4) +
            nod(
              moves,
              3,
              -50,
              round('M-50 -100L-54 -140Q-34 -136 -20 -122zM50 -100L54 -140Q34 -136 20 -122z', C, 3) +
                shape('M-45 -108L-47 -130Q-36 -127 -28 -119zM45 -108L47 -130Q36 -127 28 -119z', '#f2a08a') +
                round('M-58 -80Q-58 -126 0 -126T58 -80Q56 -42 0 -40T-58 -80z', C, 3) +
                line('M0 -124V-108M-13 -122L-10 -109M13 -122L10 -109M-56 -84L-42 -81M-54 -70L-42 -71M56 -84L42 -81M54 -70L42 -71', S, 5.5) +
                shape('M-44 -66Q-20 -80 0 -76Q20 -80 44 -66Q38 -42 0 -42T-44 -66z', '#f8e2be') +
                round('M-7 -84h14l-7 8z', '#e07a86', 2) +
                line('M-46 -76l-26 -6M-46 -71l-27 3M46 -76l26 -6M46 -71l27 3', '#fff', 1.8, 'opacity=".85"'),
            ),
        ) +
        nod(
          moves,
          3,
          -50,
          eyes(
            moves,
            3,
            [
              [-20, -96],
              [20, -96],
            ],
            11.5,
            C,
            0.08,
            '#7fb02c',
          ) +
            moves(t => ({ see: gone(t) }), brow('M-34 -112l20 5', '#7d4418', 4) + brow('M34 -112l-20 5', '#7d4418', 4)) +
            shape('M-42 -72Q0 -58 42 -72Q38 -44 0 -42Q-38 -44 -42 -72z', '#fffdf4', 'stroke="#5a1f2a" stroke-width="3.2" stroke-linejoin="round"') +
            line('M-29 -66L-26 -49M-17 -63L-15 -44M-6 -62V-43M6 -62V-43M17 -63L15 -44M29 -66L26 -49', '#5a1f2a', 1.8) +
            line('M-40 -60Q0 -46 40 -60', '#5a1f2a', 1.6) +
            line('M-46 -77q3 2 4 6M46 -77q-3 2 -4 6', '#5a1f2a', 3),
        )
      );
    },
    // Frankenstein's monster, as in the 1818 book: huge, yellow skin, long black hair
    moves => {
      const Y = '#e6cf7e',
        C = '#46506e';
      return (
        limb('M-16 -10V-50', '#5b4a3a', 18) +
        limb('M16 -10V-50', '#5b4a3a', 18) +
        boot(-16, '#2e2430', -1, 24) +
        boot(16, '#2e2430', 1, 24) +
        shape(
          'M-28 -178Q-44 -150 -40 -124L-50 -104L-38 -108L-42 -88L-28 -100L-22 -90H22L28 -100L42 -88L38 -108L50 -104L40 -124Q44 -150 28 -178z',
          bar('#3b3252'),
          edge('#2a2238', 3),
        ) +
        round('M-32 -118Q-52 -108 -46 -34Q0 -24 46 -34Q52 -108 32 -118z', C, 3) +
        shape('M-15 -116L0 -62L15 -116z', bar('#d9d2c4'), edge('#d9d2c4', 2)) +
        line('M0 -62V-32', darker(C, 0.6), 2.6) +
        round('M-15 -118L-26 -100L-6 -64L0 -62zM15 -118L26 -100L6 -64L0 -62z', '#38415c', 2.2) +
        group(
          'translate(-30 -52)',
          box(-7, -7, 14, 14, '#a8622c', `stroke="${LASH}" stroke-width="1.8" transform="rotate(-8)"`) + line('M-9 -4h4M-9 3h4M5 -4h4M5 3h4', '#f8e2be', 1.8),
        ) +
        nod(
          moves,
          4,
          -116,
          round('M-27 -166Q-31 -128 -17 -117Q0 -109 17 -117Q31 -128 27 -166z', Y, 3) +
            shape(
              'M-6 -190Q-34 -190 -35 -152L-42 -118L-31 -124L-29 -108Q-21 -128 -23 -150Q-18 -164 -4 -172L-8 -162Q8 -166 12 -174Q24 -164 23 -150Q21 -128 29 -108L31 -124L42 -118L35 -152Q34 -190 4 -190L10 -198L-2 -192L-10 -199z',
              bar('#3b3252'),
              edge('#2a2238', 2.4),
            ) +
            line('M-27 -166Q-20 -180 -8 -183M-31 -148L-34 -132M30 -160Q28 -174 16 -182M31 -146L34 -132', '#8078a8', 2.6, 'opacity=".8"') +
            eyes(
              moves,
              4,
              [
                [-12, -143],
                [12, -143],
              ],
              7,
              '#cdb45f',
              0.0,
              '#8a6a2a',
            ) +
            brow('M-20 -154l12 -2', '#3b3252', 4) +
            brow('M20 -154l-12 -2', '#3b3252', 4) +
            round('M-5 -134q1 -8 5 -8q5 0 6 8q-6 4 -11 0z', '#d8bd68', 1.8) +
            line('M-9 -124Q0 -118 10 -125', '#2a1420', 3.6) +
            line('M8 -163L17 -152M8 -157l6 -5M12 -152l6 -5', '#8a3a3a', 1.8) +
            line('M-19 -131l6 5M-19 -126l5 -4', '#8a3a3a', 1.8),
        ) +
        line('M-16 -116q16 8 32 0', '#8a3a3a', 2.2) +
        limb('M-38 -104Q-56 -84 -26 -70', C, 17) +
        group(
          'translate(0 -72)',
          line('M-11 -8v-8a11 11 0 0 1 22 0v8', '#4a5270', 9) +
            line('M-11 -8v-8a11 11 0 0 1 22 0v8', '#d6dff0', 5) +
            flat('M-17 -10h34a4 4 0 0 1 4 4v20a4 4 0 0 1 -4 4h-34a4 4 0 0 1 -4 -4v-20a4 4 0 0 1 4 -4z', '#f2b52c', 2.6) +
            circle(0, 1, 4, '#5a3708') +
            box(-1.9, 2, 3.8, 9, '#5a3708', 'rx="1.5"'),
        ) +
        round('M-31 -78q18 -8 21 3q1 13 -17 13q-10 -6 -4 -16z', Y, 2.2) +
        limb('M38 -104L50 -80', C, 17) +
        moves(
          t => ({ x: 49, y: -80, turn: mix(-76, -42, busy(turnOf(4)(t))) + 0 }),
          limb('M0 0V-32', C, 15) + moves(t => ({ see: turnOf(4)(t) > 0.2 && turnOf(4)(t) < 2.15 ? 1 : 0 }), limb('M2 -44V-62', Y, 6)) + circle(0, -42, 9.5, ball(Y), edge(Y, 2.2)),
        ) +
        popup(
          moves,
          4,
          74,
          -196,
          0.5,
          2.05,
          shape('M-36 -19q36 -13 72 0q9 18 0 33q-20 7 -40 7l-22 14 6 -17q-9 -1 -16 -4q-9 -15 0 -33z', '#fff', 'stroke="#150a26" stroke-width="4" stroke-linejoin="round"') +
            text(0, 8, 'Shh!', 23, INK, 'loud', MIDDLE),
        )
      );
    },
  ];
};
