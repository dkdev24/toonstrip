/**
 * Dori the owl: navy station cap with a brass band, round glasses, brass badge.
 * The renderer mirrors a figure to face left, which would reverse any number or
 * lettering, so the badge carries an umbrella.
 */
import { C, O, EXPRESSIONS, at, brow, blush, drop, eye, hand, limb, spin } from "./kit.mjs";

const NECK = [6, -228];
export const REST_NEAR = `<path d="M-108 -226 Q-158 -146 -118 -66 Q-84 -116 -84 -208Z" fill="${C.owlD}" ${O()}/>`;
export const REST_FAR = `<path d="M116 -226 Q160 -146 124 -66 Q96 -116 96 -208Z" fill="${C.owlD}" ${O()}/>`;
export const wing = (d, kind, deg, r = 20) => {
  const [, x, y] = d.match(/(-?[\d.]+) (-?[\d.]+)$/);
  const tip = hand(kind, x, y, deg, C.owlD, r);
  return tip + limb(d, C.owlD, 42) + tip.replace(new RegExp(`<circle r="${r}"[^>]*>`), `<circle r="${r}" fill="${C.owlD}"/>`);
};

const WINGS = {
  NEUTRAL: { near: REST_NEAR, far: REST_FAR },
  "NEUTRAL-2": { near: wing("M-92 -200 Q-134 -120 -34 -120", "open", 0), far: REST_FAR },
  WAVE: { near: REST_NEAR, far: wing("M98 -200 Q168 -184 184 -246", "open", -78) },
  POINTOTHER: { near: REST_NEAR, far: wing("M98 -196 Q140 -172 176 -184", "point", -8) },
  POINTSELF: { near: wing("M-92 -200 Q-150 -112 -58 -128", "point", -24), far: REST_FAR },
  DOUBLEPOINT: { near: wing("M-90 -196 Q-70 -96 66 -116", "point", -4), far: wing("M98 -200 Q140 -186 174 -210", "point", -14) },
  SHRUG: { near: wing("M-92 -196 Q-128 -120 -156 -160", "open", -140), far: wing("M100 -196 Q138 -120 170 -160", "open", -40) },
};

const SCALLOPS = [[-34, -170], [0, -170], [34, -170], [-50, -132], [-17, -132], [17, -132], [50, -132], [-34, -94], [0, -94], [34, -94], [-17, -64], [17, -64]];

/** Everything but the feet and wings. */
export const TRUNK = `<path d="M4 -296 C72 -296 124 -262 128 -190 C130 -84 94 -26 4 -26 C-86 -26 -122 -84 -120 -190 C-116 -262 -64 -296 4 -296Z" fill="${C.owl}" ${O()}/>
      <path d="M16 -246 C70 -246 92 -170 90 -124 C88 -68 62 -42 14 -42 C-34 -42 -62 -68 -64 -124 C-66 -170 -38 -246 16 -246Z" fill="${C.face}"/>
      ${SCALLOPS.map(([x, y]) => `<path d="M${x + 4} ${y} q10 13 20 0" fill="none" stroke="${C.owlD}" stroke-width="4" stroke-linecap="round"/>`).join("")}
      ${at(74, -176, `<circle r="25" fill="${C.brass}" ${O(5)}/><path d="M-15 1 Q-13 -14 0 -14 Q13 -14 15 1 Q7 -4 0 1 Q-7 -4 -15 1Z" fill="${C.ink}"/><path d="M0 0 V13" fill="none" ${O(4)}/>`)}`;

/** The beak opens downwards; the upper half never moves, so the face keeps its place. */
const BEAK = { smile: 0, smirk: 0, flat: 0, frown: 0, wobble: 7, grin: 10, grit: 5, yell: 17, laugh: 15 };

export const owl = {
  id: "dori", name: "Dori", neck: NECK, window: 450, left: -210,
  poses: Object.keys(WINGS),
  head(emotion) {
    const e = EXPRESSIONS[emotion] ?? EXPRESSIONS.NEUTRAL;
    const L = -32, R = 62, EY = -296, drop_ = BEAK[e.mouth];
    const ears = { SCARED: 16, SAD: 18, ANGRY: 6, SHOUT: 6 }[emotion] ?? 0;
    return spin(e.tilt * 0.8, NECK, `
      ${spin(-ears, [-80, -340], `<path d="M-100 -378 L-84 -318 L-40 -350Z" fill="${C.owlD}" ${O()}/>`)}
      ${spin(ears, [90, -340], `<path d="M108 -378 L94 -318 L50 -350Z" fill="${C.owlD}" ${O()}/>`)}
      <path d="M6 -380 C92 -380 126 -334 124 -288 C122 -240 72 -222 6 -222 C-62 -222 -112 -240 -114 -288 C-116 -334 -82 -380 6 -380Z" fill="${C.owl}" ${O()}/>
      <circle cx="${L}" cy="-292" r="51" fill="${C.face}"/><circle cx="${R}" cy="-292" r="48" fill="${C.face}"/>
      ${blush(L - 36, -252, e.blush ?? 0.001, 12)}${blush(R + 32, -252, (e.blush ?? 0.001) * 0.8, 11)}
      ${eye(L, EY, 26, -1, e, C.owl)}${eye(R, EY, 24, 1, e, C.owl)}
      <circle cx="${L}" cy="${EY}" r="41" fill="none" ${O()}/><circle cx="${R}" cy="${EY}" r="38.5" fill="none" ${O()}/><path d="M9 -300 Q16 -308 23.5 -300" fill="none" ${O()}/>
      ${drop_ ? `<path d="M3 -268 L31 -268 Q${31 + drop_ * 0.4} ${-264 + drop_ * 0.7} 17 ${-248 + drop_ * 1.15} Q${3 - drop_ * 0.4} ${-264 + drop_ * 0.7} 3 -268Z" fill="${C.mouth}" ${O(5)}/>` : ""}
      <path d="M1 -272 L33 -272 L17 ${drop_ ? -250 : -241}Z" fill="${C.brass}" ${O(5)}/>
      ${{ frown: `<path d="M-2 -236 Q17 -246 36 -236" fill="none" ${O(5)}/>`, smile: "", smirk: `<path d="M30 -250 Q42 -250 46 -260" fill="none" ${O(5)}/>` }[e.mouth] ?? ""}
      ${e.brow ? brow(e.brow, L, -346, 24, -1, 8) + brow(e.brow, R, -346, 22, 1, 8) : ""}
      <path d="M-78 -372 Q-86 -436 10 -440 Q104 -436 96 -372 Q10 -394 -78 -372Z" fill="${C.cap}" ${O()}/>
      <path d="M-80 -374 Q10 -398 98 -374 L96 -356 Q10 -380 -78 -356Z" fill="${C.brass}" ${O(5)}/>
      <path d="M-70 -357 Q24 -384 103 -355 Q82 -338 24 -350 Q-36 -340 -70 -357Z" fill="${C.ink}"/>
      ${e.sweat ? drop(-98, -322, 1.1) : ""}${e.tear ? drop(L - 14, -258, 1) : ""}`);
  },
  body(pose) {
    const w = WINGS[pose];
    return `<path d="M-34 -30 L-64 0 M-34 -30 L-34 6 M-34 -30 L-6 0 M48 -30 L20 0 M48 -30 L50 6 M48 -30 L80 0" ${O(12)}/>
      ${w.far}
      ${TRUNK}
      ${w.near}`;
  },
};
