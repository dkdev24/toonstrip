/**
 * The pack contract: what an asset pack ships and what the renderer reads.
 *
 * Types only. A complex character composites faces onto torsos at draw time
 * (one face x one torso = one figure), so a pack ships parts, not baked
 * figures — the join is the few lines of arithmetic in {@link figureFor}, and
 * keeping parts separate is what lets {@link PoseCycle} round-robin distinct
 * pairings instead of freezing one drawing per emotion.
 */

/** A rectangle within a sprite sheet. */
export interface SheetRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * The `angle` of every torso that carries a {@link PackedPart.pose}. It is off
 * the emotion wheel and matches no gesture, so neither an emotion nor a
 * renderer older than named poses ever picks one by accident.
 */
export const NAMED_POSE_ANGLE = 1000;

/** One drawing in a sheet, plus everything the face/torso join needs. */
export interface PackedPart {
  kind: "face" | "torso" | "body";
  index: number;
  emotion: string;
  angle: number;
  intensity: number;
  /** Neck socket (torso), or its counterpart inside the face image. */
  cx: number;
  cy: number;
  /** Per-face nudge on the socket — a tilted head, a thrown-back laugh. */
  cxDelta: number;
  cyDelta: number;
  /** Where a balloon tail attaches. */
  x: number;
  figure: SheetRect;
  /** Torsos only: the name a document asks for this drawing by, e.g. `run`. */
  pose?: string;
  /** Named poses only: radians the head turns about the neck, clockwise. */
  headTilt?: number;
  /** Named poses only: how far the drawing's lowest point is off the ground, in sheet pixels. */
  lift?: number;
  /** Named poses only: the fist or palm that touches a `target`, in this part's own pixels. */
  reach?: { x: number; y: number };
  /** Named poses only: where another figure's `reach` lands. Defaults to the near side of the face. */
  receive?: { x: number; y: number };
  /** The halo, when the pose has one. Drawn before any figure. */
  aura: SheetRect | null;
}

export interface PackedAvatar {
  name: string;
  type: string;
  /** Whether the torso is drawn over the face's collar, or under it. */
  torsoFirst: boolean;
  sheet: string;
  sheetWidth: number;
  sheetHeight: number;
  faces: PackedPart[];
  torsos: PackedPart[];
  /** Simple avatars only; complex avatars leave this empty. */
  bodies: PackedPart[];
}

/** A raster backdrop: one square image, drawn cover-fit behind the figures. */
export interface PackedImageBackdrop {
  id: string;
  /** Absent means `"image"` — packs written before shader backdrops omit it. */
  type?: "image";
  file: string;
  width: number;
  height: number;
}

/**
 * A shader backdrop: `file` is a GLSL ES 1.0 fragment shader, rendered by
 * the host (the `<comic-strip>` element, via WebGL) into the square image
 * the renderer draws. The shader receives `uniform vec2 R` (render size in
 * pixels) and `uniform float T` (seconds; 0 for a still frame) and writes
 * `gl_FragColor`. It must be a complete fragment shader, precision included.
 */
export interface PackedShaderBackdrop {
  id: string;
  type: "shader";
  /** Path to the `.glsl` fragment-shader source, relative to the pack root. */
  file: string;
  /**
   * Whether `T` advances over time. Default true; a host still freezes the
   * frame when the reader prefers reduced motion. `false` always renders
   * the `T = 0` frame.
   */
  animated?: boolean;
  /**
   * Solid colour drawn when WebGL is unavailable or the shader fails to
   * compile. Default `"#fdfcf7"`, the panel's own paper colour.
   */
  fallback?: string;
  /** Render size of the square the shader is drawn into. Default 512. */
  width?: number;
  height?: number;
}

export type PackedBackdrop = PackedImageBackdrop | PackedShaderBackdrop;

export function isShaderBackdrop(backdrop: PackedBackdrop): backdrop is PackedShaderBackdrop {
  return backdrop.type === "shader";
}

export interface CastManifest {
  version: 1;
  /** Character id (a {@link "@toonstrip/schema".Body.character}) → avatar. */
  cast: Record<string, PackedAvatar>;
  backdrops: PackedBackdrop[];
}
