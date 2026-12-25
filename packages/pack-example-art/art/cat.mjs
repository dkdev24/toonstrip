/**
 * The station cat. The renderer scales every figure to the same height, so a
 * cat drawn on the floor would stand as tall as the owl. It sits on a lost
 * suitcase instead, and the suitcase is part of its torso.
 */
import { C, O, EXPRESSIONS, at, blush, brow, drop, eye, limb, mouth, spin } from "./kit.mjs";

const NECK = [4, -178];
export const F = -104; // the lid of the suitcase, where the cat sits

const paw = (x, y, deg = 0) => at(x, y, `<circle r="15" fill="${C.cat}" ${O()}/><path d="M5 -6 L13 -7 M6 4 L14 4" ${O(4)}/>`, { rotate: deg });
export const leg = (d, deg) => { const [, x, y] = d.match(/(-?[\d.]+) (-?[\d.]+)$/); return limb(d, C.cat, 22) + paw(x, y, deg); };
export const DOWN = { near: leg(`M-18 ${F - 48} L-20 ${F - 10}`, 90), far: leg(`M28 ${F - 48} L28 ${F - 10}`, 90) };

const LEGS = {
  NEUTRAL: DOWN,
  "NEUTRAL-2": { ...DOWN, tailUp: true },
  WAVE: { near: DOWN.near, behind: leg(`M36 ${F - 52} Q92 ${F - 46} 98 ${F - 88}`, -85) },
  POINTOTHER: { near: DOWN.near, behind: leg(`M36 ${F - 46} Q74 ${F - 36} 110 ${F - 48}`, -8) },
  POINTSELF: { far: DOWN.far, near: leg(`M-30 ${F - 44} Q-66 ${F - 14} -6 ${F - 46}`, -30) },
  DOUBLEPOINT: { near: leg(`M-24 ${F - 40} Q20 ${F - 10} 76 ${F - 24}`, -4), behind: leg(`M36 ${F - 50} Q74 ${F - 44} 108 ${F - 60}`, -12) },
  SHRUG: { near: leg(`M-30 ${F - 46} Q-64 ${F - 22} -90 ${F - 50}`, -140), behind: leg(`M38 ${F - 46} Q74 ${F - 22} 100 ${F - 50}`, -40) },
};

const SUITCASE = `
      <path d="M-20 ${F - 2} v-16 q0 -8 8 -8 h34 q8 0 8 8 v16" fill="none" ${O(9)}/>
      <rect x="-104" y="${F}" width="216" height="150" rx="16" fill="${C.case}" ${O()}/>
      <path d="M-104 ${F + 34} H112" fill="none" ${O(5)}/>
      <rect x="-70" y="${F}" width="26" height="150" fill="${C.caseD}" ${O(5)}/><rect x="52" y="${F}" width="26" height="150" fill="${C.caseD}" ${O(5)}/>
      <rect x="-68" y="${F + 26}" width="22" height="18" rx="3" fill="${C.brass}" ${O(4)}/><rect x="54" y="${F + 26}" width="22" height="18" rx="3" fill="${C.brass}" ${O(4)}/>
      `;

/** The cat upright on its haunches. `wrap` moves the cat but not the suitcase. */
export function seated(g, { suitcase = true, wrap = (body) => body } = {}) {
  const tail = g.tailUp ? `M-40 ${F - 14} Q-104 ${F - 8} -98 ${F - 62} Q-96 ${F - 84} -112 ${F - 90}` : `M-40 ${F - 14} Q-96 ${F - 6} -92 ${F + 34} Q-90 ${F + 58} -106 ${F + 62}`;
  return (suitcase ? SUITCASE : "") + wrap(`${limb(tail, C.cat, 19)}${g.behind ?? ""}
      <path d="M-48 ${F} Q-66 ${F - 92} 4 ${F - 104} Q72 ${F - 92} 56 ${F}Z" fill="${C.cat}" ${O()}/>
      ${g.far ?? ""}${g.near ?? ""}`);
}

export const cat = {
  id: "station-cat", name: "Station cat", neck: NECK, window: 300, left: -144,
  poses: Object.keys(LEGS),
  head(emotion) {
    const e = EXPRESSIONS[emotion] ?? EXPRESSIONS.NEUTRAL;
    const ears = { SCARED: 26, SAD: 22, ANGRY: 30, SHOUT: 24, BORED: 10 }[emotion] ?? 0;
    const X = 4, Y = -222, L = -14, R = 40, EY = -228;
    const closed = ["smile", "smirk", "frown"].includes(e.mouth);
    return spin(e.tilt, NECK, `
      ${spin(-ears, [-34, -262], `<path d="M-56 -246 L-50 -296 L-14 -270Z" fill="${C.catD}" ${O()}/>`)}
      ${spin(ears, [44, -262], `<path d="M64 -246 L60 -296 L26 -270Z" fill="${C.catD}" ${O()}/>`)}
      <ellipse cx="${X}" cy="${Y}" rx="67" ry="53" fill="${C.cat}" ${O()}/>
      <path d="M-2 -273 L2 -252 M13 -274 L14 -250 M28 -271 L25 -252" fill="none" stroke="${C.catD}" stroke-width="7" stroke-linecap="round"/>
      ${eye(L, EY, 15.5, -1, e, C.catD, { line: 4 })}${eye(R, EY, 14.5, 1, e, C.catD, { line: 4 })}
      ${e.brow && e.brow !== "up" ? brow(e.brow, L, EY - 23, 12, -1, 5) + brow(e.brow, R, EY - 23, 11, 1, 5) : ""}
      ${e.blush ? blush(L - 18, -204, e.blush, 9) + blush(R + 15, -204, e.blush * 0.8, 8) : ""}
      <path d="M9 -210 L23 -210 L16 -202Z" fill="${C.nose}" ${O(3)}/>
      ${closed ? { smile: `<path d="M3 -194 Q10 -186 16 -195 Q22 -186 29 -194" fill="none" ${O(4)}/>`, smirk: `<path d="M8 -193 Q16 -187 22 -193 Q28 -196 32 -202" fill="none" ${O(4)}/>`, frown: `<path d="M4 -187 Q16 -199 28 -187" fill="none" ${O(4)}/>` }[e.mouth] : mouth(e.mouth, 16, -192, 21, 4)}
      <path d="M-38 -204 L-74 -211 M-38 -197 L-72 -192 M56 -204 L86 -210 M56 -197 L84 -192" ${O(3)}/>
      ${e.sweat ? drop(-58, -250, 0.7) : ""}${e.tear ? drop(L - 6, -204, 0.62) : ""}`);
  },
  body: (pose) => seated(LEGS[pose]),
};
