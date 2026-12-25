/**
 * Shared drawing kit: palette, line style, and the small parametric parts
 * (eyes, mouths, arms, hands) every character is assembled from. Everything
 * returns an SVG fragment as a string. No image model, no traced source.
 *
 * Conventions: y points down, a character's feet are at y = 0, and every
 * figure is turned about three-quarters towards screen right, because
 * `@toonstrip/core` mirrors the art to face the other way.
 */
export const C = {
  ink: "#1c2430", night: "#1d3650", nightHill: "#17293d", lamp: "#f7c95f", paper: "#fbf3e1", red: "#d9432e",
  frog: "#86bd5c", coat: "#f4c23c", coatD: "#d49f1f", boot: "#3a5f8a", star: "#2f6fb3", mouth: "#8c2f2a", tongue: "#e07a6a",
  owl: "#a57449", owlD: "#7e5432", face: "#f4e0bd", cap: "#2f527a", brass: "#e7b23e",
  cat: "#c3bccf", catD: "#978fa8", nose: "#c76a6a", blush: "#e98d72", water: "#a9d8ef",
  wood: "#b98352", woodD: "#8f613a", wall: "#3f6a7d", wallD: "#33586a", case: "#8a4f3f", caseD: "#6d3a2e",
};

export const O = (w = 6) => `stroke="${C.ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const at = (x, y, body, { rotate = 0, scale = 1 } = {}) =>
  `<g transform="translate(${x} ${y}) rotate(${rotate}) scale(${scale})">${body}</g>`;
export const spin = (deg, [x, y], body) => (deg ? `<g transform="rotate(${deg} ${x} ${y})">${body}</g>` : body);

/** An outlined tube along a path: arms, legs, tails. */
export const limb = (d, color, w = 26) =>
  `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="${w + 11}" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Small deterministic generator, so a rebuild is byte-for-byte the same art. */
export function rng(seed) {
  let a = seed;
  return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
}

/**
 * The nine expressions, as eye, brow and mouth settings shared by the cast.
 * `look` is pupil direction, `lid` how far the upper lid covers the eye (0-1),
 * `slope` its tilt in degrees (positive drops the inner corner: anger;
 * negative drops the outer corner: sadness), `tilt` the head's rotation about
 * its own neck joint.
 */
export const EXPRESSIONS = {
  NEUTRAL: { look: [0.6, 0], lid: 0, slope: 0, pupil: 1, mouth: "smile", tilt: 0 },
  HAPPY: { look: [0.6, -0.2], lid: 0, slope: 0, pupil: 1.12, mouth: "grin", tilt: 0, blush: 1, brow: "up" },
  COY: { look: [-0.7, 0.5], lid: 0.34, slope: -8, pupil: 1.05, mouth: "smirk", tilt: 7, blush: 1.5 },
  BORED: { look: [0.8, 0.35], lid: 0.55, slope: 0, pupil: 1, mouth: "flat", tilt: 4 },
  SCARED: { look: [0.4, 0], lid: 0, slope: 0, pupil: 0.5, mouth: "wobble", tilt: -3, brow: "worried", sweat: true },
  SAD: { look: [0.3, 0.9], lid: 0.34, slope: -20, pupil: 1, mouth: "frown", tilt: 5, tear: true },
  ANGRY: { look: [0.8, 0], lid: 0.34, slope: 22, pupil: 0.9, mouth: "grit", tilt: 0, brow: "angry" },
  SHOUT: { look: [0.8, 0], lid: 0.16, slope: 18, pupil: 0.7, mouth: "yell", tilt: -5, brow: "angry" },
  LAUGH: { look: [0, 0], shut: "happy", lid: 0, slope: 0, pupil: 1, mouth: "laugh", tilt: -8, blush: 1 },
};

/**
 * One eye. `side` is -1 for the viewer's left and 1 for the right; it decides
 * which way a lid slopes. `lidColor` is the skin the lid is cut from.
 */
export function eye(x, y, r, side, e, lidColor, { white = true, line = 5 } = {}) {
  if (e.shut === "happy") {
    return `<path d="M${x - r * 0.8} ${y + r * 0.3} Q${x} ${y - r * 0.9} ${x + r * 0.8} ${y + r * 0.3}" fill="none" ${O(line + 2)}/>`;
  }
  if (e.shut === "blink") {
    return `<path d="M${x - r * 0.8} ${y} Q${x} ${y + r * 0.6} ${x + r * 0.8} ${y}" fill="none" ${O(line + 2)}/>`;
  }
  const p = r * 0.53 * e.pupil, reach = r - p - 1;
  const px = x + e.look[0] * reach * 0.8, py = y + e.look[1] * reach * 0.8;
  let out = (white ? `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${O(line)}/>` : "") +
    `<circle cx="${px}" cy="${py}" r="${p}" fill="${C.ink}"/><circle cx="${px + p * 0.36}" cy="${py - p * 0.36}" r="${p * 0.32}" fill="#fff"/>`;
  if (e.lid > 0) {
    const cut = -r + 2 * r * e.lid, half = Math.sqrt(r * r - cut * cut);
    out += `<g transform="translate(${x} ${y}) rotate(${-side * e.slope})">` +
      `<path d="M${-half} ${cut} A${r} ${r} 0 ${cut > 0 ? 1 : 0} 1 ${half} ${cut} Z" fill="${lidColor}" ${O(line)}/></g>`;
  }
  return out;
}

