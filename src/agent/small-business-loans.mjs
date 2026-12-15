import { pick } from '../lib/shapes.mjs';

export default {
  id: 'small-business-loans',
  name: 'Small Business Loans',
  kind: 'industry',
  parent: 'loans',
  metaphor: 'hanging-sign',
  keywords: ['small business loans', 'SBA lending', 'SME loans'],
  reduction: 'Every size: a wall line on the left, a bracket arm across the top and a landscape shop board hung from it on two chains. 16: no brace. 20+: a diagonal brace under the arm. Lettering on the board is blank lines, never text: 16: one short line; 20: one line; 24+: a long line over a shorter one. Solid: board filled with one capsule knockout for the lettering, wall, arm, brace and chains stay strokes.',
  draw(k) {
    // A shop's hanging bracket sign: the corner shop, café or workshop a small business loan funds.
    const P = (px) => px / k.L;
    const t = k.tier;

    const wx = 0.03;                                                  // wall
    const ay = pick(k, [0.05, 0.05, 0.05, 0.05, 0.05]);               // bracket arm
    const bx0 = pick(k, [0.22, 0.26, 0.28, 0.28, 0.28]);              // board
    const bx1 = 0.97;
    const by0 = pick(k, [0.38, 0.38, 0.38, 0.38, 0.38]);
    const by1 = pick(k, [0.9, 0.9, 0.88, 0.88, 0.88]);
    const br = pick(k, [0.1, 0.1, 0.1, 0.09, 0.08]);
    const inset = pick(k, [0.14, 0.14, 0.14, 0.13, 0.13]);
    const c0 = bx0 + inset, c1 = bx1 - inset;                         // chain x

    const frame = k.path([['M', wx, 1], ['V', ay], ['H', bx1]], { snap: false });
    const chains = k.path([['M', c0, ay], ['V', by0], ['M', c1, ay], ['V', by0]], { snap: false });
    const board = k.rrect(bx0, by0, bx1, by1, br);
    const strokes = [frame, chains];
    if (t >= 1) {
      const bs = pick(k, [0, 0.3, 0.3, 0.3, 0.3]);
      strokes.push(k.path([['M', wx, ay + bs], ['L', wx + bs, ay]], { snap: false }));
    }

    // lettering: blank lines standing in for the shop name (no text)
    const cy = (by0 + by1) / 2;
    const lx0 = bx0 + pick(k, [0.2, 0.16, 0.16, 0.15, 0.15]);
    const lx1 = bx1 - pick(k, [0.2, 0.16, 0.16, 0.15, 0.15]);
    const outline = [...strokes, board];
    let boardSolid = board;
    {
      if (t >= 2) {
        const d = k.gapN(pick(k, [0, 0, 1.5, 2, 3])) / 2;
        const sx = pick(k, [0, 0, 0.12, 0.12, 0.12]);
        outline.push(k.path([['M', lx0, cy - d], ['H', lx1], ['M', lx0 + sx, cy + d], ['H', lx1 - sx]], { snap: false }));
      } else {
        outline.push(k.path([['M', lx0, cy], ['H', lx1]], { snap: false }));
      }
      boardSolid += ' ' + k.capsule(lx0, cy, lx1, cy, k.holeW(pick(k, [1.25, 1.25, 1.5, 2, 3])));
    }
    const solid = [{ d: boardSolid, fill: true }, ...strokes.map((d) => ({ d, fill: false }))];
    return { outline, solid };
  },
};
