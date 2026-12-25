/**
 * The named poses: `run`, `sit`, `punch` and the rest, which a document asks
 * for by name. The resting torsos all share one neck point. These cannot,
 * because a body that leans, leaps or falls takes its neck along, so each one
 * says where its neck is, how far the head turns, and how high it is off the
 * ground (`tilt` in degrees, `lift` in drawing units). `reach` is the hand that
 * touches a target, and `receive` where a target's own pose is touched. Both are
 * given on the upright body and lean with it.
 */
import { C, O, at, hand, limb } from "./kit.mjs";
import { frog, COAT, COLLAR } from "./frog.mjs";
import { owl, wing, REST_FAR, REST_NEAR, TRUNK } from "./owl.mjs";
import { DOWN, F, cat, leg, seated } from "./cat.mjs";

const end = (d) => d.match(/(-?[\d.]+) (-?[\d.]+)$/).slice(1).map(Number);
/** An SVG transform and what it does to a point, so art and neck cannot disagree. */
const touch = (body, points) => Object.fromEntries(Object.entries(points).filter(([, p]) => p).map(([k, p]) => [k, body.move(p)]));
const about = (deg, [px, py], dx = 0, dy = 0) => {
  const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
  return {
    draw: (body) => `<g transform="translate(${dx} ${dy}) rotate(${deg} ${px} ${py})">${body}</g>`,
    move: ([x, y]) => [dx + px + (x - px) * c - (y - py) * s, dy + py + (x - px) * s + (y - py) * c],
  };
};

// --- Pip: legs stay in the world, coat and arms lean with the body ------------
const boot = (x, y, deg) => at(x, y, `<path d="M-19 26 Q-20 -10 -13 -12 L14 -12 Q42 -8 46 26 Z" fill="${C.boot}" ${O()}/>`, { rotate: deg });
const sole = (x, y, deg) => at(x, y, `<ellipse rx="25" ry="33" fill="${C.boot}" ${O()}/><path d="M-13 12 H13 M-14 2 H14" fill="none" ${O(4)}/>`, { rotate: deg });
const frogLeg = (d, deg) => `<path d="${d}" fill="none" ${O(30)}/>` + boot(...end(d), deg);
const sleeve = (d, kind, deg, r = 14) => { const h = hand(kind, ...end(d), deg, C.frog, r); return h + limb(d, C.coat) + h; };
const pip = ({ lean = 0, down = 0, tilt = 0, lift = 0, legs, far = "", near = "", reach, receive }) => {
  const body = about(lean, [2, -58], 0, down);
  return { neck: body.move(frog.neck), tilt, lift, ...touch(body, { reach, receive }), svg: legs + body.draw(far + COAT + near + COLLAR) };
};
const FROG_STAND = frogLeg("M-28 -60 L-32 -28", 0) + frogLeg("M32 -60 L36 -28", 0);
const FROG_ARM = sleeve("M-50 -146 Q-84 -110 -74 -74", "fist", 90);

