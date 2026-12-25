/** SVG fragments -> PNG, plus the frame that puts every pose on the same canvas. */
import { createCanvas, loadImage } from "@napi-rs/canvas";
export { CAST } from "./poses.mjs";

/** Edge of a source part canvas, in pixels. */
export const EDGE = 1024;

/** Where each kind sits on its canvas. The join is exact because both come from `neck`. */
export function frame(character, kind) {
  const { window, left, neck } = character;
  // A torso runs 4 units off the bottom edge; a face is centred with its chin low.
  const x = kind === "torso" ? left : neck[0] - window / 2;
  const y = kind === "torso" ? -window - 4 : neck[1] - window * 0.84;
  const k = EDGE / window;
  return { x, y, k, join: { x: (neck[0] - x) * k, y: (neck[1] - y) * k } };
}

export const svg = (x, y, w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;

export async function raster(markup, width, height = width) {
  const image = await loadImage(Buffer.from(markup.replace(/ width="[\d.]+" height="[\d.]+">/, ` width="${width}" height="${height}">`)));
  const canvas = createCanvas(width, height);
  canvas.getContext("2d").drawImage(image, 0, 0, width, height);
  return canvas;
}

/**
 * A named pose's canvas: the character's own pixels per unit, on a larger
 * square, since a run is wider than a stand and a fallen body is not centred.
 */
export function poseFrame(character) {
  const k = EDGE / character.window, view = character.window * 1.5;
  return { x: -view / 2, y: -view * 0.85, k, view, edge: Math.round(view * k) };
}

/** What `source.json` says about a named pose, in its canvas's pixels. */
export function poseDecl(character, { neck, tilt, lift, reach, receive }) {
  const { x, y, k } = poseFrame(character);
  const point = (p) => p && { x: (p[0] - x) * k, y: (p[1] - y) * k };
  return { neck: point(neck), headTilt: tilt, lift: lift * k, reach: point(reach), receive: point(receive) };
}

export function poseCanvas(character, pose) {
  const { x, y, view, edge } = poseFrame(character);
  return raster(svg(x, y, view, view, character.named[pose].svg), edge);
}

export function partCanvas(character, kind, name) {
  const f = frame(character, kind);
  const body = kind === "face" ? character.head(name) : character.body(name);
  return raster(svg(f.x, f.y, character.window, character.window, body), EDGE);
}
