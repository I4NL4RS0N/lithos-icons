import { pick } from '../lib/shapes.mjs';

export default {
  id: 'nonprofit-institutions',
  name: 'Nonprofit Institutions',
  kind: 'industry',
  parent: 'education',
  metaphor: 'collection-jar',
  keywords: ['nonprofit', 'charity', 'foundation', 'endowment'],
  reduction: 'Every size: a charity collection jar: a narrow screw lid with a coin slot (a gap in its top edge), round shoulders out to a full-width body, and a big heart on the front. 16/20: shallow, open notch in the heart and a short slot. 24+: the lid band, slot and shoulders grow and the notch deepens. Solid: lid and jar are separate fills split by a cut; the slot is a square-bottomed notch in the lid that never cuts it through, and the heart is knocked out of the jar.',
  draw(k) {
    // A charity collection jar: slotted lid, heart on the front.
    const P = (px) => px / k.L;

    // lid band with the slot as a gap in its top edge
    const ly0 = 0;
    const lh = k.gapN(pick(k, [1.25, 1.5, 1.75, 2.5, 3.5]));
    const ly1 = ly0 + lh;
    const lx0 = pick(k, [0.2, 0.21, 0.22, 0.23, 0.24]), lx1 = 1 - lx0;
    const lr = Math.min(lh / 2, 0.06);
    const slotVis = pick(k, [2, 2.25, 2.75, 3.75, 5.5]);
    const sg = P(slotVis + k.sw) / 2;
    const lid = k.path([
      ['M', 0.5 + sg, ly0], ['H', lx1 - lr], ['Q', lx1, ly0, lx1, ly0 + lr],
      ['V', ly1 - lr], ['Q', lx1, ly1, lx1 - lr, ly1],
      ['H', lx0 + lr], ['Q', lx0, ly1, lx0, ly1 - lr],
      ['V', ly0 + lr], ['Q', lx0, ly0, lx0 + lr, ly0],
      ['H', 0.5 - sg],
    ], { snap: false });

    // jar: neck under the lid, round shoulders, straight sides, rounded base
    const nx0 = lx0 + pick(k, [0.06, 0.06, 0.05, 0.05, 0.05]);
    const bx0 = pick(k, [0.05, 0.05, 0.05, 0.06, 0.06]);
    const sh = pick(k, [0.2, 0.2, 0.19, 0.18, 0.17]); // shoulder height
    const br = pick(k, [0.14, 0.13, 0.12, 0.11, 0.1]);
    const jarPts = jarOutline(nx0, bx0, ly1, sh, br);
    const jar = k.path([...jarPts.map((p, i) => [i ? 'L' : 'M', p[0], p[1]])], { snap: false });

    // heart on the front, clear of the lid line and the base
    const g = k.gapN(pick(k, [1.25, 1.5, 1.75, 2.5, 3.5]));
    const ratio = pick(k, [0.6, 0.64, 0.7, 0.72, 0.74]); // lobe offset / radius: lower = shallower notch
    const top = ly1 + g + P(pick(k, [0, 0.25, 0.75, 1, 1.5]));
    const tip = 1 - g;
    const r = Math.min((tip - top) / 2.7, (1 - 2 * bx0 - 2 * g) / (2 * (1 + ratio)));
    const heartPts = heartPoly(0.5, top + r, r, r * ratio, top + 2.7 * r, 24);
    const heartD = k.path([...heartPts.map((p, i) => [i ? 'L' : 'M', p[0], p[1]]), ['Z']], { snap: false });

    // solid
    const lidRing = k.ring(rrectPts(lx0, ly0, lx1, ly1, lr));
    const jarRing = k.ring([[nx0, ly1 - 0.05], ...jarPts.slice(1, -1), [1 - nx0, ly1 - 0.05]]);
    const split = k.fat([[-0.2, ly1], [1.2, ly1]], k.holeW(pick(k, [1, 1.25, 1.25, 1.75, 2.5])) / 2);
    // square-bottomed notch: visible depth `sd`, never through the lid
    // (the fill's edge stroke lifts the hole's floor by half a stroke, from ly0 + sd to ly0 - sw/2 + sd)
    const sd = P(pick(k, [1, 1.25, 1.5, 2, 2.75]));
    const sx = P(slotVis + k.sw) / 2;
    const slotCut = k.ring([[0.5 - sx, ly0 - 0.3], [0.5 + sx, ly0 - 0.3], [0.5 + sx, ly0 + sd], [0.5 - sx, ly0 + sd]]);
    const heartHole = k.ring(grow(heartPts, 0.5, top + r * 1.3, P(k.sw * 0.6)));

    return {
      outline: [lid, jar, heartD],
      solid: [{ d: k.bool([lidRing, jarRing], [split, slotCut, heartHole]), fill: true }],
    };
  },
};

function qPt(p0, p1, p2, s) {
  const u = 1 - s;
  return [u * u * p0[0] + 2 * u * s * p1[0] + s * s * p2[0], u * u * p0[1] + 2 * u * s * p1[1] + s * s * p2[1]];
}

// open polyline from the left neck, round the base, to the right neck
function jarOutline(nx0, bx0, y0, sh, br, n = 10) {
  const left = [];
  // shoulder: neck (nx0, y0) curving out to (bx0, y0 + sh)
  for (let i = 0; i <= n; i++) left.push(qPt([nx0, y0], [bx0, y0], [bx0, y0 + sh], i / n));
  // base corner
  for (let i = 0; i <= n; i++) left.push(qPt([bx0, 1 - br], [bx0, 1], [bx0 + br, 1], i / n));
  const right = left.map(([x, y]) => [1 - x, y]).reverse();
  return [...left, ...right];
}

// push each point away from (cx, cy) by d: a heart grown so the solid knockout matches the outline heart
function grow(pts, cx, cy, d) {
  return pts.map(([x, y]) => {
    const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1;
    return [x + (dx / l) * d, y + (dy / l) * d];
  });
}

function rrectPts(x0, y0, x1, y1, r, n = 8) {
  const out = [];
  const corner = (cx, cy, a0) => {
    for (let i = 0; i <= n; i++) {
      const a = a0 + (i / n) * (Math.PI / 2);
      out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  };
  corner(x1 - r, y0 + r, -Math.PI / 2);
  corner(x1 - r, y1 - r, 0);
  corner(x0 + r, y1 - r, Math.PI / 2);
  corner(x0 + r, y0 + r, Math.PI);
  return out;
}

// heart from two lobes (centres cx±d, cy, radius r) joined by tangent lines to the tip (cx, tip)
function heartPoly(cx, cy, r, d, tip, n) {
  const rStart = Math.PI + Math.acos(Math.min(1, d / r)); // where the right lobe meets x = cx, upper side
  const dx = -d, dy = tip - cy;
  let rEnd = Math.atan2(dy, dx) - Math.acos(r / Math.hypot(dx, dy)); // outer tangent point
  while (rEnd < rStart) rEnd += 2 * Math.PI;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = rStart + (i / n) * (rEnd - rStart);
    pts.push([cx + d + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  pts.push([cx, tip]);
  const left = pts.slice(0, -1).map(([x, y]) => [2 * cx - x, y]).reverse();
  return [...pts, ...left];
}
