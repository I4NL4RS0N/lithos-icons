import { pick, quadPts } from '../lib/shapes.mjs';

export default {
  id: 'physician-groups',
  name: 'Physician Groups',
  kind: 'industry',
  parent: 'health-care',
  metaphor: 'doctor-bag',
  keywords: ['physician practice', 'medical group', 'doctor practices'],
  reduction: 'Doctor\'s bag at every size: a body that flares from a narrow top to a wide, round-cornered base, a clasp frame bar that sticks out past the top corners, an arched handle and a medical cross on the front. 16 and 20: the cross is a little smaller relative to the body and the frame bar overhangs less so the ends stay clear of the handle. 32 and 48: the frame bar gets two clasp studs. Solid: body and frame filled as one silhouette with the cross knocked out (wider bars at 16/20); handle stays a live stroke.',
  draw(k) {
    // Body: trapezoid, narrow top under the frame, wide base with round corners.
    const top = pick(k, [0.3, 0.3, 0.3, 0.3, 0.3]);
    const bot = 1.0;
    const inset = pick(k, [0.16, 0.16, 0.17, 0.17, 0.17]);
    const r = pick(k, [0.14, 0.14, 0.14, 0.13, 0.13]);
    const h = bot - top;
    const yl = bot - r;
    const ys = top + h * 0.45; // where the bulging side becomes upright
    const pts = [
      ...quadPts([inset, top], [0, top + h * 0.08], [0, ys], 10),
      [0, yl],
      ...quadPts([0, yl], [0, bot], [r, bot], 8).slice(1),
      [1 - r, bot],
      ...quadPts([1 - r, bot], [1, bot], [1, yl], 8).slice(1),
      [1, ys],
      ...quadPts([1, ys], [1, top + h * 0.08], [1 - inset, top], 10).slice(1),
    ];
    const body = k.poly(pts, { closed: true, snap: false });

    // Clasp frame: a bar along the top edge that overhangs the corners.
    const over = pick(k, [0.06, 0.06, 0.075, 0.08, 0.08]);
    const fx0 = Math.max(0, inset - over), fx1 = Math.min(1, 1 - inset + over);
    const frame = k.path([['M', fx0, top], ['H', fx1]], { snap: false });

    // Handle: arch above the frame.
    const hx0 = pick(k, [0.3, 0.3, 0.31, 0.32, 0.32]), hx1 = 1 - hx0;
    const hTop = 0.04;
    const hr = pick(k, [0.12, 0.12, 0.12, 0.11, 0.11]);
    const handle = k.path([
      ['M', hx0, top], ['V', hTop + hr],
      ['Q', hx0, hTop, hx0 + hr, hTop], ['H', hx1 - hr],
      ['Q', hx1, hTop, hx1, hTop + hr], ['V', top],
    ], { snap: false });

    // Cross on the front.
    const cx = 0.5, cy = (top + bot) / 2 + 0.01;
    const arm = pick(k, [0.12, 0.13, 0.14, 0.15, 0.15]);
    const cross = k.path([['M', cx - arm, cy], ['H', cx + arm], ['M', cx, cy - arm], ['V', cy + arm]], { snap: false });

    // Clasp studs (32+).
    const studs = k.tier >= 3
      ? [0.2, 0.8].map((x) => k.path([['M', x - 0.004, top + 0.075], ['H', x + 0.004]], { snap: false }))
      : [];

    // Solid: body + frame as one silhouette, cross knocked out.
    const fh = k.grow;
    const frameRing = [[fx0, top - fh * 0.2], [fx1, top - fh * 0.2], [fx1, top + fh], [fx0, top + fh]];
    const hw = k.holeW(pick(k, [1.75, 1.75, 1.75, 2.25, 2.75])) / 2;
    const pArm = pick(k, [0.15, 0.15, 0.15, 0.16, 0.16]);
    const solidBody = k.bool([k.ring(pts), k.ring(frameRing)], [
      k.fat([[cx - pArm, cy], [cx + pArm, cy]], hw),
      k.fat([[cx, cy - pArm], [cx, cy + pArm]], hw),
    ]);

    return {
      outline: [handle, body, frame, cross, ...studs],
      solid: [
        { d: handle, fill: false },
        { d: solidBody, fill: true },
        { d: frame, fill: false },
      ],
    };
  },
};