frog.named = {
  walk: pip({
    lean: 4, tilt: 1,
    legs: frogLeg("M-14 -58 L-46 -32", 20) + frogLeg("M30 -58 L58 -28", -10),
    far: sleeve("M54 -142 Q94 -122 98 -88", "fist", 60),
    near: sleeve("M-50 -142 Q-88 -114 -98 -84", "fist", 110),
  }),
  run: pip({
    lean: 17, tilt: 6, lift: 16,
    legs: frogLeg("M-14 -60 Q-52 -48 -92 -66", 74) + frogLeg("M28 -60 Q74 -76 88 -34", -16),
    far: sleeve("M54 -142 Q104 -122 122 -166", "fist", -60),
    near: sleeve("M-48 -140 Q-78 -78 -118 -104", "fist", 200),
  }),
  jump: pip({
    lean: 6, tilt: -4, lift: 74,
    legs: frogLeg("M-18 -58 Q-58 -36 -78 -58", 60) + frogLeg("M34 -58 Q82 -66 84 -28", -8),
    far: sleeve("M54 -146 Q108 -164 122 -220", "open", -76),
    near: sleeve("M-50 -148 Q-104 -168 -112 -222", "open", -104),
  }),
  sit: pip({
    down: 34,
    legs: "",
    far: sleeve("M54 -142 Q100 -108 100 -58", "fist", 90),
    // Legs straight out towards the reader, so all there is to see is the soles.
    near: sleeve("M-50 -146 Q-104 -100 -104 -52", "fist", 90) + sole(-30, -52, -10) + sole(44, -52, 10),
  }),
  think: pip({
    tilt: 5, legs: FROG_STAND,
    far: sleeve("M54 -140 Q92 -92 30 -96", "fist", 180),
    near: sleeve("M54 -140 Q88 -88 -8 -100", "fist", 180) + sleeve("M-48 -140 Q-92 -70 -6 -98 Q30 -106 42 -142", "point", -84, 13),
  }),
  cheer: pip({
    legs: FROG_STAND,
    far: sleeve("M54 -146 Q112 -160 124 -226", "fist", -80, 17),
    near: sleeve("M-50 -146 Q-108 -160 -118 -226", "fist", -100, 17),
  }),
  "high-five": pip({
    lean: 5, tilt: -3, legs: FROG_STAND, near: FROG_ARM,
    far: sleeve("M54 -142 Q124 -146 136 -226", "open", -78),
    reach: [146, -236], receive: [146, -236],
  }),
  punch: pip({
    lean: 13, tilt: 2,
    legs: frogLeg("M-18 -60 Q-44 -54 -76 -28", 12) + frogLeg("M30 -60 Q64 -58 72 -26", 0),
    reach: [170, -206],
    far: sleeve("M54 -142 Q108 -160 154 -200", "fist", -22, 21),
    near: sleeve("M-48 -140 Q-92 -84 -22 -104", "fist", -30, 17),
  }),
  hurt: pip({
    lean: -21, tilt: -30, lift: 6,
    legs: frogLeg("M-14 -60 Q-22 -44 -30 -28", 8) + frogLeg("M30 -60 Q72 -70 96 -62", -48),
    far: sleeve("M54 -142 Q104 -140 140 -176", "open", -40),
    near: sleeve("M-48 -140 Q-64 -92 10 -92", "open", 10),
  }),
  fallen: pip({
    lean: -84, tilt: -80,
    legs: frogLeg("M20 -84 Q62 -112 92 -100", -78) + frogLeg("M20 -36 Q58 -50 98 -40", -70),
    far: sleeve("M54 -146 Q110 -110 112 -50", "open", 80),
    near: sleeve("M-50 -146 Q-78 -120 -62 -60", "open", 80),
  }),
};

// --- Dori ---------------------------------------------------------------------
const talon = (d, deg) => `<path d="${d}" fill="none" ${O(12)}/>` + at(...end(d), `<path d="M0 0 L-28 14 M0 0 L2 22 M0 0 L32 12" fill="none" ${O(12)}/>`, { rotate: deg });
const dori = ({ lean = 0, down = 0, tilt = 0, lift = 0, legs, far = REST_FAR, near = REST_NEAR, reach, receive }) => {
  const body = about(lean, [6, -60], 0, down);
  return { neck: body.move(owl.neck), tilt, lift, ...touch(body, { reach, receive }), svg: legs + body.draw(far + TRUNK + near) };
};
const OWL_STAND = talon("M-34 -46 L-36 -20", 0) + talon("M46 -46 L50 -20", 0);

