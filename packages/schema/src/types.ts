export type CameraPreset =
  | "reaction"
  | "establishing"
  | "wide"
  | "close-up"
  | "over-shoulder"
  | "medium"
  | "action";

export type BalloonKind = "speech" | "thought" | "caption";

export type Effect = "speed" | "impact";

export interface Emotion {
  angle: number;
  intensity: number;
}

/**
 * The built-in gestures, which many packs draw. A pack may also ship poses
 * under names of its own (`run`, `sit`), so any other string is allowed.
 */
export type PoseName = "wave" | "point" | "shrug" | "point-self" | "double-point" | (string & {});

export interface Body {
  character: string;
  emotion: Emotion;
  /** Claims the torso; the emotion still picks the face. A pose the pack lacks draws the usual torso. */
  pose?: PoseName;
  /** Character id this body acts on: the two face each other, and a pose that reaches (`punch`) touches it. */
  target?: string;
  /** Overrides the side the figure would turn to, which is its target or the middle of the panel. */
  facing?: "left" | "right";
  /** `speed` trails lines behind the figure; `impact` bursts where it touches, or was hit. */
  effects?: Effect[];
  requested?: boolean;
}

export interface Line {
  speaker: string | "caption";
  balloon: BalloonKind;
  text: string;
}

export interface Panel {
  backdrop: string;
  roomTitle?: string;
  dark?: boolean;
  camera?: CameraPreset;
  bodies: Body[];
  speakers: Line[];
}

export interface ComicStripDocument {
  version: 1;
  panels: Panel[];
}
