import { pick } from '../lib/shapes.mjs';

export default {
  id: 'propane-distribution',
  name: 'Natural Gas & Propane',
  kind: 'industry',
  parent: 'gas-utilities',
  metaphor: 'gas-cylinder',
  keywords: ['propane', 'LPG', 'natural gas distribution', 'gas marketers'],
  reduction: 'Every size: a domed gas cylinder with a U-shaped collar handle on top, one weld seam across the middle and a skirt foot underneath. 16 and 20: empty collar. 24+: a short valve stem stands inside the collar. Solid: body filled with the seam knocked out; collar, valve and foot stay strokes.',
  draw(k) {
    // A bottled-gas (LPG) cylinder: the delivered fuel of propane and gas marketers.
    const P = (px) => px / k.L;
    const t = k.tier;
    const x0 = 0.14, x1 = 0.86;
    const yT = pick(k, [0.27, 0.26, 0.26, 0.25, 0.25]);     // top of the dome
    const yB = 1 - P(pick(k, [2.75, 3.25, 3.5, 4.75, 7]));   // bottom of the body; foot below
    const r = pick(k, [0.24, 0.24, 0.24, 0.23, 0.22]);
    const body = k.rrect(x0, yT, x1, yB, r);

    // collar handle: a U standing on the dome
    const cx0 = pick(k, [0.31, 0.32, 0.32, 0.33, 0.34]), cx1 = 1 - cx0;
    const cr = pick(k, [0.08, 0.08, 0.08, 0.07, 0.06]);
    const yJ = yT + 0.02; // legs sink just into the dome edge
    const collar = k.path([
      ['M', cx0, yJ], ['V', cr], ['Q', cx0, 0, cx0 + cr, 0],
      ['H', cx1 - cr], ['Q', cx1, 0, cx1, cr], ['V', yJ],
    ], { snap: false });

    // skirt foot
    const fx0 = pick(k, [0.27, 0.27, 0.26, 0.26, 0.26]), fx1 = 1 - fx0;
    const fi = pick(k, [0.04, 0.04, 0.04, 0.035, 0.03]);
    const foot = k.path([['M', fx0 + fi, yB - 0.02], ['L', fx0, 1], ['H', fx1], ['L', fx1 - fi, yB - 0.02]], { snap: false });

    // weld seam
    const yS = (yT + yB) / 2;
    const sx0 = x0 + pick(k, [0.15, 0.14, 0.13, 0.12, 0.12]), sx1 = 1 - (sx0);
    const seam = k.path([['M', sx0, yS], ['H', sx1]], { snap: false });

    // valve stem inside the collar (24+)
    const extra = [];
    if (t >= 2) {
      const vTop = pick(k, [0, 0, 0.15, 0.14, 0.13]);
      extra.push(k.path([['M', 0.5, yT], ['V', vTop]], { snap: false }));
    }

    const seamHole = k.capsule(sx0, yS, sx1, yS, k.holeW(pick(k, [1.25, 1.5, 1.5, 2, 3])));
    return {
      outline: [body, collar, foot, seam, ...extra],
      solid: [
        { d: body + ' ' + seamHole, fill: true },
        { d: collar, fill: false },
        { d: foot, fill: false },
        ...extra.map((d) => ({ d, fill: false })),
      ],
    };
  },
};
