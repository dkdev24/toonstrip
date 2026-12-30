/**
 * Figures: pose selection and the face-onto-torso join.
 *
 * A complex character's poses are not baked figures — a face and a torso are
 * separate drawings, composited at draw time — so what is left at render
 * time is the emotion wheel (pure arithmetic, `./pose.js`) plus the join
 * geometry below, re-expressed as `drawImage` calls against a sprite sheet.
 */

import { firstNeutral, selectComplexPose } from "./pose.js";
import type { EmotionOption } from "./emotion.js";
import type { CastManifest, PackedAvatar, PackedPart, PackedShaderBackdrop } from "./cast-manifest.js";

/** A shader backdrop ready to render: its manifest entry plus the GLSL source. */
export interface ShaderBackdropSource {
  entry: PackedShaderBackdrop;
  source: string;
}

/** A drawable sheet image — an `HTMLImageElement`/`ImageBitmap` in a browser,
 *  an `@napi-rs/canvas` `Image` in Node. Anything `drawImage` accepts. */
export type SheetImage = CanvasImageSource;

export interface Cast {
  manifest: CastManifest;
  /** Character id -> decoded sheet, ready for `drawImage`. */
  sheets: Map<string, SheetImage>;
  backdrops: Map<string, SheetImage>;
  /**
   * Backdrop id -> shader, for the shader backdrops in `manifest`. A host
   * that can render them (the element, via WebGL) draws each into
   * `backdrops` itself; a host that cannot leaves the id out of
   * `backdrops` and the panel keeps its paper colour.
   */
  shaderBackdrops?: Map<string, ShaderBackdropSource>;
}

/** A chosen figure: which parts, and the box they occupy in figure space. */
export interface Figure {
  avatar: PackedAvatar;
  face: PackedPart;
  torso: PackedPart;
  width: number;
  height: number;
  /** Where the head ends, from the top — the balloon tail's vertical target. */
  headHeight: number;
  /** Horizontal anchor for a balloon tail. */
  faceX: number;
  facePos: { x: number; y: number };
  torsoPos: { x: number; y: number };
  /** Set only when the torso is a pack's named pose. */
  posed?: {
    /**
     * This character's height at rest. A sitting, leaping or fallen figure is
     * sized by it, not stretched to the panel's fill height by its own box.
     */
    standingHeight: number;
    /** Where the head starts, from the top: a raised fist can sit above it. */
    headTop: number;
    headTilt: number;
    lift: number;
  };
}

/**
 * Per-character memory for the round-robin: begin the scan after the pose
 * used last, so a repeated emotion cycles through whatever variants exist
 * instead of returning the same drawing forever.
 */
export interface PoseCycle {
  face: number;
  torso: number;
}

export function newCycle(): PoseCycle {
  return { face: -1, torso: -1 };
}

/** A snapshot copy, so a frozen per-panel record does not alias the live round-robin state. */
export function copyCycles(cycles: ReadonlyMap<string, PoseCycle>): Map<string, PoseCycle> {
  return new Map([...cycles].map(([id, cycle]) => [id, { ...cycle }]));
}

function rotate<T>(items: readonly T[], start: number): T[] {
  if (items.length === 0) return [];
  const from = ((start % items.length) + items.length) % items.length;
  return [...items.slice(from), ...items.slice(0, from)];
}

/**
 * Choose a figure for an emotion set and assemble its geometry. The face
 * lands at `torso.cx + face.cxDelta - face.cx`, and the union box may extend
 * above and left of the torso, so everything is rebased onto it.
 */
export function figureFor(
  avatar: PackedAvatar, options: readonly EmotionOption[], cycle: PoseCycle, pose?: string,
): Figure | null {
  const faces = rotate(avatar.faces, cycle.face + 1);
  const torsos = rotate(avatar.torsos, cycle.torso + 1);
  const chosen = selectComplexPose(faces, torsos, options);
  const face = chosen.face;
  // A pack-named pose overrides the torso the emotion wheel would have picked;
  // a pack without it keeps that pick, so an unknown name still draws a figure.
  const named = pose === undefined ? undefined : torsos.find((t) => t.pose === pose);
  const torso = named ?? chosen.torso;
  if (!face || !torso) return null;

  cycle.face = avatar.faces.indexOf(face);
  cycle.torso = avatar.torsos.indexOf(torso);

  if (named) return posedFigure(avatar, face, named);

  const xOffset = torso.cx + face.cxDelta - face.cx;
  const yOffset = torso.cy + face.cyDelta - face.cy;
  const left = Math.min(0, xOffset);
  const top = Math.min(0, yOffset);
  const right = Math.max(torso.figure.width, xOffset + face.figure.width);
  const bottom = Math.max(torso.figure.height, yOffset + face.figure.height);

  const facePos = { x: xOffset - left, y: yOffset - top };
  const torsoPos = { x: -left, y: -top };
  return {
    avatar, face, torso,
    width: right - left,
    height: bottom - top,
    headHeight: yOffset + face.figure.height - top,
    faceX: face.x + xOffset - left,
    facePos, torsoPos,
  };
}

