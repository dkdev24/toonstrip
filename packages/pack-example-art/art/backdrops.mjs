/**
 * Backdrops, 1000 x 1000. No live cast in any of them. The renderer shows a
 * square anchored to the panel floor and crops the top 15%, so the floor line
 * sits around the lower quarter and nothing important goes above y = 160.
 */
import { C, O, at, rng } from "./kit.mjs";

const S = 1000;
const COLORS = [C.boot, "#59545f", "#6d8f55", "#7a5a8c", "#c98a3c", "#40766f", "#8a4f4f", "#4a5a6e"];

const umbrella = (color) => `<path d="M0 -4 L0 -200 Q0 -226 20 -226 Q36 -226 36 -210" fill="none" ${O(11)}/>
  <path d="M0 -18 Q-26 -90 -20 -172 L20 -172 Q26 -90 0 -18Z" fill="${color}" ${O()}/><path d="M-19 -120 L20 -112" ${O(5)}/>`;

function rack(y, n, seed, scale, x0 = 0, w = S) {
  const r = rng(seed);
  let g = "";
  for (let i = 0; i < n; i++) {
    const rotate = (r() * 14 - 7).toFixed(1);
    g += at((x0 + ((i + 0.5) * w) / n).toFixed(1), y, umbrella(COLORS[Math.floor(r() * COLORS.length)]), { rotate, scale });
  }
  return g + `<rect x="${x0 - 10}" y="${y}" width="${w + 20}" height="20" fill="${C.wood}" ${O(5)}/>`;
}

function rain(n, seed, opacity) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < n; i++) {
    const x = r() * (S + 60), y = r() * (S + 40) - 20, l = 44 * (0.6 + r() * 0.8);
    d += `M${x.toFixed(0)} ${y.toFixed(0)} l${(-l * 0.26).toFixed(1)} ${l.toFixed(1)} `;
  }
  return `<path d="${d}" stroke="#cfe3ee" stroke-width="4.5" stroke-linecap="round" opacity="${opacity}" fill="none"/>`;
}

const lampPost = (x, floor) => `<path d="M${x - 42} 252 L${x - 170} ${floor + 60} H${x + 170} L${x + 42} 252Z" fill="${C.lamp}" opacity=".17"/>
  <path d="M${x} ${floor} V240" fill="none" ${O(16)}/><path d="M${x - 44} 210 h88 l-20 42 h-48z" fill="${C.lamp}" ${O()}/>`;
const night = (hills) => `<rect width="${S}" height="${S}" fill="${C.night}"/><path d="${hills}" fill="${C.nightHill}"/>`;
const floorAt = (y, fill) => `<rect y="${y}" width="${S}" height="${S - y}" fill="${fill}"/><path d="M0 ${y} H${S}" ${O()}/>`;
const boards = (y, n) => Array.from({ length: n }, (_, i) => `<path d="M${(i + 0.5) * (S / n)} ${y} L${S / 2 + ((i + 0.5) * (S / n) - S / 2) * 1.5} ${S}" stroke="${C.ink}" stroke-width="4" opacity=".28"/>`).join("");
const inside = `<rect width="${S}" height="${S}" fill="${C.wall}"/><path d="M0 178 H${S}" stroke="${C.wallD}" stroke-width="14"/>`;

const tree = (x, y, scale) => at(x, y, `<path d="M-16 0 L-12 -120 H12 L16 0Z" fill="${C.woodD}" ${O()}/>
  <path d="M-96 -112 Q-138 -176 -84 -214 Q-76 -290 0 -286 Q78 -290 86 -214 Q138 -176 96 -112 Q50 -86 0 -100 Q-50 -86 -96 -112Z" fill="#4f8a4b" ${O()}/>
  <path d="M-52 -196 Q-40 -238 0 -240" fill="none" stroke="#79ad62" stroke-width="12" stroke-linecap="round"/>`, { scale });
const cloud = (x, y, scale) => at(x, y, `<path d="M-90 0 Q-126 -4 -112 -38 Q-92 -62 -60 -48 Q-40 -92 8 -78 Q40 -98 66 -54 Q116 -60 112 -20 Q108 0 84 0Z" fill="${C.paper}"/>`, { scale });
function flowers(n, seed, top) {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const x = (r() * S).toFixed(0), y = top + r() * (S - top - 30), scale = (0.6 + (y - top) / 320).toFixed(2);
    return at(x, y.toFixed(0), `<path d="M0 0 V26" stroke="#3f7443" stroke-width="6" stroke-linecap="round"/><circle r="12" fill="${[C.paper, C.lamp, C.blush][Math.floor(r() * 3)]}" ${O(4)}/><circle r="4" fill="${C.brass}"/>`, { scale });
  }).join("");
}

