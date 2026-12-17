import { pick, circlePts } from '../lib/shapes.mjs';

// Points of an axis-aligned ellipse.
const ellPts = (cx, cy, rx, ry, n = 48) => Array.from({ length: n }, (_, i) => {
  const t = (i / n) * 2 * Math.PI;
  return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
});

export default {
  id: 'short-selling',
  name: 'Short Selling',
  kind: 'theme',
  metaphor: 'bear-head',
  keywords: ['short sellers', 'short interest', 'short squeeze', 'bearish bets', 'borrow costs'],
  reduction: 'Front-on bear head: wide round head, two small round ears, two eye dots and an oval snout that bulges below the chin, with a nose in it. 16 and 20: the nose is a short heavy dash and the snout is a little taller so it stays open. 24+: the nose is a rounded triangle. 32 and 48: inner-ear arcs added. Solid: filled head and ears with eye holes; the snout is knocked out leaving a one-stroke rim, and the nose is filled inside it.',
  draw(k) {
    const t = k.tier;
    // Head + ears + snout as one silhouette.
    const hcx = 0.5, hcy = pick(k, [0.5, 0.5, 0.51, 0.51, 0.51]);
    const hrx = 0.46, hry = pick(k, [0.35, 0.35, 0.36, 0.36, 0.36]);
    const er = pick(k, [0.15, 0.15, 0.145, 0.14, 0.14]);
    const ex = 0.2, ey = pick(k, [0.15, 0.15, 0.15, 0.15, 0.15]);
    const scy = pick(k, [0.8, 0.8, 0.81, 0.815, 0.815]);
    const srx = pick(k, [0.23, 0.22, 0.21, 0.2, 0.2]);
    const sry = pick(k, [0.18, 0.175, 0.17, 0.165, 0.165]);
    const headPts = ellPts(hcx, hcy, hrx, hry, 72);
    const snoutPts = ellPts(hcx, scy, srx, sry, 56);
    const earL = circlePts(ex, ey, er, 40), earR = circlePts(1 - ex, ey, er, 40);
    const silhouette = [k.ring(headPts), k.ring(earL), k.ring(earR), k.ring(snoutPts)];
    const head = k.bool(silhouette, []);

    // Snout's upper edge inside the face: the part of its ellipse that lies inside the head.
    const inHead = ([x, y]) => ((x - hcx) / hrx) ** 2 + ((y - hcy) / hry) ** 2 < 1;
    const topArc = Array.from({ length: 65 }, (_, i) => {
      const a = Math.PI + (i / 64) * Math.PI;
      return [hcx + srx * Math.cos(a), scy + sry * Math.sin(a)];
    }).filter(inHead);
    const snoutLine = k.poly(topArc, { closed: false, snap: false });

    // Eyes.
    const eyeY = pick(k, [0.45, 0.45, 0.45, 0.46, 0.46]);
    const eyeX = pick(k, [0.3, 0.3, 0.31, 0.32, 0.32]);
    const dot = (x, y) => k.path([['M', x - 0.004, y], ['H', x + 0.004]], { snap: false });

    // Nose near the top of the snout.
    // 16/20: the nose hangs from the snout's top edge (a thick bump), so no slot reads as a pig snout.
    const ny = t < 2 ? scy - sry + pick(k, [0.05, 0.045]) : scy - sry * pick(k, [0, 0, 0.15, 0.3, 0.3]);
    const nw = pick(k, [0.05, 0.05, 0.06, 0.06, 0.06]);
    const tri = [[hcx - nw, ny - 0.025], [hcx + nw, ny - 0.025], [hcx, ny + 0.03]];
    const nose = t < 2
      ? k.path([['M', hcx - nw, ny], ['H', hcx + nw]], { snap: false })
      : k.path([['M', ...tri[0]], ['L', ...tri[1]], ['L', ...tri[2]], ['Z']], { snap: false });

    // Inner-ear arcs (32+).
    const innerEar = (cx) => {
      const r = er * 0.5;
      return k.path([['M', cx - r, ey + r * 0.5], ['A', r, r, 0, 0, 1, cx + r, ey + r * 0.5]], { snap: false });
    };

    const outline = [head, snoutLine, dot(eyeX, eyeY), dot(1 - eyeX, eyeY), nose];
    // Mouth (32+): a short line down from the nose.
    const mouth = k.path([['M', hcx, ny + 0.03], ['V', scy + sry * 0.45]], { snap: false });
    if (t >= 3) outline.push(innerEar(ex), innerEar(1 - ex), mouth);

    // Solid: head filled; snout knocked out (its rim stays one stroke wide); nose filled inside.
    const eyeR = k.holeN(pick(k, [1.75, 2, 2.25, 2.75, 3.5])) / 2;
    const inset = 0.006;
    const solidHead = k.bool(silhouette, [
      k.ring(circlePts(eyeX, eyeY, eyeR, 24)),
      k.ring(circlePts(1 - eyeX, eyeY, eyeR, 24)),
      k.ring(ellPts(hcx, scy, srx - inset, sry - inset, 56)),
    ]);
    const noseSolid = t < 2
      ? { d: nose, fill: false }
      : { d: nose, fill: true };

    return {
      outline,
      solid: [{ d: solidHead, fill: true }, noseSolid, ...(t >= 3 ? [{ d: mouth, fill: false }] : [])],
    };
  },
};