owl.named = {
  walk: dori({
    lean: 4, legs: talon("M-26 -46 L-58 -22", 24) + talon("M44 -46 L72 -18", -8),
    far: wing("M98 -196 Q148 -160 144 -112", "open", 70),
    near: wing("M-92 -196 Q-146 -160 -152 -112", "open", 110),
  }),
  run: dori({
    lean: 15, tilt: 5, lift: 20,
    legs: talon("M-30 -52 Q-66 -20 -112 -44", 70) + talon("M46 -48 Q92 -56 98 -22", -18),
    far: wing("M98 -196 Q152 -176 176 -218", "open", -50),
    near: wing("M-92 -196 Q-150 -128 -196 -172", "open", 215),
  }),
  jump: dori({
    lean: 4, tilt: -4, lift: 90,
    legs: talon("M-26 -46 Q-54 -30 -66 -24", 36) + talon("M46 -46 Q80 -40 84 -18", -14),
    far: wing("M98 -200 Q168 -204 192 -284", "open", -70),
    near: wing("M-92 -200 Q-164 -208 -182 -284", "open", -110),
  }),
  sit: dori({
    down: 24, legs: "",
    far: REST_FAR,
    near: REST_NEAR + talon("M-14 -62 L-44 -50", 200) + talon("M36 -62 L68 -50", 160),
  }),
  think: dori({
    tilt: 5, legs: OWL_STAND,
    near: wing("M-92 -196 Q-140 -100 -20 -122 Q30 -132 34 -196", "point", -88),
  }),
  cheer: dori({
    legs: OWL_STAND,
    far: wing("M98 -200 Q168 -204 186 -286", "fist", -76),
    near: wing("M-92 -200 Q-164 -204 -178 -286", "fist", -104),
  }),
  "high-five": dori({
    lean: 5, tilt: -3, legs: OWL_STAND,
    far: wing("M98 -196 Q176 -206 188 -326", "open", -80),
    reach: [198, -336], receive: [198, -336],
  }),
  punch: dori({
    lean: 12, legs: talon("M-34 -52 Q-60 -40 -86 -18", 6) + talon("M44 -46 Q70 -34 82 -16", 0),
    reach: [220, -274],
    far: wing("M98 -190 Q158 -214 202 -264", "fist", -22, 28),
    near: wing("M-92 -196 Q-140 -118 -40 -132", "fist", -20, 22),
  }),
  hurt: dori({
    lean: -20, tilt: -28, lift: 8,
    legs: talon("M-24 -48 Q-34 -34 -40 -16", 10) + talon("M50 -52 Q96 -56 122 -52", -52),
    far: wing("M98 -200 Q158 -186 196 -236", "open", -46),
    near: wing("M-92 -196 Q-110 -120 6 -128", "open", 6),
  }),
  fallen: dori({
    lean: -84, tilt: -78,
    legs: talon("M40 -96 Q84 -116 112 -96", -70) + talon("M44 -40 Q92 -62 126 -40", -62),
    far: wing("M104 -190 Q168 -150 176 -84", "open", 78),
    near: wing("M-88 -196 Q-128 -150 -112 -84", "open", 95),
  }),
};

// --- The station cat: on its suitcase where it can, on four legs where it cannot
const paw = (d, deg, c = C.cat) => limb(d, c, 21) + at(...end(d), `<circle r="14" fill="${c}" ${O()}/><path d="M5 -5 L13 -6 M6 4 L13 4" ${O(4)}/>`, { rotate: deg });
const TORSO = `<path d="M-96 -78 Q-94 -124 -36 -118 Q20 -112 62 -136 Q112 -132 104 -84 Q96 -44 44 -52 Q-14 -40 -50 -40 Q-98 -42 -96 -78Z" fill="${C.cat}" ${O()}/>` +
  `<path d="M-46 -116 L-42 -94 M-22 -115 L-20 -92 M2 -115 L4 -94" fill="none" stroke="${C.catD}" stroke-width="7" stroke-linecap="round"/>`;
const NECK = [72, -118];
const upright = (legs, { lean = 0, tilt = 0, reach, receive, ...rest } = {}) => {
  const body = about(lean, [4, F]);
  return { neck: body.move(cat.neck), tilt, lift: 0, ...touch(body, { reach, receive }), svg: seated(legs, { ...rest, wrap: body.draw }) };
};

