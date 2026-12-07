import { pick } from '../lib/shapes.mjs';

export default {
  id: 'native-american-finance',
  name: 'Native American Finance',
  kind: 'industry',
  parent: 'municipal-bonds',
  metaphor: 'tipi',
  keywords: ['tribal finance', 'tribal gaming bonds', 'Native American bonds'],
  reduction: 'Every size: one full-width tipi cover (a single closed triangle) with a pointed door notch cut up from the base and poles crossing out above the apex. 16 and 20: wider door so the notch stays open. 32+: a third, upright pole between the crossed two. Solid: cover filled, the door is part of the silhouette, poles stay strokes.',
  draw(k) {
    // A tipi: a conical lodge, its poles crossing out above the smoke opening.
    const t = k.tier;
    const x0 = 0.01, x1 = 0.99, yB = 1;
    const yA = pick(k, [0.3, 0.29, 0.28, 0.27, 0.26]); // apex of the cover
    const cx = 0.5;
    const slope = (cx - x0) / (yB - yA); // dx per unit dy along a side

    // door notch, cut up from the base
    const dh = pick(k, [0.32, 0.32, 0.33, 0.33, 0.33]);
    const dw = pick(k, [0.15, 0.135, 0.12, 0.11, 0.1]);
    const yD = yB - dh;

    const cover = k.poly([
      [x0, yB], [cx, yA], [x1, yB],
      [cx + dw, yB], [cx, yD], [cx - dw, yB],
    ], { closed: true, snap: false });

    // poles continue past the apex and cross; 32+ adds the upright third pole
    const ext = yA;
    const segs = [
      ['M', cx, yA], ['L', cx + slope * ext, yA - ext],
      ['M', cx, yA], ['L', cx - slope * ext, yA - ext],
    ];
    if (t >= 3) segs.push(['M', cx, yA], ['L', cx, 0.03]);
    const poles = k.path(segs, { snap: false });

    return {
      outline: [cover, poles],
      solid: [
        { d: cover, fill: true },
        { d: poles, fill: false },
      ],
    };
  },
};
