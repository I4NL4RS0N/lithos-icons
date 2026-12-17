import { pick } from '../lib/shapes.mjs';

export default {
  id: 'winter-energy-demand',
  name: 'Winter Energy Demand',
  kind: 'theme',
  metaphor: 'radiator',
  keywords: ['cold winter', 'heating demand', 'coal supply', 'LNG demand', 'seasonal energy'],
  reduction: 'Column heating radiator on two feet: one silhouette with a rounded cap on the top and bottom of every column, columns split by lines (outline) or slots (solid). 16 and 20: three columns. 24 and 32: four columns. 48: five columns.',
  draw(k) {
    const n = pick(k, [3, 3, 4, 4, 5]);
    const x0 = 0.03, x1 = 0.97;
    const cw = (x1 - x0) / n;
    const rx = cw / 2;
    const e = pick(k, [0.1, 0.1, 0.085, 0.08, 0.07]);   // cap height
    const y0 = 0.0, y1 = pick(k, [0.8, 0.8, 0.82, 0.83, 0.84]);
    const xs = Array.from({ length: n + 1 }, (_, i) => x0 + i * cw);

    // Outer silhouette: scalloped top and bottom, straight sides.
    const cmds = [['M', x0, y1 - e], ['V', y0 + e]];
    for (let i = 1; i <= n; i++) cmds.push(['A', rx, e, 0, 0, 1, xs[i], y0 + e]);
    cmds.push(['V', y1 - e]);
    for (let i = n - 1; i >= 0; i--) cmds.push(['A', rx, e, 0, 0, 1, xs[i], y1 - e]);
    cmds.push(['Z']);
    const body = k.path(cmds, { snap: false });

    // Column dividers (outline) meet the notches between caps.
    const dividers = [];
    for (let i = 1; i < n; i++) dividers.push(k.path([['M', xs[i], y0 + e], ['V', y1 - e]], { snap: false }));

    // Feet under the outer columns.
    const fx = [x0 + rx, x1 - rx];
    const feet = fx.map((x) => k.path([['M', x, y1], ['V', 1]], { snap: false }));

    // Solid: slots between columns, kept inside the body.
    const hw = k.holeW(pick(k, [1.5, 1.5, 1.5, 2, 2.5]));
    const inset = e + pick(k, [0.1, 0.1, 0.08, 0.07, 0.06]);
    let solidBody = body;
    for (let i = 1; i < n; i++) solidBody += k.capsule(xs[i], y0 + inset, xs[i], y1 - inset, hw);

    return {
      outline: [body, ...dividers, ...feet],
      solid: [
        { d: solidBody, fill: true },
        ...feet.map((d) => ({ d, fill: false })),
      ],
    };
  },
};