cat.named = {
  walk: {
    neck: NECK, tilt: 2, lift: 0,
    svg: limb("M-84 -90 Q-132 -96 -134 -146 Q-134 -168 -116 -174", C.cat, 18)
      + paw("M-54 -58 L-38 -16", 20, C.catD) + paw("M66 -62 L48 -16", 20, C.catD) + TORSO
      + paw("M-70 -58 L-84 -14", 10) + paw("M78 -64 L94 -14", 0),
  },
  run: {
    neck: NECK, tilt: 8, lift: 14,
    svg: limb("M-84 -84 Q-128 -92 -146 -128 Q-156 -148 -176 -146", C.cat, 18)
      + paw("M-62 -58 Q-92 -36 -132 -40", 165, C.catD) + paw("M66 -62 Q106 -54 132 -24", 30, C.catD) + TORSO
      + paw("M-70 -56 Q-88 -22 -118 -14", 150) + paw("M84 -72 Q126 -76 160 -56", 8),
  },
  jump: (() => {
    const body = about(-24, [0, -80]);
    return {
      neck: body.move(NECK), tilt: -4, lift: 70,
      svg: body.draw(limb("M-84 -84 Q-124 -70 -150 -92 Q-164 -106 -182 -96", C.cat, 18)
        + paw("M-62 -58 Q-92 -30 -122 -28", 160, C.catD) + paw("M70 -70 Q112 -60 142 -78", -10, C.catD) + TORSO
        + paw("M-70 -56 Q-84 -14 -112 0", 140) + paw("M84 -78 Q124 -86 152 -108", -26)),
    };
  })(),
  sit: (() => {
    const floor = about(0, [0, 0], 0, -F);
    return { neck: floor.move(cat.neck), tilt: 0, lift: 0, svg: floor.draw(seated({ ...DOWN, tailUp: true }, { suitcase: false })) };
  })(),
  think: upright({ far: DOWN.far, near: leg(`M-30 ${F - 44} Q-76 ${F - 8} -6 ${F - 30} Q22 ${F - 38} 26 ${F - 54}`, -84) }, { tilt: 6 }),
  cheer: upright({ tailUp: true, near: leg(`M-30 ${F - 52} Q-88 ${F - 58} -96 ${F - 112}`, -100), behind: leg(`M36 ${F - 52} Q94 ${F - 58} 104 ${F - 112}`, -80) }),
  "high-five": upright({ near: DOWN.near, behind: leg(`M36 ${F - 52} Q104 ${F - 36} 122 ${F - 96}`, -78) }, { lean: 4, tilt: -2, reach: [130, F - 104], receive: [130, F - 104] }),
  punch: upright({ near: leg(`M-30 ${F - 44} Q-66 ${F - 14} -6 ${F - 46}`, -30), behind: leg(`M36 ${F - 50} Q84 ${F - 44} 136 ${F - 54}`, -5) }, { lean: 10, reach: [150, F - 55] }),
  hurt: upright({ near: leg(`M-24 ${F - 44} Q-20 ${F - 6} 36 ${F - 30}`, -10), behind: leg(`M36 ${F - 52} Q84 ${F - 56} 112 ${F - 92}`, -40) }, { lean: -18, tilt: -24 }),
  fallen: {
    neck: [88, -76], tilt: 78, lift: 0,
    svg: limb("M-84 -40 Q-126 -28 -148 -50 Q-162 -66 -180 -58", C.cat, 18)
      + paw("M-58 -62 Q-54 -104 -30 -120", -60, C.catD) + paw("M58 -62 Q62 -104 40 -126", -100, C.catD)
      + `<g transform="translate(0 -110) scale(1 -1) translate(0 32)">${TORSO}</g>`
      + paw("M-70 -52 Q-92 -92 -78 -116", -80) + paw("M30 -50 Q2 -84 6 -112", -90),
  },
};

export const CAST = [frog, owl, cat];