/** {@link figureFor}'s join, with the head free to turn about the neck. */
function posedFigure(avatar: PackedAvatar, face: PackedPart, torso: PackedPart): Figure {
  const headTilt = torso.headTilt ?? 0;
  const neck = { x: torso.cx + face.cxDelta, y: torso.cy + face.cyDelta };
  const cos = Math.cos(headTilt);
  const sin = Math.sin(headTilt);
  const turn = (x: number, y: number) => ({
    x: neck.x + (x - face.cx) * cos - (y - face.cy) * sin,
    y: neck.y + (x - face.cx) * sin + (y - face.cy) * cos,
  });
  const { width: fw, height: fh } = face.figure;
  const corners = [turn(0, 0), turn(fw, 0), turn(0, fh), turn(fw, fh)];
  const xs = corners.map((c) => c.x);
  const ys = corners.map((c) => c.y);
  const left = Math.min(0, ...xs);
  const top = Math.min(0, ...ys);
  const bottom = Math.max(torso.figure.height, ...ys);
  const standing = firstNeutral(avatar.torsos)!;
  const rest = firstNeutral(avatar.faces)!;
  return {
    avatar, face, torso,
    width: Math.max(torso.figure.width, ...xs) - left,
    height: bottom - top,
    headHeight: Math.max(...ys) - top,
    faceX: turn(fw / 2, fh / 2).x - left,
    facePos: { x: neck.x - face.cx - left, y: neck.y - face.cy - top },
    torsoPos: { x: -left, y: -top },
    posed: {
      standingHeight: Math.max(standing.figure.height, standing.cy - rest.cy + rest.figure.height)
        - Math.min(0, standing.cy - rest.cy),
      headTop: Math.min(...ys) - top,
      headTilt,
      lift: torso.lift ?? 0,
    },
  };
}

/**
 * Draw a figure at `(x, y)`, scaled uniformly — a face never scales
 * differently from the torso it is composited onto. Compositing happens in
 * figure space; the viewport scale is applied afterwards, here, to the
 * assembled result.
 *
 * Draw order: both halos before either figure, then `torsoFirst` decides
 * whether the collar sits over the jaw.
 */
export function drawFigure(
  ctx: CanvasRenderingContext2D, sheet: CanvasImageSource, figure: Figure,
  x: number, y: number, scale: number, mirror = false,
): void {
  const { face, torso, facePos, torsoPos } = figure;
  // `mirror` flips the figure horizontally about its own box so it faces the
  // other way — in a two-shot the right-hand figure is mirrored so the two
  // look at each other instead of both facing out. Done with a transform
  // rather than per-part x maths so the face/torso join flips as one unit.
  ctx.save();
  if (mirror) {
    ctx.translate(x + figure.width * scale, y);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(x, y);
  }
  const part = (p: PackedPart, rect: typeof p.figure | null, pos: { x: number; y: number }) => {
    if (!rect) return;
    const tilt = p === face ? (figure.posed?.headTilt ?? 0) : 0;
    if (tilt !== 0) {
      ctx.save();
      const nx = (pos.x + p.cx) * scale;
      const ny = (pos.y + p.cy) * scale;
      ctx.translate(nx, ny);
      ctx.rotate(tilt);
      ctx.translate(-nx, -ny);
    }
    ctx.drawImage(
      sheet, rect.x, rect.y, rect.width, rect.height,
      // The aura rect and the figure rect share dimensions (packed as a pair),
      // so one placement serves both.
      pos.x * scale, pos.y * scale, rect.width * scale, rect.height * scale,
    );
    if (tilt !== 0) ctx.restore();
  };

  part(torso, torso.aura, torsoPos);
  part(face, face.aura, facePos);
  if (figure.avatar.torsoFirst) {
    part(torso, torso.figure, torsoPos);
    part(face, face.figure, facePos);
  } else {
    part(face, face.figure, facePos);
    part(torso, torso.figure, torsoPos);
  }
  ctx.restore();
}
