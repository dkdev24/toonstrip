/** Pip the frog: yellow raincoat, chest pocket with a blue star, three buttons, blue boots. */
import { C, O, EXPRESSIONS, blush, drop, eye, hand, limb, mouth, spin } from "./kit.mjs";

const NECK = [4, -168];

// Drawn twice, outlines first and fills on top, so the overlapping shapes read as one silhouette.
const SKULL = (inset, outline) => `<g fill="${C.frog}" ${outline}><circle cx="-38" cy="-270" r="${32 - inset}"/><circle cx="58" cy="-270" r="${30 - inset}"/>
      <ellipse cx="4" cy="-220" rx="${91 - inset}" ry="${56 - inset}"/><path d="M-38 ${-273 + inset} Q10 ${-279 + inset} 58 ${-273 + inset} V-236 H-38Z"/></g>`;

/** Arm path, then hand kind and direction. `near` draws over the coat, `far` behind it. */
const ARMS = {
  NEUTRAL: { near: ["M-50 -146 Q-84 -110 -74 -74", "fist", 90], far: ["M54 -146 Q86 -110 78 -74", "fist", 90] },
  "NEUTRAL-2": { near: ["M-50 -146 Q-104 -100 -20 -98", "fist", 0], front: ["M56 -146 Q108 -100 14 -94", "fist", 180] },
  WAVE: { near: ["M-50 -146 Q-84 -110 -74 -74", "fist", 90], far: ["M54 -142 Q118 -136 130 -192", "open", -80] },
  POINTOTHER: { near: ["M-50 -146 Q-84 -110 -74 -74", "fist", 90], far: ["M54 -140 Q92 -126 124 -136", "point", -8] },
  POINTSELF: { near: ["M-50 -146 Q-112 -92 -42 -98", "point", -28], far: ["M54 -146 Q86 -110 78 -74", "fist", 90] },
  DOUBLEPOINT: { near: ["M-50 -146 Q-40 -76 66 -92", "point", -4], far: ["M54 -142 Q92 -134 122 -152", "point", -14] },
  SHRUG: { near: ["M-50 -144 Q-84 -92 -112 -124", "open", -140], far: ["M54 -144 Q88 -92 120 -124", "open", -40] },
};

/** The raincoat without its collar, which goes over the arms. */
export const COAT = `<path d="M-50 -172 Q-70 -110 -82 -44 Q4 -26 88 -44 Q76 -110 56 -172 Z" fill="${C.coat}" ${O()}/>
      <path d="M14 -164 Q20 -100 18 -36" fill="none" ${O(4)}/>
      ${[-134, -101, -68].map((y) => `<circle cx="3" cy="${y}" r="6" fill="${C.ink}"/>`).join("")}
      <rect x="31" y="-122" width="35" height="38" rx="5" fill="${C.coatD}" ${O(4)}/>
      <path d="M48.5 -118 l4.4 9.6 9.8 1.4 -7.2 7.3 1.8 10.4 -8.8 -5 -8.8 5 1.8 -10.4 -7.2 -7.3 9.8 -1.4z" fill="${C.star}"/>`;
export const COLLAR = `<path d="M-66 -172 Q4 -134 74 -172 Q70 -200 4 -200 Q-62 -200 -66 -172Z" fill="${C.coat}" ${O()}/>`;

const arm = ([d, kind, deg]) => {
  const [, x, y] = d.match(/(-?[\d.]+) (-?[\d.]+)$/);
  return hand(kind, x, y, deg, C.frog) + limb(d, C.coat) + (kind === "fist" ? hand(kind, x, y, deg, C.frog) : hand(kind, x, y, deg, C.frog));
};

export const frog = {
  id: "pip", name: "Pip", neck: NECK, window: 330, left: -152,
  poses: Object.keys(ARMS),
  head(emotion) {
    const e = EXPRESSIONS[emotion] ?? EXPRESSIONS.NEUTRAL;
    const L = -38, R = 58, EY = -272;
    return spin(e.tilt, NECK, `
      ${SKULL(0, O())}${SKULL(3, "")}
      ${eye(L, EY, 21, -1, e, C.frog)}${eye(R, EY, 19.5, 1, e, C.frog)}
      ${blush(-46, -210, e.blush ?? 1)}${blush(78, -210, (e.blush ?? 1) * 0.8, 11)}
      <circle cx="10" cy="-234" r="3.4" fill="${C.ink}"/><circle cx="28" cy="-234" r="3.4" fill="${C.ink}"/>
      ${mouth(e.mouth, 18, -205, 46)}
      ${e.sweat ? drop(-80, -250, 0.9) : ""}${e.tear ? drop(-44, -236, 0.8) : ""}`);
  },
  body(pose) {
    const a = ARMS[pose];
    return `
      <path d="M-28 -52 L-30 -14 M34 -52 L36 -14" ${O(30)}/>
      <path d="M-56 0 Q-58 -36 -32 -38 L-10 -38 Q2 -30 2 0 Z" fill="${C.boot}" ${O()}/><path d="M12 0 L16 -38 L40 -38 Q68 -34 72 0 Z" fill="${C.boot}" ${O()}/>
      ${a.far ? arm(a.far) : ""}
      ${COAT}
      ${a.near ? arm(a.near) : ""}${a.front ? arm(a.front) : ""}
      ${COLLAR}`;
  },
};