export const BACKDROPS = {
  // Daylight, and the pack's one place that is not the station.
  meadow: () => `<rect width="${S}" height="${S}" fill="${C.water}"/>${cloud(250, 300, 1.1)}${cloud(760, 240, 0.85)}
    <path d="M0 640 Q220 480 460 610 T1000 540 V1000 H0Z" fill="#a9cf86"/><path d="M0 700 Q300 600 620 690 T1000 660 V1000 H0Z" fill="#8fc06d"/>
    ${tree(130, 720, 1.05)}${tree(880, 700, 0.8)}
    <path d="M0 780 Q260 742 520 772 T1000 760 V1000 H0Z" fill="#74ab57" ${O()}/>${flowers(26, 7, 815)}`,

  // Outside the station, one window lit.
  "station-night": () => `${night("M0 640 Q200 450 420 610 T1000 520 V1000 H0Z")}<circle cx="880" cy="230" r="46" fill="#dfe8ea" opacity=".55"/>
    ${floorAt(790, "#35516a")}<path d="M0 900 H${S} M0 962 H${S}" stroke="#8aa3b5" stroke-width="9"/>
    ${Array.from({ length: 24 }, (_, i) => `<path d="M${(i * S) / 23} 884 v94" stroke="${C.ink}" stroke-width="10" opacity=".5"/>`).join("")}
    <path d="M470 790 L410 870 H890 L770 790Z" fill="${C.lamp}" opacity=".26"/>
    <rect x="250" y="468" width="660" height="322" fill="#7d4a3a" ${O()}/><path d="M196 468 L286 340 H874 L964 468Z" fill="#33475a" ${O()}/>
    <rect x="470" y="530" width="216" height="150" fill="${C.lamp}" ${O()}/><path d="M578 530 V680 M470 605 H686" ${O()}/><rect x="458" y="680" width="240" height="18" fill="${C.wood}" ${O(5)}/>
    <rect x="762" y="560" width="106" height="230" fill="#4d2d25" ${O()}/><circle cx="846" cy="680" r="7" fill="${C.brass}"/>
    <rect x="300" y="540" width="122" height="108" rx="8" fill="#33475a" ${O(5)}/><circle cx="361" cy="594" r="38" fill="${C.paper}" ${O(5)}/><path d="M361 594 L331 584 M361 594 L359 572" ${O(6)}/>
    ${lampPost(130, 790)}${rain(210, 3, 0.5)}`,

  // The lost property office, counter behind the cast.
  "ticket-office": () => `${inside}${rack(560, 9, 5, 1.3)}
    <rect x="-10" y="690" width="1020" height="40" fill="${C.wood}" ${O()}/><rect x="-10" y="730" width="1020" height="140" fill="${C.woodD}" ${O()}/>
    ${Array.from({ length: 8 }, (_, i) => `<path d="M${62 + i * 125} 748 V862" stroke="${C.ink}" stroke-width="5" opacity=".4"/>`).join("")}
    ${floorAt(868, "#5b4636")}`,

  // Three shelves of umbrellas.
  "umbrella-wall": () => `<rect width="${S}" height="${S}" fill="${C.wall}"/>${rack(360, 11, 11, 0.85)}${rack(590, 10, 15, 0.9)}${rack(840, 9, 21, 0.98)}${floorAt(890, "#5b4636")}`,

  // The platform bench under the lamp.
  "platform-bench": () => `${night("M0 560 Q300 420 600 560 T1000 500 V1000 H0Z")}${floorAt(770, "#35516a")}${lampPost(150, 770)}
    <g transform="translate(620 780)"><path d="M-190 -170 V-66 M210 -170 V-66" ${O(14)}/><rect x="-230" y="-212" width="480" height="34" fill="${C.wood}" ${O()}/><rect x="-230" y="-160" width="480" height="34" fill="${C.wood}" ${O()}/>
      <rect x="-200" y="-56" width="30" height="100" fill="${C.woodD}" ${O()}/><rect x="190" y="-56" width="30" height="100" fill="${C.woodD}" ${O()}/><rect x="-236" y="-90" width="492" height="36" fill="${C.wood}" ${O()}/></g>
    ${rain(260, 8, 0.55)}`,

  // The office window, seen from the street.
  "office-window": () => `<rect width="${S}" height="${S}" fill="#5d382d"/>
    ${Array.from({ length: 16 }, (_, i) => `<path d="M0 ${i * 58} H${S}" stroke="${C.ink}" stroke-width="4" opacity=".3"/>${Array.from({ length: 10 }, (_, j) => `<path d="M${j * 116 + (i % 2) * 58} ${i * 58} v58" stroke="${C.ink}" stroke-width="4" opacity=".3"/>`).join("")}`).join("")}
    <rect x="200" y="230" width="600" height="400" fill="${C.lamp}" ${O(10)}/>
    <svg x="200" y="230" width="600" height="400" viewBox="0 0 600 400"><g opacity=".5">${rack(330, 7, 21, 1.05, 0, 600)}</g></svg>
    <path d="M500 230 V630" ${O(8)}/><rect x="200" y="230" width="600" height="400" fill="none" ${O(10)}/><rect x="172" y="630" width="656" height="30" fill="${C.wood}" ${O()}/>
    ${floorAt(860, "#35516a")}${rain(170, 14, 0.5)}`,

  // A quiet wall, for close-ups.
  "plain-wall": () => `<rect width="${S}" height="${S}" fill="${C.wallD}"/><circle cx="500" cy="640" r="440" fill="${C.wall}"/>${floorAt(860, C.woodD)}${boards(860, 9)}`,
};