export function brow(kind, x, y, w, side, line = 7) {
  const [inner, outer] = { up: [-4, -2], worried: [-12, 6], angry: [12, -8] }[kind];
  return `<path d="M${x - side * w} ${y + inner} Q${x} ${y - 5} ${x + side * w} ${y + outer}" fill="none" ${O(line)}/>`;
}

/** A mouth centred on (x, y), `w` from centre to corner. */
export function mouth(kind, x, y, w, line = 6) {
  const open = (d, tongue) => `<path d="${d}" fill="${C.mouth}" ${O(line)}/>${tongue}`;
  const tongue = (cy, rx, ry) => `<ellipse cx="0" cy="${cy}" rx="${rx}" ry="${ry}" fill="${C.tongue}"/>`;
  const line_ = (d) => `<path d="${d}" fill="none" ${O(line)}/>`;
  return at(x, y, {
    smile: () => line_(`M${-w} -2 Q0 ${w * 0.36} ${w} -4`),
    smirk: () => line_(`M${-w * 0.45} 3 Q${w * 0.2} ${w * 0.32} ${w * 0.62} ${-w * 0.16}`),
    flat: () => line_(`M${-w * 0.7} 3 L${w * 0.7} 3`),
    frown: () => line_(`M${-w * 0.7} ${w * 0.22} Q0 ${-w * 0.26} ${w * 0.7} ${w * 0.22}`),
    wobble: () => line_(`M${-w * 0.8} 4 q${w * 0.2} ${-w * 0.26} ${w * 0.4} 0 t${w * 0.4} 0 t${w * 0.4} 0 t${w * 0.4} 0`),
    grin: () => open(`M${-w} -6 Q0 ${w * 0.1} ${w} -6 Q${w * 0.6} ${w * 0.56} 0 ${w * 0.56} Q${-w * 0.6} ${w * 0.56} ${-w} -6Z`, tongue(w * 0.36, w * 0.32, w * 0.1)),
    laugh: () => open(`M${-w} ${-w * 0.2} Q0 ${-w * 0.06} ${w} ${-w * 0.2} Q${w * 0.74} ${w * 0.62} 0 ${w * 0.62} Q${-w * 0.74} ${w * 0.62} ${-w} ${-w * 0.2}Z`, tongue(w * 0.38, w * 0.42, w * 0.13)),
    yell: () => open(`M${-w * 0.8} ${-w * 0.2} Q0 ${-w * 0.42} ${w * 0.8} ${-w * 0.2} Q${w * 0.72} ${w * 0.6} 0 ${w * 0.62} Q${-w * 0.72} ${w * 0.6} ${-w * 0.8} ${-w * 0.2}Z`, tongue(w * 0.38, w * 0.34, w * 0.14)),
    grit: () => `<path d="M${-w * 0.8} ${-w * 0.12} Q0 ${-w * 0.26} ${w * 0.8} ${-w * 0.12} L${w * 0.72} ${w * 0.24} Q0 ${w * 0.12} ${-w * 0.72} ${w * 0.24}Z" fill="#fff" ${O(line)}/>` +
      `<path d="M${-w * 0.76} ${w * 0.05} Q0 ${-w * 0.07} ${w * 0.76} ${w * 0.05} M${-w * 0.34} ${-w * 0.18} V${w * 0.18} M0 ${-w * 0.19} V${w * 0.17} M${w * 0.34} ${-w * 0.18} V${w * 0.18}" fill="none" ${O(line * 0.6)}/>`,
  }[kind]());
}

export const blush = (x, y, k, r = 13) => `<ellipse cx="${x}" cy="${y}" rx="${r * Math.sqrt(k)}" ry="${r * 0.62 * Math.sqrt(k)}" fill="${C.blush}" opacity="${Math.min(0.95, 0.7 * k)}"/>`;
export const drop = (x, y, s = 1) => at(x, y, `<path d="M0 -14 Q11 2 9 8 A9.5 9.5 0 0 1 -9 8 Q-11 2 0 -14Z" fill="${C.water}" ${O(4)}/>`, { scale: s });

/**
 * A hand at the end of an arm. `deg` is the direction it points: 0 is screen
 * right, -90 is up. Kinds: `fist`, `point` (one finger), `open` (three).
 */
export function hand(kind, x, y, deg, color, r = 14) {
  const finger = (a, len, w) => {
    const t = (a * Math.PI) / 180;
    return limb(`M0 0 L${(Math.cos(t) * len).toFixed(1)} ${(Math.sin(t) * len).toFixed(1)}`, color, w);
  };
  const fingers = kind === "point" ? finger(0, r * 2.1, r * 0.66)
    : kind === "open" ? [-48, 48, 0].map((a) => finger(a, r * 1.45, r * 0.66)).join("") : "";
  return at(x, y, `${fingers}<circle r="${r}" fill="${color}" ${O()}/>` +
    // Re-open the palm where the fingers grow out of it.
    (kind === "fist" ? "" : (kind === "point" ? [0] : [-48, 48, 0]).map((a) => {
      const t = (a * Math.PI) / 180;
      return `<path d="M0 0 L${(Math.cos(t) * r * 1.3).toFixed(1)} ${(Math.sin(t) * r * 1.3).toFixed(1)}" stroke="${color}" stroke-width="${r * 0.66}" stroke-linecap="round"/>`;
    }).join("")), { rotate: deg });
}
