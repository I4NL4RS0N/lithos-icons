import { pick, circlePts } from '../lib/shapes.mjs';

export default {
  id: 'extended-hours-trading',
  name: '24-Hour Trading',
  kind: 'theme',
  metaphor: 'clock-moon',
  keywords: ['23-hour trading', '24/7 trading', 'extended hours', 'overnight trading', 'after-hours liquidity'],
  reduction: 'A large clock face (hands at twelve and nine) with a crescent moon tucked into its lower-right corner, the dial cut clear around it: the market clock keeps running into the night. Same parts at every size; 16/20 use a slightly larger moon and a deeper bite so the crescent stays open, 32/48 a slimmer crescent. Solid: dial filled with the hands knocked out; crescent filled.',
  draw(k) {
    const R = pick(k, [0.4, 0.4, 0.41, 0.41, 0.41]);
    const cx = R, cy = R;
    // moon, sitting in the bottom-right corner
    const mr = pick(k, [0.22, 0.22, 0.22, 0.22, 0.22]);
    const mx = 1 - mr, my = 1 - mr;
    // bite circle for the crescent (offset up-right)
    const bOff = mr * pick(k, [0.62, 0.62, 0.58, 0.55, 0.52]);
    const bx = mx + bOff, by = my - bOff;
    const br = mr * pick(k, [0.8, 0.8, 0.84, 0.86, 0.88]);
    const gap = k.gapN(pick(k, [1, 1, 1.25, 1.5, 1.75]));

    const N = 120;
    const notch = k.ring(circlePts(mx, my, mr + gap, N));
    const dialRing = k.ring(circlePts(cx, cy, R, N));
    const dial = k.bool([dialRing], [notch]);
    const moon = k.bool(
      [k.ring(circlePts(mx, my, mr, N))],
      [k.ring(circlePts(bx, by, br, N))],
    );

    // hands: minute to twelve, hour to nine
    const minLen = R * pick(k, [0.6, 0.6, 0.6, 0.6, 0.6]);
    const hrLen = R * pick(k, [0.46, 0.46, 0.44, 0.44, 0.44]);
    const handPts = [[cx, cy - minLen], [cx, cy], [cx - hrLen, cy]];
    const hands = k.poly(handPts, { closed: false, snap: false });

    const hw = k.holeW(pick(k, [1.25, 1.5, 1.5, 2, 2.5])) / 2;
    const solidDial = k.bool([dialRing], [notch, k.fat(handPts, hw)]);

    return {
      outline: [dial, moon, hands],
      solid: [
        { d: solidDial, fill: true },
        { d: moon, fill: true },
      ],
    };
  },
};
