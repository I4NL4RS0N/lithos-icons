import { pick } from '../lib/shapes.mjs';

export default {
  id: 'mortgage-servicers',
  name: 'Mortgage Servicers',
  kind: 'industry',
  parent: 'rmbs',
  metaphor: 'house-mailbox',
  keywords: ['loan servicing', 'RMBS servicers', 'servicer rating'],
  reduction: 'Every size: a house-shaped mailbox seen from the front (gabled roof, square body) with a letter slot across it, standing on a post with a foot, and a raised flag on an arm from the right wall. The flag is a bar about two strokes thick at the top of the pole, pointing away from the box, sized per tier. Solid: body filled with the letter slot knocked out; post, foot, arm and pole stay strokes; flag filled.',
  draw(k) {
    // A house-shaped mailbox: where the monthly mortgage statement arrives and the payment leaves.
    const P = (px) => px / k.L;

    const x0 = 0, x1 = pick(k, [0.6, 0.61, 0.62, 0.63, 0.64]);
    const xm = (x0 + x1) / 2;
    const yE = pick(k, [0.32, 0.31, 0.3, 0.3, 0.3]); // eaves
    const yB = pick(k, [0.74, 0.74, 0.75, 0.75, 0.76]); // bottom of the box
    const box = k.poly([[x0, yB], [x0, yE], [xm, 0], [x1, yE], [x1, yB]], { snap: false });

    // letter slot across the body
    const sy = (yE + yB) / 2 + pick(k, [0.03, 0.02, 0.02, 0.02, 0.02]);
    const sx = pick(k, [0.18, 0.17, 0.16, 0.15, 0.15]);
    const slot = k.path([['M', x0 + sx, sy], ['H', x1 - sx]], { snap: false });

    // post with a foot
    const fw = pick(k, [0.17, 0.17, 0.17, 0.18, 0.18]);
    const post = k.path([['M', xm, yB], ['V', 1], ['M', xm - fw, 1], ['H', xm + fw]], { snap: false });

    // flag: arm out of the right wall, pole up, flag pointing away from the box.
    // The flag rectangle is short, so it reads as a filled bar about two strokes thick.
    const ay = pick(k, [0.62, 0.62, 0.62, 0.62, 0.62]);
    const px = pick(k, [0.77, 0.77, 0.77, 0.77, 0.77]);
    const fT = P(k.sw / 2);
    const fB = fT + P(k.sw); // one stroke apart: no hole, so it reads as a solid flag two strokes tall
    const fR = 1 - P(k.sw / 2);
    const arm = k.path([['M', x1, ay], ['H', px], ['V', fT]], { snap: false });
    const flag = k.path([['M', px, fT], ['H', fR], ['V', fB], ['H', px], ['Z']], { snap: false });

    // solid: box with the slot knocked out
    const slotW = k.holeW(pick(k, [1.25, 1.5, 1.75, 2.25, 3]));
    const boxSolid = box + ' ' + k.capsule(x0 + sx, sy, x1 - sx, sy, slotW);

    return {
      outline: [box, slot, post, arm, flag],
      solid: [
        { d: boxSolid, fill: true },
        { d: post, fill: false },
        { d: arm, fill: false },
        { d: flag, fill: true },
      ],
    };
  },
};
